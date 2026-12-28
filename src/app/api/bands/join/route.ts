import { NextRequest, NextResponse } from "next/server";
import { getVerifiedUserIdFromHeader } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  findBandByInviteCode,
  hashBandInviteToken,
  normalizeEmail,
} from "@/lib/band-invites";
import { invalidateCache } from "@/lib/cache";
import { getOrCreateUser } from "@/lib/auth-helpers";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isApiToken } from "@/lib/api-tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

class JoinRequestError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

function isRetryableUniqueConflict(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      ((error as { code?: string }).code === "P2002" ||
        (error as { code?: string }).code === "P2034")
  );
}

/**
 * POST /api/bands/join  { code } or { token }
 *
 * Accepts a band invitation for the signed-in user. Idempotent: accepting twice
 * is a no-op rather than a duplicate member row.
 *
 * The member row is keyed on the user's *own* account, so the gigs shared
 * through GigBandMember become visible on their dashboard immediately — there is
 * no separate "join" record to reconcile later.
 */
export async function POST(request: NextRequest) {
  try {
    const userId = await getVerifiedUserIdFromHeader(request);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);
    const code = String(body?.code || "");
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    if (!code.trim() && !token) {
      return NextResponse.json({ error: "Invite code or token is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { supabaseId: userId },
      select: { id: true, email: true, name: true },
    }) ?? await (async () => {
      const bearerToken = request.headers.get("Authorization")?.slice(7).trim() || "";
      if (isApiToken(bearerToken)) return null;
      const { data, error } = await supabaseAdmin.auth.getUser(bearerToken);
      if (error || !data.user?.email || data.user.id !== userId) return null;
      return getOrCreateUser(
        data.user.id,
        data.user.email,
        data.user.user_metadata?.name
      );
    })();
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const invite = token
      ? await prisma.bandInvite.findUnique({
          where: { tokenHash: hashBandInviteToken(token) },
          include: { band: { select: { id: true, name: true, color: true, userId: true } } },
        })
      : null;
    if (token && !invite) {
      return NextResponse.json({ error: "Unknown invitation" }, { status: 404 });
    }
    if (invite?.acceptedAt) {
      return NextResponse.json({ error: "This invitation has already been used" }, { status: 409 });
    }
    if (invite && (invite.revokedAt || invite.expiresAt <= new Date())) {
      return NextResponse.json({ error: "This invitation has expired" }, { status: 410 });
    }
    if (invite && normalizeEmail(invite.invitedEmail) !== normalizeEmail(user.email)) {
      return NextResponse.json({ error: "This invitation was sent to a different email address" }, { status: 403 });
    }

    const band = invite?.band ?? await findBandByInviteCode(code);
    if (!band) {
      return NextResponse.json({ error: "Unknown invite code" }, { status: 404 });
    }

    let result: {
      bandGigs: Array<{ id: string }>;
      member: { id: string; bands: string[] };
    } | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        result = await prisma.$transaction(async (tx) => {
      if (invite) {
        const claimedInvite = await tx.bandInvite.updateMany({
          where: {
            id: invite.id,
            acceptedAt: null,
            revokedAt: null,
            expiresAt: { gt: new Date() },
          },
          data: { acceptedAt: new Date() },
        });
        if (claimedInvite.count === 0) {
          throw new JoinRequestError("This invitation has already been used or expired", 409);
        }
      }

      const memberName = user.name || user.email.split("@")[0] || "Band member";

      // A bandmate's identity is their own account, so reuse the member row
      // this user already has rather than creating a second one.
      let member = await tx.bandMember.findFirst({
        where: { userId: user.id, bands: { has: band.name } },
        orderBy: { createdAt: "asc" },
        select: { id: true, bands: true },
      });

      if (!member) {
        const invitedMember = await tx.bandMember.findFirst({
          where: {
            userId: null,
            email: { equals: user.email, mode: "insensitive" },
            bands: { has: band.name },
          },
          orderBy: { createdAt: "asc" },
          select: { id: true, bands: true },
        });
        if (invitedMember) {
          const claimed = await tx.bandMember.updateMany({
            where: {
              id: invitedMember.id,
              userId: null,
              email: { equals: user.email, mode: "insensitive" },
            },
            data: { userId: user.id },
          });
          member = claimed.count > 0
            ? await tx.bandMember.findUnique({
                where: { id: invitedMember.id },
                select: { id: true, bands: true },
              })
            : await tx.bandMember.findFirst({
                where: { userId: user.id, bands: { has: band.name } },
                orderBy: { createdAt: "asc" },
                select: { id: true, bands: true },
              });
        }
      }

      if (!member) {
        // The schema enforces one row per account/name. Reuse that same
        // identity when a repeated local/test run already linked the account
        // to another band, rather than creating a duplicate member row.
        member = await tx.bandMember.findFirst({
          where: { userId: user.id, name: memberName },
          orderBy: { createdAt: "asc" },
          select: { id: true, bands: true },
        });
      }

      if (!member) {
        // A fresh joiner is a plain member, never a leader. The band owner is
        // the account in `bands.userId`; joining through an invite never touches
        // that ownership or grants leadership. Explicit isLeader:false keeps the
        // intent unambiguous even though it is the column default.
        member = await tx.bandMember.create({
          data: {
            name: memberName,
            email: user.email,
            userId: user.id,
            bands: [band.name],
            isLeader: false,
          },
          select: { id: true, bands: true },
        });
      } else if (!member.bands.includes(band.name)) {
        member = await tx.bandMember.update({
          where: { id: member.id },
          data: { bands: [...member.bands, band.name] },
          select: { id: true, bands: true },
        });
      }

      const bandGigs = await tx.gig.findMany({
        where: {
          OR: [{ bandId: band.id }, { performers: { equals: band.name, mode: "insensitive" } }],
        },
        select: { id: true },
      });

      for (const gig of bandGigs) {
        await tx.gigBandMember.upsert({
          where: { gigId_bandMemberId: { gigId: gig.id, bandMemberId: member.id } },
          create: { gigId: gig.id, bandMemberId: member.id },
          update: {},
        });
      }

      return { bandGigs, member };
        });
        break;
      } catch (error) {
        if (error instanceof JoinRequestError) throw error;
        if (!isRetryableUniqueConflict(error) || attempt > 0) throw error;
      }
    }
    if (!result) throw new Error("JOIN_TRANSACTION_FAILED");

    // Invalidate cache for the joiner's band-members and gigs
    invalidateCache(`${user.id}:band-members`);
    invalidateCache(`gigs:${user.id}:`);
    invalidateCache(`${user.id}:setlists`);
    // Also invalidate cache for the band owner so they see the new member immediately
    if (band.userId && band.userId !== user.id) {
      invalidateCache(`${band.userId}:band-members`);
      invalidateCache(`gigs:${band.userId}:`);
      invalidateCache(`${band.userId}:setlists`);
    }

    return NextResponse.json(
      {
        joined: true,
        band: { id: band.id, name: band.name, color: band.color },
        gigsLinked: result.bandGigs.length,
      },
      { headers: { "Cache-Control": "private, no-store", Vary: "Authorization" } }
    );
  } catch (error) {
    if (error instanceof JoinRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/bands/join error:", error);
    return NextResponse.json({ error: "Failed to join band" }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import { getVerifiedUserIdFromHeader } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  bandInviteLink,
  generateBandInviteToken,
  hashBandInviteToken,
  normalizeEmail,
} from "@/lib/band-invites";
import { isBandLeaderOrOwner } from "@/lib/band-sharing";
import { sendBandInviteEmail } from "@/lib/email-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const supabaseId = await getVerifiedUserIdFromHeader(request);
    if (!supabaseId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json().catch(() => null);
    const bandId = typeof body?.bandId === "string" ? body.bandId.trim() : "";
    const email = normalizeEmail(typeof body?.email === "string" ? body.email : null);
    if (!bandId || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid bandId and email are required" }, { status: 400 });
    }

    const owner = await prisma.user.findUnique({
      where: { supabaseId },
      select: { id: true },
    });
    if (!owner) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const band = await prisma.bands.findUnique({
      where: { id: bandId },
      select: { id: true, name: true },
    });
    if (!band) return NextResponse.json({ error: "Band not found" }, { status: 404 });
    if (!(await isBandLeaderOrOwner(bandId, owner.id))) {
      return NextResponse.json({ error: "Only band leaders or owners can invite members" }, { status: 403 });
    }

    const rawToken = generateBandInviteToken();
    const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
    await prisma.$transaction(async (tx) => {
      await tx.bandInvite.updateMany({
        where: { bandId, invitedEmail: email, acceptedAt: null, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await tx.bandInvite.create({
        data: {
          bandId,
          invitedEmail: email,
          tokenHash: hashBandInviteToken(rawToken),
          expiresAt,
          createdByUserId: owner.id,
        },
      });
    });

    const link = bandInviteLink(rawToken);
    const delivery = await sendBandInviteEmail(email, band.name, link, expiresAt);
    return NextResponse.json(
      {
        link,
        expiresAt: expiresAt.toISOString(),
        emailSent: delivery.sent,
        ...(delivery.error ? { emailError: delivery.error } : {}),
      },
      { status: delivery.sent ? 201 : 502, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("POST /api/bands/email-invite error:", error);
    return NextResponse.json({ error: "Failed to create email invitation" }, { status: 500 });
  }
}

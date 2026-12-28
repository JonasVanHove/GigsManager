import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getVerifiedUserIdFromHeader } from "@/lib/auth-helpers";
import { isBandLeaderOrOwner } from "@/lib/band-sharing";
import { invalidateCache } from "@/lib/cache";
import { parseBandStatus, embedStatusInChatUrl, cleanChatUrl, BandStatus } from "@/lib/band-status";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const userId = await getVerifiedUserIdFromHeader(request);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { supabaseId: userId }, select: { id: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Find bands where user is owner or member
    const myMembers = await prisma.bandMember.findMany({
      where: { userId: user.id },
      select: { bands: true, isLeader: true },
    });
    const memberBandNames = new Set(
      myMembers.flatMap((m) => (Array.isArray(m.bands) ? m.bands : []))
    );
    const leaderBandNames = new Set(
      myMembers
        .filter((m) => m.isLeader)
        .flatMap((m) => (Array.isArray(m.bands) ? m.bands : []))
    );

    const bands = await prisma.bands.findMany({
      where: {
        OR: [
          { userId: user.id },
          ...(memberBandNames.size > 0 ? [{ name: { in: Array.from(memberBandNames) } }] : []),
        ],
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        userId: true,
        logoUrl: true,
        color: true,
        canMembersEdit: true,
        inviteCode: true,
        chatType: true,
        chatUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const bandsWithPermissions = bands.map((band) => {
      const isOwner = band.userId === user.id;
      const isLeader = isOwner || leaderBandNames.has(band.name);
      const statusDetails = parseBandStatus({
        status: (band as any).status,
        disbandedAt: (band as any).disbandedAt,
        chatUrl: band.chatUrl,
      });

      return {
        id: band.id,
        name: band.name,
        userId: band.userId,
        logoUrl: band.logoUrl,
        color: band.color,
        canMembersEdit: band.canMembersEdit,
        inviteCode: band.inviteCode,
        chatType: band.chatType,
        chatUrl: cleanChatUrl(band.chatUrl),
        status: statusDetails.status,
        disbandedAt: statusDetails.disbandedAt,
        statusNote: statusDetails.statusNote,
        createdAt: band.createdAt,
        updatedAt: band.updatedAt,
        isOwner,
        isLeader,
      };
    });

    return NextResponse.json(bandsWithPermissions);
  } catch (err) {
    console.error("GET /api/bands error:", err);
    return NextResponse.json({ error: "Failed to load bands" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getVerifiedUserIdFromHeader(request);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { name, logoUrl, color, chatType, chatUrl } = body;
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 });

    const user = await prisma.user.findUnique({
      where: { supabaseId: userId },
      select: { id: true, name: true, email: true },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const id = crypto.randomUUID();
    const trimmedName = name.trim();
    await prisma.$executeRaw`INSERT INTO bands (id, name, "logoUrl", color, "chatType", "chatUrl", "userId", "createdAt") VALUES (${id}, ${trimmedName}, ${logoUrl || null}, ${color || '#6366f1'}, ${chatType || null}, ${chatUrl || null}, ${user.id}, NOW())`;

    // Ensure creator is recorded in BandMember as band leader
    const creatorName = user.name || user.email?.split("@")[0] || "Band leader";
    let creatorMember = await prisma.bandMember.findFirst({
      where: { userId: user.id, bands: { has: trimmedName } },
    });
    if (!creatorMember) {
      creatorMember = await prisma.bandMember.findFirst({
        where: { userId: user.id, name: creatorName },
      });
    }
    if (!creatorMember) {
      await prisma.bandMember.create({
        data: {
          name: creatorName,
          email: user.email,
          userId: user.id,
          bands: [trimmedName],
          isLeader: true,
        },
      });
    } else {
      const nextBands = creatorMember.bands.includes(trimmedName)
        ? creatorMember.bands
        : [...creatorMember.bands, trimmedName];
      await prisma.bandMember.update({
        where: { id: creatorMember.id },
        data: {
          bands: nextBands,
          isLeader: true,
        },
      });
    }

    invalidateCache(`${user.id}:band-members`);
    invalidateCache(`gigs:${user.id}:`);

    return NextResponse.json({ id, name: trimmedName, logoUrl, color, chatType, chatUrl, isOwner: true, isLeader: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bands error:", err);
    return NextResponse.json({ error: "Failed to create band" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getVerifiedUserIdFromHeader(request);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: "Band ID required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { supabaseId: userId }, select: { id: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Enforce band leader or owner permission
    const allowed = await isBandLeaderOrOwner(id, user.id);
    if (!allowed) {
      return NextResponse.json(
        { error: "Forbidden: Only band leaders or owners can update band settings" },
        { status: 403 }
      );
    }

    const existingBand = await prisma.bands.findUnique({
      where: { id },
      select: { chatUrl: true },
    });

    const data: { logoUrl?: string | null; color?: string; canMembersEdit?: boolean; name?: string; chatType?: string | null; chatUrl?: string | null } = {};
    if ("logoUrl" in body) data.logoUrl = body.logoUrl || null;
    if ("color" in body) data.color = body.color || "#6366f1";
    if ("canMembersEdit" in body) data.canMembersEdit = Boolean(body.canMembersEdit);
    if ("name" in body && body.name) data.name = body.name.trim();
    if ("chatType" in body) data.chatType = body.chatType || null;
    if ("chatUrl" in body) data.chatUrl = body.chatUrl || null;

    if ("status" in body) {
      const currentStatus = parseBandStatus({ chatUrl: data.chatUrl !== undefined ? data.chatUrl : existingBand?.chatUrl });
      const nextStatus: BandStatus = body.status === "inactive" || body.status === "disbanded" ? body.status : "active";
      const nextDisbandedAt = nextStatus === "disbanded" ? (body.disbandedAt || new Date().toISOString()) : null;
      const baseChatUrl = data.chatUrl !== undefined ? data.chatUrl : (existingBand?.chatUrl || null);
      data.chatUrl = embedStatusInChatUrl(baseChatUrl, {
        status: nextStatus,
        disbandedAt: nextDisbandedAt,
        statusNote: body.statusNote || currentStatus.statusNote || null,
      });
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No supported fields to update" },
        { status: 400 }
      );
    }

    await prisma.bands.update({
      where: { id },
      data,
    });

    invalidateCache(`${user.id}:band-members`);
    invalidateCache(`gigs:${user.id}:`);
    invalidateCache(`${user.id}:setlists`);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/bands error:", err);
    return NextResponse.json({ error: "Failed to update band" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getVerifiedUserIdFromHeader(request);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const url = new URL(request.url);
    const id = url.pathname.split('/').pop();
    if (!id) return NextResponse.json({ error: "Band ID required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { supabaseId: userId }, select: { id: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const band = await prisma.bands.findUnique({ where: { id }, select: { userId: true } });
    if (!band) return NextResponse.json({ error: "Band not found" }, { status: 404 });
    if (band.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden: Only band owners can delete bands" }, { status: 403 });
    }

    await prisma.$executeRaw`DELETE FROM bands WHERE id = ${id} AND "userId" = ${user.id}`;
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/bands error:", err);
    return NextResponse.json({ error: "Failed to delete band" }, { status: 500 });
  }
}


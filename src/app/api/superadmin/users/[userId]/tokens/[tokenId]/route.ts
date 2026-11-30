import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminUser } from "@/lib/superadmin-access";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * DELETE /api/superadmin/users/[userId]/tokens/[tokenId]
 *
 * Revokes an API token (soft delete — the row stays for audit, auth rejects
 * it from this point on).
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string; tokenId: string } }
) {
  try {
    const result = await requireSuperAdminUser(request);
    if ("error" in result) return result.error;

    const existing = await prisma.apiToken.findFirst({
      where: { id: params.tokenId, userId: params.userId },
      select: { id: true, revokedAt: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Token not found" }, { status: 404 });
    }
    if (existing.revokedAt) {
      return NextResponse.json({ ok: true, alreadyRevoked: true });
    }

    await prisma.apiToken.update({
      where: { id: existing.id },
      data: { revokedAt: new Date() },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/superadmin/users/[userId]/tokens/[tokenId] error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

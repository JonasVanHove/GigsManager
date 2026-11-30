import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdminUser } from "@/lib/superadmin-access";
import { generateApiTokenSecret } from "@/lib/api-tokens";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TOKEN_SELECT = {
  id: true,
  label: true,
  prefix: true,
  createdAt: true,
  lastUsedAt: true,
  expiresAt: true,
  revokedAt: true,
} as const;

/**
 * GET /api/superadmin/users/[userId]/tokens
 *
 * Lists the API tokens issued for a user. The plaintext token and its hash
 * are never returned — only the display prefix and metadata.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const result = await requireSuperAdminUser(request);
    if ("error" in result) return result.error;

    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const tokens = await prisma.apiToken.findMany({
      where: { userId: user.id },
      select: TOKEN_SELECT,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ tokens });
  } catch (error) {
    console.error("GET /api/superadmin/users/[userId]/tokens error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/superadmin/users/[userId]/tokens
 *
 * Issues a new API token for the user. Body:
 *   { label?: string, expiresInDays?: number }
 *
 * The plaintext token is returned exactly once in this response — store it
 * somewhere safe, it cannot be retrieved again.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  try {
    const result = await requireSuperAdminUser(request);
    if ("error" in result) return result.error;

    const user = await prisma.user.findUnique({
      where: { id: params.userId },
      select: { id: true, email: true },
    });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const label =
      typeof body?.label === "string" && body.label.trim()
        ? body.label.trim().slice(0, 120)
        : "API token";

    let expiresAt: Date | null = null;
    if (body?.expiresInDays !== undefined && body?.expiresInDays !== null) {
      const days = Number(body.expiresInDays);
      if (!Number.isFinite(days) || days <= 0 || days > 3650) {
        return NextResponse.json(
          { error: "expiresInDays must be a number between 1 and 3650" },
          { status: 400 }
        );
      }
      expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    }

    const { token, prefix, tokenHash } = generateApiTokenSecret();
    const created = await prisma.apiToken.create({
      data: {
        userId: user.id,
        label,
        prefix,
        tokenHash,
        expiresAt,
      },
      select: TOKEN_SELECT,
    });

    return NextResponse.json(
      {
        token: {
          ...created,
          // Plaintext, shown once. Never persisted or logged.
          secret: token,
        },
        warning:
          "This token is shown only once. Store it securely — it cannot be retrieved later.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/superadmin/users/[userId]/tokens error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

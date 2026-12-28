import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getVerifiedUserIdFromHeader, findBandByInviteCode, prisma } = vi.hoisted(() => ({
  getVerifiedUserIdFromHeader: vi.fn(),
  findBandByInviteCode: vi.fn(),
  prisma: {
    user: { findUnique: vi.fn() },
    bandMember: { findFirst: vi.fn() },
  },
}));

vi.mock("@/lib/auth-helpers", () => ({ getVerifiedUserIdFromHeader }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/band-invites", () => ({
  findBandByInviteCode,
  getOrCreateInviteCode: vi.fn(),
  inviteLink: vi.fn(),
  hashBandInviteToken: vi.fn((token: string) => `hash:${token}`),
}));
vi.mock("@/lib/band-sharing", () => ({ isBandLeaderOrOwner: vi.fn() }));

import { GET as previewInvite } from "@/app/api/bands/invite/route";

beforeEach(() => {
  vi.clearAllMocks();
  getVerifiedUserIdFromHeader.mockResolvedValue(null);
  findBandByInviteCode.mockResolvedValue({
    id: "band-1",
    name: "Fien & Jonas",
    color: "#123456",
    logoUrl: "https://example.test/band.png",
    userId: "owner-id",
  });
});

describe("GET /api/bands/invite", () => {
  it("lets a signed-out invitee preview only non-sensitive band details", async () => {
    const response = await previewInvite(
      new NextRequest("http://localhost/api/bands/invite?code=ABC123")
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      band: {
        id: "band-1",
        name: "Fien & Jonas",
        color: "#123456",
        logoUrl: "https://example.test/band.png",
      },
      alreadyMember: false,
    });
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(prisma.bandMember.findFirst).not.toHaveBeenCalled();
  });
});

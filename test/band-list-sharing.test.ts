import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getVerifiedUserIdFromHeader, userFindUnique, bandMemberFindMany, bandsFindMany } =
  vi.hoisted(() => ({
    getVerifiedUserIdFromHeader: vi.fn(),
    userFindUnique: vi.fn(),
    bandMemberFindMany: vi.fn(),
    bandsFindMany: vi.fn(),
  }));

vi.mock("@/lib/auth-helpers", () => ({ getVerifiedUserIdFromHeader }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: userFindUnique },
    bandMember: { findMany: bandMemberFindMany },
    bands: { findMany: bandsFindMany },
  },
}));
vi.mock("@/lib/band-sharing", () => ({ isBandLeaderOrOwner: vi.fn() }));
vi.mock("@/lib/cache", () => ({ invalidateCache: vi.fn() }));

import { GET as listBands } from "@/app/api/bands/route";

function request() {
  return new NextRequest("http://localhost/api/bands", {
    headers: { Authorization: "Bearer verified" },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  getVerifiedUserIdFromHeader.mockResolvedValue("supabase-member");
  userFindUnique.mockResolvedValue({ id: "member-account" });
  bandMemberFindMany.mockResolvedValue([{ bands: ["The Notes"], isLeader: false }]);
  bandsFindMany.mockResolvedValue([
    {
      id: "band-1",
      name: "The Notes",
      userId: "owner-account",
      logoUrl: null,
      color: "#123456",
      canMembersEdit: false,
      inviteCode: null,
      chatType: "whatsapp",
      chatUrl: "https://chat.example.test/the-notes",
      createdAt: new Date("2026-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-02T00:00:00Z"),
    },
  ]);
});

describe("GET /api/bands joined-member share contract", () => {
  it("returns the joined band's per-band chat link to its member", async () => {
    const response = await listBands(request());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual([
      expect.objectContaining({
        id: "band-1",
        name: "The Notes",
        chatType: "whatsapp",
        chatUrl: "https://chat.example.test/the-notes",
        isOwner: false,
        isLeader: false,
      }),
    ]);
    expect(bandsFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        OR: [
          { userId: "member-account" },
          { name: { in: ["The Notes"] } },
        ],
      },
    }));
  });

  it("does not query or expose a band's chat link after membership is absent", async () => {
    bandMemberFindMany.mockResolvedValue([]);
    bandsFindMany.mockResolvedValue([]);

    const response = await listBands(request());
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual([]);
    expect(bandsFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { OR: [{ userId: "member-account" }] },
    }));
  });
});

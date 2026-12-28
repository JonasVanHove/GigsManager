import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  getVerifiedUserIdFromHeader,
  prisma,
  findBandByInviteCodeMock,
  hashBandInviteTokenMock,
  normalizeEmailMock,
} =
  vi.hoisted(() => ({
    getVerifiedUserIdFromHeader: vi.fn(),
    findBandByInviteCodeMock: vi.fn(),
    hashBandInviteTokenMock: vi.fn((token: string) => `hash:${token}`),
    normalizeEmailMock: vi.fn((email: string | null | undefined) => email?.trim().toLowerCase() || null),
    prisma: {
      user: { findUnique: vi.fn() },
      bandInvite: { findUnique: vi.fn(), updateMany: vi.fn() },
      bandMember: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
      gig: { findMany: vi.fn() },
      gigBandMember: { upsert: vi.fn() },
      $transaction: vi.fn(),
    },
  }));

vi.mock("@/lib/auth-helpers", () => ({ getVerifiedUserIdFromHeader }));
vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/lib/cache", () => ({ invalidateCache: vi.fn() }));
vi.mock("@/lib/band-invites", () => ({
  findBandByInviteCode: findBandByInviteCodeMock,
  hashBandInviteToken: hashBandInviteTokenMock,
  normalizeEmail: normalizeEmailMock,
}));

import { POST as joinBand } from "@/app/api/bands/join/route";

const OWNER = { supabaseId: "supabase-owner", id: "user-a", email: "owner@band.be", name: "Owner One" };
const JOINER = { supabaseId: "supabase-joiner", id: "user-b", email: "joiner@band.be", name: "Joiner Two" };

beforeEach(() => {
  vi.clearAllMocks();
});

function setUsers(
  accounts: Record<string, { supabaseId?: string; id: string; email: string; name?: string }>
) {
  const bySupabase = Object.values(accounts).filter((a) => a.supabaseId);
  prisma.user.findUnique.mockImplementation(({ where }: any) => {
    if (where?.supabaseId) {
      return Promise.resolve(bySupabase.find((a) => a.supabaseId === where.supabaseId) ?? null);
    }
    if (where?.id) {
      return Promise.resolve(accounts[where.id] ?? null);
    }
    return Promise.resolve(null);
  });
}

describe("Band join -> cache invalidation", () => {
  it("invalidates cache for joiner and owner when joining a band", async () => {
    // Setup the join route with a successful transaction
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-a": OWNER, "user-b": JOINER });

    // Mock findBandByInviteCode to return a band
    findBandByInviteCodeMock.mockResolvedValue({
      id: "band-1",
      name: "The Notes",
      userId: "user-a",
      color: "#bfdbfe",
    });

    // Mock the transaction to succeed
    prisma.$transaction.mockImplementation(async (callback) => {
      return callback({
        user: { findUnique: prisma.user.findUnique },
        bandMember: { findFirst: prisma.bandMember.findFirst, create: prisma.bandMember.create, update: prisma.bandMember.update },
          bandInvite: { updateMany: prisma.bandInvite.updateMany },
        gig: { findMany: prisma.gig.findMany },
        gigBandMember: { upsert: prisma.gigBandMember.upsert },
      });
    });

    prisma.bandMember.findFirst.mockResolvedValue(null);
    prisma.bandMember.create.mockResolvedValue({
      id: "member-joiner",
      name: "Joiner Two",
      email: "joiner@band.be",
      userId: "user-b",
      bands: ["The Notes"],
      isLeader: false,
    });
    prisma.gig.findMany.mockResolvedValue([]);
    prisma.gigBandMember.upsert.mockResolvedValue({});

    const joinRequest = new NextRequest("http://localhost/api/bands/join", {
      method: "POST",
      headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
      body: JSON.stringify({ code: "ABC123" }),
    });
    const joinResponse = await joinBand(joinRequest);
    expect(joinResponse.status).toBe(200);
    expect(prisma.bandMember.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          bands: ["The Notes"],
          isLeader: false,
        }),
      })
    );

    // Verify cache was invalidated for both joiner and owner
    const { invalidateCache } = await import("@/lib/cache");
    expect(invalidateCache).toHaveBeenCalledWith("user-b:band-members");
    expect(invalidateCache).toHaveBeenCalledWith("gigs:user-b:");
    expect(invalidateCache).toHaveBeenCalledWith("user-b:setlists");
    expect(invalidateCache).toHaveBeenCalledWith("user-a:band-members");
    expect(invalidateCache).toHaveBeenCalledWith("gigs:user-a:");
    expect(invalidateCache).toHaveBeenCalledWith("user-a:setlists");
  });

  it("accepts a repeated code without duplicating the member or gig links", async () => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-b": JOINER });
    findBandByInviteCodeMock.mockResolvedValue({
      id: "band-1",
      name: "The Notes",
      userId: "user-a",
      color: null,
    });
    prisma.bandMember.findFirst.mockResolvedValue({
      id: "member-joiner",
      bands: ["The Notes"],
    });
    prisma.gig.findMany.mockResolvedValue([{ id: "gig-1" }]);
    prisma.gigBandMember.upsert.mockResolvedValue({});
    prisma.$transaction.mockImplementation(async (callback) =>
      callback({
        user: { findUnique: prisma.user.findUnique },
        bandMember: { findFirst: prisma.bandMember.findFirst },
        gig: { findMany: prisma.gig.findMany },
        gigBandMember: { upsert: prisma.gigBandMember.upsert },
      })
    );

    const makeRequest = () =>
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify({ code: "ABC123" }),
      });
    const first = await joinBand(makeRequest());
    const second = await joinBand(makeRequest());

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(prisma.bandMember.create).not.toHaveBeenCalled();
    expect(prisma.gigBandMember.upsert).toHaveBeenCalledTimes(2);
  });

  it("claims an email-bound invite and links an existing account's band membership and gigs", async () => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-a": OWNER, "user-b": JOINER });
    prisma.bandInvite.findUnique.mockResolvedValue({
      id: "invite-1",
      invitedEmail: "JOINER@BAND.BE",
      acceptedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      band: { id: "band-1", name: "The Notes", color: "#bfdbfe", userId: "user-a" },
    });
    prisma.bandInvite.updateMany.mockResolvedValue({ count: 1 });
    prisma.bandMember.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: "member-joiner", bands: ["Solo Project"] });
    prisma.bandMember.update.mockResolvedValue({
      id: "member-joiner",
      bands: ["Solo Project", "The Notes"],
    });
    prisma.gig.findMany.mockResolvedValue([{ id: "gig-1" }]);
    prisma.gigBandMember.upsert.mockResolvedValue({});

    const tx = {
      bandInvite: { updateMany: prisma.bandInvite.updateMany },
      bandMember: {
        findFirst: prisma.bandMember.findFirst,
        findUnique: prisma.bandMember.findUnique,
        create: prisma.bandMember.create,
        update: prisma.bandMember.update,
        updateMany: prisma.bandMember.updateMany,
      },
      gig: { findMany: prisma.gig.findMany },
      gigBandMember: { upsert: prisma.gigBandMember.upsert },
    };
    prisma.$transaction.mockImplementation(async (callback) => callback(tx));

    const response = await joinBand(
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify({ token: "personal-token" }),
      })
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(await response.json()).toMatchObject({
      joined: true,
      band: { id: "band-1", name: "The Notes" },
      gigsLinked: 1,
    });
    expect(prisma.bandInvite.updateMany).toHaveBeenCalledWith({
      where: {
        id: "invite-1",
        acceptedAt: null,
        revokedAt: null,
        expiresAt: { gt: expect.any(Date) },
      },
      data: { acceptedAt: expect.any(Date) },
    });
    expect(prisma.bandMember.create).not.toHaveBeenCalled();
    expect(prisma.bandMember.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: "member-joiner" },
      data: { bands: ["Solo Project", "The Notes"] },
    }));
    expect(prisma.gigBandMember.upsert).toHaveBeenCalledWith(expect.objectContaining({
      where: { gigId_bandMemberId: { gigId: "gig-1", bandMemberId: "member-joiner" } },
    }));
  });

  it("rejects a token that another acceptance already claimed inside the transaction", async () => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-b": JOINER });
    prisma.bandInvite.findUnique.mockResolvedValue({
      id: "invite-race",
      invitedEmail: JOINER.email,
      acceptedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      band: { id: "band-1", name: "The Notes", color: null, userId: "user-a" },
    });
    prisma.bandInvite.updateMany.mockResolvedValue({ count: 0 });
    prisma.$transaction.mockImplementation(async (callback) =>
      callback({ bandInvite: { updateMany: prisma.bandInvite.updateMany } })
    );

    const response = await joinBand(
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify({ token: "raced-token" }),
      })
    );

    expect(response.status).toBe(409);
    expect(prisma.bandMember.create).not.toHaveBeenCalled();
    expect(prisma.gigBandMember.upsert).not.toHaveBeenCalled();
  });

  it("rejects a personal invite when a different account accepts it", async () => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-b": JOINER });
    prisma.bandInvite.findUnique.mockResolvedValue({
      id: "invite-1",
      invitedEmail: "someone-else@example.com",
      acceptedAt: null,
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      band: { id: "band-1", name: "The Notes", color: null, userId: "user-a" },
    });

    const response = await joinBand(
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify({ token: "secret-token" }),
      })
    );

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({
      error: "This invitation was sent to a different email address",
    });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it.each([
    ["expired", { acceptedAt: null, revokedAt: null, expiresAt: new Date(Date.now() - 1) }, 410],
    ["revoked", { acceptedAt: null, revokedAt: new Date(), expiresAt: new Date(Date.now() + 60_000) }, 410],
    ["already used", { acceptedAt: new Date(), revokedAt: null, expiresAt: new Date(Date.now() + 60_000) }, 409],
  ])("returns an explicit status for a %s invite", async (_label, status, expectedStatus) => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-b": JOINER });
    prisma.bandInvite.findUnique.mockResolvedValue({
      id: "invite-1",
      invitedEmail: JOINER.email,
      ...status,
      band: { id: "band-1", name: "The Notes", color: null, userId: "user-a" },
    });
    const response = await joinBand(
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify({ token: "secret-token" }),
      })
    );
    expect(response.status).toBe(expectedStatus);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it.each([
    ["missing invite", {}, 400],
    ["unknown code", { code: "ZZZZZZ" }, 404],
    ["unknown personal token", { token: "unknown-token" }, 404],
  ])("returns the contract status for %s", async (_label, body, expectedStatus) => {
    getVerifiedUserIdFromHeader.mockResolvedValue("supabase-joiner");
    setUsers({ "user-b": JOINER });
    findBandByInviteCodeMock.mockResolvedValue(null);
    prisma.bandInvite.findUnique.mockResolvedValue(null);

    const response = await joinBand(
      new NextRequest("http://localhost/api/bands/join", {
        method: "POST",
        headers: { Authorization: "Bearer verified", "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    );

    expect(response.status).toBe(expectedStatus);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});

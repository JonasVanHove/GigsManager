import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  authGetUser,
  getOrCreateUser,
  getBandAccess,
  setlistFindMany,
  setlistFindUnique,
  setlistCreate,
  setlistUpdate,
  bandMemberFindMany,
  bandsFindMany,
} =
  vi.hoisted(() => ({
    authGetUser: vi.fn(),
    getOrCreateUser: vi.fn(),
    getBandAccess: vi.fn(),
    setlistFindMany: vi.fn(),
    setlistFindUnique: vi.fn(),
    setlistCreate: vi.fn(),
    setlistUpdate: vi.fn(),
    bandMemberFindMany: vi.fn(),
    bandsFindMany: vi.fn(),
  }));

vi.mock("@/lib/supabase-admin", () => ({ supabaseAdmin: { auth: { getUser: authGetUser } } }));
vi.mock("@/lib/auth-helpers", () => ({ getOrCreateUser }));
vi.mock("@/lib/band-access", () => ({ getBandAccess }));
vi.mock("@/lib/cache", () => ({
  getCacheEntry: vi.fn(),
  setCacheEntry: vi.fn(),
  invalidateCache: vi.fn(),
  getCacheKey: vi.fn(),
}));
vi.mock("@/lib/setlist-user-notes", () => ({ getUserNoteForViewer: vi.fn() }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    setlist: {
      findMany: setlistFindMany,
      findUnique: setlistFindUnique,
      create: setlistCreate,
      update: setlistUpdate,
    },
    gig: { findMany: vi.fn(), updateMany: vi.fn() },
    bandMember: { findFirst: vi.fn(), findMany: bandMemberFindMany },
    bands: { findMany: bandsFindMany },
  },
}));

import { GET as listSetlists, POST as createSetlist } from "@/app/api/setlists/route";
import { PATCH as updateSetlist } from "@/app/api/setlists/[id]/route";

beforeEach(() => {
  vi.clearAllMocks();
  authGetUser.mockResolvedValue({
    data: { user: { id: "supabase-user", email: "member@example.com" } },
    error: null,
  });
  getOrCreateUser.mockResolvedValue({ id: "user-1" });
  getBandAccess.mockResolvedValue(null);
  setlistFindUnique.mockResolvedValue({
    id: "setlist-1",
    userId: "user-1",
    title: "Private set",
    items: [],
    band: null,
  });
  bandMemberFindMany.mockResolvedValue([{ bands: ["The Notes"] }]);
  bandsFindMany.mockResolvedValue([{ id: "band-1", name: "The Notes" }]);
  setlistFindMany.mockResolvedValue([{ id: "shared-setlist", bandId: "band-1" }]);
});

describe("setlist band assignment authorization", () => {
  it("returns a joined member's band setlists without shared process-cache headers", async () => {
    const response = await listSetlists(
      new NextRequest("http://localhost/api/setlists", {
        headers: { Authorization: "Bearer valid" },
      })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: "shared-setlist", bandId: "band-1" }]);
    expect(response.headers.get("Cache-Control")).toContain("private, no-store");
    expect(setlistFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: {
        OR: [
          { userId: "user-1" },
          { bandId: { in: ["band-1"] } },
          { band: { name: { in: ["The Notes"] } } },
        ],
      },
    }));
  });

  it("does not include other bands after membership is gone", async () => {
    bandMemberFindMany.mockResolvedValue([]);
    bandsFindMany.mockResolvedValue([]);
    setlistFindMany.mockResolvedValue([{ id: "private-setlist", userId: "user-1" }]);

    const response = await listSetlists(
      new NextRequest("http://localhost/api/setlists", {
        headers: { Authorization: "Bearer valid" },
      })
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: "private-setlist", userId: "user-1" }]);
    expect(setlistFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { OR: [{ userId: "user-1" }] },
    }));
  });

  it("does not allow a member to create a setlist in a band they do not belong to", async () => {
    const response = await createSetlist(
      new NextRequest("http://localhost/api/setlists", {
        method: "POST",
        headers: { Authorization: "Bearer valid", "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Unexpectedly shared", bandId: "other-band" }),
      })
    );

    expect(response.status).toBe(403);
    expect(setlistCreate).not.toHaveBeenCalled();
    expect(getBandAccess).toHaveBeenCalledWith(expect.anything(), "other-band", "user-1");
  });

  it("does not allow an owner to reassign a setlist to an unrelated band's roster", async () => {
    const response = await updateSetlist(
      new NextRequest("http://localhost/api/setlists/setlist-1", {
        method: "PATCH",
        headers: { Authorization: "Bearer valid", "Content-Type": "application/json" },
        body: JSON.stringify({ bandId: "other-band" }),
      }),
      { params: { id: "setlist-1" } }
    );

    expect(response.status).toBe(403);
    expect(setlistUpdate).not.toHaveBeenCalled();
    expect(getBandAccess).toHaveBeenCalledWith(expect.anything(), "other-band", "user-1");
  });
});

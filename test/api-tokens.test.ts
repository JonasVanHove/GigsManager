import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiTokenFindUnique, apiTokenUpdateMany } = vi.hoisted(() => ({
  apiTokenFindUnique: vi.fn(),
  apiTokenUpdateMany: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    apiToken: {
      findUnique: apiTokenFindUnique,
      updateMany: apiTokenUpdateMany,
    },
  },
}));

const { generateApiTokenSecret, isApiToken, resolveApiTokenUser } = await import(
  "@/lib/api-tokens"
);

const baseUser = {
  id: "user-1",
  supabaseId: "supabase-1",
  email: "user@example.com",
  name: "User",
  superAdmin: false,
};

describe("api tokens", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiTokenUpdateMany.mockResolvedValue({ count: 1 });
  });

  it("generates gm_-prefixed secrets with a stable hash and display prefix", () => {
    const a = generateApiTokenSecret();
    const b = generateApiTokenSecret();

    expect(a.token).toMatch(/^gm_[A-Za-z0-9_-]{43}$/);
    expect(a.prefix).toBe(a.token.slice(0, 13));
    expect(a.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(a.tokenHash).not.toContain(a.token);
    expect(a.token).not.toBe(b.token);
    expect(isApiToken(a.token)).toBe(true);
    expect(isApiToken("eyJhbGciOi.jwt.token")).toBe(false);
    expect(isApiToken(null)).toBe(false);
  });

  it("resolves a valid token to its user and throttles lastUsedAt", async () => {
    apiTokenFindUnique.mockResolvedValue({
      id: "tok-1",
      userId: "user-1",
      revokedAt: null,
      expiresAt: null,
      user: baseUser,
    });

    const user = await resolveApiTokenUser("gm_" + "a".repeat(43));

    expect(user?.id).toBe("user-1");
    expect(apiTokenUpdateMany).toHaveBeenCalledTimes(1);
  });

  it("rejects unknown, revoked and expired tokens", async () => {
    apiTokenFindUnique.mockResolvedValueOnce(null);
    expect(await resolveApiTokenUser("gm_" + "b".repeat(43))).toBeNull();

    apiTokenFindUnique.mockResolvedValueOnce({
      id: "tok-2",
      revokedAt: new Date(),
      expiresAt: null,
      user: baseUser,
    });
    expect(await resolveApiTokenUser("gm_" + "c".repeat(43))).toBeNull();
    expect(apiTokenUpdateMany).not.toHaveBeenCalled();

    apiTokenFindUnique.mockResolvedValueOnce({
      id: "tok-3",
      revokedAt: null,
      expiresAt: new Date(Date.now() - 1000),
      user: baseUser,
    });
    expect(await resolveApiTokenUser("gm_" + "d".repeat(43))).toBeNull();
  });

  it("ignores non-API-token strings without touching the database", async () => {
    expect(await resolveApiTokenUser("some.jwt.token")).toBeNull();
    expect(apiTokenFindUnique).not.toHaveBeenCalled();
  });
});

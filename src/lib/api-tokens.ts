import { createHash, randomBytes } from "crypto";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

/**
 * Superadmin-issued API tokens.
 *
 * A token looks like `gm_<43 base64url chars>` and is only ever shown once —
 * at creation time. The database stores the SHA-256 hash, so a leaked dump
 * cannot be replayed. Present it exactly like a Supabase JWT:
 *
 *   Authorization: Bearer gm_...
 *
 * Every auth helper accepts it alongside the normal Supabase bearer token, so
 * the token carries the issuing user's full permissions on the REST API.
 */

export const API_TOKEN_PREFIX = "gm_";

/** lastUsedAt is a write; throttle it so reads stay cheap. */
const LAST_USED_WRITE_INTERVAL_MS = 60_000;

export function isApiToken(token: string | null | undefined): boolean {
  return typeof token === "string" && token.startsWith(API_TOKEN_PREFIX);
}

export function getBearerTokenValue(request: NextRequest): string | null {
  const authHeader =
    request.headers.get("authorization") ?? request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Creates a new token. Returns the plaintext ONCE — it is never stored. */
export function generateApiTokenSecret(): {
  token: string;
  prefix: string;
  tokenHash: string;
} {
  const token = `${API_TOKEN_PREFIX}${randomBytes(32).toString("base64url")}`;
  return {
    token,
    // Enough characters to identify a token in a list without revealing it.
    prefix: token.slice(0, API_TOKEN_PREFIX.length + 10),
    tokenHash: hashToken(token),
  };
}

/**
 * Resolves a bearer token to its owning user, or null when the token is
 * unknown, revoked, expired or malformed. `lastUsedAt` is updated at most
 * once per minute per token.
 */
export async function resolveApiTokenUser(
  token: string
): Promise<User | null> {
  if (!isApiToken(token)) return null;

  const record = await prisma.apiToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!record || !record.user) return null;
  if (record.revokedAt) return null;
  if (record.expiresAt && record.expiresAt.getTime() <= Date.now()) return null;

  // Throttled write: updateMany with a stale-timestamp guard makes this a
  // no-op (count 0) on all but one request per minute per token.
  const staleBefore = new Date(Date.now() - LAST_USED_WRITE_INTERVAL_MS);
  await prisma.apiToken
    .updateMany({
      where: {
        id: record.id,
        OR: [{ lastUsedAt: null }, { lastUsedAt: { lt: staleBefore } }],
      },
      data: { lastUsedAt: new Date() },
    })
    .catch(() => {
      // lastUsedAt is observability, never a reason to fail auth.
    });

  return record.user;
}

/**
 * Convenience for auth helpers: resolves the request's bearer token when it
 * is an API token. Returns null for regular Supabase JWTs so callers can
 * fall through to the normal JWT flow.
 */
export async function resolveApiTokenFromRequest(
  request: NextRequest
): Promise<User | null> {
  const token = getBearerTokenValue(request);
  if (!isApiToken(token)) return null;
  return resolveApiTokenUser(token as string);
}

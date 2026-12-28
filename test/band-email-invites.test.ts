import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { getVerifiedUserIdFromHeader, isBandLeaderOrOwner, sendBandInviteEmail, prisma } =
  vi.hoisted(() => ({
    getVerifiedUserIdFromHeader: vi.fn(),
    isBandLeaderOrOwner: vi.fn(),
    sendBandInviteEmail: vi.fn(),
    prisma: {
      user: { findUnique: vi.fn() },
      bands: { findUnique: vi.fn() },
      bandInvite: { create: vi.fn(), updateMany: vi.fn() },
      $transaction: vi.fn(),
    },
  }));

vi.mock("@/lib/auth-helpers", () => ({ getVerifiedUserIdFromHeader }));
vi.mock("@/lib/band-sharing", () => ({ isBandLeaderOrOwner }));
vi.mock("@/lib/email-service", () => ({ sendBandInviteEmail }));
vi.mock("@/lib/prisma", () => ({ prisma }));

import { POST as sendInvite } from "@/app/api/bands/email-invite/route";

beforeEach(() => {
  vi.clearAllMocks();
  getVerifiedUserIdFromHeader.mockResolvedValue("supabase-owner");
  prisma.user.findUnique.mockResolvedValue({ id: "owner-id" });
  prisma.bands.findUnique.mockResolvedValue({ id: "band-id", name: "The Notes" });
  isBandLeaderOrOwner.mockResolvedValue(true);
  prisma.$transaction.mockImplementation(async (callback) =>
    callback({ bandInvite: prisma.bandInvite })
  );
  prisma.bandInvite.updateMany.mockResolvedValue({ count: 0 });
  prisma.bandInvite.create.mockResolvedValue({ id: "invite-id" });
  sendBandInviteEmail.mockResolvedValue({ sent: true });
});

function request(email = "  Alex@Example.com ") {
  return new NextRequest("http://localhost/api/bands/email-invite", {
    method: "POST",
    headers: { Authorization: "Bearer valid", "Content-Type": "application/json" },
    body: JSON.stringify({ bandId: "band-id", email }),
  });
}

describe("POST /api/bands/email-invite", () => {
  it("creates a hashed, normalized, expiring email-bound invite and sends its link", async () => {
    const response = await sendInvite(request());
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body).toMatchObject({ emailSent: true });
    expect(body.link).toMatch(/\/join\?token=[\w-]{40,}$/);
    expect(prisma.bandInvite.updateMany).toHaveBeenCalledWith({
      where: {
        bandId: "band-id",
        invitedEmail: "alex@example.com",
        acceptedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: expect.any(Date) },
    });
    const created = prisma.bandInvite.create.mock.calls[0][0].data;
    expect(created).toMatchObject({
      bandId: "band-id",
      invitedEmail: "alex@example.com",
      createdByUserId: "owner-id",
      tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
      expiresAt: expect.any(Date),
    });
    expect(body.link).not.toContain(created.tokenHash);
    expect(sendBandInviteEmail).toHaveBeenCalledWith(
      "alex@example.com",
      "The Notes",
      body.link,
      created.expiresAt
    );
  });

  it("returns the personal link explicitly when Resend delivery is unavailable", async () => {
    sendBandInviteEmail.mockResolvedValue({ sent: false, error: "Email service is not configured" });
    const response = await sendInvite(request());
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body).toMatchObject({
      emailSent: false,
      emailError: "Email service is not configured",
    });
    expect(body.link).toContain("/join?token=");
  });

  it("rejects malformed email and non-leader requests without creating an invite", async () => {
    const invalid = await sendInvite(request("not-an-email"));
    expect(invalid.status).toBe(400);

    isBandLeaderOrOwner.mockResolvedValue(false);
    const forbidden = await sendInvite(request());
    expect(forbidden.status).toBe(403);
    expect(prisma.bandInvite.create).not.toHaveBeenCalled();
  });
});

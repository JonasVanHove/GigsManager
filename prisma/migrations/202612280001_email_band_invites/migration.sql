CREATE TABLE "BandInvite" (
    "id" TEXT NOT NULL,
    "bandId" TEXT NOT NULL,
    "invitedEmail" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BandInvite_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "BandInvite_tokenHash_key" ON "BandInvite"("tokenHash");
CREATE INDEX "BandInvite_bandId_invitedEmail_idx" ON "BandInvite"("bandId", "invitedEmail");
CREATE INDEX "BandInvite_expiresAt_idx" ON "BandInvite"("expiresAt");

ALTER TABLE "BandInvite"
ADD CONSTRAINT "BandInvite_bandId_fkey"
FOREIGN KEY ("bandId") REFERENCES "bands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "BandInvite"
ADD CONSTRAINT "BandInvite_createdByUserId_fkey"
FOREIGN KEY ("createdByUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

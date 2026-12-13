-- Registered visitors: people who signed up on the public site.
-- They are not enrolled members under the MoM; registering only lets the
-- Association know who is speaking before Stage 4 opens public posting.

ALTER TYPE "PortalRole" ADD VALUE IF NOT EXISTS 'VISITOR';

CREATE TABLE "VisitorProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "profession" TEXT NOT NULL,
    "organisation" TEXT,
    "interest" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisitorProfile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VisitorProfile_userId_key" ON "VisitorProfile"("userId");

ALTER TABLE "VisitorProfile" ADD CONSTRAINT "VisitorProfile_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "PortalUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

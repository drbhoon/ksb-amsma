-- Approvals, and the Awards section.
--
-- The isPublished / isPublic booleans could not tell a draft apart from
-- something a member had submitted and was waiting on, so they are replaced
-- by a four-state status. Existing rows keep exactly the visibility they
-- have: anything public becomes PUBLISHED, anything hidden becomes DRAFT.

CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED');
CREATE TYPE "AwardCategory" AS ENUM ('ANNOUNCEMENT', 'NOMINATION_FORM', 'WINNERS', 'CITATION', 'PHOTOGRAPH', 'VIDEO', 'OTHER');

-- Publication -------------------------------------------------------------
ALTER TABLE "Publication" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED';
UPDATE "Publication" SET "status" = CASE WHEN "isPublished" THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END;
DROP INDEX IF EXISTS "Publication_isPublished_publishedAt_idx";
ALTER TABLE "Publication" DROP COLUMN "isPublished";
ALTER TABLE "Publication"
  ADD COLUMN "submittedById" TEXT,
  ADD COLUMN "reviewedById" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewNote" TEXT;
CREATE INDEX "Publication_status_publishedAt_idx" ON "Publication"("status", "publishedAt");
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Publication" ADD CONSTRAINT "Publication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- BlogPost ----------------------------------------------------------------
ALTER TABLE "BlogPost" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT';
UPDATE "BlogPost" SET "status" = CASE WHEN "isPublished" THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END;
DROP INDEX IF EXISTS "BlogPost_isPublished_publishedAt_idx";
ALTER TABLE "BlogPost" DROP COLUMN "isPublished";
ALTER TABLE "BlogPost"
  ADD COLUMN "submittedById" TEXT,
  ADD COLUMN "reviewedById" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewNote" TEXT;
CREATE INDEX "BlogPost_status_publishedAt_idx" ON "BlogPost"("status", "publishedAt");
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Event -------------------------------------------------------------------
ALTER TABLE "Event" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED';
UPDATE "Event" SET "status" = CASE WHEN "isPublic" THEN 'PUBLISHED'::"ContentStatus" ELSE 'DRAFT'::"ContentStatus" END;
ALTER TABLE "Event" DROP COLUMN "isPublic";
ALTER TABLE "Event"
  ADD COLUMN "submittedById" TEXT,
  ADD COLUMN "reviewedById" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewNote" TEXT;
ALTER TABLE "Event" ADD CONSTRAINT "Event_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Event" ADD CONSTRAINT "Event_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Award -------------------------------------------------------------------
CREATE TABLE "Award" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "AwardCategory" NOT NULL DEFAULT 'OTHER',
    "fileId" TEXT,
    "videoUrl" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED',
    "submittedById" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Award_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Award_status_publishedAt_idx" ON "Award"("status", "publishedAt");
ALTER TABLE "Award" ADD CONSTRAINT "Award_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "StoredFile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Award" ADD CONSTRAINT "Award_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Award" ADD CONSTRAINT "Award_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

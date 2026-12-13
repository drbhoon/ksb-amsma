-- A public forum space, and comments on blog posts.
--
-- ForumTopic.isHidden and ForumPost.isHidden are replaced by the same
-- ContentStatus used everywhere else. One boolean could not tell a post
-- waiting for approval apart from one a moderator had taken down. Existing
-- rows keep exactly the visibility they have.

ALTER TYPE "ForumSpace" ADD VALUE IF NOT EXISTS 'PUBLIC' BEFORE 'MEMBERS';

-- ForumTopic -------------------------------------------------------------
ALTER TABLE "ForumTopic" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED';
UPDATE "ForumTopic" SET "status" = CASE WHEN "isHidden" THEN 'REJECTED'::"ContentStatus" ELSE 'PUBLISHED'::"ContentStatus" END;
DROP INDEX IF EXISTS "ForumTopic_isTest_space_isHidden_updatedAt_idx";
ALTER TABLE "ForumTopic" DROP COLUMN "isHidden";
ALTER TABLE "ForumTopic"
  ADD COLUMN "reviewedById" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewNote" TEXT;
CREATE INDEX "ForumTopic_isTest_space_status_updatedAt_idx" ON "ForumTopic"("isTest", "space", "status", "updatedAt");
ALTER TABLE "ForumTopic" ADD CONSTRAINT "ForumTopic_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ForumPost ---------------------------------------------------------------
ALTER TABLE "ForumPost" ADD COLUMN "status" "ContentStatus" NOT NULL DEFAULT 'PUBLISHED';
UPDATE "ForumPost" SET "status" = CASE WHEN "isHidden" THEN 'REJECTED'::"ContentStatus" ELSE 'PUBLISHED'::"ContentStatus" END;
DROP INDEX IF EXISTS "ForumPost_topicId_isHidden_createdAt_idx";
ALTER TABLE "ForumPost" DROP COLUMN "isHidden";
ALTER TABLE "ForumPost"
  ADD COLUMN "reviewedById" TEXT,
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "reviewNote" TEXT;
CREATE INDEX "ForumPost_topicId_status_createdAt_idx" ON "ForumPost"("topicId", "status", "createdAt");
ALTER TABLE "ForumPost" ADD CONSTRAINT "ForumPost_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- BlogComment -------------------------------------------------------------
CREATE TABLE "BlogComment" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlogComment_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "BlogComment_postId_status_createdAt_idx" ON "BlogComment"("postId", "status", "createdAt");
CREATE INDEX "BlogComment_authorId_createdAt_idx" ON "BlogComment"("authorId", "createdAt");
ALTER TABLE "BlogComment" ADD CONSTRAINT "BlogComment_postId_fkey" FOREIGN KEY ("postId") REFERENCES "BlogPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BlogComment" ADD CONSTRAINT "BlogComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "PortalUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BlogComment" ADD CONSTRAINT "BlogComment_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PublicationCategory" ADD VALUE 'EBOOK';
ALTER TYPE "PublicationCategory" ADD VALUE 'VIDEO';

-- AlterTable
ALTER TABLE "BlogPost" ADD COLUMN     "authorUserId" TEXT;

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "summary" TEXT;

-- AlterTable
ALTER TABLE "Publication" ADD COLUMN     "videoUrl" TEXT,
ALTER COLUMN "fileId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "BlogPost" ADD CONSTRAINT "BlogPost_authorUserId_fkey" FOREIGN KEY ("authorUserId") REFERENCES "PortalUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;


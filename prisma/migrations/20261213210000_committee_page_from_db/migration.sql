-- The committee page stops being a hand-written list in the page component and
-- is driven by this register instead. The photograph, the order people appear
-- in and whether they appear at all become the admin's to set.

ALTER TABLE "CommitteeMember" ADD COLUMN "photoPath" TEXT;
ALTER TABLE "CommitteeMember" ADD COLUMN "photoFileId" TEXT;
ALTER TABLE "CommitteeMember" ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "CommitteeMember" ADD COLUMN "showOnWebsite" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "CommitteeMember"
  ADD CONSTRAINT "CommitteeMember_photoFileId_fkey"
  FOREIGN KEY ("photoFileId") REFERENCES "StoredFile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "CommitteeMember_showOnWebsite_displayOrder_idx"
  ON "CommitteeMember"("showOnWebsite", "displayOrder");

-- Carry over exactly what the public page showed before this change: the same
-- nine photographs in the same order. The page must look identical the moment
-- this lands; only the source of the data changes.
UPDATE "CommitteeMember" SET "photoPath" = v."photo", "displayOrder" = v."ord"
FROM (VALUES
  ('trilok-nath-singh',    '/assets/committee/trilok-nath-singh.jpg',           1),
  ('ramesh-bhatawdekar',   '/assets/committee/ramesh-murlidhar-bhatawdekar.jpg',2),
  ('susheel-kumar',        '/assets/committee/brv-susheel-kumar.jpg',           3),
  ('karnail-singh-bhoon',  '/assets/committee/karnail-singh-bhoon.jpg',         4),
  ('anil-kumar-banchhor',  '/assets/committee/anil-kumar-banchhor.jpg',         5),
  ('rahul-ralegaonkar',    '/assets/committee/rahul-vasant-ralegaonkar.jpg',    6),
  ('srikant-annavarapu',   '/assets/committee/srikant-annavarapu.jpg',          7),
  ('rudra-mohan-sahu',     '/assets/committee/rudra-mohan-sahu.jpg',            8),
  ('anil-kapoor',          '/assets/committee/anil-kapoor.png',                 9)
) AS v("slug","photo","ord")
WHERE "CommitteeMember"."slug" = v."slug";

-- Anyone seeded later, or a test row, sorts after the nine above.
UPDATE "CommitteeMember" SET "displayOrder" = 99 WHERE "displayOrder" = 0;

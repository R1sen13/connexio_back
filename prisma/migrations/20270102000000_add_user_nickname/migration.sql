-- AlterTable
ALTER TABLE "User" ADD COLUMN "nickname" TEXT;

-- Backfill existing users with stable unique nicknames before making the column required.
WITH numbered_users AS (
    SELECT "id", ROW_NUMBER() OVER (ORDER BY "id") AS "number"
    FROM "User"
)
UPDATE "User" AS users
SET "nickname" = 'user_' || numbered_users."number"
FROM numbered_users
WHERE users."id" = numbered_users."id";

-- AlterTable
ALTER TABLE "User" ALTER COLUMN "nickname" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "User_nickname_key" ON "User"("nickname");

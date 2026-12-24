-- AlterTable
ALTER TABLE "public"."application" ADD COLUMN     "letter" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "letterFont" TEXT NOT NULL DEFAULT 'Default',
ADD COLUMN     "notes" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "reminder" TEXT;


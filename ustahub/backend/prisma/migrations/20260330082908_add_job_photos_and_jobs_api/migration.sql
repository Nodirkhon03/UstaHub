-- AlterTable
ALTER TABLE "jobs" ADD COLUMN     "photos" TEXT[] DEFAULT ARRAY[]::TEXT[];

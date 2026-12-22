-- O caderno de erros e as revisões foram redesenhados. As tabelas antigas nunca
-- foram usadas pela API; se houver dados nelas, a migration para aqui.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "error_questions") OR EXISTS (SELECT 1 FROM "study_reviews") THEN
    RAISE EXCEPTION 'error_questions ou study_reviews tem dados: migre-os antes de aplicar.';
  END IF;
END $$;

-- CreateEnum
CREATE TYPE "ErrorKind" AS ENUM ('wrong', 'guessed', 'insecure', 'difficulty');

-- CreateEnum
CREATE TYPE "ReviewStage" AS ENUM ('day_1', 'day_7', 'day_15', 'day_30');

-- CreateEnum
CREATE TYPE "ReviewResult" AS ENUM ('success', 'fail');

-- AlterEnum
BEGIN;
CREATE TYPE "ErrorCategory_new" AS ENUM ('content_gap', 'interpretation', 'careless', 'application', 'memorization', 'insecurity');
ALTER TABLE "error_questions" ALTER COLUMN "category" TYPE "ErrorCategory_new" USING ("category"::text::"ErrorCategory_new");
ALTER TYPE "ErrorCategory" RENAME TO "ErrorCategory_old";
ALTER TYPE "ErrorCategory_new" RENAME TO "ErrorCategory";
DROP TYPE "public"."ErrorCategory_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ErrorStatus_new" AS ENUM ('pending', 'studying', 'in_review', 'recovered', 'recurrent');
ALTER TABLE "public"."error_questions" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "error_questions" ALTER COLUMN "status" TYPE "ErrorStatus_new" USING ("status"::text::"ErrorStatus_new");
ALTER TYPE "ErrorStatus" RENAME TO "ErrorStatus_old";
ALTER TYPE "ErrorStatus_new" RENAME TO "ErrorStatus";
DROP TYPE "public"."ErrorStatus_old";
ALTER TABLE "error_questions" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- DropForeignKey
ALTER TABLE "study_reviews" DROP CONSTRAINT "study_reviews_taskId_fkey";

-- DropForeignKey
ALTER TABLE "study_reviews" DROP CONSTRAINT "study_reviews_userId_fkey";

-- AlterTable
ALTER TABLE "error_questions" DROP COLUMN "lastReviewedAt",
DROP COLUMN "reviewCount",
ADD COLUMN     "canExplain" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "contentLabel" TEXT,
ADD COLUMN     "correctedAt" TIMESTAMP(3),
ADD COLUMN     "kind" "ErrorKind" NOT NULL DEFAULT 'wrong',
ADD COLUMN     "learningNotes" TEXT,
ADD COLUMN     "number" INTEGER NOT NULL,
ADD COLUMN     "preventionNotes" TEXT,
ADD COLUMN     "solvesSimilar" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "theoryReviewed" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "category" DROP NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'pending';

-- DropTable
DROP TABLE "study_reviews";

-- DropEnum
DROP TYPE "ReviewDifficulty";

-- DropEnum
DROP TYPE "ReviewStatus";

-- CreateTable
CREATE TABLE "error_reviews" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "cycle" INTEGER NOT NULL,
    "stage" "ReviewStage" NOT NULL,
    "scheduledDate" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3),
    "result" "ReviewResult",

    CONSTRAINT "error_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "monthly_goals" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "monthly_goals_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "error_reviews_userId_scheduledDate_idx" ON "error_reviews"("userId", "scheduledDate");

-- CreateIndex
CREATE INDEX "error_reviews_questionId_idx" ON "error_reviews"("questionId");

-- CreateIndex
CREATE INDEX "monthly_goals_userId_month_idx" ON "monthly_goals"("userId", "month");

-- CreateIndex
CREATE UNIQUE INDEX "error_questions_userId_number_key" ON "error_questions"("userId", "number");

-- AddForeignKey
ALTER TABLE "error_reviews" ADD CONSTRAINT "error_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_reviews" ADD CONSTRAINT "error_reviews_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "error_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "monthly_goals" ADD CONSTRAINT "monthly_goals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ThemeMode" AS ENUM ('auto', 'light', 'dark');

-- CreateEnum
CREATE TYPE "BackdropBlurLevel" AS ENUM ('off', 'soft', 'intense');

-- CreateEnum
CREATE TYPE "TopicStatus" AS ENUM ('not_started', 'in_progress', 'completed', 'review');

-- CreateEnum
CREATE TYPE "TopicPriority" AS ENUM ('low', 'medium', 'high');

-- CreateEnum
CREATE TYPE "StudyTaskStatus" AS ENUM ('todo', 'doing', 'done');

-- CreateEnum
CREATE TYPE "EssayStatus" AS ENUM ('start', 'in_progress', 'finished', 'reviewing', 'result');

-- CreateEnum
CREATE TYPE "EssayArea" AS ENUM ('social_issues', 'rights_citizenship', 'health_science', 'education', 'technology', 'environment', 'arts_culture', 'economy_work');

-- CreateEnum
CREATE TYPE "ErrorStatus" AS ENUM ('review', 'practicing', 'mastered');

-- CreateEnum
CREATE TYPE "ErrorCategory" AS ENUM ('content_gap', 'interpretation', 'careless', 'time_pressure', 'formula_rule', 'other');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('pending', 'in_progress', 'done');

-- CreateEnum
CREATE TYPE "ReviewDifficulty" AS ENUM ('easy', 'medium', 'hard');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_settings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mode" "ThemeMode" NOT NULL DEFAULT 'auto',
    "darkThemeId" TEXT NOT NULL DEFAULT 'devroadmap-dark',
    "lightThemeId" TEXT NOT NULL DEFAULT 'devroadmap-light',
    "backdropBlur" "BackdropBlurLevel" NOT NULL DEFAULT 'soft',
    "ambientGlow" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subjects" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "topics" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "parentId" TEXT,
    "title" TEXT NOT NULL,
    "status" "TopicStatus" NOT NULL DEFAULT 'not_started',
    "priority" "TopicPriority" NOT NULL DEFAULT 'medium',
    "notes" TEXT,
    "studyLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "topics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_tasks" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subjectId" TEXT,
    "topicId" TEXT,
    "title" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL,
    "description" TEXT,
    "studyLink" TEXT,
    "status" "StudyTaskStatus" NOT NULL DEFAULT 'todo',
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "essays" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "theme" TEXT NOT NULL,
    "area" "EssayArea" NOT NULL,
    "status" "EssayStatus" NOT NULL DEFAULT 'start',
    "score" INTEGER,
    "feedback" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "essays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "error_questions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subjectId" TEXT,
    "topicId" TEXT,
    "title" TEXT NOT NULL,
    "source" TEXT,
    "category" "ErrorCategory" NOT NULL,
    "status" "ErrorStatus" NOT NULL DEFAULT 'review',
    "mistakeNotes" TEXT,
    "correctionNotes" TEXT,
    "studyLink" TEXT,
    "reviewCount" INTEGER NOT NULL DEFAULT 0,
    "lastReviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "error_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "study_reviews" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "taskId" TEXT,
    "taskTitleSnapshot" TEXT NOT NULL,
    "subjectIdSnapshot" TEXT,
    "topicIdSnapshot" TEXT,
    "status" "ReviewStatus" NOT NULL DEFAULT 'pending',
    "difficulty" "ReviewDifficulty" NOT NULL DEFAULT 'medium',
    "notes" TEXT,
    "completedCount" INTEGER NOT NULL DEFAULT 0,
    "lastReviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "study_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_settings_userId_key" ON "user_settings"("userId");

-- CreateIndex
CREATE INDEX "subjects_userId_idx" ON "subjects"("userId");

-- CreateIndex
CREATE INDEX "topics_userId_subjectId_idx" ON "topics"("userId", "subjectId");

-- CreateIndex
CREATE INDEX "topics_parentId_idx" ON "topics"("parentId");

-- CreateIndex
CREATE INDEX "study_tasks_userId_date_idx" ON "study_tasks"("userId", "date");

-- CreateIndex
CREATE INDEX "study_tasks_userId_subjectId_idx" ON "study_tasks"("userId", "subjectId");

-- CreateIndex
CREATE INDEX "study_tasks_userId_status_idx" ON "study_tasks"("userId", "status");

-- CreateIndex
CREATE INDEX "essays_userId_status_idx" ON "essays"("userId", "status");

-- CreateIndex
CREATE INDEX "essays_userId_area_idx" ON "essays"("userId", "area");

-- CreateIndex
CREATE INDEX "error_questions_userId_status_idx" ON "error_questions"("userId", "status");

-- CreateIndex
CREATE INDEX "error_questions_userId_category_idx" ON "error_questions"("userId", "category");

-- CreateIndex
CREATE INDEX "error_questions_userId_subjectId_idx" ON "error_questions"("userId", "subjectId");

-- CreateIndex
CREATE INDEX "study_reviews_userId_status_idx" ON "study_reviews"("userId", "status");

-- CreateIndex
CREATE INDEX "study_reviews_userId_difficulty_idx" ON "study_reviews"("userId", "difficulty");

-- CreateIndex
CREATE INDEX "study_reviews_taskId_idx" ON "study_reviews"("taskId");

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "topics" ADD CONSTRAINT "topics_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_tasks" ADD CONSTRAINT "study_tasks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_tasks" ADD CONSTRAINT "study_tasks_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_tasks" ADD CONSTRAINT "study_tasks_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "essays" ADD CONSTRAINT "essays_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_questions" ADD CONSTRAINT "error_questions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_questions" ADD CONSTRAINT "error_questions_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_questions" ADD CONSTRAINT "error_questions_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "topics"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_reviews" ADD CONSTRAINT "study_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "study_reviews" ADD CONSTRAINT "study_reviews_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "study_tasks"("id") ON DELETE SET NULL ON UPDATE CASCADE;


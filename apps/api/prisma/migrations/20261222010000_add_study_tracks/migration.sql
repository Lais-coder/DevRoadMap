-- CreateEnum
CREATE TYPE "StudyTrack" AS ENUM ('uece', 'concurso', 'enem', 'ingles');

-- AlterTable
ALTER TABLE "error_questions" ADD COLUMN     "track" "StudyTrack";

-- AlterTable
ALTER TABLE "essays" ADD COLUMN     "track" "StudyTrack";

-- AlterTable
ALTER TABLE "study_tasks" ADD COLUMN     "track" "StudyTrack";

-- AlterTable
ALTER TABLE "subjects" ADD COLUMN     "tracks" "StudyTrack"[] DEFAULT ARRAY[]::"StudyTrack"[];


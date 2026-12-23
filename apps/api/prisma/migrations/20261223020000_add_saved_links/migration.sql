-- CreateTable
CREATE TABLE "saved_links" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "track" "StudyTrack" NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "saved_links_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_links_userId_track_idx" ON "saved_links"("userId", "track");

-- AddForeignKey
ALTER TABLE "saved_links" ADD CONSTRAINT "saved_links_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

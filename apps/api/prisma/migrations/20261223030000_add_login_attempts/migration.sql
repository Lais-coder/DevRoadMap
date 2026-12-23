-- CreateTable
CREATE TABLE "login_attempts" (
    "key" TEXT NOT NULL,
    "email" TEXT,
    "count" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "login_attempts_email_idx" ON "login_attempts"("email");

-- CreateIndex
CREATE INDEX "login_attempts_expiresAt_idx" ON "login_attempts"("expiresAt");

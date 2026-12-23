ALTER TABLE "resume" ADD COLUMN "creationKey" TEXT;
CREATE UNIQUE INDEX "resume_userId_creationKey_key" ON "resume"("userId", "creationKey");

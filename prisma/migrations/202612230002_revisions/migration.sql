CREATE TABLE "revision" (
  "resumeId" TEXT NOT NULL REFERENCES "resume"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "version" INTEGER NOT NULL,
  "title" TEXT NOT NULL,
  "templateId" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "savedAt" TIMESTAMP(3) NOT NULL,
  PRIMARY KEY ("resumeId", "version")
);

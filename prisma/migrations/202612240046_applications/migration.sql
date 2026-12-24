-- CreateTable
CREATE TABLE "public"."application" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "resumeId" TEXT,
    "submitted" INTEGER,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "application_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "application_userId_updatedAt_idx" ON "public"."application"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "application_resumeId_idx" ON "public"."application"("resumeId");

-- AddForeignKey
ALTER TABLE "public"."application" ADD CONSTRAINT "application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."application" ADD CONSTRAINT "application_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "public"."resume"("id") ON DELETE SET NULL ON UPDATE CASCADE;


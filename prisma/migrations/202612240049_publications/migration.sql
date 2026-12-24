-- CreateTable
CREATE TABLE "public"."publication" (
    "id" TEXT NOT NULL,
    "resumeId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "tokenHash" TEXT,
    "content" JSONB NOT NULL,
    "templateId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "publication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "publication_tokenHash_key" ON "public"."publication"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "publication_resumeId_kind_key" ON "public"."publication"("resumeId", "kind");

-- AddForeignKey
ALTER TABLE "public"."publication" ADD CONSTRAINT "publication_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "public"."resume"("id") ON DELETE CASCADE ON UPDATE CASCADE;


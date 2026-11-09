-- CreateTable
CREATE TABLE "TranslationFile" (
    "id" SERIAL NOT NULL,
    "filename" TEXT NOT NULL,
    "projectId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TranslationFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TranslationFile_projectId_filename_key" ON "TranslationFile"("projectId", "filename");

-- AddForeignKey
ALTER TABLE "TranslationFile" ADD CONSTRAINT "TranslationFile_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

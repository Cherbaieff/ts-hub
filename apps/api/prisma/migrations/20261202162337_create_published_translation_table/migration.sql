-- CreateTable
CREATE TABLE "PublishedTranslation" (
    "id" SERIAL NOT NULL,
    "translationFileId" INTEGER NOT NULL,
    "localeId" INTEGER NOT NULL,
    "content" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PublishedTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PublishedTranslation_translationFileId_localeId_key" ON "PublishedTranslation"("translationFileId", "localeId");

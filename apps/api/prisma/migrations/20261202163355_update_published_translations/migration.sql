-- AlterTable
ALTER TABLE "TranslationFile" ADD COLUMN     "publishedAt" TIMESTAMP(3);

-- AddForeignKey
ALTER TABLE "PublishedTranslation" ADD CONSTRAINT "PublishedTranslation_translationFileId_fkey" FOREIGN KEY ("translationFileId") REFERENCES "TranslationFile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublishedTranslation" ADD CONSTRAINT "PublishedTranslation_localeId_fkey" FOREIGN KEY ("localeId") REFERENCES "Locale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

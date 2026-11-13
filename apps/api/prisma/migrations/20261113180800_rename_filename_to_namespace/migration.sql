/*
  Warnings:

  - You are about to drop the column `filename` on the `TranslationFile` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[projectId,namespace]` on the table `TranslationFile` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `namespace` to the `TranslationFile` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "TranslationFile_projectId_filename_key";

-- AlterTable
ALTER TABLE "TranslationFile" DROP COLUMN "filename",
ADD COLUMN     "namespace" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "TranslationFile_projectId_namespace_key" ON "TranslationFile"("projectId", "namespace");

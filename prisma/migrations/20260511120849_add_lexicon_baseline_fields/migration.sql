-- AlterTable
ALTER TABLE "Lexeme" ADD COLUMN     "chineseGloss" TEXT,
ADD COLUMN     "collocationsData" JSONB,
ADD COLUMN     "confusablesData" JSONB,
ADD COLUMN     "englishDefinition" TEXT,
ADD COLUMN     "isCoreBookWord" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "phonetic" TEXT,
ADD COLUMN     "rank" INTEGER,
ADD COLUMN     "sourceBookLevel" TEXT,
ADD COLUMN     "sourceBookType" TEXT,
ADD COLUMN     "topicTags" JSONB;

-- CreateIndex
CREATE INDEX "Lexeme_sourceBookType_idx" ON "Lexeme"("sourceBookType");

-- CreateIndex
CREATE INDEX "Lexeme_isCoreBookWord_idx" ON "Lexeme"("isCoreBookWord");

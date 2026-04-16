-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lexeme" (
    "id" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "normalizedLemma" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "partOfSpeech" TEXT,
    "cefrLevel" TEXT,
    "notes" TEXT,
    "exampleSentence" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lexeme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserWord" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lexemeId" TEXT NOT NULL,
    "familiarity" INTEGER NOT NULL DEFAULT 1,
    "statusNote" TEXT,
    "lastReviewedAt" TIMESTAMP(3),
    "enrichmentStatus" TEXT,
    "enrichmentJobId" TEXT,
    "enrichmentTaskName" TEXT,
    "enrichmentSchemaName" TEXT,
    "enrichmentRequestedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserWord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WordRelation" (
    "id" TEXT NOT NULL,
    "sourceLexemeId" TEXT NOT NULL,
    "targetLexemeId" TEXT NOT NULL,
    "relationType" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WordRelation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- CreateIndex
CREATE INDEX "Lexeme_lemma_idx" ON "Lexeme"("lemma");

-- CreateIndex
CREATE INDEX "Lexeme_normalizedLemma_idx" ON "Lexeme"("normalizedLemma");

-- CreateIndex
CREATE UNIQUE INDEX "Lexeme_normalizedLemma_language_key" ON "Lexeme"("normalizedLemma", "language");

-- CreateIndex
CREATE INDEX "UserWord_userId_familiarity_idx" ON "UserWord"("userId", "familiarity");

-- CreateIndex
CREATE INDEX "UserWord_userId_updatedAt_idx" ON "UserWord"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "UserWord_lexemeId_idx" ON "UserWord"("lexemeId");

-- CreateIndex
CREATE INDEX "UserWord_enrichmentStatus_idx" ON "UserWord"("enrichmentStatus");

-- CreateIndex
CREATE UNIQUE INDEX "UserWord_userId_lexemeId_key" ON "UserWord"("userId", "lexemeId");

-- CreateIndex
CREATE INDEX "WordRelation_relationType_idx" ON "WordRelation"("relationType");

-- CreateIndex
CREATE INDEX "WordRelation_sourceLexemeId_idx" ON "WordRelation"("sourceLexemeId");

-- CreateIndex
CREATE INDEX "WordRelation_targetLexemeId_idx" ON "WordRelation"("targetLexemeId");

-- CreateIndex
CREATE UNIQUE INDEX "WordRelation_sourceLexemeId_targetLexemeId_relationType_key" ON "WordRelation"("sourceLexemeId", "targetLexemeId", "relationType");

-- AddForeignKey
ALTER TABLE "UserWord" ADD CONSTRAINT "UserWord_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWord" ADD CONSTRAINT "UserWord_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WordRelation" ADD CONSTRAINT "WordRelation_sourceLexemeId_fkey" FOREIGN KEY ("sourceLexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WordRelation" ADD CONSTRAINT "WordRelation_targetLexemeId_fkey" FOREIGN KEY ("targetLexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;


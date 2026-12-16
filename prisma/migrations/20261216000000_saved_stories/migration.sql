CREATE TABLE "SavedStory" (
    "userId" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedStory_pkey" PRIMARY KEY ("userId", "articleId")
);

CREATE INDEX "SavedStory_userId_createdAt_idx" ON "SavedStory"("userId", "createdAt");
CREATE INDEX "SavedStory_articleId_idx" ON "SavedStory"("articleId");

ALTER TABLE "SavedStory" ADD CONSTRAINT "SavedStory_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SavedStory" ADD CONSTRAINT "SavedStory_articleId_fkey"
    FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

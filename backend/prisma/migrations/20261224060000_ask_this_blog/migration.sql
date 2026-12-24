-- Vector search
CREATE EXTENSION IF NOT EXISTS vector;

-- CreateTable
CREATE TABLE "Chunk" (
    "postId" TEXT NOT NULL,
    "textHash" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL,
    "embedding" vector(768) NOT NULL,

    CONSTRAINT "Chunk_pkey" PRIMARY KEY ("postId","textHash","position")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "askedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Question_askedAt_idx" ON "Question"("askedAt");

-- AddForeignKey
ALTER TABLE "Chunk" ADD CONSTRAINT "Chunk_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The only posts "Ask this blog" can see. Drafts are left out here, in one
-- place. textHash changes when a post is edited, so old chunks stop matching.
CREATE VIEW "ReadablePost" AS
SELECT "id", "title", "subHeading", "content", "authorName", "publishDate",
    md5("title" || chr(10) || "subHeading" || chr(10) || "content") AS "textHash"
FROM "Post"
WHERE "published";

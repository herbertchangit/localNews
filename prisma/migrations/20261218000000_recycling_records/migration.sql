CREATE TABLE "RecyclingRecord" (
    "id" TEXT NOT NULL,
    "recordDate" TEXT NOT NULL,
    "station" TEXT NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "image" TEXT NOT NULL,
    "lines" JSONB NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RecyclingRecord_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "RecyclingRecord_recordDate_idx" ON "RecyclingRecord"("recordDate");
CREATE INDEX "RecyclingRecord_createdById_idx" ON "RecyclingRecord"("createdById");
ALTER TABLE "RecyclingRecord" ADD CONSTRAINT "RecyclingRecord_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "RecycleCenter" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "harmonyGroupId" TEXT NOT NULL REFERENCES "HarmonyGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "RecycleCenter_harmonyGroupId_name_key" ON "RecycleCenter"("harmonyGroupId", "name");
ALTER TABLE "RecyclingRecord" ADD COLUMN "centerId" TEXT REFERENCES "RecycleCenter"("id") ON DELETE SET NULL ON UPDATE CASCADE;

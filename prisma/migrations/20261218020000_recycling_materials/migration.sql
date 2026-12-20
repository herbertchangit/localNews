CREATE TABLE "RecyclingMaterial" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "nameKey" TEXT NOT NULL
);
CREATE UNIQUE INDEX "RecyclingMaterial_nameKey_key" ON "RecyclingMaterial"("nameKey");

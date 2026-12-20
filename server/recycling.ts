import { PrismaClient } from "@prisma/client";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { centerScope } from "./recycleCenters.js";
import { listMaterials } from "./materials.js";
import { filteredWeightReport, materialKey, validRecyclingDate, type RecyclingLine } from "./recyclingTotals.js";
import { applyMaterialRates, recognizeRecyclingImage, visionConfigured, VisionServiceError } from "./recyclingRecognition.js";

const number = (max: number, scale: number) => z.number().min(0).max(max)
  .refine(value => Math.abs(value * scale - Math.round(value * scale)) < 1e-6);
const line = z.object({
  material: z.string().trim().min(1).max(80),
  grossKg: number(100000, 1000),
  deductionKg: number(100000, 1000),
  rate: number(10000, 100),
}).refine(value => value.deductionKg <= value.grossKg, "Deduction cannot exceed gross weight");
const image = z.string().max(7_000_000).refine(value =>
  /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value),
  "Use a JPEG, PNG or WebP image");
const input = z.object({
  recordDate: z.string().refine(validRecyclingDate),
  centerId: z.string().min(1),
  notes: z.string().trim().max(2000),
  lines: z.array(line).min(1).max(100),
  image,
});
const select = { id: true, recordDate: true, station: true, notes: true, lines: true, createdAt: true, updatedAt: true, createdBy: { select: { name: true } } } as const;

export function createRecyclingRouter(db: PrismaClient, authenticate: RequestHandler) {
  const router = Router();
  router.use(authenticate);
  router.use((_req, res, next) => { res.set("Cache-Control", "private, no-store"); next(); });
  router.get("/vision-status", (_req, res) => {
    res.json({ configured: visionConfigured() });
  });
  router.post("/recognize", async (req, res) => {
    const { image: picture } = z.object({ image }).parse(req.body);
    const key = process.env.OPENAI_API_KEY?.trim();
    if (!visionConfigured() || !key)
      return res.status(503).json({ error: "Automatic recognition is not configured. Enter the material values manually." });
    try {
      const result = await recognizeRecyclingImage(picture, key, process.env.RECYCLING_OCR_MODEL || "gpt-5-mini");
      const matches = await db.recyclingMaterial.findMany({
        where: { nameKey: { in: result.lines.map(line => materialKey(line.material)) } },
        select: { nameKey: true, rate: true },
      });
      const rates = new Map(matches.map(item => [item.nameKey, Number(item.rate)]));
      res.json({ ...result, lines: applyMaterialRates(result.lines, rates) });
    } catch (error) {
      if (error instanceof VisionServiceError) return res.status(502).json({ error: error.message });
      res.status(502).json({ error: "Could not recognize the ledger. Try a clearer image or enter values manually." });
    }
  });
  router.get("/", async (_req, res) => {
    res.json(await db.recyclingRecord.findMany({ select, orderBy: [{ recordDate: "desc" }, { createdAt: "desc" }] }));
  });
  router.get("/report", async (req, res) => {
    const { period, date, center, material } = z.object({
      period: z.enum(["daily", "monthly"]), date: z.string().refine(validRecyclingDate),
      center: z.string().max(200).optional(), material: z.string().max(1500).optional(),
    }).parse(req.query);
    const records = await db.recyclingRecord.findMany({
      where: { recordDate: period === "daily" ? date : { startsWith: date.slice(0, 7) + "-" } },
      select: { lines: true, station: true, centerId: true },
    });
    res.json(filteredWeightReport(records.map(record => ({ ...record, lines: record.lines as RecyclingLine[] })), center, material));
  });
  router.get("/materials", listMaterials(db));
  router.get("/stations", async (req, res) => {
    const where = await centerScope(db, req);
    res.json(await db.recycleCenter.findMany({ where, select: { id: true, name: true }, orderBy: { name: "asc" } }));
  });
  router.get("/:id", async (req, res) => {
    const record = await db.recyclingRecord.findUnique({ where: { id: String(req.params.id) }, select: { ...select, image: true, centerId: true } });
    if (!record) return res.status(404).json({ error: "Recycling record not found" });
    res.json(record);
  });
  router.post("/", async (req: any, res) => {
    const data = input.parse(req.body);
    const center = await db.recycleCenter.findFirst({ where: { id: data.centerId, ...await centerScope(db, req) } });
    if (!center) return res.status(403).json({ error: "Select a recycling station in your Harmony." });
    const record = await db.recyclingRecord.create({ data: { ...data, station: center.name, createdById: req.user.id }, select });
    res.status(201).json(record);
  });
  router.patch("/:id", async (req, res) => {
    const data = input.omit({ image: true }).extend({ image: image.optional() }).parse(req.body);
    const id = String(req.params.id);
    const record = await db.recyclingRecord.findUnique({ where: { id }, select: { id: true } });
    if (!record) return res.status(404).json({ error: "Recycling record not found" });
    const center = await db.recycleCenter.findFirst({ where: { id: data.centerId, ...await centerScope(db, req) } });
    if (!center) return res.status(403).json({ error: "Select a recycling station in your Harmony." });
    res.json(await db.recyclingRecord.update({ where: { id }, data: { ...data, station: center.name }, select }));
  });
  router.delete("/:id", async (req, res) => {
    const result = await db.recyclingRecord.deleteMany({ where: { id: String(req.params.id) } });
    if (!result.count) return res.status(404).json({ error: "Recycling record not found" });
    res.status(204).end();
  });
  return router;
}

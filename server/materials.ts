import type { PrismaClient } from "@prisma/client";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { materialKey } from "./recyclingTotals.js";

const select = { id: true, name: true, rate: true };
export const materialRate = z.number().min(0).max(10000).multipleOf(0.01);
export const listMaterials: (db: PrismaClient) => RequestHandler = db => async (_req, res) => {
  res.json(await db.recyclingMaterial.findMany({ select, orderBy: { name: "asc" } }));
};

export function createMaterialRouter(db: PrismaClient) {
  const router = Router();
  router.get("/", listMaterials(db));
  const save: RequestHandler = async (req, res) => {
    const name = z.string().trim().min(1).max(80).parse(req.body?.name);
    const data = { name, nameKey: materialKey(name), rate: materialRate.optional().parse(req.body.rate) };
    try {
      if (req.method === "POST") {
        res.status(201).json(await db.recyclingMaterial.create({ data, select }));
      } else {
        res.json(await db.recyclingMaterial.update({ where: { id: String(req.params.id) }, data, select }));
      }
    } catch (error) {
      const code = (error as {code?: string}).code;
      if (code === "P2002") res.status(409).json({ error: "Material already exists." });
      else if (code === "P2025") res.status(404).json({ error: "Material not found." });
      else throw error;
    }
  };
  router.post("/", save);
  router.patch("/:id", save);
  router.delete("/:id", async (req, res) => {
    const result = await db.recyclingMaterial.deleteMany({ where: { id: req.params.id } });
    if (!result.count) return res.status(404).json({ error: "Material not found." });
    res.status(204).end();
  });
  return router;
}

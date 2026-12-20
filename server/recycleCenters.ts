import { type PrismaClient, Role } from "@prisma/client";
import { Router, type Request } from "express";
import { z } from "zod";

const fields = z.object({ name: z.string().trim().min(1).max(150), harmonyGroupId: z.string().min(1) });
type SessionRequest = Request & { user?: { id: string } };

export async function centerScope(db: PrismaClient, req: SessionRequest, management = false) {
  const user = await db.user.findUniqueOrThrow({
    where: { id: req.user!.id }, select: { role: true, roles: true, harmonyGroupId: true },
  });
  if (management && (user.role === Role.ADMIN || user.roles.includes(Role.ADMIN))) return {};
  return { harmonyGroupId: user.harmonyGroupId ?? { in: [] as string[] } };
}

export function createCenterRouter(db: PrismaClient) {
  const router = Router();
  router.get("/", async (req, res) => {
    const scope = await centerScope(db, req, true);
    const [centers, harmonies] = await Promise.all([
      db.recycleCenter.findMany({ where: scope, orderBy: { name: "asc" } }),
      db.harmonyGroup.findMany({ where: { id: scope.harmonyGroupId }, select: { id: true, name: true }, orderBy: { sortOrder: "asc" } }),
    ]);
    res.json({ centers, harmonies });
  });
  const save = async (req: Request, res: import("express").Response) => {
    const data = fields.parse(req.body);
    const scope = await centerScope(db, req, true);
    if ((scope.harmonyGroupId !== undefined && scope.harmonyGroupId !== data.harmonyGroupId) ||
        !await db.harmonyGroup.findUnique({ where: { id: data.harmonyGroupId }, select: { id: true } }))
      return res.status(403).json({ error: "Select an available Harmony." });
    try {
      if (req.method === "POST") return res.status(201).json(await db.recycleCenter.create({ data }));
      const result = await db.recycleCenter.updateMany({ where: { id: String(req.params.id), ...scope }, data });
      if (!result.count) return res.status(404).json({ error: "Recycle center not found." });
      res.status(204).end();
    } catch (error) {
      if ((error as { code?: string }).code === "P2002")
        return res.status(409).json({ error: "That center already exists in this Harmony." });
      throw error;
    }
  };
  router.post("/", save);
  router.patch("/:id", save);
  router.delete("/:id", async (req, res) => {
    const scope = await centerScope(db, req, true);
    const result = await db.recycleCenter.deleteMany({ where: { id: String(req.params.id), ...scope } });
    if (!result.count) return res.status(404).json({ error: "Recycle center not found." });
    res.status(204).end();
  });
  return router;
}

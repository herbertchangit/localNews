import { describe, expect, it } from "vitest";
import type { PrismaClient } from "@prisma/client";
import { centerScope } from "./recycleCenters";
import { routeMenu } from "./roleMenus";

const req = { user: { id: "operator" } } as Parameters<typeof centerScope>[1];
function database(role: string, harmonyGroupId: string | null) {
  return { user: { findUniqueOrThrow: async () => ({ role, roles: [], harmonyGroupId }) } } as unknown as PrismaClient;
}

describe("Recycle Center permissions", () => {
  it("separates station selection from directory management", () => {
    expect(routeMenu("/api/admin/recycling/stations", "GET")).toBe("recycling");
    for (const method of ["GET", "POST", "PATCH", "DELETE"])
      expect(routeMenu("/api/admin/recycle-centers", method)).toBe("settings_recycle_centers");
  });
  it("limits even admin station selection to the current Harmony", async () => {
    const db = database("ADMIN", "a");
    expect(await centerScope(db, req)).toEqual({ harmonyGroupId: "a" });
    expect(await centerScope(db, req, true)).toEqual({});
  });
  it("limits delegated management and matches nothing without a Harmony", async () => {
    expect(await centerScope(database("VOLUNTEER", "b"), req, true)).toEqual({ harmonyGroupId: "b" });
    expect(await centerScope(database("ADMIN", null), req)).toEqual({ harmonyGroupId: { in: [] } });
  });
});

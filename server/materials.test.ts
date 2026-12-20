import { expect, it } from "vitest";
import { materialRate } from "./materials";

it("accepts RM rates with up to two decimals within the recycling line limits", () => {
  for (const rate of [0, 0.29, 0.5, 6, 10000]) expect(materialRate.safeParse(rate).success).toBe(true);
  for (const rate of [-1, 1.001, 10000.01]) expect(materialRate.safeParse(rate).success).toBe(false);
});

import { describe, expect, it } from "vitest";
import { filteredWeightReport, materialKey, recyclingLineTotals, recyclingPreview, recyclingReport, validRecyclingDate, weightReport } from "./recyclingTotals";

describe("recycling ledger totals", () => {
  it("filters by center and material independently or together, retaining period options", () => {
    const pvc = { material: "PVC", grossKg: 12, deductionKg: 2, rate: 1 };
    const records = [
      { centerId: "a", station: "North", lines: [pvc, { ...pvc, material: "Paper" }] },
      { centerId: null, station: "West", lines: [pvc] },
    ];
    expect(filteredWeightReport(records, "a")).toMatchObject({ records: 1, netGrams: 20000 });
    expect(filteredWeightReport(records, "", "pvc")).toMatchObject({ records: 2, netGrams: 20000 });
    const result = filteredWeightReport(records, "a", "Paper");
    expect(result).toMatchObject({ records: 1, netGrams: 10000, items: [{ percent: 100 }] });
    expect(result.centers).toHaveLength(2);
    expect(result.materials).toHaveLength(2);
    expect(filteredWeightReport(records, "legacy:West", "Paper").records).toBe(0);
  });
  it("ranks material and center pairs by net weight, independent of price", () => {
    const line = { material: "PVC", grossKg: 12, deductionKg: 2, rate: 50 };
    const report = weightReport([
      { centerId: "a", station: "North", lines: [line] },
      { centerId: "b", station: "South", lines: [{ ...line, grossKg: 32, rate: 0 }] },
      { centerId: "a", station: "North", lines: [{ ...line, material: "pvc" }] },
    ]);
    expect(report).toEqual({ records: 3, netGrams: 50000, items: [
      { material: "PVC", station: "South", netGrams: 30000, percent: 60 },
      { material: "PVC", station: "North", netGrams: 20000, percent: 40 },
    ] });
  });
  it("handles empty periods and zero net weight for legacy stations", () => {
    expect(weightReport([]).items).toEqual([]);
    expect(weightReport([{ centerId: null, station: "West", lines: [
      { material: "Paper", grossKg: 1, deductionKg: 1, rate: 2 },
    ] }]).items[0]).toMatchObject({ station: "West", percent: 0 });
  });
  it("matches typed and scanned material names without matching different grades", () => {
    expect(materialKey(" ＰＶＣ ")).toBe(materialKey("pvc"));
    expect(materialKey("塑料")).not.toBe(materialKey("好塑料"));
  });
  it("updates weights before pricing and amounts before naming a material", () => {
    const line = { material: "", grossKg: 243, deductionKg: 20, rate: null };
    expect(recyclingPreview([line]).rows[0]).toEqual({ netGrams: 223000, amountCents: null });
    const priced = { ...line, rate: .5 };
    expect(recyclingPreview([priced])).toMatchObject({ netGrams: 223000, amountCents: 11150 });
    expect(recyclingPreview([line, { ...priced, deductionKg: 0 }])).toMatchObject({ netGrams: 466000, amountCents: 12150 });
  });
  it("never guesses missing deductions or counts impossible weights", () => {
    const line = { material: "PVC", grossKg: 10, deductionKg: null, rate: 1 };
    expect(recyclingPreview([line, { ...line, deductionKg: 11 }])).toMatchObject({ netGrams: 0, amountCents: 0 });
  });
  it("reproduces the reference ledger's RM256.10 total", () => {
    const lines = [
      { material: "Plastic", grossKg: 243, deductionKg: 20, rate: .5 },
      { material: "Good plastic", grossKg: 18, deductionKg: 0, rate: .7 },
      { material: "PVC", grossKg: 226, deductionKg: 16, rate: .3 },
      { material: "Iron", grossKg: 126, deductionKg: 0, rate: .5 },
      { material: "Aluminium", grossKg: 1, deductionKg: 0, rate: 6 },
    ];
    expect(recyclingReport([{ lines }])).toMatchObject({ records: 1, netGrams: 578000, amountCents: 25610 });
  });
  it("rounds each amount to cents and aggregates repeated materials", () => {
    const line = { material: "Iron", grossKg: 1.015, deductionKg: 0, rate: .5 };
    expect(recyclingLineTotals(line)).toEqual({ netGrams: 1015, amountCents: 51 });
    expect(recyclingReport([{ lines: [line] }, { lines: [{ ...line, material: " iron " }] }])).toMatchObject({
      records: 2, netGrams: 2030, amountCents: 102, materials: [{ material: "Iron", amountCents: 102 }],
    });
  });
  it("checks calendar dates", () => {
    expect(validRecyclingDate("2026-11-13")).toBe(true);
    expect(validRecyclingDate("2026-02-30")).toBe(false);
    expect(validRecyclingDate("2026-11")).toBe(false);
  });
});

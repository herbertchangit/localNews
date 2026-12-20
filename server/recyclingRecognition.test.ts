import { describe, expect, it, vi } from "vitest";
import { applyMaterialRates, recognitionResult, recognizeRecyclingImage, visionConfigured } from "./recyclingRecognition";
import { recyclingReport } from "./recyclingTotals";

const lines = [
  { material: "塑料", grossKg: 243, deductionKg: 20, rate: .5 },
  { material: "好塑料", grossKg: 18, deductionKg: 0, rate: .7 },
  { material: "PVC", grossKg: 226, deductionKg: 16, rate: .3 },
  { material: "鐵", grossKg: 126, deductionKg: 0, rate: .5 },
  { material: "鋁", grossKg: 1, deductionKg: 0, rate: 6 },
];
describe("recycling recognition", () => {
  it("prefers matched rates including zero and preserves unmatched scanned values", () => {
    const rows = applyMaterialRates([
      { ...lines[2], material: " ＰＶＣ " },
      { ...lines[0], rate: null },
      lines[3], lines[4], { ...lines[1], rate: null },
    ], new Map([["pvc", 0.45], ["塑料", 0.75], ["鐵", 0]]));
    expect(rows.map(row => row.rate)).toEqual([0.45, 0.75, 0, 6, null]);
  });
  it("requires both opt-in and a nonblank server key", () => {
    try {
      vi.stubEnv("RECYCLING_OCR_ENABLED", "true").stubEnv("OPENAI_API_KEY", " ");
      expect(visionConfigured()).toBe(false);
      vi.stubEnv("OPENAI_API_KEY", "test-key");
      expect(visionConfigured()).toBe(true);
      vi.stubEnv("RECYCLING_OCR_ENABLED", "false");
      expect(visionConfigured()).toBe(false);
    } finally { vi.unstubAllEnvs(); }
  });
  it.each([[401, "denied access", ""], [429, "usage limit", "rate_limit_exceeded"], [404, "model unavailable", "model_not_found"], [429, "No API credit", "credit_balance_exhausted"], [429, "No API credit", "insufficient_quota"]] as const)("reports provider status %i safely: %s", async (status, message, code) => {
    const request = vi.fn().mockResolvedValue({ ok: false, status, json: async () => ({ error: { code } }) });
    await expect(recognizeRecyclingImage("image", "key", "gpt-5-mini", request as typeof fetch)).rejects.toThrow(message);
  });
  it("accepts structured Chinese material rows and reproduces the example total", async () => {
    const request = vi.fn().mockResolvedValue({
      ok: true, json: async () => ({ status: "completed", output: [{ content: [{ type: "output_text", text: JSON.stringify({ lines, warnings: [] }) }] }] }),
    });
    const result = await recognizeRecyclingImage("data:image/png;base64,AAAA", "test-key", "gpt-5-mini", request as typeof fetch);
    expect(result.lines).toEqual(lines);
    expect(recyclingReport([{ lines }]).amountCents).toBe(25610);
    expect(JSON.parse(request.mock.calls[0][1].body)).toMatchObject({ store: false, text: { format: { strict: true } } });
  });
  it("preserves unreadable values and rejects invalid precision or negatives", () => {
    expect(recognitionResult.parse({ lines: [{ ...lines[0], rate: null }], warnings: ["Unreadable rate"] }).lines[0].rate).toBeNull();
    expect(recognitionResult.safeParse({ lines: [{ ...lines[0], rate: -1 }], warnings: [] }).success).toBe(false);
  });
  it("rejects incomplete responses", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "incomplete" }) });
    await expect(recognizeRecyclingImage("image", "key", "gpt-5-mini", request as typeof fetch)).rejects.toThrow("Recognition incomplete");
  });
});

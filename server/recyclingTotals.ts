export const materialKey = (name: string) => name.trim().normalize("NFKC").toLowerCase();

export type RecyclingLine = { material: string; grossKg: number; deductionKg: number; rate: number };

export function recyclingLineTotals(line: RecyclingLine) {
  const netGrams = Math.round(line.grossKg * 1000) - Math.round(line.deductionKg * 1000);
  const rateCents = Math.round(line.rate * 100);
  return { netGrams, amountCents: Math.round(netGrams * rateCents / 1000) };
}

export type DraftLine = { material: string; grossKg: number | null; deductionKg: number | null; rate: number | null };

export function recyclingPreview(lines: DraftLine[]) {
  let netGrams = 0, amountCents = 0;
  const rows = lines.map(({ material, grossKg, deductionKg, rate }) => {
    if (grossKg === null || deductionKg === null || grossKg < 0 || deductionKg < 0 || deductionKg > grossKg)
      return { netGrams: null, amountCents: null };
    const total = recyclingLineTotals({ material, grossKg, deductionKg, rate: rate ?? 0 });
    netGrams += total.netGrams;
    if (rate === null || rate < 0) return { netGrams: total.netGrams, amountCents: null };
    amountCents += total.amountCents;
    return total;
  });
  return { rows, netGrams, amountCents };
}

export function recyclingReport(records: readonly { lines: RecyclingLine[] }[]) {
  const materials = new Map<string, { material: string; netGrams: number; amountCents: number }>();
  let netGrams = 0, amountCents = 0;
  for (const record of records) for (const line of record.lines) {
    const key = materialKey(line.material);
    const total = recyclingLineTotals(line);
    netGrams += total.netGrams;
    amountCents += total.amountCents;
    const group = materials.get(key) || { material: line.material.trim(), netGrams: 0, amountCents: 0 };
    group.netGrams += total.netGrams;
    group.amountCents += total.amountCents;
    materials.set(key, group);
  }
  return { records: records.length, netGrams, amountCents, materials: [...materials.values()].sort((a,b) => a.material.localeCompare(b.material)) };
}

type WeightRecord = { centerId: string | null; station: string; lines: RecyclingLine[] };

export function filteredWeightReport(records: WeightRecord[], center = "", material = "") {
  const centers = new Map<string, string>();
  const materials = new Map<string, string>();
  const matches: WeightRecord[] = [];
  for (const record of records) {
    const key = record.centerId ?? "legacy:" + record.station;
    centers.set(key, record.station);
    const lines = record.lines.filter(line => {
      const name = materialKey(line.material);
      materials.set(name, line.material.trim());
      return !material || name === materialKey(material);
    });
    if ((!center || key === center) && lines.length) matches.push({ ...record, lines });
  }
  const options = (names: Map<string, string>) => [...names]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return { ...weightReport(matches), centers: options(centers), materials: options(materials) };
}

export function weightReport(records: WeightRecord[]) {
  const groups = new Map<string, { material: string; station: string; netGrams: number }>();
  let netGrams = 0;
  for (const { centerId, station, lines } of records) {
    for (const line of lines) {
      const key = JSON.stringify([centerId, station, materialKey(line.material)]);
      const group = groups.get(key) ?? { station, material: line.material.trim(), netGrams: 0 };
      const weight = recyclingLineTotals(line).netGrams;
      group.netGrams += weight;
      netGrams += weight;
      groups.set(key, group);
    }
  }
  const items = [...groups.values()]
    .sort((a, b) => b.netGrams - a.netGrams || a.material.localeCompare(b.material) || a.station.localeCompare(b.station))
    .map(item => ({ ...item, percent: netGrams ? 100 * item.netGrams / netGrams : 0 }));
  return { records: records.length, netGrams, items };
}

export function validRecyclingDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

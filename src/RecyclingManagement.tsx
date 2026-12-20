import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Camera, Plus, Trash2, ScanLine } from "lucide-react";
import { AudienceSidebar } from "./Audience";
import { useAuthorities, useMenuAccess } from "./menuAccess";
import { materialRequest, type Material } from "./materialApi";
import { materialKey, type weightReport, type filteredWeightReport } from "../server/recyclingTotals";
import "./weightReport.css";
import { recyclingReport, recyclingPreview, type DraftLine, type RecyclingLine } from "../server/recyclingTotals";
import "./recycling.css";
import "./materials.css";

type RecordRow = { id: string; recordDate: string; station: string; notes: string; lines: RecyclingLine[]; createdBy: { name: string } };
type Draft = { id?: string; recordDate: string; station: string; centerId?: string | null; notes: string; lines: DraftLine[]; image: string };
const completeLine = (line: DraftLine): line is RecyclingLine =>
  !!line.material.trim() && line.grossKg !== null && line.deductionKg !== null && line.rate !== null && line.deductionKg <= line.grossKg;
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const money = (cents: number) => `RM ${(cents / 100).toFixed(2)}`;
const kg = (grams: number) => (grams / 1000).toLocaleString(undefined, { maximumFractionDigits: 3 });
const blankLine = (): RecyclingLine => ({ material: "", grossKg: 0, deductionKg: 0, rate: 0 });
const blankDraft = (): Draft => ({ recordDate: today(), station: "", notes: "", lines: [blankLine()], image: "" });
function focusRecord(node: HTMLElement | null) {
  if (!node) return;
  node.focus({ preventScroll: true });
  node.scrollIntoView({ block: "center" });
}
async function api(url = "", options: RequestInit = {}) {
  const token = JSON.parse(localStorage.getItem("ln_session") || "null")?.token;
  const response = await fetch("/api/admin/recycling" + url, {
    ...options, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` },
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

const palette = ["#13876c", "#539bc8", "#8495ab", "#daa346", "#a28acb"];
type Slice = ReturnType<typeof weightReport>["items"][number] & { color: string; stop: string; angle: number };

function LabelledPie({ slices }: { slices: Slice[] }) {
  const root = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ points: string; color: string; x: number; y: number }[]>([]);
  useLayoutEffect(() => {
    const chart = root.current!, pie = disc.current!;
    const labels = chart.querySelectorAll<HTMLElement>("[data-slice]");
    const draw = () => {
      const bounds = chart.getBoundingClientRect();
      const circle = pie.getBoundingClientRect();
      const r = circle.width / 2;
      const cx = circle.left - bounds.left + r, cy = circle.top - bounds.top + r;
      setLines(Array.from(labels, label => {
        const { angle, color } = slices[Number(label.dataset.slice)];
        const side = angle <= Math.PI ? 1 : -1;
        const box = label.getBoundingClientRect();
        const x = cx + Math.sin(angle) * r;
        const y = cy - Math.cos(angle) * r;
        const endX = (side > 0 ? box.left : box.right) - bounds.left;
        const endY = box.top - bounds.top + box.height / 2;
        const elbow = cx + side * (r + 4);
        return { color, x, y, points: `${x},${y} ${elbow},${y} ${endX - side * 4},${endY} ${endX},${endY}` };
      }));
    };
    const observer = new ResizeObserver(draw);
    observer.observe(chart);
    observer.observe(pie);
    labels.forEach(label => observer.observe(label));
    draw();
    return () => observer.disconnect();
  }, [slices]);
  const legend = (right: boolean) => {
    const items = slices.map((slice, index) => ({ ...slice, index }))
      .filter(s => s.percent > 0 && (s.angle <= Math.PI) === right);
    if (!right) items.reverse();
    return <ul className={right ? "pieRight" : "pieLeft"}>{items.map(s =>
      <li key={s.index} data-slice={s.index}>
        <b>{s.material}</b>
        <span>{s.station}</span>
        <span>{kg(s.netGrams)} kg ({s.percent.toFixed(2)}%)</span>
      </li>)}</ul>;
  };
  return <div className="labelledPie" ref={root}>
    {legend(false)}
    <div ref={disc} aria-hidden="true" className="weightPie" style={{ background: `conic-gradient(${slices.map(s => s.stop).join(",")})` }} />
    {legend(true)}
    <svg aria-hidden="true">{lines.map(({ points, color, x, y }, i) =>
      <g key={i}><polyline points={points} stroke={color} strokeWidth="1.6" fill="none" />
        <circle cx={x} cy={y} r="3" fill={color} stroke="white" /></g>)}</svg>
  </div>;
}

function WeightChart({ report }: { report: ReturnType<typeof weightReport> | null }) {
  const [pie, setPie] = useState(false);
  if (!report) return <p>Loading report…</p>;
  let end = 0;
  const slices = report.items.map((item, index) => {
    const start = end;
    end += item.percent;
    const color = palette[index] ?? `hsl(${index * 137.508} 52% 48%)`;
    return { ...item, color, angle: (start + end) * Math.PI / 100, stop: `${color} ${start}% ${end}%` };
  });
  return <>
    <div className="recyclingTotals"><b>Records: {report.records}</b><b>Net weight: {kg(report.netGrams)} kg</b></div>
    <div className="weightControls">
      <strong>Material by recycle center</strong>
      <div role="group" aria-label="Chart type">
        <button type="button" aria-pressed={!pie} onClick={() => setPie(false)}>Bar chart</button>
        <button type="button" aria-pressed={pie} onClick={() => setPie(true)}>Pie chart</button>
      </div>
    </div>
    {!report.records ? <p>No records for this period.</p> :
      <div className="weightChart">
        {pie && (report.netGrams > 0
          ? <LabelledPie slices={slices} />
          : <p>No net weight to plot.</p>)}
        {(!pie || slices.some(s => !s.netGrams)) && <ul>{slices.filter(s => !pie || !s.netGrams).map(({ material, station, netGrams, percent, color }, index) =>
          <li key={index}>
            <div className="weightLabel">
              <span><i aria-hidden="true" style={{ background: color }} /><b>{material}</b> · {station}</span>
              <span>{kg(netGrams)} kg ({percent.toFixed(2)}%)</span>
            </div>
            {!pie && <div className="weightTrack" aria-hidden="true"><div style={{ width: percent + "%", background: color }} /></div>}
          </li>)}</ul>}
      </div>}
  </>;
}

export default function RecyclingManagement() {
  const allowed = useAuthorities("recycling");
  const materialAllowed = useAuthorities("settings_materials");
  const visible = useMenuAccess();
  const [materials, setMaterials] = useState<Material[] | null>(null);
  const known = new Map(materials?.map(item => [materialKey(item.name), item.name]));
  const addMaterial = async (name: string, rate: number | null) => {
    setSaving(true);
    setNotice("");
    try {
      const item = await materialRequest("POST", "", name.trim(), rate ?? 0);
      setMaterials(current => [...(current || []), item]);
      setNotice("Material added.");
    } catch (error) {
      setNotice((error as Error).message);
      await api("/materials").then(setMaterials).catch(() => {});
    } finally { setSaving(false); }
  };
  const [records, setRecords] = useState<RecordRow[]>([]);
  const [stations, setStations] = useState<{id: string; name: string}[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [readOnly, setReadOnly] = useState(false);
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [readingImage, setReadingImage] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [vision, setVision] = useState<boolean | null>(null);
  const [recognitionWarnings, setRecognitionWarnings] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [tab, setTab] = useState<"records" | "report">("records");
  const [returnId, setReturnId] = useState<string>();
  const closeEditor = (id?: string) => {
    setNotice("");
    setReturnId(id);
    if (id) setTab("records");
    setDraft(null);
  };
  const [period, setPeriod] = useState<"daily" | "monthly">("daily");
  const [reportDate, setReportDate] = useState(today);
  const [report, setReport] = useState<ReturnType<typeof filteredWeightReport> | null>(null);
  const [reportCenter, setReportCenter] = useState("");
  const [reportMaterial, setReportMaterial] = useState("");
  const load = async () => {
    setBusy(true);
    try { setRecords(await api()); }
    catch (error) { setNotice((error as Error).message); }
    finally { setBusy(false); }
  };
  useEffect(() => { void load(); }, []);
  useEffect(() => {
    api("/materials").then(setMaterials).catch(() => setNotice("Could not load materials."));
    api("/stations").then(setStations).catch(error => { setStations([]); setNotice(error.message); });
  }, []);
  useEffect(() => {
    api("/vision-status").then(data => setVision(data.configured)).catch(() => setVision(false));
  }, []);
  useEffect(() => {
    if (tab !== "report" || !allowed("view")) return;
    let active = true;
    setReport(null);
    const date = period === "monthly" ? reportDate.slice(0, 7) + "-01" : reportDate;
    const query = new URLSearchParams({ period, date, center: reportCenter, material: reportMaterial });
    api("/report?" + query)
      .then((data: ReturnType<typeof filteredWeightReport>) => {
        if (!active) return;
        if (reportCenter && !data.centers.some(c => c.value === reportCenter)) setReportCenter("");
        if (reportMaterial && !data.materials.some(m => m.value === reportMaterial)) setReportMaterial("");
        setReport(data);
      })
      .catch(error => { if (active) setNotice(error.message); });
    return () => { active = false; };
  }, [tab, period, reportDate, records, reportCenter, reportMaterial]);

  const open = async (id: string, readonly: boolean) => {
    setSaving(true); setNotice("");
    setRecognitionWarnings([]);
    try { setDraft(await api("/" + encodeURIComponent(id))); setReadOnly(readonly); }
    catch (error) { setNotice((error as Error).message); }
    finally { setSaving(false); }
  };
  const recognize = async (image: string) => {
    setRecognizing(true); setNotice(""); setRecognitionWarnings([]);
    try {
      const result = await api("/recognize", { method: "POST", body: JSON.stringify({ image }) }) as { lines: DraftLine[]; warnings: string[] };
      if (!result.lines.length) {
        setRecognitionWarnings(result.warnings);
        setNotice("No material rows recognized. Try a clearer image or enter values manually.");
        return;
      }
      setDraft(current => current?.image === image ? { ...current, lines: result.lines } : current);
      setRecognitionWarnings(result.warnings);
      setNotice("Material rows captured. Review every value against the ledger before saving.");
    } catch (error) { setNotice((error as Error).message); }
    finally { setRecognizing(false); }
  };
  const capture = (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5_000_000) {
      setNotice("Choose a JPEG, PNG or WebP image up to 5 MB."); return;
    }
    setReadingImage(true);
    const reader = new FileReader();
    const hasEntries = !!draft?.lines.some(line => line.material.trim() || line.grossKg || line.deductionKg || line.rate);
    reader.onload = () => {
      const image = String(reader.result);
      setDraft(current => current ? { ...current, image } : null);
      setReadingImage(false);
      setRecognitionWarnings([]);
      if (vision && allowed("new") && !hasEntries) void recognize(image);
    };
    reader.onerror = () => { setNotice("Could not read image"); setReadingImage(false); };
    reader.readAsDataURL(file);
  };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft || readOnly || saving || readingImage || recognizing) return;
    if (!draft.image) return setNotice("Capture or upload a ledger image.");
    if (draft.lines.some(line => !completeLine(line))) return setNotice("Complete every material value and ensure the deduction does not exceed gross weight.");
    setSaving(true); setNotice("");
    try {
      const { id, recordDate, centerId, notes, image } = draft;
      const lines = draft.lines.map(line => ({
        ...line, material: known.get(materialKey(line.material)) ?? line.material,
      }));
      const saved = await api(id ? "/" + encodeURIComponent(id) : "", { method: id ? "PATCH" : "POST", body: JSON.stringify({ recordDate, centerId, notes, lines, image }) });
      closeEditor(saved.id);
      setNotice("Recycling record saved");
      await load();
    } catch (error) { setNotice((error as Error).message); }
    finally { setSaving(false); }
  };
  const remove = async (id: string) => {
    if (!window.confirm("Delete this recycling record?")) return;
    setSaving(true);
    try { await api("/" + encodeURIComponent(id), { method: "DELETE" }); await load(); }
    catch (error) { setNotice((error as Error).message); }
    finally { setSaving(false); }
  };
  const changeLine = (index: number, change: Partial<DraftLine>) =>
    setDraft(current => current ? { ...current, lines: current.lines.map((line, i) => i === index ? { ...line, ...change } : line) } : null);
  const totals = recyclingPreview(draft?.lines ?? []);
  const locked = saving || readingImage || recognizing;
  const numericValue = (value: string) => value === "" ? null : Number(value);
  return <div className="dash audienceDash"><AudienceSidebar active="recycling" /><section className="content recyclingPage">
    <div className="top"><div><small>RECYCLING</small><h1>Recycling image capture</h1></div>
      {!draft && allowed("new") && <button className="new" disabled={locked} onClick={() => { setNotice(""); setReadOnly(false); setRecognitionWarnings([]); setDraft(blankDraft()); }}><Plus />New record</button>}</div>
    {!draft && <nav className="dailyBriefTabs" aria-label="Recycling sections">
      <button type="button" className={tab === "records" ? "active" : ""} onClick={() => setTab("records")}>Records</button>
      <button type="button" disabled={!allowed("view")} className={tab === "report" ? "active" : ""} onClick={() => { setReturnId(undefined); setTab("report"); }}>Reporting</button>
    </nav>}
    {notice && !draft && <p role="status">{notice}</p>}
    {draft && <form className="panel recyclingEditor" onSubmit={save}>
      <h2>{readOnly ? "View recycling record" : draft.id ? "Edit recycling record" : "New recycling record"}</h2>
      <fieldset disabled={readOnly || locked}>
        <div className="recyclingFields">
          <label>Record date<input type="date" required value={draft.recordDate} onChange={e => setDraft({ ...draft, recordDate: e.target.value })} /></label>
          <label>Recycling station
            {readOnly ? <span>{draft.station}</span> : <>
              <select required value={stations?.some(s => s.id === draft.centerId) ? draft.centerId! : ""}
                onChange={e => setDraft({ ...draft, centerId: e.target.value })}>
                <option value="">{!stations ? "Loading…" : stations.length ? "Select a recycling station" : "No recycle centers in your Harmony"}</option>
                {stations?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              {draft.station && !draft.centerId && <small>Previous station: {draft.station}</small>}
            </>}
          </label>
        </div>
        {!readOnly && <div className="recyclingFields">
          <label><Camera /> Capture ledger image<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => capture(e.target.files?.[0])} /></label>
          <label>Upload ledger image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => capture(e.target.files?.[0])} /></label>
        </div>}
        {!readOnly && allowed("new") && <p role="status">{vision === null ? "Checking automatic recognition…"
          : vision ? "Uploading a ledger with an empty material list sends the image to OpenAI for recognition."
          : "Automatic recognition is unavailable. Enter materials manually or ask the administrator to enable OpenAI Vision and configure the API key."}</p>}
        {draft.image && <img className="recyclingLedger" alt="Recycling ledger" src={draft.image} />}
        {!readOnly && vision && draft.image && allowed("new") && <button type="button" onClick={() => {
          if (draft.lines.some(line => line.material.trim() || line.grossKg || line.deductionKg || line.rate) && !window.confirm("Replace the material rows with newly recognized values?")) return;
          void recognize(draft.image);
        }}><ScanLine />Recognize material rows</button>}
        <h3>Materials ({draft.lines.filter(line => line.material.trim()).length})</h3>
        {notice && <p role="status">{notice}</p>}
        {recognizing && <p role="status">Recognizing ledger image…</p>}
        {!!recognitionWarnings.length && <ul className="recyclingWarnings">{recognitionWarnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul>}
        <p>Review the captured values against the ledger. Net weight and amount are calculated automatically.</p>
        {draft.lines.map((line, index) => <div className="recyclingLine" key={index}>
          <div>
            <label>Material
              {readOnly ? <span>{line.material}</span> :
                <select required value={known.get(materialKey(line.material)) ?? ""}
                  onChange={e => {
                    const selected = materials?.find(item => item.name === e.target.value);
                    if (selected) changeLine(index, { material: selected.name, rate: Number(selected.rate) });
                  }}>
                  <option value="" disabled>{!materials ? "Loading materials…" : materials.length ? "Select material" : "No materials available"}</option>
                  {materials?.map(item => <option key={item.id} value={item.name}>{item.name}</option>)}
                </select>}
            </label>
            {!readOnly && materials?.length === 0 && <small>Add names in Settings → Material.</small>}
            {!readOnly && materials && line.material.trim() && !known.has(materialKey(line.material)) &&
              <>
                <small>Not in material list: {line.material}</small>
                <button type="button" className="missingMaterial" disabled={!visible("settings_materials") || !materialAllowed("new")}
                  onClick={() => addMaterial(line.material, line.rate)}>Add Material</button>
              </>}
          </div>
          <label>Gross weight (kg)<input required type="number" min="0" max="100000" step=".001" value={line.grossKg ?? ""} onChange={e => changeLine(index, { grossKg: numericValue(e.target.value) })} /></label>
          <label>Deduction (kg)<input required type="number" min="0" max={line.grossKg ?? 100000} step=".001" value={line.deductionKg ?? ""} onChange={e => changeLine(index, { deductionKg: numericValue(e.target.value) })} /></label>
          <label>Rate (RM/kg)<input required type="number" min="0" max="10000" step=".01" value={line.rate ?? ""} onChange={e => changeLine(index, { rate: numericValue(e.target.value) })} /></label>
          <div><small>Net weight (kg)</small><b>{totals.rows[index].netGrams === null ? "—" : kg(totals.rows[index].netGrams!)}</b></div>
          <div><small>Amount</small><b>{totals.rows[index].amountCents === null ? "—" : money(totals.rows[index].amountCents!)}</b></div>
          {!readOnly && <button type="button" aria-label="Remove material" disabled={draft.lines.length === 1} onClick={() => setDraft({ ...draft, lines: draft.lines.filter((_, i) => i !== index) })}><Trash2 /></button>}
        </div>)}
        {!readOnly && <button type="button" disabled={draft.lines.length >= 100} onClick={() => setDraft({ ...draft, lines: [...draft.lines, blankLine()] })}>Add row</button>}
        <label>Notes<textarea maxLength={2000} value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} /></label>
      </fieldset>
      {draft.lines.some(line => !completeLine(line)) && <p role="status">Totals include available values only. Enter 0 if there is no deduction. Complete all rows before saving.</p>}
      <div className="recyclingTotals" aria-live="polite"><b>Total net weight: {kg(totals.netGrams)} kg</b><b>Total amount: {money(totals.amountCents)}</b></div>
      <div className="modalActions"><button type="button" disabled={locked} onClick={() => closeEditor(draft.id)}>{readOnly ? "Close" : "Cancel"}</button>{!readOnly && <button className="new" disabled={locked}>Save</button>}</div>
    </form>}
    {draft ? null : tab === "records" ? <div className="recyclingRecords">
      {busy ? <p>Loading records…</p> : !records.length ? <p>No recycling records yet.</p> : records.map(record => {
        const total = recyclingReport([record]);
        return <article className="panel recyclingRecord" key={record.id} tabIndex={-1}
          ref={returnId === record.id ? focusRecord : undefined}
          onBlur={() => { if (returnId === record.id) setReturnId(undefined); }}>
          <div><b>{record.recordDate} · {record.station}</b><small>{record.createdBy.name} · {kg(total.netGrams)} kg · {money(total.amountCents)}</small></div>
          <div className="recyclingActions">{allowed("view") && <button disabled={locked} onClick={() => open(record.id, true)}>View</button>}{allowed("edit") && <button disabled={locked} onClick={() => open(record.id, false)}>Edit</button>}{allowed("delete") && <button disabled={locked} onClick={() => remove(record.id)}>Delete</button>}</div></article>;
      })}
    </div> : <section className="panel recyclingEditor"><h2>Recycling report</h2>
      <div className="recyclingFields"><label>Report period<select value={period} onChange={e => setPeriod(e.target.value as "daily" | "monthly")}><option value="daily">Daily</option><option value="monthly">Monthly</option></select></label>
      <label>{period === "daily" ? "Date" : "Month"}<input type={period === "daily" ? "date" : "month"} value={period === "daily" ? reportDate : reportDate.slice(0, 7)} onChange={e => { if (e.target.value) setReportDate(period === "monthly" ? e.target.value + "-01" : e.target.value); }} /></label></div>
      <div className="recyclingFields">
        <label>Recycle Center<select disabled={!report} value={reportCenter} onChange={e => setReportCenter(e.target.value)}>
          <option value="">All centers</option>
          {report?.centers.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select></label>
        <label>Material<select disabled={!report} value={reportMaterial} onChange={e => setReportMaterial(e.target.value)}>
          <option value="">All materials</option>
          {report?.materials.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select></label>
      </div>
      <WeightChart report={report} />
    </section>}
  </section></div>;
}

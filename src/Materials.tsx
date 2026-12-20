import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { AudienceSidebar } from "./Audience";
import { useAuthorities } from "./menuAccess";
import { materialRequest, type Material } from "./materialApi";
import "./recycling.css";

export default function Materials() {
  const allowed = useAuthorities("settings_materials");
  const [items, setItems] = useState<Material[]>([]);
  const [draft, edit] = useState<Material | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    materialRequest().then(setItems).catch(e => setError(e.message)).finally(() => setBusy(false));
  }, []);
  async function change(item: Material, remove = false) {
    if (remove && !window.confirm("Delete this material? Saved records will keep their original names.")) return;
    setBusy(true);
    setError("");
    try {
      await materialRequest(remove ? "DELETE" : item.id ? "PATCH" : "POST", item.id, remove ? undefined : item.name, Number(item.rate));
      edit(null);
      setItems(await materialRequest());
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <div className="dash audienceDash"><AudienceSidebar active="settings" /><section className="content recyclingPage">
    <div className="top"><div><small>SETTINGS / MATERIAL</small><h1>Material</h1></div>
      {allowed("new") && <button className="new" disabled={busy || !!draft} onClick={() => edit({ id: "", name: "", rate: "0.00" })}>
        <Plus />Add Material</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    {draft && <form className="panel recyclingEditor" onSubmit={e => { e.preventDefault(); void change(draft); }}>
      <fieldset disabled={busy}>
        <div className="recyclingFields">
          <label>Name<input autoFocus required maxLength={80} value={draft.name} onChange={e => edit({ ...draft, name: e.target.value })} /></label>
          <label>Rate (RM/kg)<input type="number" required min="0" max="10000" step="0.01" value={draft.rate}
            onChange={e => edit({ ...draft, rate: e.target.value })}
            onBlur={e => { if (e.target.validity.valid) edit({ ...draft, rate: Number(draft.rate).toFixed(2) }); }} /></label>
        </div>
        <div className="modalActions"><button type="button" onClick={() => edit(null)}>Cancel</button><button className="new" disabled={!draft.name.trim()}>Save</button></div>
      </fieldset>
    </form>}
    <div className="recyclingRecords">
      {!busy && !error && !items.length && <p>No materials yet.</p>}
      {items.map(item => <article className="panel recyclingRecord" key={item.id}>
        <b>{item.name}</b><span>RM {Number(item.rate).toFixed(2)}/kg</span>
        <div className="recyclingActions">
          {allowed("edit") && <button disabled={busy || !!draft} onClick={() => edit({ ...item, rate: Number(item.rate).toFixed(2) })}>Edit</button>}
          {allowed("delete") && <button disabled={busy || !!draft} onClick={() => change(item, true)}>Delete</button>}
        </div>
      </article>)}
    </div>
  </section></div>;
}

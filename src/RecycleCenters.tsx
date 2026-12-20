import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { AudienceSidebar } from "./Audience";
import { useAuthorities } from "./menuAccess";
import "./recycling.css";

type Center = { id: string; name: string; harmonyGroupId: string };
type Directory = { centers: Center[]; harmonies: { id: string; name: string }[] };

async function request(path = "", method = "GET", body?: object) {
  const token = JSON.parse(localStorage.getItem("ln_session") || "null")?.token;
  const response = await fetch("/api/admin/recycle-centers" + path, {
    method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export default function RecycleCenters() {
  const allowed = useAuthorities("settings_recycle_centers");
  const [directory, setDirectory] = useState<Directory>();
  const [draft, edit] = useState<Center | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { request().then(setDirectory).catch(e => setError(e.message)); }, []);
  async function change(center: Center, remove = false) {
    if (remove && !window.confirm("Delete this recycle center? Saved records will retain the station name.")) return;
    setBusy(true);
    setError("");
    try {
      await request(center.id ? "/" + encodeURIComponent(center.id) : "", remove ? "DELETE" : center.id ? "PATCH" : "POST",
        remove ? undefined : { name: center.name, harmonyGroupId: center.harmonyGroupId });
      edit(null);
      setDirectory(await request());
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <div className="dash audienceDash"><AudienceSidebar active="settings" /><section className="content recyclingPage">
    <div className="top"><div><small>SETTINGS / RECYCLE CENTER</small><h1>Recycle Center</h1></div>
      {allowed("new") && directory && <button className="new" disabled={busy || !!draft || !directory.harmonies.length}
        onClick={() => edit({ id: "", name: "", harmonyGroupId: directory.harmonies.length === 1 ? directory.harmonies[0].id : "" })}>
        <Plus />New center</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    {directory && !directory.harmonies.length && <p>No Harmony available. Check your account assignment.</p>}
    {draft && <form className="panel recyclingEditor" onSubmit={e => { e.preventDefault(); void change(draft); }}>
      <h2>{draft.id ? "Edit recycle center" : "New recycle center"}</h2>
      <fieldset disabled={busy}>
        <div className="recyclingFields">
          <label>Name<input required maxLength={150} value={draft.name} onChange={e => edit({ ...draft, name: e.target.value })} /></label>
          <label>Harmony<select required value={draft.harmonyGroupId} onChange={e => edit({ ...draft, harmonyGroupId: e.target.value })}>
            <option value="">Select Harmony</option>
            {directory?.harmonies.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select></label>
        </div>
        <div className="modalActions"><button type="button" onClick={() => edit(null)}>Cancel</button><button className="new" disabled={!draft.name.trim()}>Save</button></div>
      </fieldset>
    </form>}
    <div className="recyclingRecords">
      {directory && !directory.centers.length && <p>No recycle centers yet.</p>}
      {directory?.centers.map(center => <article className="panel recyclingRecord" key={center.id}>
        <div><b>{center.name}</b><small>Harmony: {directory.harmonies.find(h => h.id === center.harmonyGroupId)?.name}</small></div>
        <div className="recyclingActions">
          {allowed("edit") && <button disabled={busy || !!draft} onClick={() => edit(center)}>Edit</button>}
          {allowed("delete") && <button disabled={busy || !!draft} onClick={() => change(center, true)}>Delete</button>}
        </div>
      </article>)}
    </div>
  </section></div>;
}

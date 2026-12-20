export type Material = { id: string; name: string; rate: string };

export async function materialRequest(method = "GET", id = "", name?: string, rate?: number) {
  const token = JSON.parse(localStorage.getItem("ln_session") || "null")?.token;
  const response = await fetch("/api/admin/materials" + (id ? "/" + encodeURIComponent(id) : ""), {
    method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: name === undefined ? undefined : JSON.stringify({ name, rate }),
  });
  if (response.status === 204) return;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Material request failed");
  return data;
}

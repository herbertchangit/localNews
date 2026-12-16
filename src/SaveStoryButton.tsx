import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";

export async function setStorySaved(token: string, articleId: string, saved: boolean) {
  const response = await fetch(`/api/me/saved-stories/${encodeURIComponent(articleId)}`, {
    method: saved ? "PUT" : "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 401) throw new Error("Sign in again to manage saved stories.");
  if (!response.ok) throw new Error("Could not update saved stories.");
}

export default function SaveStoryButton({ token, articleId, initiallySaved = false }: {
  token?: string;
  articleId: string;
  initiallySaved?: boolean;
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setSaved(initiallySaved);
    setError("");
  }, [articleId, initiallySaved, token]);
  if (!token) return null;

  const toggle = async () => {
    const next = !saved;
    setBusy(true);
    setError("");
    try {
      await setStorySaved(token, articleId, next);
      setSaved(next);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return <span>
    <button type="button" className="shareStoryButton" disabled={busy} onClick={toggle}>
      {saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
      {saved ? "Remove from My Private News" : "Save to My Private News"}
    </button>
    {error && <small role="alert">{error}</small>}
  </span>;
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AudienceSidebar } from "./Audience";
import { setStorySaved } from "./SaveStoryButton";

type SavedStory = {
  id: string;
  title: string;
  slug: string;
  storyDate: string | null;
  publishedAt: string | null;
  category: { name: string };
};

export default function MyPrivateNews({ token }: { token: string }) {
  const [stories, setStories] = useState<SavedStory[] | null>(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/me/saved-stories", {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    }).then(async response => {
      if (response.status === 401) throw new Error("Sign in again to manage saved stories.");
      if (!response.ok) throw new Error("Could not load saved stories.");
      const data = await response.json();
      if (!controller.signal.aborted) setStories(data);
    }).catch(error => {
      if (!controller.signal.aborted) setError(error.message);
    });
    return () => controller.abort();
  }, [token]);

  const remove = async (id: string) => {
    setRemoving(id);
    setError("");
    try {
      await setStorySaved(token, id, false);
      setStories(items => items?.filter(story => story.id !== id) ?? null);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setRemoving("");
    }
  };
  return <div className="dash audienceDash">
    <AudienceSidebar active="private-news" />
    <section className="content">
      <h1>My Private News</h1>
      <p>Stories you save here are visible only to you.</p>
      {error && <p role="alert">{error}</p>}
      {!stories && !error && <p role="status">Loading stories…</p>}
      {stories?.length === 0 && <p>No saved stories yet.</p>}
      {!!stories?.length && <ul className="savedNewsList">
        {stories.map(story => {
          const date = story.storyDate || story.publishedAt;
          return <li key={story.id} className="panel">
            <div>
              <Link to={`/stories/${story.slug}`}>{story.title}</Link>
              <small>{story.category.name}{date ? ` · ${new Date(date).toLocaleDateString()}` : ""}</small>
            </div>
            <button type="button" className="shareStoryButton" disabled={!!removing} onClick={() => remove(story.id)}>
              {removing === story.id ? "Removing…" : "Remove from My Private News"}
            </button>
          </li>;
        })}
      </ul>}
    </section>
  </div>;
}

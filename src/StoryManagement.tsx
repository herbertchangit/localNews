import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Camera,
  CheckCircle2,
  FileText,
  Globe2,
  GripVertical,
  Eye,
  EyeOff,
  ImagePlus,
  LayoutDashboard,
  Link2,
  LockKeyhole,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Star,
  Trash2,
  Users,
  Video,
  X,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
} from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import PhotoTags from "./PhotoTags";
import StoryMediaViewControls, { type StoryMediaViewMode } from "./StoryMediaViewControls";
import "./story-url-preview.css";
import "./story-media.css";
import "./story-preview.css";
import {
  firstHttpUrl,
  firstPhotoUrl,
  isVideoUrl,
  linkifyRichText,
  previewImageForUrl,
  richTextToPlainText,
} from "./richTextUtils";
import { openStoryComposer } from "./StoryComposer";
import { useAuthorities } from "./menuAccess";
import ListPagination from "./ListPagination";
import { STORY_PAGE_SIZE, pageCount, paginate } from "./pagination";
import {
  sortStories,
  type StorySort,
  type StorySortKey,
} from "./storySorting";

type Category = { id: string; name: string };
type RegistrationOption = { id: string; eventName: string; slug: string };
type StoryGroup = { id: string; name: string };
type StoryVisibility = "PUBLIC" | "PRIVATE" | "GROUP";
type StoryStatusFilter = "published" | "expired" | "both";
type StoryVisibilityFilter = "public" | "private" | "both";
type StoryPhoto = {
  id: string;
  url: string;
  caption: string | null;
  sortOrder: number;
  mediaType?: "IMAGE" | "VIDEO";
};
type EditablePhoto = StoryPhoto & {
  dataUrl?: string;
  removed?: boolean;
  originalCaption?: string;
};
type Story = {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  status: string;
  isHeadline: boolean;
  isPublic: boolean;
  visibility: StoryVisibility;
  visibilityGroupId?: string | null;
  visibilityGroup?: StoryGroup | null;
  imageUrl: string | null;
  photos: StoryPhoto[];
  updatedAt: string;
  author: { name: string };
  harmony: string | null;
  category: Category;
  categoryId: string;
  storyDate?: string | null;
  registrationFormId?: string | null;
};
type Session = { token: string; user: { name: string; role: string } };

const session = (): Session | null => {
  try {
    return JSON.parse(localStorage.getItem("ln_session") || "null");
  } catch {
    return null;
  }
};

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });

export default function StoryManagement() {
  const allowed = useAuthorities("stories");
  const nav = useNavigate();
  const current = session();
  const isAdmin = current?.user.role === "ADMIN";
  const isEditor = current?.user.role === "EDITOR";
  const maxMediaItems = 50;
  const [stories, setStories] = useState<Story[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [registrationForms, setRegistrationForms] = useState<RegistrationOption[]>([]);
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([]);
  const [canCreate, setCanCreate] = useState(false);
  const [editing, setEditing] = useState<Story | null>(null);
  const [photos, setPhotos] = useState<EditablePhoto[]>([]);
  const [draggedPhotoId, setDraggedPhotoId] = useState("");
  const [mediaView, setMediaView] = useState<StoryMediaViewMode>("tile");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] =
    useState<StoryStatusFilter>("published");
  const [visibilityFilter, setVisibilityFilter] =
    useState<StoryVisibilityFilter>("both");
  const [storySort, setStorySort] = useState<StorySort>({
    key: "storyDate",
    direction: "desc",
  });
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [headlineBusy, setHeadlineBusy] = useState("");
  const [verificationBusy, setVerificationBusy] = useState("");
  const [unpublishBusy, setUnpublishBusy] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [previewStory, setPreviewStory] = useState<Story | null>(null);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const editingRef = useRef<Story | null>(null);
  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${current?.token || ""}`,
    }),
    [current?.token],
  );

  const api = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...options.headers },
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error || "Request failed");
    return data;
  };

  const load = async () => {
    setBusy(true);
    try {
      const [items, options] = await Promise.all([
        api("/api/newsroom/articles"),
        api("/api/story-options"),
      ]);
      setStories(items);
      setCategories(options.categories);
      setRegistrationForms(options.registrationForms || []);
      setStoryGroups(options.storyGroups || []);
      setCanCreate(Boolean(options.canCreate));
    } catch (error: any) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load();
    const reload = () => load();
    window.addEventListener("localnews:story-created", reload);
    return () => window.removeEventListener("localnews:story-created", reload);
  }, []);

  useEffect(() => {
    if (!previewStory) return;
    const previousOverflow = document.body.style.overflow;
    const closePreview = (event: KeyboardEvent) =>
      event.key === "Escape" && setPreviewStory(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closePreview);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closePreview);
    };
  }, [previewStory]);

  const open = (story: Story) => {
    editingRef.current = {
      ...story,
      storyDate: story.storyDate?.slice(0, 10) || null,
    };
    setEditing(editingRef.current);
    setPhotos(
      (story.photos || []).map((photo) => ({
        ...photo,
        originalCaption: photo.caption || "",
      })),
    );
  };

  const updateEditing = (changes: Partial<Story>) => {
    if (!editingRef.current) return;
    editingRef.current = { ...editingRef.current, ...changes };
    setEditing(editingRef.current);
  };

  const closeEditor = () => {
    editingRef.current = null;
    setEditing(null);
  };

  const selectPhotos = async (files?: FileList | null) => {
    if (!files?.length) return;
    const incoming = Array.from(files);
    const activeCount = photos.filter((photo) => !photo.removed).length;
    if (activeCount + incoming.length > maxMediaItems)
      return setNotice(
        `A story can have up to ${maxMediaItems} photos or videos / 每篇新聞最多可有 ${maxMediaItems} 個照片或影片`,
      );
    for (const file of incoming) {
      const isImage = /^image\/(png|jpeg|webp)$/.test(file.type);
      const isVideo = /^video\/(mp4|webm|quicktime)$/.test(file.type);
      if (!isImage && !isVideo)
        return setNotice(
          "Use PNG, JPEG, WebP, MP4, WebM or MOV files / 請使用支援的照片或影片格式",
        );
      if (isImage && file.size > 5 * 1024 * 1024)
        return setNotice(
          "Each photo must be 5 MB or smaller / 每張照片不得超過 5 MB",
        );
      if (isVideo && file.size > 25 * 1024 * 1024)
        return setNotice(
          "Each video must be 25 MB or smaller / 每個影片不得超過 25 MB",
        );
    }
    const additions = await Promise.all(
      incoming.map(
        async (file, index): Promise<EditablePhoto> => ({
          id: `new-${crypto.randomUUID()}`,
          url: "",
          dataUrl: await fileToDataUrl(file),
          caption: "",
          sortOrder: activeCount + index,
          originalCaption: "",
          mediaType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
        }),
      ),
    );
    setPhotos((items) => [...items, ...additions]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const reorderMedia = (sourceId: string, targetId: string) => {
    if (!sourceId || sourceId === targetId) return;
    setPhotos((items) => {
      const active = items.filter((item) => !item.removed);
      const sourceIndex = active.findIndex((item) => item.id === sourceId);
      const targetIndex = active.findIndex((item) => item.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return items;
      const [moved] = active.splice(sourceIndex, 1);
      active.splice(targetIndex, 0, moved);
      const queue = [...active];
      return items.map((item) => (item.removed ? item : queue.shift()!));
    });
  };

  const moveMedia = (id: string, direction: -1 | 1) => {
    const active = photos.filter((item) => !item.removed);
    const index = active.findIndex((item) => item.id === id);
    const target = active[index + direction];
    if (target) reorderMedia(id, target.id);
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const draft = editingRef.current;
    if (!draft) return;
    const form = event.currentTarget as HTMLFormElement;
    const currentEditorHtml = (fieldName: string, fallback: string) =>
      form.querySelector<HTMLElement>(`[data-rich-text-field="${fieldName}"]`)
        ?.innerHTML || fallback;
    const excerpt = linkifyRichText(
      currentEditorHtml("excerpt", draft.excerpt),
    );
    const content = linkifyRichText(
      currentEditorHtml("content", draft.content),
    );
    if (richTextToPlainText(excerpt).length < 10)
      return setNotice("Summary must contain at least 10 characters.");
    if (richTextToPlainText(excerpt).length > 600)
      return setNotice("Summary must contain no more than 600 characters.");
    if (richTextToPlainText(content).length < 20)
      return setNotice("Story content must contain at least 20 characters.");
    setSaving(true);
    try {
      let updated = await api(`/api/newsroom/articles/${draft.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: draft.title,
          excerpt,
          content,
          categoryId: draft.categoryId,
          storyDate: draft.storyDate || null,
          registrationFormId: draft.registrationFormId || null,
          visibility: draft.visibility,
          visibilityGroupId: draft.visibility === "GROUP" ? draft.visibilityGroupId || null : null,
        }),
      });
      const activeMedia = photos.filter((photo) => !photo.removed);
      const savedIds = new Map(
        photos
          .filter((photo) => !photo.id.startsWith("new-"))
          .map((photo) => [photo.id, photo.id]),
      );
      for (const photo of photos) {
        if (photo.removed && !photo.id.startsWith("new-")) {
          updated = await api(
            `/api/newsroom/articles/${draft.id}/photos/${photo.id}`,
            { method: "DELETE" },
          );
        } else if (
          !photo.removed &&
          !photo.id.startsWith("new-") &&
          (photo.caption || "") !== (photo.originalCaption || "")
        ) {
          updated = await api(
            `/api/newsroom/articles/${draft.id}/photos/${photo.id}`,
            {
              method: "PATCH",
              body: JSON.stringify({ caption: photo.caption || "" }),
            },
          );
        }
      }
      for (const photo of activeMedia) {
        if (photo.id.startsWith("new-")) {
          const previousIds = new Set(
            (updated.photos || []).map((item: StoryPhoto) => item.id),
          );
          updated = await api(`/api/newsroom/articles/${draft.id}/photos`, {
            method: "POST",
            body: JSON.stringify({
              dataUrl: photo.dataUrl,
              caption: photo.caption || "",
            }),
          });
          const created = (updated.photos || []).find(
            (item: StoryPhoto) => !previousIds.has(item.id),
          );
          if (!created) throw new Error("Could not identify uploaded story media");
          savedIds.set(photo.id, created.id);
        }
      }
      const photoIds = activeMedia.map((photo) => savedIds.get(photo.id));
      if (photoIds.some((id) => !id))
        throw new Error("Could not save the story media sequence");
      updated = await api(`/api/newsroom/articles/${draft.id}/photos`, {
        method: "PUT",
        body: JSON.stringify({ photoIds }),
      });
      setStories((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
      closeEditor();
      setNotice(
        isAdmin || isEditor
          ? "Story and photo gallery updated / 新聞及相簿已更新"
          : "Story updated and returned for review / 新聞已更新並送交審核",
      );
    } catch (error: any) {
      setNotice(error.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleHeadline = async (story: Story) => {
    setHeadlineBusy(story.id);
    try {
      const updated = await api(`/api/articles/${story.id}/headline`, {
        method: "PATCH",
        body: JSON.stringify({ isHeadline: !story.isHeadline }),
      });
      setStories((items) =>
        items.map((item) =>
          item.id === updated.id
            ? updated
            : updated.isHeadline
              ? { ...item, isHeadline: false }
              : item,
        ),
      );
      setNotice(
        updated.isHeadline
          ? "Story selected as headline / 新聞已設為頭條"
          : "Story removed from headline / 新聞已從頭條移除",
      );
    } catch (error: any) {
      setNotice(error.message);
    } finally {
      setHeadlineBusy("");
    }
  };

  const unpublish = async (story: Story) => {
    if (
      !window.confirm(
        "Unpublish this story? It will be removed from public news. / 取消發布此新聞？它將從公開新聞中移除。",
      )
    )
      return;
    setUnpublishBusy(story.id);
    try {
      const updated = await api(`/api/articles/${story.id}/unpublish`, {
        method: "PATCH",
      });
      setStories((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice(
        "Story unpublished and returned to draft / 新聞已取消發布並轉回草稿",
      );
    } catch (error: any) {
      setNotice(error.message);
    } finally {
      setUnpublishBusy("");
    }
  };

  const verify = async (story: Story, status: "PUBLISHED" | "REVISION") => {
    setVerificationBusy(story.id);
    try {
      const updated = await api(`/api/articles/${story.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setStories((items) =>
        items.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
      setNotice(
        status === "PUBLISHED"
          ? "Story verified and published / 新聞已審核並發布"
          : "Revision requested / 已要求修改",
      );
    } catch (error: any) {
      setNotice(error.message || "Could not update story");
    } finally {
      setVerificationBusy("");
    }
  };

  const republish = async (story: Story) => {
    setVerificationBusy(story.id);
    try {
      const updated = await api(`/api/articles/${story.id}/republish`, {
        method: "PATCH",
      });
      setStories((items) =>
        items.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
      setNotice("Story republished for another 7 days / 新聞已重新發布七天");
    } catch (error: any) {
      setNotice(error.message || "Could not republish story");
    } finally {
      setVerificationBusy("");
    }
  };

  const deleteStory = async (story: Story) => {
    if (
      !window.confirm(
        `Delete "${story.title}" permanently? This cannot be undone. / 永久刪除此新聞？此操作無法復原。`,
      )
    )
      return;
    setDeletingId(story.id);
    try {
      await api(`/api/newsroom/articles/${story.id}`, { method: "DELETE" });
      setStories((items) => items.filter((item) => item.id !== story.id));
      if (previewStory?.id === story.id) setPreviewStory(null);
      setNotice("Story deleted permanently / 新聞已永久刪除");
    } catch (error: any) {
      setNotice(error.message);
    } finally {
      setDeletingId("");
    }
  };

  const roleLabel =
    current?.user.role === "VOLUNTEER" ? "Reporter / 記者" : current?.user.role;
  const initials = current?.user.name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
  const activePhotos = photos.filter((photo) => !photo.removed);
  const editingContentUrl = editing ? firstHttpUrl(editing.content) : null;
  const editingContentPreviewUrl = editingContentUrl
    ? previewImageForUrl(editingContentUrl)
    : null;
  const filteredStories = useMemo(() => {
    const search = searchTerm.trim().toLocaleLowerCase();
    const matchingStories = stories.filter((story) => {
      const expired = story.status === "ARCHIVED";
      if (statusFilter === "published" && expired) return false;
      if (statusFilter === "expired" && !expired) return false;
      const isPublic = story.visibility === "PUBLIC";
      if (visibilityFilter === "public" && !isPublic) return false;
      if (visibilityFilter === "private" && isPublic) return false;
      if (!search) return true;
      return [
        story.title,
        story.author.name,
        story.category.name,
        story.harmony || "",
      ].some((value) => value.toLocaleLowerCase().includes(search));
    });
    return sortStories(matchingStories, storySort);
  }, [searchTerm, statusFilter, stories, storySort, visibilityFilter]);

  const totalPages = pageCount(filteredStories.length, STORY_PAGE_SIZE);
  const currentPage = Math.min(page, totalPages);
  const pageStories = paginate(filteredStories, currentPage, STORY_PAGE_SIZE);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const toggleStorySort = (key: StorySortKey) => {
    setPage(1);
    setStorySort((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };
  const storySortAria = (key: StorySortKey) => {
    const active = storySort.key === key;
    return active
      ? storySort.direction === "asc"
        ? "ascending"
        : "descending"
      : "none";
  };
  const storySortIcon = (key: StorySortKey) =>
    storySort.key !== key ? (
      <ArrowUpDown />
    ) : storySort.direction === "asc" ? (
      <ArrowUp />
    ) : (
      <ArrowDown />
    );

  return (
    <div className="dash">
      <aside>
        <Link to="/" className="brand light">
          <span>LN</span>
          <div>
            LOCAL NEWS<small>NEWSROOM OS</small>
          </div>
        </Link>
        <div className="workspace">
          <small>WORKSPACE</small>
          <b>Central News Desk</b>
        </div>
        <button onClick={() => nav("/newsroom")}>
          <LayoutDashboard />
          Overview
        </button>
        <button className="active">
          <FileText />
          Stories<em>{stories.length}</em>
        </button>
        {isAdmin && (
          <button>
            <Users />
            People
          </button>
        )}
        {isAdmin && (
          <button>
            <BarChart3 />
            Analytics
          </button>
        )}
        <button onClick={() => !isAdmin && nav("/newsroom/settings")}>
          <Settings />
          Settings
        </button>
        <div className="profile">
          <div>{initials}</div>
          <span>
            <b>{current?.user.name}</b>
            <small>{roleLabel}</small>
          </span>
        </div>
      </aside>
      <section className="content storyManagement">
        <div className="top">
          <div className="storyManagementHeading">
            <small>NEWSROOM / STORIES /</small>
            <h1>Stories and verification / 新聞管理及審核</h1>
          </div>
          {canCreate && allowed("new") && (
            <button className="new" onClick={openStoryComposer}>
              <Plus />
              New story
            </button>
          )}
        </div>
        {notice && (
          <div className="toast">
            {notice}
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}
        <section className="storyFilters" aria-label="Story filters">
          <label className="storySearchField">
            <span>Search stories / 搜尋新聞</span>
            <div>
              <Search />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => { setSearchTerm(event.target.value); setPage(1); }}
                placeholder="Title, author, category or Harmony"
              />
            </div>
          </label>
          <fieldset>
            <legend>Status / 狀態</legend>
            <div className="storyFilterOptions">
              {([
                ["published", "Published"],
                ["expired", "Expired"],
                ["both", "Both"],
              ] as const).map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="story-status-filter"
                    value={value}
                    checked={statusFilter === value}
                    onChange={() => { setStatusFilter(value); setPage(1); }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Visibility / 可見性</legend>
            <div className="storyFilterOptions">
              {([
                ["public", "Public"],
                ["private", "Private"],
                ["both", "Both"],
              ] as const).map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="story-visibility-filter"
                    value={value}
                    checked={visibilityFilter === value}
                    onChange={() => { setVisibilityFilter(value); setPage(1); }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </section>
        <div className="panel storyManagerPanel">
          <div className="storyManagerHeader">
            <span>Photos / 照片</span>
            <span className="storySortableHeader" role="columnheader" aria-sort={storySortAria("story")}>
              <button type="button" onClick={() => toggleStorySort("story")}>
                Story / 新聞{storySortIcon("story")}
              </button>
            </span>
            <span className="storySortableHeader" role="columnheader" aria-sort={storySortAria("status")}>
              <button type="button" onClick={() => toggleStorySort("status")}>
                Status / 狀態{storySortIcon("status")}
              </button>
            </span>
            <span className="storySortableHeader" role="columnheader" aria-sort={storySortAria("storyDate")}>
              <button type="button" onClick={() => toggleStorySort("storyDate")}>
                Story Date / 新聞日期{storySortIcon("storyDate")}
              </button>
            </span>
            <span>Updated / 更新</span>
            <span>Action / 操作</span>
          </div>
          {busy && (
            <div className="editorialEmpty">
              Loading stories… / 正在載入新聞…
            </div>
          )}
          {!busy && !filteredStories.length && (
            <div className="editorialEmpty">
              No stories match the selected filters. / 沒有符合篩選條件的新聞。
            </div>
          )}
          {!busy &&
            pageStories.map((story) => {
              const contentUrl = firstHttpUrl(story.content);
              const contentPreviewUrl = contentUrl
                ? previewImageForUrl(contentUrl)
                : null;
              const galleryImage = firstPhotoUrl(story.photos);
              const lead = galleryImage || story.imageUrl || contentPreviewUrl;
              const usesContentUrl = Boolean(
                contentPreviewUrl && !galleryImage && !story.imageUrl,
              );
              return (
                <div className="storyManagerRow" key={story.id}>
                  <div
                    className={`storyPhoto ${lead ? "hasPhoto" : ""} ${usesContentUrl ? "contentUrlPhoto" : ""}`}
                    style={
                      lead ? { backgroundImage: `url(${lead})` } : undefined
                    }
                    title={
                      usesContentUrl
                        ? "Preview from the first URL in story content"
                        : undefined
                    }
                  >
                    {!lead && <Camera />}
                    {usesContentUrl && <Link2 />}
                    <span>{story.photos?.length || 0}</span>
                  </div>
                  <div className="storyManagerTitle">
                    <b>{story.title}</b>
                    <small>
                      <strong>{story.harmony || "Unassigned / 未分配"}</strong>
                      {` · ${story.author.name} · ${story.category.name}`}
                    </small>
                  </div>
                  <div className="storyStatus">
                    <span className={`status ${story.status.toLowerCase()}`}>
                      {story.status === "ARCHIVED" ? "EXPIRED" : story.status}
                    </span>
                    <span
                      className={`storyVisibilityBadge ${story.visibility.toLowerCase()}`}
                    >
                      {story.visibility === "PUBLIC" ? <Globe2 /> : story.visibility === "GROUP" ? <Users /> : <LockKeyhole />}
                      {story.visibility === "GROUP" ? `Group: ${story.visibilityGroup?.name || "Unassigned"}` : story.visibility === "PRIVATE" ? "Private" : "Public"}
                    </span>
                    {story.isHeadline && (
                      <span className="headlineBadge">
                        <Star />
                        Headline / 頭條
                      </span>
                    )}
                  </div>
                  <time className="storyDate">
                    {story.storyDate
                      ? new Date(story.storyDate).toLocaleDateString()
                      : "—"}
                  </time>
                  <time className="storyUpdatedDate">
                    {new Date(story.updatedAt).toLocaleDateString()}
                  </time>
                  <div className="storyActions">
                    {allowed("view") && <button
                      type="button"
                      className="storyPreviewButton"
                      title="Preview"
                      aria-label={`Preview ${story.title}`}
                      onClick={() => setPreviewStory(story)}
                    >
                      <Eye />
                      <span>Preview</span>
                    </button>}
                    {allowed("edit") && <button
                      className="storyEditButton"
                      title="Edit"
                      aria-label={`Edit ${story.title}`}
                      onClick={() => open(story)}
                    >
                      <Pencil />
                      <span>Edit</span>
                    </button>}
                    {allowed("publish") && story.status === "ARCHIVED" && (
                      <button
                        className="storyVerifyButton"
                        title="Republish for 7 days"
                        aria-label={`Republish ${story.title}`}
                        disabled={verificationBusy === story.id}
                        onClick={() => republish(story)}
                      >
                        <RefreshCw />
                        <span>Republish</span>
                      </button>
                    )}
                    {allowed("publish") &&
                      story.status !== "PUBLISHED" &&
                      story.status !== "ARCHIVED" && (
                        <>
                          {allowed("publish") && <button
                            className="storyVerifyButton"
                            title="Verify and publish"
                            aria-label={`Verify and publish ${story.title}`}
                            disabled={verificationBusy === story.id}
                            onClick={() => verify(story, "PUBLISHED")}
                          >
                            <CheckCircle2 />
                            <span>Verify & publish</span>
                          </button>}
                          {allowed("edit") && <button
                            className="storyRevisionButton"
                            title="Request revision"
                            aria-label={`Request revision for ${story.title}`}
                            disabled={
                              verificationBusy === story.id ||
                              story.status === "REVISION"
                            }
                            onClick={() => verify(story, "REVISION")}
                          >
                            <XCircle />
                            <span>Request revision</span>
                          </button>}
                        </>
                      )}
                    {allowed("publish") &&
                      story.status === "PUBLISHED" &&
                      (story.isPublic || story.isHeadline) && (
                        <button
                          className={`headlineButton ${story.isHeadline ? "active" : ""}`}
                          title={
                            story.isHeadline
                              ? "Remove headline"
                              : "Set as headline"
                          }
                          aria-label={`${story.isHeadline ? "Remove headline from" : "Set as headline"} ${story.title}`}
                          disabled={headlineBusy === story.id}
                          onClick={() => toggleHeadline(story)}
                        >
                          <Star />
                          <span>
                            {story.isHeadline
                              ? "Remove headline"
                              : "Set as headline"}
                          </span>
                        </button>
                      )}
                    {allowed("unpublish") && story.status === "PUBLISHED" && (
                      <button
                        className="unpublishButton"
                        title="Unpublish"
                        aria-label={`Unpublish ${story.title}`}
                        disabled={unpublishBusy === story.id}
                        onClick={() => unpublish(story)}
                      >
                        <EyeOff />
                        <span>Unpublish</span>
                      </button>
                    )}
                    {allowed("delete") && (
                      <button
                        type="button"
                        className="deleteStoryButton"
                        title="Delete"
                        aria-label={`Delete ${story.title}`}
                        disabled={deletingId === story.id}
                        onClick={() => deleteStory(story)}
                      >
                        <Trash2 />
                        <span>
                          {deletingId === story.id ? "Deleting…" : "Delete"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          {!busy && <ListPagination label="Stories pages" page={currentPage} totalPages={totalPages} onChange={setPage} />}
        </div>
      </section>
      {previewStory && (
        <div
          className="storyManagementPreviewBackdrop"
          role="presentation"
          onMouseDown={(event) =>
            event.target === event.currentTarget && setPreviewStory(null)
          }
        >
          <section
            className="storyManagementPreviewDialog"
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewStory.title}`}
          >
            <header>
              <div>
                <small>STORY PREVIEW / 新聞預覽</small>
                <b>{previewStory.title}</b>
              </div>
              <button
                type="button"
                onClick={() => setPreviewStory(null)}
                aria-label="Close preview"
              >
                <X />
              </button>
            </header>
            <iframe
              src={`/newsroom/stories/${previewStory.id}/preview`}
              title={`Preview ${previewStory.title}`}
            />
          </section>
        </div>
      )}
      {editing && (
        <div className="modalBackdrop storyEditorBackdrop" onMouseDown={closeEditor}>
          <form
            className="userModal storyEditorModal"
            onSubmit={save}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modalHead">
              <div>
                <small>EDIT STORY · 編輯新聞</small>
                <h2>{editing.title}</h2>
              </div>
              <button type="button" onClick={closeEditor}>
                <X />
              </button>
            </div>
            <section className="storyGalleryEditor">
              <div className="storyGalleryHeading">
                <div>
                  <b>
                    Story photos, videos and captions / 新聞照片、影片及說明
                  </b>
                  <p>
                    Up to {maxMediaItems} items · photos 5 MB · videos 25 MB
                  </p>
                  <p className="storyMediaOrderHint">
                    <GripVertical /> Drag media to change its sequence. The first photo is used as the story-board thumbnail.
                  </p>
                </div>
                <div className="storyMediaToolbar">
                  <StoryMediaViewControls value={mediaView} onChange={setMediaView} />
                  <button
                    className="storyMediaAddButton"
                    type="button"
                    disabled={saving || activePhotos.length >= maxMediaItems}
                    onClick={() => fileRef.current?.click()}
                  >
                    <ImagePlus />
                    Add media / 新增媒體
                  </button>
                </div>
              </div>
              <input
                ref={fileRef}
                hidden
                multiple
                type="file"
                accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,.mov"
                onChange={(event) => selectPhotos(event.target.files)}
              />
              {!activePhotos.length && editingContentUrl && (
                <div className="contentUrlPreview">
                  <div
                    className={
                      editingContentPreviewUrl ? "hasPreviewImage" : ""
                    }
                    style={
                      editingContentPreviewUrl
                        ? {
                            backgroundImage: `url(${editingContentPreviewUrl})`,
                          }
                        : undefined
                    }
                  >
                    <Link2 />
                  </div>
                  <span>
                    <b>Preview from story content / 內容連結預覽</b>
                    <a
                      href={editingContentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {editingContentUrl}
                    </a>
                  </span>
                </div>
              )}
              {!activePhotos.length && !editingContentUrl && (
                <div className="emptyPhotoGallery">
                  <ImagePlus />
                  <span>No photos or videos yet / 尚未有照片或影片</span>
                </div>
              )}
              <div className={`storyGalleryGrid mediaView-${mediaView}`}>
                {activePhotos.map((photo, index) => (
                  <div
                    className={`storyGalleryItem ${draggedPhotoId === photo.id ? "dragging" : ""}`}
                    key={photo.id}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      reorderMedia(
                        event.dataTransfer.getData("text/plain") || draggedPhotoId,
                        photo.id,
                      );
                      setDraggedPhotoId("");
                    }}
                  >
                    <div className="storyMediaOrderControls">
                      <button
                        type="button"
                        className="storyMediaDragHandle"
                        draggable={!saving}
                        title="Drag to reorder"
                        aria-label={`Drag item ${index + 1} to change its sequence`}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", photo.id);
                          setDraggedPhotoId(photo.id);
                        }}
                        onDragEnd={() => setDraggedPhotoId("")}
                      >
                        <GripVertical />
                        Drag
                      </button>
                      <span>
                        <button
                          type="button"
                          disabled={index === 0 || saving}
                          onClick={() => moveMedia(photo.id, -1)}
                          aria-label={`Move item ${index + 1} earlier`}
                        >
                          <ChevronLeft />
                        </button>
                        <button
                          type="button"
                          disabled={index === activePhotos.length - 1 || saving}
                          onClick={() => moveMedia(photo.id, 1)}
                          aria-label={`Move item ${index + 1} later`}
                        >
                          <ChevronRight />
                        </button>
                      </span>
                    </div>
                    {photo.mediaType === "VIDEO" || isVideoUrl(photo.url) ? (
                      <div className="storyVideoPreview">
                        <video
                          src={photo.dataUrl || photo.url}
                          controls
                          preload="metadata"
                        />
                        <span>{index + 1}</span>
                        <Video />
                      </div>
                    ) : (
                      <div
                        className="storyFullPhotoPreview"
                        style={{
                          backgroundImage: "none",
                        }}
                      >
                        <img src={photo.dataUrl || photo.url} alt={photo.caption || `Story photo ${index + 1}`} />
                        <span>{index + 1}</span>
                      </div>
                    )}
                    <label>
                      Caption / 媒體說明
                      <textarea
                        maxLength={240}
                        rows={2}
                        placeholder="Describe this photo or video / 說明這個照片或影片"
                        value={photo.caption || ""}
                        onChange={(event) =>
                          setPhotos((items) =>
                            items.map((item) =>
                              item.id === photo.id
                                ? { ...item, caption: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    {!photo.dataUrl && !isVideoUrl(photo.url) && <PhotoTags articleId={editing.id} photoId={photo.id} />}
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((items) =>
                          items.map((item) =>
                            item.id === photo.id
                              ? { ...item, removed: true }
                              : item,
                          ),
                        )
                      }
                    >
                      <Trash2 />
                      Remove / 移除
                    </button>
                  </div>
                ))}
              </div>
              <div className="storyGalleryFooter">
                <StoryMediaViewControls value={mediaView} onChange={setMediaView} />
                <button
                  className="storyMediaAddButton"
                  type="button"
                  disabled={saving || activePhotos.length >= maxMediaItems}
                  onClick={() => fileRef.current?.click()}
                >
                  <ImagePlus />
                  Add media / 新增媒體
                </button>
              </div>
            </section>
            <label>
              Story title / 新聞標題
              <input
                required
                minLength={8}
                maxLength={180}
                value={editing.title}
                onChange={(event) =>
                  updateEditing({ title: event.target.value })
                }
              />
            </label>
            <label>
              News category / 新聞類別
              <select
                value={editing.categoryId}
                onChange={(event) =>
                  updateEditing({ categoryId: event.target.value })
                }
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Harmony / 和氣
              <input readOnly value={editing.harmony || "Unassigned / 未分配"} />
              <small>Assigned from the story creator / 根據新聞建立者指派</small>
            </label>
            <label>
              Story / event date / 新聞或活動日期
              <input
                type="date"
                value={editing.storyDate || ""}
                onChange={(event) =>
                  updateEditing({ storyDate: event.target.value || null })
                }
              />
            </label>
            <label>
              Link to open registration / 連結開放報名
              <select
                value={editing.registrationFormId || ""}
                onChange={(event) =>
                  updateEditing({ registrationFormId: event.target.value || null })
                }
              >
                <option value="">No linked registration / 不連結報名</option>
                {registrationForms.map((registration) => (
                  <option key={registration.id} value={registration.id}>
                    {registration.eventName}
                  </option>
                ))}
              </select>
            </label>
            <div className="storyVisibilityFields">
              <label>
                Story visibility / 新聞可見範圍
                <select
                  value={editing.visibility}
                  onChange={(event) => updateEditing({
                    visibility: event.target.value as StoryVisibility,
                    visibilityGroupId: event.target.value === "GROUP" ? editing.visibilityGroupId : null,
                  })}
                >
                  <option value="PUBLIC">Public — everyone</option>
                  <option value="PRIVATE">Private — Volunteers only</option>
                  <option value="GROUP">Group — selected group members</option>
                </select>
              </label>
              {editing.visibility === "GROUP" && (
                <label>
                  Group / 群組
                  <select
                    required
                    value={editing.visibilityGroupId || ""}
                    onChange={(event) => updateEditing({ visibilityGroupId: event.target.value || null })}
                  >
                    <option value="">Select a group from your Harmony</option>
                    {storyGroups.map((group) => (
                      <option key={group.id} value={group.id}>{group.name}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <div className="storyRichTextField">
              <span>Summary / 摘要</span>
              <RichTextEditor
                compact
                fieldName="excerpt"
                label="Summary / 摘要"
                placeholder="Write a short story summary…"
                minLength={10}
                maxLength={600}
                value={editing.excerpt}
                onChange={(excerpt) => updateEditing({ excerpt })}
              />
            </div>
            <div className="storyRichTextField">
              <span>Story content / 新聞內容</span>
              <RichTextEditor
                fieldName="content"
                label="Story content / 新聞內容"
                placeholder="Write the full story…"
                minLength={20}
                value={editing.content}
                onChange={(content) => updateEditing({ content })}
              />
            </div>
            <div className="modalActions">
              <button type="button" onClick={closeEditor}>
                Cancel / 取消
              </button>
              <button className="new" disabled={saving}>
                <Save />
                {saving ? "Saving…" : "Save changes / 儲存變更"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

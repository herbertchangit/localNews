import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import { reorderStoryMedia } from "./storyMediaOrder";
import StoryMediaViewControls, { type StoryMediaViewMode } from "./StoryMediaViewControls";
import { richTextToPlainText } from "./richTextUtils";

type Category = { id: string; name: string };
type RegistrationOption = { id: string; eventName: string; slug: string };
type StoryGroup = { id: string; name: string };
type StoryVisibility = "PUBLIC" | "PRIVATE" | "GROUP";
type DraftPhoto = { id: string; dataUrl: string; caption: string };
const MAX_STORY_MEDIA_ITEMS = 50;
const session = () => JSON.parse(localStorage.getItem("ln_session") || "null");
const OPEN_STORY_COMPOSER_EVENT = "localnews:open-story-composer";

export const openStoryComposer = () =>
  window.dispatchEvent(new Event(OPEN_STORY_COMPOSER_EVENT));

const fileToDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read photo"));
    reader.readAsDataURL(file);
  });

export default function StoryComposer() {
  const location = useLocation(),
    token = session()?.token;
  const [canCreate, setCanCreate] = useState(false),
    [categories, setCategories] = useState<Category[]>([]),
    [registrationForms, setRegistrationForms] = useState<RegistrationOption[]>([]),
    [storyGroups, setStoryGroups] = useState<StoryGroup[]>([]),
    [creatorHarmony, setCreatorHarmony] = useState<string | null>(null),
    [host, setHost] = useState<HTMLElement | null>(null),
    [open, setOpen] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (!token) return;
    fetch("/api/story-options", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
      })
      .then((data) => {
        setCanCreate(data.canCreate);
        setCategories(data.categories);
        setRegistrationForms(data.registrationForms || []);
        setStoryGroups(data.storyGroups || []);
        setCreatorHarmony(data.creatorHarmony || null);
      })
      .catch(() => setCanCreate(false));
  }, [token]);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_STORY_COMPOSER_EVENT, show);
    return () => window.removeEventListener(OPEN_STORY_COMPOSER_EVENT, show);
  }, []);
  useEffect(() => {
    setHost(null);
    if (
      !canCreate ||
      !["/newsroom", "/newsroom/stories"].includes(location.pathname)
    )
      return;
    const top = document.querySelector<HTMLElement>(".audienceTop");
    const mount = top ? document.createElement("span") : null;
    if (mount && top) {
      mount.className = "storyComposerMount";
      top.append(mount);
      setHost(mount);
    }
    return () => {
      mount?.remove();
    };
  }, [canCreate, location.pathname]);
  const created = (title: string) => {
    setOpen(false);
    setNotice(title);
    window.dispatchEvent(new CustomEvent("localnews:story-created"));
    setTimeout(() => setNotice(""), 4000);
  };
  if (!canCreate) return null;
  return (
    <>
      {host &&
        createPortal(
          <button className="new" onClick={() => setOpen(true)}>
            <Plus />
            New story
          </button>,
          host,
        )}
      {notice &&
        createPortal(
          <div className="storyComposerNotice">
            <span>Draft saved:</span> {notice}
            <button onClick={() => setNotice("")}>×</button>
          </div>,
          document.body,
        )}
      {open &&
        createPortal(
          <StoryModal
            categories={categories}
            registrationForms={registrationForms}
            storyGroups={storyGroups}
            creatorHarmony={creatorHarmony}
            token={token}
            onClose={() => setOpen(false)}
            onCreated={created}
          />,
          document.body,
        )}
    </>
  );
}

function StoryModal({
  categories,
  registrationForms,
  storyGroups,
  creatorHarmony,
  token,
  onClose,
  onCreated,
}: {
  categories: Category[];
  registrationForms: RegistrationOption[];
  storyGroups: StoryGroup[];
  creatorHarmony: string | null;
  token: string;
  onClose: () => void;
  onCreated: (title: string) => void;
}) {
  const [form, setForm] = useState({
      title: "",
      excerpt: "",
      content: "",
      categoryId: categories[0]?.id || "",
      storyDate: "",
      registrationFormId: "",
      visibility: "PUBLIC" as StoryVisibility,
      visibilityGroupId: "",
    }),
    [photos, setPhotos] = useState<DraftPhoto[]>([]),
    [dragId, setDragId] = useState(""),
    [dropId, setDropId] = useState(""),
    [mediaView, setMediaView] = useState<StoryMediaViewMode>("tile"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const photoInputRef = useRef<HTMLInputElement>(null);
  const movePhoto = (from: string, to: string) => {
    if (!busy) setPhotos((items) => reorderStoryMedia(items, from, to));
  };
  const endDrag = () => {
    setDragId("");
    setDropId("");
  };
  const choosePhotos = async (files?: FileList | null) => {
    if (!files?.length) return;
    const incoming = Array.from(files);
    if (photos.length + incoming.length > MAX_STORY_MEDIA_ITEMS)
      return setError(
        `A story can have up to ${MAX_STORY_MEDIA_ITEMS} photos / 每篇新聞最多可有 ${MAX_STORY_MEDIA_ITEMS} 張照片`,
      );
    for (const file of incoming) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type))
        return setError(
          "Use PNG, JPEG or WebP photos / 請使用 PNG、JPEG 或 WebP 照片",
        );
      if (file.size > 5 * 1024 * 1024)
        return setError(
          "Each photo must be 5 MB or smaller / 每張照片不得超過 5 MB",
        );
    }
    const additions = await Promise.all(
      incoming.map(
        async (file): Promise<DraftPhoto> => ({
          id: crypto.randomUUID(),
          dataUrl: await fileToDataUrl(file),
          caption: "",
        }),
      ),
    );
    setPhotos((items) => [...items, ...additions]);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (richTextToPlainText(form.excerpt).length < 20)
      return setError("Summary must contain at least 20 characters.");
    if (richTextToPlainText(form.excerpt).length > 600)
      return setError("Summary must contain no more than 600 characters.");
    if (richTextToPlainText(form.content).length < 40)
      return setError("Story content must contain at least 40 characters.");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/articles", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          storyDate: form.storyDate || null,
          registrationFormId: form.registrationFormId || null,
          visibilityGroupId: form.visibility === "GROUP" ? form.visibilityGroupId : null,
        }),
      });
      const story = await response.json();
      if (!response.ok) throw new Error(story.error || "Could not save story");
      for (const photo of photos) {
        const photoResponse = await fetch(
          `/api/newsroom/articles/${story.id}/photos`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              dataUrl: photo.dataUrl,
              caption: photo.caption,
            }),
          },
        );
        const photoResult = await photoResponse.json();
        if (!photoResponse.ok)
          throw new Error(
            photoResult.error || "Draft saved, but a photo upload failed",
          );
      }
      onCreated(story.title);
    } catch (caught: any) {
      setError(caught.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="modalBackdrop storyEditorBackdrop">
      <form className="userModal storyComposerModal" onSubmit={submit}>
        <div className="modalHead">
          <div>
            <small>NEW STORY · 新增新聞</small>
            <h2>Create story draft / 建立新聞草稿</h2>
          </div>
          <button type="button" onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="storyComposerIntro">
          <FileText />
          <p>
            Start a draft for editorial review. It will not be published
            automatically.
          </p>
        </div>
        {error && <div className="storyComposerError">{error}</div>}
        <section className="composerStoryPhotosCard">
          <div className="composerStoryPhotosHeading">
            <div>
              <b>Story photos and captions / 新聞照片及說明</b>
              <span>Add up to {MAX_STORY_MEDIA_ITEMS} photos / 最多新增 {MAX_STORY_MEDIA_ITEMS} 張照片</span>
            </div>
            <div className="storyMediaToolbar">
              <StoryMediaViewControls value={mediaView} onChange={setMediaView} />
              <button
                className="storyMediaAddButton"
                type="button"
                disabled={busy || photos.length >= MAX_STORY_MEDIA_ITEMS}
                onClick={() => photoInputRef.current?.click()}
              >
                <ImagePlus />
                Add media / 新增媒體
              </button>
            </div>
          </div>
          <input
            ref={photoInputRef}
            hidden
            multiple
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              choosePhotos(event.target.files);
              event.target.value = "";
            }}
          />
          {!photos.length && (
            <div className="composerPhotoField">
              <ImagePlus />
              <span>No photos yet / 尚未有照片</span>
            </div>
          )}
          {!!photos.length && (
            <div className={`composerGallery mediaView-${mediaView}`}>
              {photos.map((photo, index) => (
                <div
                  key={photo.id}
                  className={dragId === photo.id ? "dragging" : dropId === photo.id ? "dropTarget" : ""}
                  onDragOver={(event) => {
                    if (!dragId || busy) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    setDropId(photo.id);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropId("");
                  }}
                  onDrop={(event) => {
                    if (!dragId) return;
                    event.preventDefault();
                    movePhoto(dragId, photo.id);
                    endDrag();
                  }}
                >
                  <div
                    className="draftPhotoPreview"
                    draggable={!busy && photos.length > 1}
                    title="Drag to reorder"
                    onDragStart={(event) => {
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("application/x-story-photo", photo.id);
                      setDragId(photo.id);
                    }}
                    onDragEnd={endDrag}
                  >
                    <img draggable={false} src={photo.dataUrl} alt={`Story preview ${index + 1}`} />
                    <span><GripVertical />{index + 1}</span>
                  </div>
                  {photos.length > 1 && <div className="draftPhotoMoves">
                    <button type="button" disabled={busy || index === 0}
                      aria-label={`Move item ${index + 1} earlier`}
                      onClick={() => movePhoto(photo.id, photos[index - 1].id)}>
                      <ChevronLeft />
                    </button>
                    <button type="button" disabled={busy || index === photos.length - 1}
                      aria-label={`Move item ${index + 1} later`}
                      onClick={() => movePhoto(photo.id, photos[index + 1].id)}>
                      <ChevronRight />
                    </button>
                  </div>}
                  <label>
                    Caption / 圖片說明
                    <input
                      maxLength={240}
                      placeholder="Describe this photo / 說明這張照片"
                      value={photo.caption}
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
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((items) =>
                        items.filter((item) => item.id !== photo.id),
                      )
                    }
                  >
                    <Trash2 />
                    Remove / 移除
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="composerStoryPhotosFooter">
            <StoryMediaViewControls value={mediaView} onChange={setMediaView} />
            <button
              className="storyMediaAddButton"
              type="button"
              disabled={busy || photos.length >= MAX_STORY_MEDIA_ITEMS}
              onClick={() => photoInputRef.current?.click()}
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
            value={form.title}
            onChange={(event) =>
              setForm({ ...form, title: event.target.value })
            }
          />
        </label>
        <label>
          News category / 新聞類別
          <select
            required
            value={form.categoryId}
            onChange={(event) =>
              setForm({ ...form, categoryId: event.target.value })
            }
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Harmony / 和氣
          <input readOnly value={creatorHarmony || "Unassigned / 未分配"} />
          <small>Automatically assigned from the story creator / 根據新聞建立者自動指派</small>
        </label>
        <label>
          Story / event date / 新聞或活動日期
          <input
            type="date"
            value={form.storyDate}
            onChange={(event) =>
              setForm({ ...form, storyDate: event.target.value })
            }
          />
        </label>
        <label>
          Link to open registration / 連結開放報名
          <select
            value={form.registrationFormId}
            onChange={(event) =>
              setForm({ ...form, registrationFormId: event.target.value })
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
              value={form.visibility}
              onChange={(event) => setForm({
                ...form,
                visibility: event.target.value as StoryVisibility,
                visibilityGroupId: event.target.value === "GROUP" ? form.visibilityGroupId : "",
              })}
            >
              <option value="PUBLIC">Public — everyone</option>
              <option value="PRIVATE">Private — Volunteers only</option>
              <option value="GROUP">Group — selected group members</option>
            </select>
          </label>
          {form.visibility === "GROUP" && (
            <label>
              Group / 群組
              <select
                required
                value={form.visibilityGroupId}
                onChange={(event) => setForm({ ...form, visibilityGroupId: event.target.value })}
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
            label="Summary / 摘要"
            placeholder="Write a short story summary…"
            minLength={20}
            maxLength={600}
            value={form.excerpt}
            onChange={(excerpt) =>
              setForm((current) => ({ ...current, excerpt }))
            }
          />
        </div>
        <div className="storyRichTextField">
          <span>Story content / 新聞內容</span>
          <RichTextEditor
            label="Story content / 新聞內容"
            placeholder="Write the full story…"
            minLength={40}
            value={form.content}
            onChange={(content) =>
              setForm((current) => ({ ...current, content }))
            }
          />
        </div>
        <div className="modalActions">
          <button type="button" onClick={onClose}>
            Cancel / 取消
          </button>
          <button className="new" disabled={busy}>
            <Save />
            {busy ? "Saving…" : "Save draft / 儲存草稿"}
          </button>
        </div>
      </form>
    </div>
  );
}

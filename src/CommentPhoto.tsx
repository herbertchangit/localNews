import { useEffect, useRef, useState } from "react";
import "./comment-photo.css";

export async function preparePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 15000000)
    throw new Error("Choose a JPEG, PNG or WebP photo up to 15 MB.");
  const image = await createImageBitmap(file).catch(() => { throw new Error("Could not read this photo."); });
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1440 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [.85, .7, .5, .35]) {
      const data = canvas.toDataURL("image/jpeg", quality);
      if (data.length <= 1333355) return data;
    }
    throw new Error("Please choose a smaller photo.");
  } finally { image.close(); }
}

export function CommentPhoto({ articleId, commentId, token }: { articleId: string; commentId: string; token?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      fetch(`/api/articles/${articleId}/comments/${commentId}/photo`, {
        signal: controller.signal, headers: token ? { Authorization: "Bearer " + token } : {},
      }).then(response => {
        if (!response.ok) throw new Error();
        return response.blob();
      }).then(blob => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    }, { rootMargin: "250px" });
    observer.observe(box.current!);
    return () => {
      observer.disconnect();
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [articleId, commentId, token]);
  return <div ref={box} className="readerPhoto">
    {failed ? "Photo unavailable" : url && <img src={url} alt="Photo attached to comment" />}
  </div>;
}

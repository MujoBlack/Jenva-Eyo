"use client";

import { useEffect, useRef, useState } from "react";
import "./video-lightbox.css";

/**
 * One full-screen YouTube player for the whole page. Nothing loads until someone
 * presses Play: buttons call openVideo(id) and the player appears with the video.
 */
export function openVideo(id: string, title = "Video") {
  window.dispatchEvent(new CustomEvent("jenva:video", { detail: { id, title } }));
}

export default function VideoLightbox() {
  const [video, setVideo] = useState<{ id: string; title: string } | null>(null);
  const close = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const onOpen = (e: Event) => {
      opener.current = document.activeElement;
      setVideo((e as CustomEvent).detail);
    };
    window.addEventListener("jenva:video", onOpen);
    return () => window.removeEventListener("jenva:video", onOpen);
  }, []);

  useEffect(() => {
    if (!video) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setVideo(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [video]);

  if (!video) return null;
  return (
    <div className="vlb" role="dialog" aria-modal="true" aria-label={video.title} onClick={() => setVideo(null)}>
      <div className="vlb__frame" onClick={(e) => e.stopPropagation()}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
      <button ref={close} type="button" className="vlb__close sticker is-in" onClick={() => setVideo(null)} aria-label="Close video">
        Close ×
      </button>
    </div>
  );
}

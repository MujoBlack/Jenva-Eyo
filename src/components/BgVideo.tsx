"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  name: string;
  className: string;
  children?: React.ReactNode;
  /** Only fetch the video once it is close to the viewport. */
  lazy?: boolean;
};

/**
 * Full-bleed looping background video (muted, inline). Pauses when the
 * visitor prefers reduced motion, like the original site did.
 */
export default function BgVideo({ name, className, children, lazy = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(!lazy);

  useEffect(() => {
    if (load || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [load]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !load) return;
    video.load();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) video.pause();
      else video.play().catch(() => {});
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [load]);

  return (
    <div className={`w-background-video ${className}`}>
      <video
        ref={ref}
        autoPlay={load}
        loop
        muted
        playsInline
        preload={load ? "metadata" : "none"}
        poster={`/media/${name}-poster.jpg`}
      >
        {load && <source src={`/media/${name}.mp4`} type="video/mp4" />}
      </video>
      {children}
    </div>
  );
}

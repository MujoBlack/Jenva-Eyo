"use client";

import { useEffect } from "react";

/** Stamps each title sticker onto the page the first time it scrolls into view. */
export default function Stickers() {
  useEffect(() => {
    const root = document.documentElement;
    const els = document.querySelectorAll<HTMLElement>(".sticker");
    if (!("IntersectionObserver" in window) || !els.length) return;
    root.classList.add("js-stickers");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove("js-stickers");
    };
  }, []);
  return null;
}

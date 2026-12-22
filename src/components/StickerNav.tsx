"use client";

import { useEffect, useRef, useState } from "react";
import { LINKS, NAV } from "@/lib/content";
import "./sticker-nav.css";

/**
 * Sticker pill nav (canvas mockup "Nav 3"). One cream capsule with a numbered pill
 * per section. Each pill fills like a progress bar while its section scrolls by
 * (yellow while you are in it, green once it is behind you), and the current one
 * becomes a tilted sticker. Logo pill on the left, Support me on the right.
 */
export default function StickerNav() {
  const [active, setActive] = useState(-1);
  const fills = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.href.slice(1)));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      let cur = -1;
      sections.forEach((s, i) => {
        if (!s) return;
        const r = s.getBoundingClientRect();
        // 0 when the section's top enters at the bottom, 1 when its bottom reaches the bottom.
        const p = Math.min(1, Math.max(0, (vh - r.top) / Math.max(1, r.height)));
        fills.current[i]?.style.setProperty("--p", p.toFixed(3));
        if (r.top <= vh * 0.5) cur = i;
      });
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header className="snav" role="banner">
      <a href="#hero" className="snav-logo">
        Jenva Eyo
      </a>
      <nav className="snav-pills" aria-label="Main">
        {NAV.map((item, i) => (
          <a
            key={item.key}
            href={item.href}
            className={`snav-pill${i === active ? " is-on" : ""}${i < active ? " is-done" : ""}`}
            aria-current={i === active ? "location" : undefined}
          >
            <i
              className="snav-fill"
              aria-hidden="true"
              ref={(e) => {
                fills.current[i] = e;
              }}
            />
            <small>{String(i + 1).padStart(2, "0")}</small>
            {item.label}
          </a>
        ))}
      </nav>
      <a href={LINKS.paypal} target="_blank" rel="noopener" className="snav-cta">
        Support me
      </a>
    </header>
  );
}

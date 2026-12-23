"use client";

import React, { useEffect, useRef, useState } from "react";
import { SHOWS, UPCOMING, type Show } from "@/lib/content";
import "./live-shows.css";

const BOOKING_EMAIL = "bookingsslfiq@gmail.com";

/**
 * Live Shows on a timeline (canvas mockup "Strip 4", tickets from "Clean strip"): every show hangs from a
 * dot on one line with its date above it. Coming-up tickets come first (their
 * dots pulse), a "You are here · Now" sticker splits future from past, then the
 * past shows follow as full-bleed video cards. Moves with a swipe, a sideways
 * trackpad scroll, a mouse drag, the arrows, or the Coming up / Past shows
 * switch. Vertical page scrolling is never captured.
 */
export default function LiveShows() {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const now = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [progress, setProgress] = useState(0);
  const [onPast, setOnPast] = useState(false);
  const [knob, setKnob] = useState<{ left: number; width: number } | null>(null);

  // Position: progress bar, arrows and the switch.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      const mark = now.current;
      setOnPast(!!mark && el.scrollLeft + el.clientWidth * 0.5 > mark.offsetLeft);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // The sliding knob behind the active switch button.
  useEffect(() => {
    const place = () => {
      const b = btns.current[onPast ? 1 : 0];
      if (b) setKnob({ left: b.offsetLeft, width: b.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place).catch(() => {});
    return () => window.removeEventListener("resize", place);
  }, [onPast]);

  // Draw the line and drop the cards in, once, when the strip first shows.
  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("js-in");
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        el.classList.add("is-in");
        io.disconnect();
        // A small sideways nudge tells people the strip moves.
        const vp = strip.current;
        if (vp && vp.scrollLeft < 4) {
          window.setTimeout(() => vp.scrollTo({ left: 140, behavior: "smooth" }), 1500);
          window.setTimeout(() => vp.scrollLeft < 160 && vp.scrollTo({ left: 0, behavior: "smooth" }), 2300);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Mouse drag (touch and trackpads scroll natively).
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let startX = 0;
    let startLeft = 0;
    let down = false;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) {
        moved = true;
        el.classList.add("is-dragging");
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove("is-dragging");
    };
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = strip.current;
    if (!el) return;
    // A page at a time: as many whole cards as fit on screen.
    const card = el.querySelector<HTMLElement>(".lv-item");
    const w = card ? card.offsetWidth + 22 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * Math.max(w, Math.floor((el.clientWidth * 0.9) / w) * w), behavior: "smooth" });
  };
  const jump = (past: boolean) => {
    const el = strip.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el.firstElementChild as HTMLElement).paddingLeft) || 0;
    el.scrollTo({ left: past && now.current ? now.current.offsetLeft - pad : 0, behavior: "smooth" });
  };

  return (
    <div className={`lv${onPast ? " on-past" : ""}`} ref={root}>
      <div className="lv-bar">
        <div className="lv-switch" role="group" aria-label="Show">
          <span className="lv-knob" aria-hidden="true" style={knob ? { left: knob.left, width: knob.width } : undefined} />
          <button type="button" ref={(b) => { btns.current[0] = b; }} aria-pressed={!onPast} onClick={() => jump(false)}>
            Coming up <i>{UPCOMING.length}</i>
          </button>
          <button type="button" ref={(b) => { btns.current[1] = b; }} aria-pressed={onPast} onClick={() => jump(true)}>
            Past shows <i>{SHOWS.length}</i>
          </button>
        </div>
        <div className="lv-arrows">
          <button type="button" className="lv-arrow" aria-label="Scroll back" onClick={() => step(-1)} disabled={progress <= 0.01}>
            ←
          </button>
          <button type="button" className="lv-arrow" aria-label="Scroll forward" onClick={() => step(1)} disabled={progress >= 0.99}>
            →
          </button>
        </div>
      </div>

      <div className="lv-vp" ref={strip} aria-label="Live shows" role="region" tabIndex={0}>
        <div className="lv-row">
          <span className="lv-line" aria-hidden="true" />
          {UPCOMING.map((u, i) => (
            <div className="lv-item is-up" key={u.name} style={{ "--i": i } as React.CSSProperties}>
              <span className="lv-lbl">{u.when}</span>
              <span className="lv-dot" aria-hidden="true" />
              <span className="lv-stem" aria-hidden="true" />
              <Ticket {...u} />
            </div>
          ))}
          <div className="lv-now" ref={now} style={{ "--i": UPCOMING.length } as React.CSSProperties}>
            <span className="sticker sticker--coral lv-now-pill">You are here · Now</span>
            <span className="lv-now-ln" aria-hidden="true" />
          </div>
          {SHOWS.map((show, i) => (
            <div className="lv-item" key={show.name} style={{ "--i": UPCOMING.length + 1 + i } as React.CSSProperties}>
              <span className="lv-lbl">{show.date}</span>
              <span className="lv-dot" aria-hidden="true" />
              <span className="lv-stem" aria-hidden="true" />
              <PastCard show={show} />
            </div>
          ))}
        </div>
      </div>

      <div className="lv-foot">
        <div className="lv-prog" aria-hidden="true">
          <i style={{ width: `${12 + progress * 88}%` }} />
        </div>
        <button type="button" className={`lv-more${progress >= 0.99 ? " is-done" : ""}`} onClick={() => step(1)} tabIndex={-1} aria-hidden="true">
          {onPast ? "More past shows" : "Drag for past shows"} <span>→</span>
        </button>
      </div>
    </div>
  );
}

/**
 * An upcoming show as a ticket (canvas mockup "Clean strip"). The notches are real
 * cut-outs: three masked layers (offset shadow, ink outline, colour face) instead of
 * a drop-shadow filter, so hovering stays smooth.
 */
function Ticket({ name, when, tag, note, big, tone }: (typeof UPCOMING)[number]) {
  const href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(`Tell me about ${name}`)}`;
  return (
    <article className="lv-tk">
      <span className="lv-tk-sh" aria-hidden="true" />
      <div className="lv-tk-ol">
        <div className={`lv-tk-in lv-${tone}`}>
          <div className="lv-tk-top">
            <span className="lv-mono">● Jenva live</span>
            <span className="lv-pill">{tag}</span>
          </div>
          <h3 className="lv-tk-name">{name}</h3>
          <div className="lv-mono lv-dim">{note}</div>
          <div className="lv-big">{big}</div>
          <div className="lv-mono">{when}</div>
          <div className="lv-dash" aria-hidden="true" />
          <div className="lv-tk-ft">
            <span className="lv-bc" aria-hidden="true" />
            <a className="lv-go" href={href}>
              Get notified →
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

/** A past show: its clip fills the whole card. Loads near the screen, plays only while in view. */
function PastCard({ show }: { show: Show }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const near = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: "600px" },
    );
    const inView = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting && !reduce.matches) video.play().catch(() => {});
          else video.pause();
        }
      },
      { threshold: 0.5 },
    );
    near.observe(video);
    inView.observe(video);
    return () => {
      near.disconnect();
      inView.disconnect();
    };
  }, []);

  return (
    <article className="lv-pc">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload={load ? "metadata" : "none"}
        poster={`/media/${show.video}-poster.jpg`}
        src={load ? `/media/${show.video}.mp4` : undefined}
      />
      <span className="lv-shade" aria-hidden="true" />
      <span className="lv-pill lv-pill--coral lv-pc-date">{show.date}</span>
      <div className="lv-pc-bd">
        <div className="lv-mono">{show.place}</div>
        <h3 className="lv-pc-name">{show.name}</h3>
        <a className="lv-watch" href={show.insta} target="_blank" rel="noopener">
          ▶ {show.watchLabel ?? "Watch on Insta"}
        </a>
      </div>
    </article>
  );
}

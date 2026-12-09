"use client";

import React, { useEffect, useRef, useState } from "react";
import { SHOWS, UPCOMING, type Show } from "@/lib/content";

const BOOKING_EMAIL = "bookingsslfiq@gmail.com";

/**
 * Live Shows as a sideways ticket strip: upcoming shows as yellow tickets,
 * then past shows as cards with their clip. Moves with a swipe, a sideways
 * trackpad scroll, a mouse drag, the arrow buttons, or the Coming up / Past
 * shows switch. Vertical scrolling is never captured.
 */
export default function LiveShows() {
  const strip = useRef<HTMLDivElement>(null);
  const pastStart = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [onPast, setOnPast] = useState(false);

  // Track position for the progress bar and the switch.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      const mark = pastStart.current;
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

  // Deal the cards in, once, the first time the strip comes into view.
  useEffect(() => {
    const el = strip.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("js-deal");
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        el.classList.add("is-dealt");
        io.disconnect();
      },
      { threshold: 0.25 },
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
    const card = el.querySelector<HTMLElement>(".ticket, .past-card");
    const by = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * by, behavior: "smooth" });
  };
  const jump = (past: boolean) => {
    const el = strip.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({ left: past && pastStart.current ? pastStart.current.offsetLeft - pad : 0, behavior: "smooth" });
  };

  return (
    <div className="live-strip-wrap">
      <div className="live-strip-bar">
        <div className="tabs-wrap live-switch" role="group" aria-label="Show">
          <button type="button" className={`tab-btn${onPast ? "" : " is-on"}`} aria-pressed={!onPast} onClick={() => jump(false)}>
            <div className="tab-inner">
              <div className="label">Coming up</div>
            </div>
          </button>
          <button type="button" className={`tab-btn${onPast ? " is-on" : ""}`} aria-pressed={onPast} onClick={() => jump(true)}>
            <div className="tab-inner">
              <div className="label">Past shows</div>
            </div>
          </button>
        </div>
        <div className="live-arrows">
          <button type="button" className="live-arrow" aria-label="Scroll back" onClick={() => step(-1)} disabled={progress <= 0.001}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="live-arrow" aria-label="Scroll forward" onClick={() => step(1)} disabled={progress >= 0.999}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="live-strip" ref={strip} aria-label="Live shows" role="region" tabIndex={0}>
        {UPCOMING.map((u, i) => (
          <Ticket key={u.name} name={u.name} when={u.when} index={i} />
        ))}
        <div className="live-divider" ref={pastStart} aria-hidden="true">
          <span>Past shows</span>
        </div>
        {SHOWS.map((show, i) => (
          <PastCard key={show.city} show={show} index={UPCOMING.length + i} />
        ))}
      </div>

      <div className="live-progress" aria-hidden="true">
        <div className="live-progress-fill" style={{ transform: `scaleX(${0.08 + progress * 0.92})` }} />
      </div>
    </div>
  );
}

/**
 * Tilt and shine: the card leans toward a mouse pointer and a soft light
 * follows it. Mouse only, and never while the strip is being dragged.
 */
function useTilt() {
  const frame = useRef(0);
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    onPointerMove(e: React.PointerEvent<HTMLElement>) {
      if (e.pointerType !== "mouse" || reduce()) return;
      const card = e.currentTarget;
      if (card.closest(".is-dragging")) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        card.style.setProperty("--rx", `${(x * 12).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(-y * 12).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
        card.classList.add("is-tilting");
      });
    },
    onPointerLeave(e: React.PointerEvent<HTMLElement>) {
      cancelAnimationFrame(frame.current);
      const card = e.currentTarget;
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    },
  };
}

/**
 * An upcoming show. Hovering the stub makes it sag on its perforation; pressing
 * "Get notified" tears it off, then opens the email.
 */
function Ticket({ name, when, index }: { name: string; when: string; index: number }) {
  const tilt = useTilt();
  const [torn, setTorn] = useState(false);
  const href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(`Tell me about ${name}`)}`;

  const onCta = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    setTorn(true);
    window.setTimeout(() => (window.location.href = href), 700);
    window.setTimeout(() => setTorn(false), 2600);
  };

  return (
    <article className={`ticket${torn ? " is-torn" : ""}`} style={{ "--i": index } as React.CSSProperties} {...tilt}>
      <span className="card-glare" aria-hidden="true" />
      <div className="ticket-top">
        <div className="label">Coming up · {String(index + 1).padStart(2, "0")}</div>
        <h3 className="ticket-name">{name}</h3>
      </div>
      <div className="ticket-stub">
        <div className="ticket-tear" aria-hidden="true" />
        <div className="ticket-bottom">
          <div className="label">{when}</div>
          <a className="ticket-cta" href={href} onClick={onCta}>
            Get notified
          </a>
        </div>
      </div>
      <p className="ticket-note label" aria-live="polite">
        {torn ? "Opening your email ✓" : ""}
      </p>
    </article>
  );
}

/** A past show with its clip, which loads near the screen and plays only while in view. */
function PastCard({ show, index }: { show: Show; index: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const tilt = useTilt();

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
    <article className="past-card" style={{ "--i": index } as React.CSSProperties} {...tilt}>
      <span className="card-glare" aria-hidden="true" />
      <div className="past-media">
        <video
          ref={ref}
          muted
          loop
          playsInline
          preload={load ? "metadata" : "none"}
          poster={`/media/${show.video}-poster.jpg`}
          src={load ? `/media/${show.video}.mp4` : undefined}
        />
        <span className="past-badge label">Played</span>
      </div>
      <div className="past-body">
        <h3 className="past-name">{show.city}</h3>
        <p className="label past-caption">
          {show.caption}
          {show.mention && (
            <>
              <a href={show.mention.href} target="_blank" rel="noopener">
                {show.mention.text}
              </a>
              {show.mention.after}
            </>
          )}
        </p>
        <a className="past-link" href={show.insta} target="_blank" rel="noopener">
          {show.watchLabel ?? "Watch on Insta"} ↗
        </a>
      </div>
    </article>
  );
}

"use client";

import { useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import BgVideo from "./BgVideo";
import { SHOWS } from "@/lib/content";

gsap.registerPlugin(Flip, useGSAP);

/**
 * Club Kanzlei / Zurich / Geneva. The yellow highlight pill moves to the
 * active tab with Flip (0.4s, power1.inOut) and the panel track slides by
 * -100% per index (0.6s, power2.inOut), as on the original site.
 *
 * Besides the tabs, visitors can move between shows by swiping (touch),
 * dragging (mouse), scrolling sideways on a trackpad, the arrow keys on the
 * tabs, or clicking the next show peeking in at the side. Vertical scrolling
 * is never captured, so the page keeps scrolling normally.
 */
export default function LiveShows() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const { contextSafe } = useGSAP({ scope: root });

  const parts = () => {
    const r = root.current;
    if (!r) return null;
    const hl = r.querySelector<HTMLElement>(".tab-highlight");
    const track = r.querySelector<HTMLElement>(".panels-track");
    const outer = r.querySelector<HTMLElement>(".panels-outer");
    const tabs = r.querySelectorAll<HTMLElement>(".tab-btn");
    if (!hl || !track || !outer) return null;
    return { hl, track, outer, tabs };
  };

  const select = contextSafe((target: number, focusTab = false) => {
    const p = parts();
    if (!p) return;
    const i = Math.max(0, Math.min(SHOWS.length - 1, target));
    if (i !== activeRef.current) {
      const state = Flip.getState(p.hl);
      p.tabs[i].appendChild(p.hl);
      Flip.from(state, { duration: 0.4, ease: "power1.inOut" });
    }
    // Also settles any drag offset back to 0.
    gsap.to(p.track, { xPercent: -100 * i, x: 0, duration: 0.6, ease: "power2.inOut", overwrite: true });
    activeRef.current = i;
    setActive(i);
    if (focusTab) p.tabs[i].focus();
  });

  useGSAP(
    () => {
      const p = parts();
      if (!p) return;
      const { outer, track } = p;
      const last = SHOWS.length - 1;

      // Trackpad: a sideways two-finger scroll moves one show per gesture.
      let wheelLock = 0;
      const onWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical: leave it to the page
        e.preventDefault(); // stops the browser's back/forward swipe here
        const now = performance.now();
        if (now < wheelLock || Math.abs(e.deltaX) < 8) return;
        const next = activeRef.current + (e.deltaX > 0 ? 1 : -1);
        if (next < 0 || next > last) return;
        wheelLock = now + 700;
        select(next);
      };

      // Touch and mouse: the track follows the finger, then snaps.
      let startX = 0;
      let startY = 0;
      let dx = 0;
      let mode: "idle" | "pending" | "drag" | "scroll" = "idle";
      let pointerId = -1;
      let justDragged = false;

      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        startX = e.clientX;
        startY = e.clientY;
        dx = 0;
        mode = "pending";
        pointerId = e.pointerId;
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerId !== pointerId || mode === "idle" || mode === "scroll") return;
        const mx = e.clientX - startX;
        const my = e.clientY - startY;
        if (mode === "pending") {
          if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
          if (Math.abs(my) > Math.abs(mx)) {
            mode = "scroll";
            return;
          }
          mode = "drag";
          outer.setPointerCapture(e.pointerId);
          outer.classList.add("is-dragging");
          gsap.killTweensOf(track);
          gsap.set(track, { xPercent: -100 * activeRef.current });
        }
        const i = activeRef.current;
        // Rubber-band at the first and last show.
        const atEdge = (i === 0 && mx > 0) || (i === last && mx < 0);
        dx = atEdge ? mx * 0.3 : mx;
        gsap.set(track, { x: dx });
      };
      const onUp = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return;
        const wasDrag = mode === "drag";
        mode = "idle";
        pointerId = -1;
        outer.classList.remove("is-dragging");
        if (!wasDrag) return;
        justDragged = Math.abs(dx) > 8;
        const width = outer.clientWidth || 1;
        const step = Math.abs(dx) > width * 0.15 ? (dx < 0 ? 1 : -1) : 0;
        select(activeRef.current + step);
      };
      // A drag that ends over a link must not open it.
      const onClickCapture = (e: MouseEvent) => {
        if (!justDragged) return;
        justDragged = false;
        e.preventDefault();
        e.stopPropagation();
      };

      outer.addEventListener("wheel", onWheel, { passive: false });
      outer.addEventListener("pointerdown", onDown);
      outer.addEventListener("pointermove", onMove);
      outer.addEventListener("pointerup", onUp);
      outer.addEventListener("pointercancel", onUp);
      outer.addEventListener("click", onClickCapture, true);
      return () => {
        outer.removeEventListener("wheel", onWheel);
        outer.removeEventListener("pointerdown", onDown);
        outer.removeEventListener("pointermove", onMove);
        outer.removeEventListener("pointerup", onUp);
        outer.removeEventListener("pointercancel", onUp);
        outer.removeEventListener("click", onClickCapture, true);
      };
    },
    { scope: root },
  );

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = activeRef.current;
    const map: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: SHOWS.length - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(map[e.key], true);
  };

  return (
    <div className="services" ref={root}>
      <div className="tabs-wrap" role="tablist" aria-label="Live shows" onKeyDown={onTabKey}>
        {SHOWS.map((show, i) => (
          <button
            key={show.city}
            id={`live-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`live-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            className={`tab-btn${i === active ? " is-active" : ""}`}
            onClick={() => select(i)}
          >
            <div className="tab-inner">
              <div className="label">{show.city}</div>
            </div>
            {i === 0 && <div className="tab-highlight" />}
          </button>
        ))}
      </div>
      <div className="panels-outer live-swipe">
        <div className="panels-track">
          {SHOWS.map((show, i) => (
            <div
              key={show.city}
              id={`live-panel-${i}`}
              className={`panel${i === active ? "" : " is-peek"}`}
              role="tabpanel"
              aria-labelledby={`live-tab-${i}`}
              aria-hidden={i !== active}
              onClick={i === active ? undefined : () => select(i)}
            >
              <div className="panel-content">
                <div className="panel-inner">
                  <div className="text-scroll-right white">{show.city}</div>
                  <div className="label white">
                    {show.caption}
                    {show.mention && (
                      <>
                        <a href={show.mention.href} target="_blank" rel="noopener" tabIndex={i === active ? 0 : -1}>
                          {show.mention.text}
                        </a>
                        {show.mention.after}
                      </>
                    )}
                  </div>
                  <a
                    href={show.insta}
                    target="_blank"
                    rel="noopener"
                    className="link-block w-inline-block"
                    tabIndex={i === active ? 0 : -1}
                  >
                    <h6 className="heading-405">{show.watchLabel ?? "Watch on Insta"}</h6>
                  </a>
                </div>
                <div className="absolute-video">
                  <BgVideo name={show.video} className="video-services" lazy />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="live-swipe-hint" aria-hidden="true">
          <span>
            {String(active + 1).padStart(2, "0")} / {String(SHOWS.length).padStart(2, "0")}
          </span>
          <span>Swipe or drag for more</span>
        </div>
      </div>
    </div>
  );
}

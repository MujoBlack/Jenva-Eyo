"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import "./stage-cities.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "On stage / 13 cities and counting": a recreation of the Education block on
 * 247artists.com. A fixed, clipped layer with the text in the middle (it drifts
 * from below to above as you scroll, the centre line running through it) and
 * outlined boxes, one per city or festival, floating across the screen. The boxes
 * drift up on their own, speed up with the scroll, and turn back when you scroll up.
 */

// Front: the place. Back (shown when you point at a box): where it is.
const CITIES: [string, string][] = [
  ["Kampala", "Uganda · home"], ["Nairobi", "Kenya"], ["Dar es Salaam", "Tanzania"], ["Addis Ababa", "Ethiopia"],
  ["Paris", "France"], ["Milan", "Italy"], ["Munich", "Germany"], ["Geneva", "Switzerland"], ["Zurich", "Switzerland"],
  ["Berlin", "Germany"], ["Lausanne", "Switzerland"], ["Basel", "Switzerland"], ["Bern", "Switzerland"],
];
const STAGES: [string, string][] = [
  ["Club Kanzlei", "Zurich · full set"], ["Afro Summer Jam", "2026 · 2027"], ["Afro-Pfingsten", "Coming up"], ["Ghana Festival", "Coming up"],
];

type Box = { el: HTMLElement; x: number; y: number | null; radius: number; rotation: number; vr: number; vy: number; nvy: number; svy: number; hold: boolean; shown: number; w: number; h: number };

export default function StageCities() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const content = el.querySelector<HTMLElement>(".s-stage__content")!;
      const els = gsap.utils.toArray<HTMLElement>(".s-stage__box", el);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let boxes: Box[] = [];
        let paused = true;
        let lastY = window.scrollY;
        let dir = -1;

        const reset = (b: Box) => {
          const H = window.innerHeight;
          if (b.y === null) b.y = Math.random() * H;
          else b.y = b.nvy < 0 ? H + 2 * b.radius : -2 * b.radius;
          b.x = window.innerWidth * Math.random();
          b.rotation = 60 * Math.random() - 30;
          b.vr = 0.2 * Math.random() - 0.1;
          b.vy = 0.1 + 0.5 * Math.random();
          b.nvy = b.vy;
          b.svy = b.vy;
          b.el.style.zIndex = Math.random() < 0.75 ? "1" : "3";
          return b;
        };

        const setSizes = () => {
          const r = content.getBoundingClientRect();
          el.style.setProperty("--content-diag", `${Math.hypot(r.width, r.height)}px`);
          const ref = els[1].getBoundingClientRect();
          const radius = Math.hypot(ref.width, ref.height) / 2;
          boxes = els
            .filter((b) => b.offsetWidth > 0)
            .map((b) => {
              b.style.setProperty("--radius", `${radius}px`);
              const box: Box = { el: b, x: 0, y: null, radius, rotation: 0, vr: 0, vy: 0.1, nvy: 0.1, svy: 0.1, hold: false, shown: 0, w: b.offsetWidth, h: b.offsetHeight };
              return reset(box);
            });
        };

        // The line above the text grows down from the section's top edge, as if the
        // centre line of the section above carried on into this one, and rests on the text.
        const lead = el.querySelector<HTMLElement>(".s-stage__lead")!;
        const drawLead = () => {
          const H = window.innerHeight;
          const top = el.getBoundingClientRect().top;
          const end = content.getBoundingClientRect().top;
          const p = gsap.utils.clamp(0, 1, (H - top) / (H * 0.75));
          const e = 1 - Math.pow(1 - p, 3);
          const len = Math.max(0, (end - top) * e);
          lead.style.transform = `translate3d(0, ${top}px, 0)`;
          lead.style.height = `${len}px`;
        };

        // Point at a box: it stops, straightens and flips to show where it is.
        const onEnter = (e: Event) => {
          const b = boxes.find((x) => x.el === e.currentTarget);
          if (b) { b.hold = true; b.el.classList.add("is-flipped"); }
        };
        const onLeave = (e: Event) => {
          const b = boxes.find((x) => x.el === e.currentTarget);
          if (b) { b.hold = false; b.el.classList.remove("is-flipped"); }
        };
        els.forEach((b) => { b.addEventListener("pointerenter", onEnter); b.addEventListener("pointerleave", onLeave); });
        // The cursor pushes nearby boxes gently out of its way.
        let mx = -9999, my = -9999;
        const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY; } };
        const onOut = () => { mx = my = -9999; };
        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerleave", onOut);
        // A light runs down the line below the text like a playhead, faster while you scroll.
        const head = el.querySelector<HTMLElement>(".s-stage__head")!;
        let ph = 0, boost = 0;

        const tick = () => {
          const diff = window.scrollY - lastY;
          lastY = window.scrollY;
          if (paused) return;
          drawLead();
          // Like 247: one scroll sets the direction and the boxes keep going that way
          // (scroll down = they float up, scroll up = they sink) until you scroll the other way.
          if (diff !== 0) dir = diff > 0 ? -1 : 1;
          const t = dir * Math.max(1, Math.abs(0.05 * diff));
          const H = window.innerHeight;
          const R = 230;
          for (const b of boxes) {
            if (!b.hold) {
              b.nvy = b.vy * t * 5;
              b.svy += 0.5 * (b.nvy - b.svy);
              b.y! += b.svy;
              b.rotation += b.vr * t * 2;
              const cx = b.x - b.radius * 0.5 + b.w / 2;
              const cy = b.y! - b.radius + b.h / 2;
              const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy);
              // A soft nudge only at the edge of the cursor's reach: once a box is close
              // enough to point at, it is left alone so it can be caught and flipped.
              const inner = Math.max(b.w, b.h) * 0.55;
              if (d < R && d > inner) { const k = (R - d) / (R - inner); b.x += (dx / d) * k * 0.9; b.y! += (dy / d) * k * 0.9; }
              if ((b.nvy < 0 && b.y! < -2.1 * b.radius) || (b.nvy > 0 && b.y! > H + 2.1 * b.radius)) reset(b);
            }
            b.shown += ((b.hold ? 0 : b.rotation) - b.shown) * (b.hold ? 0.2 : 1);
            b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.shown}deg)`;
          }
          boost = boost * 0.94 + Math.min(8, Math.abs(diff) * 0.05);
          ph = (ph + 0.004 * (1 + boost * 0.5)) % 1;
          head.style.setProperty("--ph", String(ph));
        };

        setSizes();
        gsap.fromTo(content, { y: "150%" }, {
          y: "-150%",
          ease: "linear",
          scrollTrigger: { trigger: el, start: "top 100%", end: "bottom 0%", scrub: 0.75 },
        });
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => void (paused = !self.isActive),
        });
        gsap.ticker.add(tick);

        let lastW = window.innerWidth;
        const onResize = () => {
          if (window.innerWidth === lastW) return;
          lastW = window.innerWidth;
          setSizes();
        };
        window.addEventListener("resize", onResize);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("resize", onResize);
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerleave", onOut);
          els.forEach((b) => { b.removeEventListener("pointerenter", onEnter); b.removeEventListener("pointerleave", onLeave); b.classList.remove("is-flipped"); });
          els.forEach((b) => b.style.removeProperty("transform"));
        };
      });
    },
    { scope: root },
  );

  return (
    <section className="s-stage" ref={root}>
      <div className="s-stage__inner">
        <div className="s-stage__lead" aria-hidden="true" />
        <div className="s-stage__content">
          <h2 className="s-stage__suptitle sticker sticker--cream">On stage</h2>
          <p className="s-stage__title">20 cities and counting</p>
          <p className="s-stage__text">
            From Kampala to Bern, Jenva’s sound has travelled to clubs, festivals and open-air stages across Africa
            and Europe. Next up: Afro Summer Jam 2027, Afro-Pfingsten and Ghana Festival.
          </p>
          <div className="s-stage__glow" aria-hidden="true" />
          <div className="s-stage__head" aria-hidden="true">
            <i />
            <span>Next: Live Shows ↓</span>
          </div>
        </div>
        <div className="s-stage__boxes" aria-hidden="true">
          <div className="s-stage__box s-stage__box--title">
            <div className="s-stage__flip">
              <span className="s-stage__face">20 Cities</span>
              <span className="s-stage__face s-stage__face--back">and counting</span>
            </div>
          </div>
          {[...CITIES, ...STAGES].map(([name, where]) => (
            <div key={name} className="s-stage__box">
              <div className="s-stage__flip">
                <span className="s-stage__face">{name}</span>
                <span className="s-stage__face s-stage__face--back">{where}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

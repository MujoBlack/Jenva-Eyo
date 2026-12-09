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

const CITIES = [
  "Kampala", "Nairobi", "Dar es Salaam", "Addis Ababa", "Paris", "Milan", "Munich",
  "Geneva", "Zurich", "Berlin", "Lausanne", "Basel", "Bern",
];
const STAGES = ["Club Kanzlei, Zurich", "Afro Summer Jam 2026", "Afro Summer Jam 2027", "Afro-Pfingsten", "Ghana Festival"];

type Box = { el: HTMLElement; x: number; y: number | null; radius: number; rotation: number; vr: number; vy: number; nvy: number; svy: number };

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
              return reset({ el: b, x: 0, y: null, radius, rotation: 0, vr: 0, vy: 0.1, nvy: 0.1, svy: 0.1 });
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
          for (const b of boxes) {
            b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rotation}deg)`;
            b.nvy = b.vy * t * 5;
            b.svy += 0.5 * (b.nvy - b.svy);
            b.y! += b.svy;
            b.rotation += b.vr * t * 2;
            if ((b.nvy < 0 && b.y! < -2.1 * b.radius) || (b.nvy > 0 && b.y! > H + 2.1 * b.radius)) reset(b);
          }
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
        </div>
        <div className="s-stage__boxes" aria-hidden="true">
          <div className="s-stage__box s-stage__box--title">
            <span>20 Cities</span>
          </div>
          {[...CITIES, ...STAGES].map((name) => (
            <div key={name} className="s-stage__box">
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

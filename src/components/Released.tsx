"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CHANNELS, RELEASED } from "@/lib/content";
import { openVideo } from "./VideoLightbox";
import "./released.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "Released": the Technology block of 247artists.com, made for songs.
 * The section pins; one card per song flies in from the lower right, settles,
 * then leaves to the upper left as the next one arrives. Covers only: the
 * YouTube player loads when someone presses Play, so the page stays light.
 * Without motion (or on small screens) the cards sit in a plain grid.
 */
export default function Released() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".s-rel__card", el);
      const count = el.querySelector<HTMLElement>(".s-rel__count-now")!;
      const bar = el.querySelector<HTMLElement>(".s-rel__bar i")!;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        el.classList.add("is-pinned");
        const n = cards.length;
        el.style.setProperty("--steps", String(n));

        gsap.set(cards, { xPercent: -50, yPercent: -50, transformPerspective: 1400 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8,
            onUpdate: (self) => {
              const i = Math.min(n - 1, Math.floor(self.progress * n));
              count.textContent = String(i + 1).padStart(2, "0");
              bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });

        cards.forEach((card, i) => {
          const t = i * 1.4;
          if (i > 0) {
            tl.fromTo(
              card,
              { x: "62vw", y: "48vh", z: -500, rotationY: -38, rotationZ: 14, rotationX: 10, autoAlpha: 0 },
              { x: 0, y: 0, z: 0, rotationY: 0, rotationZ: 0, rotationX: 0, autoAlpha: 1, duration: 1, ease: "power2.out" },
              t - 1,
            );
          }
          if (i < n - 1) {
            tl.to(
              card,
              { x: "-58vw", y: "-62vh", z: -300, rotationY: 32, rotationZ: -12, rotationX: -8, autoAlpha: 0, duration: 1, ease: "power2.in" },
              t + 0.4,
            );
          }
        });
        tl.set({}, {}, (n - 1) * 1.4 + 0.6);

        return () => {
          el.classList.remove("is-pinned");
          el.style.removeProperty("--steps");
          gsap.set(cards, { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  const total = String(RELEASED.length).padStart(2, "0");

  return (
    <section id="makes" ref={root} className="makes s-rel" aria-label="Released songs">
      <div className="s-rel__sticky">
        <svg className="s-rel__lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-40 760 C 360 700, 520 380, 900 420 S 1380 200, 1500 120" />
          <path d="M-40 820 C 420 780, 600 470, 960 500 S 1400 300, 1500 240" />
          <path d="M-40 880 C 480 860, 680 560, 1020 580 S 1420 400, 1500 360" />
        </svg>

        <div className="s-rel__intro">
          <h2 className="sticker sticker--cream s-rel__sticker">Released</h2>
          <p className="s-rel__title">
            Songs that
            <br />
            travel.
          </p>
          <p className="s-rel__lede">Every video, one press away. Nothing loads until you hit play.</p>
          <div className="s-rel__links">
            <a href={CHANNELS.youtube} target="_blank" rel="noopener">YouTube ↗</a>
            <a href={CHANNELS.spotify} target="_blank" rel="noopener">Spotify ↗</a>
          </div>
          <div className="s-rel__count" aria-hidden="true">
            <span className="s-rel__count-now">01</span> / {total}
            <span className="s-rel__bar"><i /></span>
          </div>
        </div>

        <ol className="s-rel__stage">
          {RELEASED.map((r, i) => (
            <li key={r.slug} className="s-rel__card" style={{ zIndex: RELEASED.length - i }}>
              <button type="button" className="s-rel__cover" onClick={() => openVideo(r.yt, r.title)} aria-label={`Play ${r.title}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/released/${r.slug}.jpg`} alt="" width={640} height={360} loading="lazy" decoding="async" />
                <span className="s-rel__play" aria-hidden="true">▶ Play</span>
              </button>
              <div className="s-rel__meta">
                <span className="s-rel__num">
                  {String(i + 1).padStart(2, "0")} | {total}
                </span>
                <span className="s-rel__year">{r.year}</span>
              </div>
              <h3 className="s-rel__name">{r.title}</h3>
              <p className="s-rel__line">{r.line}</p>
              <div className="s-rel__card-links">
                <a href={`https://youtu.be/${r.yt}`} target="_blank" rel="noopener">YouTube ↗</a>
                {r.spotify && (
                  <a href={r.spotify} target="_blank" rel="noopener">Spotify ↗</a>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { RELEASED } from "@/lib/content";
import { openVideo } from "./VideoLightbox";
import "./released.css";

gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin, useGSAP);

/**
 * "Released": a 1:1 port of the Technology block on 247artists.com
 * (s-features-home), with Jenva's songs in the boxes.
 * - Six lines are drawn on a canvas through three pairs of points and grow
 *   along their path as you scroll, then retract.
 * - Each song is a 3D box (front, back and four sides) that rises flat from
 *   the bottom edge, stands up in the middle, then tumbles away top-left.
 * - Covers only: the YouTube video loads when someone presses the picture.
 * Same timings, eases and maths as the original; only the content changes.
 */

const LINES = 6;
const INK = "#2a2119";

type Pt = { x: number; y: number };
type Line = { points: Pt[]; start: number; end: number };

export default function Released() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const canvas = el.querySelector<HTMLCanvasElement>(".s-rel__canvas")!;
      const featuresEl = el.querySelector<HTMLElement>(".s-rel__features")!;
      const content = el.querySelector<HTMLElement>(".s-rel__content")!;
      const ruler = el.querySelector<HTMLElement>(".s-rel__ruler")!;
      const title = el.querySelector<HTMLElement>(".s-rel__title")!;
      const suptitle = el.querySelector<HTMLElement>(".s-rel__suptitle")!;
      const features = gsap.utils.toArray<HTMLElement>(".s-rel__box", el);
      const ctx = canvas.getContext("2d")!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let render = { width: 0, height: 0, dpi: 1 };
        let progress = 0;
        let paused = true;
        let lines: Line[] = [];
        let tl: gsap.core.Timeline | null = null;
        let split: SplitText | null = null;
        let live = true;

        const sw = () => window.innerWidth;
        const sh = () => window.innerHeight;

        const setCanvasSize = () => {
          render = { width: sw(), height: sh(), dpi: window.devicePixelRatio || 1 };
          canvas.width = render.width * render.dpi;
          canvas.height = render.height * render.dpi;
        };

        const setLines = () => {
          const s = featuresEl.getBoundingClientRect();
          const i = s.width;
          const e = s.height;
          const small = sw() < 987;
          const steps: { p1: Pt; p2: Pt }[] = [];
          steps.push({
            p1: { x: s.left + 0.198 * i - (small ? 0.3 * i : 0) - i * progress * 0.0125, y: -0.1 * e },
            p2: { x: s.left + 0.245 * i - (small ? 0.25 * i : 0) + i * progress * 0.025, y: -0.1 * e },
          });
          const p1 = { x: s.left + 0.35 * i - i * progress * 0.05 - (small ? 0.1 * i : 0), y: 0.4 * e };
          const h = 0.125 * i;
          const a = (-25 * Math.PI) / 180;
          steps.push({
            p1,
            p2: { x: Math.cos(a) * h + p1.x + i * progress * 0.1 + (small ? 0.1 * i : 0), y: Math.sin(a) * h + p1.y },
          });
          steps.push({
            p1: { x: s.left + i * (1.25 - 0.25 * progress), y: 2 * e },
            p2: { x: s.left + i * (1.75 + progress) + e, y: e },
          });
          lines.forEach((l) => (l.points = []));
          steps.forEach(({ p1, p2 }) => {
            const dx = (p2.x - p1.x) / LINES;
            const dy = (p2.y - p1.y) / LINES;
            for (let k = 0; k < LINES; k++) lines[k].points.push({ x: p1.x + dx * k, y: p1.y + dy * k });
          });
        };

        const initLines = () => {
          lines = Array.from({ length: LINES }, () => ({ points: [], start: 0, end: 0.1 }));
          setLines();
        };

        const drawLines = () => {
          const t = 0.1;
          for (const line of lines) {
            const pts = line.points;
            let d = `M ${pts[0].x} ${pts[0].y} `;
            pts.forEach((pt, k) => {
              const prev = pts[k - 1] ?? pt;
              const r1 = Math.hypot(pt.x - prev.x, pt.y - prev.y);
              const a1 = Math.atan2(pt.y - prev.y, pt.x - prev.x);
              const c1 = { x: prev.x + Math.cos(a1) * r1 * t, y: prev.y + Math.sin(a1) * r1 * t };
              const next = pts[k + 1] ?? pt;
              const r2 = Math.hypot(next.x - pt.x, next.y - pt.y);
              const a2 = Math.atan2(next.y - pt.y, next.x - pt.x);
              const c2 = { x: pt.x - Math.cos(a2) * r2 * t, y: pt.y - Math.sin(a2) * r2 * t };
              d += `C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${pt.x} ${pt.y} `;
            });
            const raw = MotionPathPlugin.stringToRawPath(d);
            const sliced = MotionPathPlugin.sliceRawPath(raw, line.start, line.end);
            ctx.strokeStyle = INK;
            ctx.stroke(new Path2D(MotionPathPlugin.rawPathToString(sliced)));
          }
        };

        const tick = () => {
          if (paused) return;
          progress += 1 * ((tl ? tl.progress() : 0) - progress);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.scale(render.dpi, render.dpi);
          setLines();
          drawLines();
          ctx.restore();
        };

        const initScroll = () => {
          const n = ruler.offsetWidth;
          const a = ruler.offsetHeight;
          const d = features[0].offsetWidth;
          const l = features[0].offsetHeight;
          const W = sw();
          const H = sh();
          tl?.revert();
          split?.revert();
          gsap.set(features, { rotateX: -90 });
          split = SplitText.create(title, { type: "chars,words,lines", linesClass: "line", wordsClass: "word", charsClass: "char" });
          tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 125%", end: W < 576 ? "bottom -25%" : "bottom 25%", scrub: 0.5 },
          });
          let w = 0;
          let p = 1.5;
          if (W < 576) {
            w += 1.2;
            p += 0.15;
          } else if (W < 767) {
            w += 1.2;
            p += 0.2;
          } else if (W < 987) {
            w += 1.2;
          }
          tl.fromTo(lines, { end: 0 }, { end: 1, duration: 4, ease: "linear", stagger: -0.05 }, 0.25);
          tl.fromTo([suptitle, ...split.lines], { y: 0.5 * H }, { y: 0, ease: "power3.out", duration: 1.5, stagger: { each: 0.05 } }, 1);
          if (W < 987) tl.fromTo(content, { y: "-75%" }, { y: "50%", ease: "power3.inOut", duration: 0.6 }, 0);
          features.forEach((f, i) => {
            f.style.zIndex = String(i);
            tl!.fromTo(f, { y: a + 1 }, { y: 0, ease: "power2.inOut", duration: 0.5 }, w);
            w = p + 0.5;
            tl!.to(f, { x: -1 * n, y: -H + (H - l + (W < 987 ? 0 : a)) / 2, ease: "power3.inOut", duration: 1.1 }, p);
            tl!.to(f, { rotateX: 0, ease: "power3.inOut", duration: 1.1 }, p);
            tl!.to(f, { rotateZ: -65, rotateY: 45, rotateX: -180, scale: 0, ease: "power1.inOut", duration: 1.5 }, p + 1.1);
            tl!.to(f, { x: -2 * d, ease: "power1.inOut", duration: 1.5 }, p + 1.1);
            tl!.to(f, { y: -1 * (H + 0.5 * l), ease: "power1.inOut", duration: 1.5 }, p + 1.1);
            p += 1;
          });
          tl.fromTo(lines, { start: 0 }, { start: 0.5, duration: 3, ease: "linear", stagger: -0.05 }, "-=2");
          tl.to([suptitle, ...split.lines], { y: "-20vh", ease: "power3.in", duration: 2 }, "-=2");
        };

        setCanvasSize();
        initLines();
        document.fonts.ready.then(() => {
          if (!live) return;
          initScroll();
          ScrollTrigger.refresh();
        });

        // Only draw while the section is on screen.
        const io = new IntersectionObserver(([e]) => (paused = !e.isIntersecting));
        io.observe(el);
        gsap.ticker.add(tick);

        let lastW = sw();
        let timer = 0;
        const onResize = () => {
          clearTimeout(timer);
          timer = window.setTimeout(() => {
            // Phones fire resize when the address bar moves: only rebuild on a real change.
            if (sw() === lastW && Math.abs(sh() - render.height) < 120) return;
            lastW = sw();
            setCanvasSize();
            initLines();
            initScroll();
          }, 150);
        };
        window.addEventListener("resize", onResize);

        return () => {
          live = false;
          clearTimeout(timer);
          window.removeEventListener("resize", onResize);
          gsap.ticker.remove(tick);
          io.disconnect();
          tl?.revert();
          split?.revert();
          gsap.set(features, { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  const total = String(RELEASED.length).padStart(2, "0");

  return (
    <section id="makes" ref={root} className="makes s-rel" aria-label="Released songs" style={{ "--count": RELEASED.length } as React.CSSProperties}>
      <div className="s-rel__inner">
        <div className="s-rel__content">
          <h2 className="s-rel__suptitle sticker sticker--cream">Released</h2>
          <p className="s-rel__title">
            Songs that
            <br />
            travel.
          </p>
        </div>

        <div className="s-rel__features">
          {RELEASED.map((r, i) => {
            const num = String(i + 1).padStart(2, "0");
            return (
              <article key={r.slug} className="s-rel__box">
                <div className="s-rel__face">
                  <div className="s-rel__counter">
                    <span>{num}</span>
                    <span>{total}</span>
                  </div>
                  <div className="s-rel__icon" aria-hidden="true">
                    <svg viewBox="0 0 71 71" fill="none">
                      <circle cx="35.5" cy="35.5" r="27" fill={INK} />
                      <circle cx="35.5" cy="35.5" r="5" fill="#fff" />
                    </svg>
                  </div>
                  <div className="s-rel__text">
                    <h3 className="s-rel__name">{r.title}</h3>
                    <p className="s-rel__desc">
                      {r.year}. {r.line}
                    </p>
                  </div>
                  <div className="s-rel__images">
                    <button type="button" className="s-rel__image" onClick={() => openVideo(r.yt, r.title)} aria-label={`Play ${r.title}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/media/released/${r.slug}.jpg`} alt="" width={640} height={360} loading="lazy" decoding="async" />
                      <span className="s-rel__play" aria-hidden="true">
                        ▶ Play
                      </span>
                    </button>
                  </div>
                </div>
                <div className="s-rel__side-counter" aria-hidden="true">
                  {num}
                </div>
                <div className="s-rel__side s-rel__side--v" aria-hidden="true" />
                <div className="s-rel__side s-rel__side--h" aria-hidden="true" />
              </article>
            );
          })}
        </div>

        <div className="s-rel__ruler" aria-hidden="true" />
        <canvas className="s-rel__canvas" aria-hidden="true" />
      </div>
    </section>
  );
}

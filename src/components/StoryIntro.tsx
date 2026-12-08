"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import "./story-intro.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * Lead-in to "Our story": a recreation of the "The music business can be hard"
 * block on 247artists.com. A tall section whose content is fixed and clipped to
 * the section, so it is revealed like a curtain. While it scrolls:
 * - the first message rises in, its giant words shrink into place one by one,
 *   the second line slides left and the small sentence fades in beside it;
 * - the first message leaves upwards and the second one, a paragraph with coloured
 *   pill words (247's "Education / Technology / Network" line), rises in line by line;
 * - the last pill, "gives back", then grows to fill the screen in its cream colour,
 *   which is the background of the Tugende section that follows;
 * - seven thin vertical lines on a canvas close in on the centre, where the
 *   "Our story" centre line carries on.
 * The section overlaps the end of the previous one by one screen, and its colour
 * comes up over it in six bars, in random order (247 does this with its hero).
 */

const TOTAL_LINES = 7;
const BARS = 6;

export default function StoryIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
      const message1 = q<HTMLElement>(".s-intro__message--1");
      const message2 = q<HTMLElement>(".s-intro__message--2");
      const s1t1 = q<HTMLElement>(".js-s1-t1");
      const s1t2 = q<HTMLElement>(".js-s1-t2");
      const s2 = q<HTMLElement>(".js-s2");
      const s3 = q<HTMLElement>(".js-s3");
      const pill = q<HTMLElement>(".js-pill-next");
      const fill = q<HTMLElement>(".s-intro__fill");
      const canvas = q<HTMLCanvasElement>(".s-intro__canvas");
      const inner = q<HTMLElement>(".s-intro__inner");
      const ctx = canvas.getContext("2d")!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let live = true;
        let scene: gsap.Context | null = null;
        // Drawing state, tweened by the timeline.
        const lines = { width: 0, small: 0 };
        let paused = true;
        let W = 0;
        let H = 0;
        let dpi = 1;

        const sizeCanvas = () => {
          W = window.innerWidth;
          H = window.innerHeight;
          dpi = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = W * dpi;
          canvas.height = H * dpi;
          lines.width = W / (TOTAL_LINES - 1);
          lines.small = 0.4 * lines.width;
        };

        const draw = () => {
          if (paused) return;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.scale(dpi, dpi);
          const span = lines.width * (TOTAL_LINES - 1);
          const x0 = (W - span) / 2;
          ctx.strokeStyle = "rgba(42, 33, 25, 0.34)";
          ctx.lineWidth = 1;
          for (let i = 0; i < TOTAL_LINES; i++) {
            const x = Math.round(x0 + i * lines.width) + 0.5;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, H);
            ctx.stroke();
          }
          ctx.restore();
        };

        const build = () => {
          scene?.revert();
          inner.style.removeProperty("clip-path");
          sizeCanvas();
          scene = gsap.context(() => {
            // Split, then measure where each giant word must grow from.
            const st1 = SplitText.create([s1t1, s1t2], { type: "chars,words,lines", linesClass: "line", wordsClass: "word", charsClass: "char" });
            const st2 = SplitText.create(s2, { type: "chars,words,lines", linesClass: "line", wordsClass: "word", charsClass: "char" });
            const st3 = SplitText.create(s3, { type: "lines", linesClass: "line" });

            const r = message1.getBoundingClientRect();
            const a = s1t1.getBoundingClientRect();
            const b = s1t2.getBoundingClientRect();
            const scale = W / Math.max(a.width, b.width);
            const offset = (a.width - b.width) / 2;
            message1.style.setProperty("--offset", `${offset}px`);
            // Start the small sentence just after the end of the second line once it has slid left.
            message1.style.setProperty("--small-x", `${Math.max(offset, b.width - a.width / 2)}px`);
            message1.style.setProperty("--scale", `${scale}`);
            const centered = getComputedStyle(s1t1).textAlign === "center";
            const cx = r.left + (centered ? r.width / 2 : 0);
            const cy = r.top + r.height / 2;
            for (const word of st1.words as HTMLElement[]) {
              const w = word.getBoundingClientRect();
              word.style.setProperty("--origin-x", `${0.9 * (cx - (w.left + w.width / 2))}px`);
              word.style.setProperty("--origin-y", `${0.9 * (cy - (w.top + w.height / 2))}px`);
            }

            // Where the "gives back" pill sits once the paragraph is in place.
            const p = pill.getBoundingClientRect();
            const pillRadius = p.height / 2;
            const fromClip = `inset(${p.top}px ${W - p.right}px ${H - p.bottom}px ${p.left}px round ${pillRadius}px)`;

            const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 0%", end: "bottom 0%", scrub: 0.25 } });
            tl.fromTo(message1, { y: H }, { y: 0, duration: 0.6, ease: "expo.out" }, 0);
            tl.to(message1.querySelectorAll(".word"), { scale: 1, duration: 0.1, ease: "expo.inOut", stagger: { each: 0.05 } }, 0.9);
            tl.to(lines, { width: lines.small, duration: 1, ease: "expo.inOut" }, 0.4);
            if (W > 987) {
              tl.from(st2.lines, { opacity: 0, x: offset, duration: 0.4, ease: "expo.out", stagger: 0.02 }, 1.575);
              tl.to(s1t2, { x: -offset, duration: 0.4, ease: "expo.inOut" }, 1.4);
            } else {
              tl.fromTo(st2.lines, { opacity: 0, y: "100%" }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out", stagger: 0.05 }, 1.5);
            }
            tl.to(message1, { y: -H, duration: 0.65, ease: "expo.in" }, 1.9);
            tl.fromTo(st3.lines, { y: H * 0.6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: "expo.out", stagger: { each: 0.06 } }, 2.4);
            tl.to(lines, { width: 0.75 * lines.small, duration: 2, ease: "power4.in" }, 2.4);
            // The pill becomes the next section's background.
            tl.set(fill, { autoAlpha: 1 }, 3.8);
            tl.fromTo(fill, { clipPath: fromClip }, { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.9, ease: "expo.inOut", immediateRender: false }, 3.8);
            tl.to(message2, { autoAlpha: 0, duration: 0.3, ease: "none" }, 4.15);
            tl.to({}, { duration: 0.4 }, 4.7);

            // Entrance: six bars of colour rise from the bottom over the previous section.
            const barW = W / BARS;
            const bars = Array.from({ length: BARS }, (_, i) => ({ x: i * barW, h: 0 }));
            const drawBars = () => {
              let path = "";
              for (const { x, h } of bars) path += `M ${x} ${H} h ${barW} v ${-h} h ${-barW} Z `;
              inner.style.clipPath = `path('${path || "M0 0Z"}')`;
            };
            gsap
              .timeline({
                scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: 0.25 },
                onUpdate: drawBars,
                onComplete: () => void (inner.style.clipPath = "none"),
                onReverseComplete: drawBars,
              })
              .to(bars, { h: H, duration: 0.5, ease: "power3.inOut", stagger: { each: 0.1, from: "random" } });
            drawBars();
            if (ScrollTrigger.positionInViewport(el, "top") <= 0) inner.style.clipPath = "none";

            // Only draw while the section is on screen.
            ScrollTrigger.create({
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              onToggle: (self) => {
                paused = !self.isActive;
                draw();
              },
            });
          }, el);
          ScrollTrigger.refresh();
        };

        let timer = 0;
        let lastW = window.innerWidth;
        const onResize = () => {
          // Phones fire resize when the toolbar hides: only rebuild on a real width change.
          if (window.innerWidth === lastW) return;
          lastW = window.innerWidth;
          clearTimeout(timer);
          timer = window.setTimeout(build, 200);
        };

        document.fonts.ready.then(() => {
          if (!live) return;
          build();
          gsap.ticker.add(draw);
          window.addEventListener("resize", onResize);
        });

        return () => {
          live = false;
          clearTimeout(timer);
          gsap.ticker.remove(draw);
          window.removeEventListener("resize", onResize);
          scene?.revert();
        };
      });
    },
    { scope: root },
  );

  return (
    <section className="s-intro" ref={root} aria-label="From the streets to stages. It started with freestyles on the streets of Uganda. From the Pearl of Africa, Jenva blends Afrobeats with the lyrical prowess of Hip-hop, sings in English, Swahili and Luganda, and always gives back.">
      <div className="s-intro__inner">
        <div className="s-intro__message s-intro__message--1" aria-hidden="true">
          <div className="s-intro__text s-intro__text--big js-s1-t1">From the streets</div>
          <div className="s-intro__text s-intro__text--big js-s1-t2">to stages.</div>
          <div className="s-intro__text s-intro__text--small js-s2">
            It started with freestyles on the streets of Uganda...
          </div>
        </div>
        <div className="s-intro__message s-intro__message--2" aria-hidden="true">
          <p className="s-intro__para js-s3">
            From the Pearl of Africa, Jenva blends <span className="s-intro__pill s-intro__pill--green">Afrobeats</span>{" "}
            with the lyrical prowess of <span className="s-intro__pill s-intro__pill--purple">Hip-hop</span>, sings in{" "}
            <span className="s-intro__pill s-intro__pill--coral">English, Swahili &amp; Luganda</span>, and always{" "}
            <span className="s-intro__pill s-intro__pill--cream js-pill-next">gives back</span>.
          </p>
        </div>
        <div className="s-intro__fill" aria-hidden="true" />
        <canvas className="s-intro__canvas" aria-hidden="true" />
      </div>
    </section>
  );
}

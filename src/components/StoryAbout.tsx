"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { openVideo } from "./VideoLightbox";
import "./story-about.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * "Tugende: More than music": a recreation of the About block on 247artists.com,
 * with the Tugende text in a donation card under the closing line.
 * - The title's words rise out of their lines while the header drifts up (scrubbed).
 * - Four videos open with a "pixel slice" mask: 15 horizontal strips grow from the
 *   centre, the middle strip first, one video every 200 ms.
 * - The small videos and the closing text drift at different speeds (parallax).
 */

const MEDIA = [
  // The Tugende film loops in the big mask; the small ones are stills from it,
  // so only the film moves and nothing competes with it.
  { name: "story-montage", parallax: 0, still: false },
  { name: "story-1", parallax: 0.4, still: true },
  { name: "story-2", parallax: 0.5, still: true },
  { name: "story-3", parallax: 0.6, still: true },
];

// TODO: swap for the Tugende donation page once there is one.
const SUPPORT_HREF = "mailto:bookingsslfiq@gmail.com?subject=Supporting%20Tugende";

// The full Tugende film ("Where Pan / Tugende") on YouTube.
const FILM_ID = "1EuDQTnZ7kE";

const SLICES = 15;
const CORNER = 2;

type Slice = { y: number; width: number };

/** One masked video: keeps its slice widths and draws them as a clip path. */
function sliceReveal(el: HTMLElement, media: HTMLVideoElement | HTMLImageElement) {
  let w = 0;
  let h = 0;
  let size = 0;
  let slices: Slice[] = [];
  let tl: gsap.core.Timeline | null = null;
  let revealed = false;

  const measure = () => {
    w = el.offsetWidth;
    h = el.offsetHeight;
    size = h / SLICES;
    slices = [];
    for (let e = 0; e < SLICES; e++) {
      // The first and last strips are a little shorter: rounded "pixel" corners.
      const k = Math.max(e < SLICES / 2 ? CORNER - e : e - (SLICES - CORNER - 1), 0);
      slices.push({ y: size * e, width: w - size * k });
    }
  };

  const draw = () => {
    let path = "";
    for (const { y, width } of slices) {
      const x = (w - width) / 2;
      path += `M ${x} ${y} L ${x + width} ${y} L ${x + width} ${y + size} L ${x} ${y + size} Z `;
    }
    el.style.setProperty("--clip-path", `path('${path}')`);
  };

  const build = () => {
    tl?.kill();
    tl = gsap.timeline({ onUpdate: draw, paused: true, onComplete: () => void (revealed = true) });
    tl.from(slices, {
      width: 0,
      duration: 1.2,
      ease: "expo.inOut",
      stagger: { amount: 0.4, from: Math.round(SLICES / 2) },
    }, 0);
    draw();
  };

  measure();
  build();

  return {
    show() {
      if (media instanceof HTMLImageElement) {
        if (media.complete) tl?.play();
        else media.addEventListener("load", () => tl?.play(), { once: true });
      } else {
        media.play().catch(() => {});
        if (media.readyState >= 3) tl?.play();
        else media.addEventListener("canplaythrough", () => tl?.play(), { once: true });
      }
      // Slow connections: don't keep the frame empty forever.
      gsap.delayedCall(2.5, () => tl?.play());
    },
    resize() {
      const progress = tl?.progress() ?? 0;
      const playing = tl?.isActive();
      measure();
      if (revealed) {
        draw();
        return;
      }
      build();
      tl?.progress(progress);
      if (playing) tl?.play();
    },
    kill() {
      tl?.kill();
    },
  };
}

export default function StoryAbout() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const header = el.querySelector<HTMLElement>(".s-about__header")!;
      const title = el.querySelector<HTMLElement>(".s-about__title")!;
      const medias = el.querySelector<HTMLElement>(".s-about__medias")!;
      const items = gsap.utils.toArray<HTMLElement>(".s-about__video", el);
      const medias_ = items.map((m) => m.querySelector<HTMLVideoElement | HTMLImageElement>("video, img")!);
      const videos = medias_.filter((m): m is HTMLVideoElement => m instanceof HTMLVideoElement);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let live = true;
        let split: SplitText | null = null;

        // Masks, reveal and play/pause.
        const reveals = items.map((m, i) => sliceReveal(m, medias_[i]));
        const ro = new ResizeObserver(() => reveals.forEach((r) => r.resize()));
        items.forEach((m) => ro.observe(m));

        let shown = false;
        const timers: number[] = [];
        ScrollTrigger.create({
          trigger: medias,
          start: "top 75%",
          once: true,
          onEnter: () => {
            shown = true;
            reveals.forEach((r, i) => timers.push(window.setTimeout(() => r.show(), 200 * i)));
          },
        });
        // Keep the page light: pause the loops while they are off screen.
        ScrollTrigger.create({
          trigger: medias,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (!shown) return;
            videos.forEach((v) => (self.isActive ? v.play().catch(() => {}) : v.pause()));
          },
        });

        // Parallax, like Luge: y runs from +amp·h/2 to −amp·h/2 across the viewport.
        items.forEach((m, i) => {
          const amp = MEDIA[i].parallax;
          if (!amp) return;
          gsap.fromTo(
            m,
            { y: () => (amp * m.offsetHeight) / 2 },
            {
              y: () => (-amp * m.offsetHeight) / 2,
              ease: "none",
              scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
            },
          );
        });
        // The big video moves inside its frame instead.
        gsap.fromTo(
          medias_[0],
          { yPercent: 5, scale: 1.1 },
          {
            yPercent: -5,
            scale: 1.1,
            ease: "none",
            scrollTrigger: { trigger: items[0], start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        const text = el.querySelector<HTMLElement>(".s-about__text")!;
        gsap.fromTo(
          text,
          { y: () => (0.5 * text.offsetHeight) / 2 },
          {
            y: () => (-0.5 * text.offsetHeight) / 2,
            ease: "none",
            scrollTrigger: { trigger: text, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          },
        );

        // Title: split once the real font is in, re-split if the lines change.
        document.fonts.ready.then(() => {
          if (!live) return;
          split = SplitText.create(title, {
            type: "chars,words,lines",
            linesClass: "line",
            wordsClass: "word",
            charsClass: "char",
            autoSplit: true,
            onSplit: (self) =>
              gsap
                .timeline({ scrollTrigger: { trigger: header, start: "top 100%", end: "bottom 50%", scrub: 0.75 } })
                .fromTo(header, { y: "25%" }, { y: "0%", ease: "linear", duration: 1 }, 0)
                .from(self.words, { y: "100%", ease: "power3.out", duration: 1, stagger: { each: 0.05 } }, 0),
          });
          ScrollTrigger.refresh();
        });

        return () => {
          live = false;
          timers.forEach(clearTimeout);
          ro.disconnect();
          reveals.forEach((r) => r.kill());
          split?.revert();
          items.forEach((m) => m.style.removeProperty("--clip-path"));
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="story" ref={root} className="section story s-about">
      <div className="s-about__container">
        <header className="s-about__header">
          <h2 className="s-about__suptitle sticker">Tugende</h2>
          <p className="s-about__title">More than music.</p>
        </header>

        <div className="s-about__medias">
          {MEDIA.map(({ name, still }, i) => (
            <div key={name} className={`s-about__video s-about__video--${i + 1}`}>
              {still ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/media/${name}.jpg`} alt="" loading="lazy" decoding="async" width={480} height={480} aria-hidden="true" />
              ) : (
              <video
                src={`/media/${name}.mp4`}
                poster={`/media/${name}-poster.jpg`}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
              />
              )}
              {i === 0 && (
                <button type="button" className="s-about__watch" onClick={() => openVideo(FILM_ID, "Where Pan / Tugende")}>
                  <span className="s-about__watch-icon" aria-hidden="true">▶</span> Watch the film
                </button>
              )}
            </div>
          ))}
        </div>

        <p className="s-about__text">Behind every child is a dream worth believing in.</p>

        <div className="s-about__card">
          <div className="s-about__card-cols">
            <p>
              Tugende was created to give young talent a chance to shine. Through Kibuli Kids, the project
              celebrates the children’s abilities while drawing attention to their dreams and the challenges they
              face.
            </p>
            <p>
              But talent alone is not enough — children also need support, care, and opportunities to build a
              better future. Every contribution, big or small, can help provide the resources they need and remind
              them that they are not forgotten.
            </p>
          </div>
          <div className="s-about__card-foot">
            <p className="s-about__card-ask">
              Be part of making those dreams possible. <strong>Your support can change a life.</strong>
            </p>
            <a className="s-about__card-btn" href={SUPPORT_HREF}>
              Support Tugende <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

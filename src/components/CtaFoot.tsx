"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CHANNELS, LINKS } from "@/lib/content";
import "./cta-foot.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The last two blocks of 247artists.com, rebuilt: s-cta-home and site-foot.
 * A 300lvh section with a sticky stage. "Ready to start?" sits on a fixed,
 * striped coral layer; as you scroll, its six strips retract upward one by one
 * (staggered), uncovering an endless 3D tunnel drawn on a canvas where photos
 * fly toward you. The title lines drop in from above and the pixel button
 * follows. The footer sits over the bottom of the stage.
 * Timings were measured on the live 247 page (strip and line positions sampled
 * every 50px of scroll); colours and photos are ours.
 */

const PHOTOS = [
  "img-9.jpg", "network/perform.jpg", "img-5.jpg", "vibe-skate.jpg", "img-10.jpg",
  "network/live.jpg", "img-13.jpg", "vibe-dog.jpg", "img-12.jpg", "network/collaborate.jpg",
];
const STRIPS = 6;

export default function CtaFoot() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const intro = el.querySelector<HTMLElement>(".s-cta__intro")!;
      const introText = el.querySelector<HTMLElement>(".s-cta__intro-text")!;
      const lines = gsap.utils.toArray<HTMLElement>(".s-cta__line", el);
      const cta = el.querySelector<HTMLElement>(".s-cta__btn")!;
      const canvas = el.querySelector<HTMLCanvasElement>(".s-cta__canvas")!;
      const ctx = canvas.getContext("2d")!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // --- strips: each one retracts upward, in a shuffled order ---------------
        const strips = Array.from({ length: STRIPS }, () => ({ h: 1 }));
        const vw = () => intro.clientWidth;
        const vh = () => intro.clientHeight;
        const setClip = () => {
          const w = vw() / STRIPS;
          const H = vh();
          intro.style.setProperty("--strip-width", `${w}px`);
          const d = strips.map((s, i) => `M ${i * w} 0 h ${w} v ${(s.h * H).toFixed(2)} h ${-w} Z`).join(" ");
          intro.style.setProperty("--clip-path", `path('${d}')`);
        };
        setClip();

        // Section scroll = 2 viewport heights (300lvh with a 100lvh sticky stage).
        // Positions below are in viewport heights of scroll after the section top
        // reaches the top of the screen, as measured on 247.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.5 },
          onUpdate: setClip,
        });
        // timeline units: 1 = one viewport of scroll; 0 = section top at screen bottom
        const order = gsap.utils.shuffle([0, 1, 2, 3, 4, 5]);
        order.forEach((i, k) => {
          tl.fromTo(strips[i], { h: 1 }, { h: 0, duration: 1.05, ease: "power3.inOut" }, 1.15 + k * 0.035 + Math.random() * 0.04);
        });
        tl.fromTo(introText, { yPercent: 297 }, { yPercent: -486, duration: 3 }, 0);
        tl.fromTo(lines[0], { y: () => -vh() / 2 }, { y: 0, duration: 1.67, ease: "power2.out" }, 1.15);
        if (lines[1]) tl.fromTo(lines[1], { y: () => -vh() / 2 }, { y: 0, duration: 1.67, ease: "power2.out" }, 1.22);
        tl.fromTo(cta, { "--offset": () => `${-vh() / 2}px` }, { "--offset": "0px", duration: 1.67, ease: "power2.out" }, 1.3);
        tl.to({}, { duration: 0.01 }, 3);

        // --- tunnel ---------------------------------------------------------------
        const imgs = PHOTOS.map((src) => {
          const im = new Image();
          im.decoding = "async";
          im.src = `/media/${src}`;
          return im;
        });
        const BACK = 0.083; // back wall, as a fraction of the stage
        const RINGS = 11;
        const rand = gsap.utils.random;
        const flyers = imgs.map((img, i) => {
          let x = rand(-0.9, 0.9);
          const y = rand(-0.85, 0.85);
          if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) x = Math.sign(x || 1) * rand(0.55, 0.9);
          return { img, x, y, u: i / imgs.length };
        });
        let W = 0, H = 0, dpr = 1, phase = 0, last = performance.now(), running = false;
        const size = () => {
          const r = canvas.getBoundingClientRect();
          dpr = Math.min(2, window.devicePixelRatio || 1);
          W = r.width;
          H = r.height;
          canvas.width = Math.round(W * dpr);
          canvas.height = Math.round(H * dpr);
        };
        size();
        const pix = (x: number, y: number, w: number, h: number, s: number) => {
          ctx.beginPath();
          ctx.moveTo(x, y + 2 * s); ctx.lineTo(x + s, y + 2 * s); ctx.lineTo(x + s, y + s); ctx.lineTo(x + 2 * s, y + s); ctx.lineTo(x + 2 * s, y);
          ctx.lineTo(x + w - 2 * s, y); ctx.lineTo(x + w - 2 * s, y + s); ctx.lineTo(x + w - s, y + s); ctx.lineTo(x + w - s, y + 2 * s); ctx.lineTo(x + w, y + 2 * s);
          ctx.lineTo(x + w, y + h - 2 * s); ctx.lineTo(x + w - s, y + h - 2 * s); ctx.lineTo(x + w - s, y + h - s); ctx.lineTo(x + w - 2 * s, y + h - s); ctx.lineTo(x + w - 2 * s, y + h);
          ctx.lineTo(x + 2 * s, y + h); ctx.lineTo(x + 2 * s, y + h - s); ctx.lineTo(x + s, y + h - s); ctx.lineTo(x + s, y + h - 2 * s); ctx.lineTo(x, y + h - 2 * s);
          ctx.closePath();
        };
        const draw = (now: number) => {
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          phase = (phase + dt / 1.25) % 1;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);
          const cx = W / 2, cy = H / 2;
          ctx.strokeStyle = "rgba(235, 232, 219, 0.2)";
          ctx.lineWidth = 1;
          // cross-section rings, evenly spaced on a log scale, gliding toward you
          ctx.beginPath();
          for (let k = -1; k <= RINGS; k++) {
            const s = Math.pow(BACK, (k + 1 - phase) / RINGS);
            if (s > 1.3 || s < BACK) continue;
            ctx.rect(cx - (W / 2) * s, cy - (H / 2) * s, W * s, H * s);
          }
          ctx.rect(cx - (W / 2) * BACK, cy - (H / 2) * BACK, W * BACK, H * BACK);
          // lines running down the walls to the back wall
          const near = 1.6;
          const wall = (ax: number, ay: number) => {
            ctx.moveTo(cx + ax * (W / 2) * near, cy + ay * (H / 2) * near);
            ctx.lineTo(cx + ax * (W / 2) * BACK, cy + ay * (H / 2) * BACK);
          };
          for (let i = 0; i <= 12; i++) {
            const a = -1 + (2 * i) / 12;
            wall(a, -1);
            wall(a, 1);
          }
          for (let j = 1; j < 8; j++) {
            const a = -1 + (2 * j) / 8;
            wall(-1, a);
            wall(1, a);
          }
          ctx.stroke();
          // photos flying out of the tunnel
          const base = Math.max(W, H) * 0.16;
          for (const f of flyers) f.u = (f.u + dt / 9) % 1;
          [...flyers]
            .sort((a, b) => a.u - b.u)
            .forEach((f) => {
              const s = Math.pow(BACK, 1 - f.u * 1.12);
              if (!f.img.complete || !f.img.naturalWidth) return;
              const r = f.img.naturalWidth / f.img.naturalHeight;
              const w = base * s * (r >= 1 ? 1 : r);
              const h = base * s * (r >= 1 ? 1 / r : 1);
              const x = cx + f.x * (W / 2) * s - w / 2;
              const y = cy + f.y * (H / 2) * s - h / 2;
              ctx.save();
              ctx.globalAlpha = Math.min(1, f.u / 0.08);
              pix(x, y, w, h, Math.max(1.5, 7 * s));
              ctx.clip();
              ctx.drawImage(f.img, x, y, w, h);
              ctx.restore();
            });
          if (running) raf = requestAnimationFrame(draw);
        };
        let raf = 0;
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onToggle: (s) => {
            running = s.isActive;
            cancelAnimationFrame(raf);
            if (running) {
              last = performance.now();
              raf = requestAnimationFrame(draw);
            }
          },
        });
        let lastW = window.innerWidth;
        const onResize = () => {
          if (window.innerWidth === lastW) return;
          lastW = window.innerWidth;
          size();
          setClip();
        };
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          cancelAnimationFrame(raf);
          st.kill();
          tl.revert();
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="signal" ref={root} className="s-cta" aria-label="Stay connected">
      <div className="s-cta__inner">
        <div className="s-cta__intro" aria-hidden="true">
          <div className="s-cta__intro-text">Ready to start?</div>
        </div>
        <div className="s-cta__scene">
          <div className="s-cta__content">
            <h2 className="s-cta__title">
              <span className="s-cta__line">Stay connected to</span>
              <span className="s-cta__line">the movement</span>
            </h2>
            <a className="s-cta__btn" href={LINKS.paypal} target="_blank" rel="noopener">
              <span>Send your love</span>
            </a>
          </div>
          <canvas className="s-cta__canvas" aria-hidden="true" />
        </div>
      </div>

      <footer className="s-foot">
        <div className="s-foot__container">
          <div className="s-foot__b">
            <div className="s-foot__creds">©2026 Jenva Eyo</div>
            <ul className="s-foot__legals">
              <li>
                <a href={`mailto:${CHANNELS.booking}`}>Bookings</a>
              </li>
            </ul>
            <ul className="s-foot__socials">
              <li><a href={CHANNELS.instagram} target="_blank" rel="noreferrer noopener">Instagram</a></li>
              <li><a href={CHANNELS.youtube} target="_blank" rel="noreferrer noopener">YouTube</a></li>
              <li><a href={CHANNELS.spotify} target="_blank" rel="noreferrer noopener">Spotify</a></li>
            </ul>
          </div>
          <a className="s-foot__credits" href="#hero" aria-label="Back to top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/jenva-logo.svg" alt="" width={44} height={17} />
          </a>
        </div>
      </footer>
    </section>
  );
}

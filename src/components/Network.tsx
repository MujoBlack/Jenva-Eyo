"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import { CHANNELS } from "@/lib/content";
import "./network.css";

gsap.registerPlugin(ScrollTrigger, CustomEase, useGSAP);

/**
 * "Jenva 24/7": a 1:1 port of the Network block on 247artists.com
 * (s-community-home). A grid of 3D tiles, drawn on a canvas, surrounds the
 * centre card; as you scroll the tiles fly out toward you in random order,
 * their purple fronts peel away from the four photo tiles, and a giant clock
 * (hours, minutes, running seconds) sits behind it all.
 * Same grid maths, timings and ease as the original; our colours and content.
 */

const TILES = [
  { name: "Collaborate", role: "With other artists", img: "network/collaborate.jpg" },
  { name: "Perform", role: "Festival stages", img: "network/perform.jpg" },
  { name: "Style", role: "Afrique, on and off stage", img: "network/afrique.jpg" },
  { name: "Live", role: "Mic in hand, every night", img: "network/live.jpg" },
];
const SECONDS = Array.from({ length: 24 }, (_, i) => String((i % 12) * 5).padStart(2, "0"));

const INK = "#2a2119";
// Shockwave Coral fading to purple (Calvin's pick, 2026-12-09): faces start coral
// with cream sides and shift to purple faces with coral sides as you scroll.
// Midway one square "rings" ripple runs out from the card and nudges every
// waiting box forward, lighting its face.
const C0 = { front: [0xff, 0x8a, 0x5c], side: [0xeb, 0xe8, 0xdb] };
const C1 = { front: [0xa6, 0x7e, 0xff], side: [0xff, 0x8a, 0x5c] };
const GLOW = "#ffb08f";
const PAL = { front: "#ff8a5c", side: "#ebe8db" };
const lerpRgb = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
const setPalette = (t: number) => {
  PAL.front = lerpRgb(C0.front, C1.front, t);
  PAL.side = lerpRgb(C0.side, C1.side, t);
};

type V = { x: number; y: number; relX: number; relY: number; destX: number; destY: number; fromX: number; fromY: number; isBehind?: boolean };
type Grid = {
  width: number; height: number; tilesV: number; tilesH: number; midV: number; midH: number; tileRatio: number; tileSize: number;
  offsetV: number; offsetH: number; perspective: number; depth: number; cells: boolean[][]; tiles: Tile[];
};
type Render = { width: number; height: number; dpi: number };

class Tile {
  x: number; y: number; w: number; h: number; order: number; el: HTMLElement | null; z = 0;
  /** Extra push from the rings ripple, and the tile's ring index around the card. */
  bump = 0; ring = 0; dist = 0;
  frontVertices: V[] = []; backVertices: V[] = []; hasCover: boolean;
  cover: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null = null;
  bounding!: DOMRect;
  image: { img: HTMLImageElement; x: number; y: number; w: number; h: number; source: { x: number; y: number; w: number; h: number } } | null = null;
  texts: { value: string; x: number; y: number; color: string; font: string; letterSpacing: string }[] = [];

  constructor(x: number, y: number, w: number, h: number, order: number, el: HTMLElement | null, private p: { grid: Grid; render: Render; ctx: CanvasRenderingContext2D }) {
    this.x = x; this.y = y; this.w = w; this.h = h; this.order = order; this.el = el;
    this.setFrontVertices();
    this.setBackVertices();
    this.hasCover = !!el;
    if (el) {
      const img = el.querySelector("img")!;
      if (img.complete && img.naturalWidth) this.createCover();
      else img.addEventListener("load", () => this.createCover(), { once: true });
    }
  }

  createCover() {
    const el = this.el!;
    this.bounding = el.getBoundingClientRect();
    const img = el.querySelector("img")!;
    const r = img.getBoundingClientRect();
    const ratio = r.width / r.height;
    let sw = img.naturalWidth;
    let sh = sw / ratio;
    if (sh > img.naturalHeight) { sh = img.naturalHeight; sw = sh * ratio; }
    this.image = {
      img, x: r.x - this.bounding.x, y: r.y - this.bounding.y, w: r.width, h: r.height,
      source: { x: (img.naturalWidth - sw) / 2 + 2, y: (img.naturalHeight - sh) / 2 + 2, w: sw - 4, h: sh - 4 },
    };
    this.texts = [...el.querySelectorAll<HTMLElement>(".js-name, .js-role")].map((t) => {
      const cs = getComputedStyle(t);
      const b = t.getBoundingClientRect();
      return { value: t.innerText, x: b.x - this.bounding.x, y: b.y - this.bounding.y, color: cs.color, font: cs.font, letterSpacing: cs.letterSpacing };
    });
    const canvas = document.createElement("canvas");
    canvas.width = this.bounding.width;
    canvas.height = this.bounding.height;
    const ctx = canvas.getContext("2d")!;
    this.cover = { canvas, ctx };
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const im = this.image;
    ctx.drawImage(im.img, im.source.x, im.source.y, im.source.w, im.source.h, im.x, im.y, im.w, im.h);
    ctx.save();
    for (const t of this.texts) {
      ctx.fillStyle = t.color;
      ctx.font = t.font;
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = t.letterSpacing;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(t.value, t.x, t.y);
    }
    ctx.restore();
  }

  setFrontVertices() {
    const { grid, render } = this.p;
    const { x, y, w, h } = this;
    const o = { width: render.width * grid.perspective, height: render.height * grid.perspective, offsetX: 0, offsetY: 0 };
    o.offsetX = (render.width - o.width) / 2;
    o.offsetY = (render.height - o.height) / 2;
    this.frontVertices = [
      { x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h },
    ].map((t) => {
      const relX = t.x / render.width;
      const relY = t.y / render.height;
      return { ...t, relX, relY, destX: o.offsetX + relX * o.width, destY: o.offsetY + relY * o.height, fromX: t.x, fromY: t.y };
    });
  }

  setBackVertices() {
    const { grid, render } = this.p;
    const i = { width: render.width * grid.depth, height: render.height * grid.depth, offsetX: 0, offsetY: 0 };
    i.offsetX = (render.width - i.width) / 2;
    i.offsetY = (render.height - i.height) / 2;
    const s = { width: i.width * grid.perspective, height: i.height * grid.perspective, offsetX: 0, offsetY: 0 };
    s.offsetX = (render.width - s.width) / 2;
    s.offsetY = (render.height - s.height) / 2;
    const [a, , c] = this.frontVertices;
    this.backVertices = this.frontVertices.map((t) => {
      const x = i.offsetX + t.relX * i.width;
      const y = i.offsetY + t.relY * i.height;
      return {
        x, y, relX: t.relX, relY: t.relY,
        isBehind: x > a.x && x < c.x && y > a.y && y < c.y,
        destX: s.offsetX + t.relX * s.width, destY: s.offsetY + t.relY * s.height, fromX: x, fromY: y,
      };
    });
  }

  moved(t: V, k = 1) {
    const z = Math.min(1, this.z + this.bump);
    return { x: t.fromX + (t.destX - t.fromX) * z * k, y: t.fromY + (t.destY - t.fromY) * z * k };
  }

  draw() {
    this.moveElement();
    this.drawBack();
    this.drawCover();
    this.drawFront();
  }

  drawFront() {
    const { ctx, grid } = this.p;
    const fv = this.frontVertices;
    const k = this.hasCover ? 20 : 1;
    ctx.fillStyle = this.bump > 0.004 ? GLOW : PAL.front;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    fv.forEach((t, i) => {
      const { x, y } = this.moved(t, k);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (this.w > grid.tileSize || this.h > grid.tileSize) {
      ctx.beginPath();
      const a = this.moved(fv[0], k);
      const c = this.moved(fv[2], k);
      const r = c.x - a.x;
      const o = c.y - a.y;
      ctx.moveTo(a.x + r / 2, a.y);
      ctx.lineTo(a.x + r / 2, a.y + o);
      ctx.moveTo(a.x, a.y + o / 2);
      ctx.lineTo(a.x + r, a.y + o / 2);
      ctx.stroke();
    }
  }

  drawCover() {
    if (!this.cover) return;
    const a = this.moved(this.frontVertices[0]);
    const c = this.moved(this.frontVertices[2]);
    this.p.ctx.drawImage(this.cover.canvas, a.x, a.y, c.x - a.x, c.y - a.y);
  }

  drawBack() {
    const { ctx } = this.p;
    const bv = this.backVertices;
    const fv = this.frontVertices;
    ctx.fillStyle = PAL.side;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    const h = bv.findIndex((t) => t.isBehind);
    const r = h + 1 < bv.length ? h + 1 : 0;
    const o = r + 1 < bv.length ? r + 1 : 0;
    const n = o + 1 < bv.length ? o + 1 : 0;
    const l = this.moved(bv[r]);
    const c = this.moved(bv[o]);
    const d = this.moved(bv[n]);
    const a = this.moved(fv[h < 0 ? 0 : h]);
    const g = this.moved(fv[r]);
    const f = this.moved(fv[o]);
    const w = this.moved(fv[n]);
    ctx.moveTo(l.x, l.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.lineTo(w.x, w.y);
    ctx.lineTo(a.x, a.y);
    ctx.lineTo(g.x, g.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(f.x, f.y);
    ctx.closePath();
    ctx.stroke();
  }

  moveElement() {
    if (!this.el) return;
    const { grid } = this.p;
    const v = this.moved(this.frontVertices[0]);
    this.el.style.setProperty("--x", `${v.x}px`);
    this.el.style.setProperty("--y", `${v.y}px`);
    this.el.style.setProperty("--scale", String(1 + (grid.perspective - 1) * this.z));
  }
}

export default function Network() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const wrapper = el.querySelector<HTMLElement>(".s-net__inner")!;
      const content = el.querySelector<HTMLElement>(".s-net__content")!;
      const ruler = el.querySelector<HTMLElement>(".s-net__ruler")!;
      const canvas = el.querySelector<HTMLCanvasElement>(".s-net__canvas")!;
      const tileEls = gsap.utils.toArray<HTMLElement>(".s-net__tile", el);
      const hours = el.querySelector<HTMLElement>(".s-net__hours")!;
      const minutes = el.querySelector<HTMLElement>(".s-net__minutes")!;
      const seconds = el.querySelector<HTMLElement>(".s-net__seconds")!;
      const ctx = canvas.getContext("2d")!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        el.classList.add("is-static");
        return () => el.classList.remove("is-static");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { grid: null as unknown as Grid, render: { width: 0, height: 0, dpi: 1 } as Render, ctx };
        const fx = { colour: 0, wave: 0 };
        let tl: gsap.core.Timeline | null = null;
        let paused = true;

        const setBackgroundSize = () => {
          const first = seconds.firstElementChild as HTMLElement | null;
          if (first) seconds.style.setProperty("--w", `${first.offsetWidth}px`);
        };
        const setCanvasSize = () => {
          const r = wrapper.getBoundingClientRect();
          state.render = { width: r.width, height: r.height, dpi: window.devicePixelRatio || 1 };
          canvas.width = state.render.width * state.render.dpi;
          canvas.height = state.render.height * state.render.dpi;
        };

        const createTile = (t: number, e: number, size: string, node: HTMLElement | null = null) => {
          const g = state.grid;
          const c = g.offsetH + t * g.tileSize;
          const d = g.offsetV + e * g.tileSize;
          const a = g.tilesH / 2;
          const gg = g.tilesV / 2;
          const [f, w] = size.split("x").map(Number);
          for (let i = t; i < t + f; i++) for (let k = e; k < e + w; k++) g.cells[i][k] = true;
          let p = 999;
          for (let k = 0; k < f; k++) p = Math.min(p, Math.abs(t + k - a));
          let u = 999;
          for (let k = 0; k < w; k++) u = Math.min(u, Math.abs(e + k - gg));
          const tile = new Tile(c, d, g.tileSize * f, g.tileSize * w, p + u, node, state);
          const cx = c + (g.tileSize * f) / 2 - state.render.width / 2;
          const cy = d + (g.tileSize * w) / 2 - state.render.height / 2;
          tile.ring = Math.max(Math.abs(cx), Math.abs(cy)) / g.tileSize;
          tile.dist = Math.hypot(cx, cy);
          g.tiles.push(tile);
        };
        const hasEmpty = () => state.grid.cells.some((col) => col.some((v) => !v));
        const pick = (): { x: number; y: number } => {
          const g = state.grid;
          for (;;) {
            const x = Math.floor(Math.random() * g.tilesH);
            const y = Math.floor(Math.random() * g.tilesV);
            if (!g.cells[x][y]) return { x, y };
          }
        };

        const setGrid = () => {
          const s = wrapper.getBoundingClientRect();
          const h = content.getBoundingClientRect();
          const r = (s.width - h.width) / 2;
          const o = (s.height - h.height) / 2;
          const n = ruler.offsetWidth;
          const l = Math.round(h.width) / n;
          const c = 2 * Math.ceil(o / n) + l;
          const d = 2 * Math.ceil(r / n) + l;
          const a = Math.floor(c / 2);
          const g = Math.floor(d / 2);
          state.grid = {
            width: d * n, height: c * n, tilesV: c, tilesH: d, midV: a, midH: g, tileRatio: l, tileSize: n,
            offsetV: (s.height - c * n) / 2, offsetH: (s.width - d * n) / 2,
            perspective: Math.max(s.width / h.width, s.height / h.height) * (1 + 0.25 * l),
            depth: Math.max(1 - h.width / s.width + 0.01, 0.925),
            cells: [], tiles: [],
          };
          for (let t = 0; t < d; t++) {
            state.grid.cells[t] = [];
            for (let e = 0; e < c; e++) state.grid.cells[t][e] = e >= a - l / 2 && e <= a + l / 2 - 1 && t >= g - l / 2 && t <= g + l / 2 - 1;
          }
          // The four photo tiles take fixed 2x2 places around the card, as on 247.
          if (l === 2) {
            tileEls.forEach((node, i) => {
              const pos = [[g + 1, a - 3], [g + 2, a], [g - 3, a], [g - 4, a - 2]][i];
              if (!pos) return;
              const [x, y] = pos;
              if (x >= 0 && x < d - 2 && y >= 0 && y < c - 2) createTile(x, y, "2x2", node);
            });
          }
          while (hasEmpty()) {
            const { x, y } = pick();
            createTile(x, y, "1x1");
          }
        };

        const initScroll = () => {
          tl?.revert();
          tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 100%", end: "bottom 100%", scrub: 0.25 } });
          tl.fromTo(el, { "--progress": 0 }, { "--progress": 1, ease: "power1.out", duration: 3 }, 0);
          // Shockwave: boxes leave ring by ring from the card, photo boxes first.
          const n = state.grid.tiles.length;
          const lead = state.grid.tileSize * 0.36;
          const order = [...state.grid.tiles].sort((a, b) => a.dist - (a.el ? lead : 0) - (b.dist - (b.el ? lead : 0)));
          tl.fromTo(
            order,
            { z: 0 },
            {
              z: 1,
              duration: 3,
              ease: CustomEase.create("netTiles", "M0,0,C0.5,0,0.581,0.047,0.625,0.073,0.72,0.13,0.9,0.23,1,1"),
              stagger: 0.1,
            },
            3,
          );
          const span = 3 + 0.1 * (n - 1);
          tl.fromTo(fx, { colour: 0 }, { colour: 1, ease: "none", duration: span }, 3);
          tl.fromTo(fx, { wave: 0 }, { wave: 1, ease: "none", duration: Math.min(3, span * 0.3) }, 3 + span * 0.38);
        };

        const init = () => {
          setBackgroundSize();
          setCanvasSize();
          setGrid();
          initScroll();
        };

        const setTime = () => {
          const d = new Date();
          hours.style.setProperty("--h", String(d.getHours()));
          minutes.style.setProperty("--m", String(d.getMinutes()));
          seconds.style.setProperty("--s", String((d.getSeconds() + d.getMilliseconds() / 1000) / 60));
        };

        const tick = () => {
          if (paused || !state.grid) return;
          const { render } = state;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.scale(render.dpi, render.dpi);
          setPalette(fx.colour);
          const maxRing = state.grid.tilesH / 2 + 1;
          const front = fx.wave * (maxRing + 1.5);
          for (const t of state.grid.tiles) {
            const ph = (front - t.ring) / 1.5;
            t.bump = fx.wave > 0 && fx.wave < 1 && ph > 0 && ph < 1 && !t.el ? Math.sin(ph * Math.PI) * 0.05 * (1 - t.z) : 0;
          }
          [...state.grid.tiles].sort((a, b) => b.order - a.order).forEach((t) => t.draw());
          setTime();
          ctx.restore();
        };

        document.fonts.ready.then(() => {
          init();
          ScrollTrigger.refresh();
        });
        const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom top", onToggle: (s) => (paused = !s.isActive) });
        gsap.ticker.add(tick);

        let lastW = window.innerWidth;
        let timer = 0;
        const onResize = () => {
          clearTimeout(timer);
          timer = window.setTimeout(() => {
            if (window.innerWidth === lastW) return;
            lastW = window.innerWidth;
            init();
          }, 150);
        };
        window.addEventListener("resize", onResize);

        return () => {
          clearTimeout(timer);
          window.removeEventListener("resize", onResize);
          gsap.ticker.remove(tick);
          st.kill();
          tl?.revert();
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="network" ref={root} className="s-net" aria-label="Jenva 24/7">
      <div className="s-net__inner">
        <div className="s-net__content">
          <h2 className="s-net__title">
            <span className="s-net__suptitle sticker sticker--coral">Jenva 24/7</span>
            Always on.
          </h2>
          <p className="s-net__text">
            Stage lights, festival crowds, late-night collabs and the Afrique fit. Jenva&rsquo;s world never switches off,
            and it moves with everyone in it.
          </p>
        </div>

        <div className="s-net__tiles" aria-hidden="true">
          {TILES.map((t) => (
            <figure key={t.name} className="s-net__tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="s-net__image" src={`/media/${t.img}`} width={720} height={720} alt="" />
              <figcaption className="s-net__caption">
                <h3 className="s-net__name js-name">{t.name}</h3>
                <p className="s-net__role js-role">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="s-net__ruler" />

        <a className="s-net__cta btn-pixel" href={CHANNELS.instagram} target="_blank" rel="noopener">
          <span>Follow the journey</span>
        </a>

        <div className="s-net__background" aria-hidden="true">
          <div className="s-net__time s-net__time--top">
            <div className="s-net__hours" />
            <div className="s-net__minutes" />
          </div>
          <div className="s-net__time s-net__time--bottom">
            <div className="s-net__seconds">
              {SECONDS.map((s, i) => (
                <div key={i} className="s-net__second">
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        <canvas className="s-net__canvas" aria-hidden="true" />
      </div>
    </section>
  );
}

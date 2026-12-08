"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CHANNELS } from "@/lib/content";
import "./network.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Tile = { kind: string; caption: string; img: string; w: number; h: number; href: string; pos: [number, number, number] };

// pos = left %, top %, width (vw at 1440 wide). Photos: Instagram posts, the studio, Calvin's shots.
const TILES: Tile[] = [
  { kind: "Create", caption: "Nile Flow House, Zurich", img: "network/studio.jpg", w: 720, h: 540, href: CHANNELS.studio, pos: [4, 13, 15] },
  { kind: "Perform", caption: "Afro Summer Jam", img: "network/stage.jpg", w: 640, h: 640, href: "https://www.instagram.com/p/DOq9dG3jM7x/", pos: [22, 11, 11] },
  { kind: "Perform", caption: "Club night", img: "network/club.jpg", w: 405, h: 720, href: "https://www.instagram.com/reel/DSF2vmfjOVR/", pos: [70, 12, 10] },
  { kind: "Perform", caption: "Open air", img: "network/openair.jpg", w: 405, h: 720, href: "https://www.instagram.com/reel/DMDmV1Hqwkx/", pos: [86, 30, 9.5] },
  { kind: "On air", caption: "Jam On Radio", img: "network/radio.jpg", w: 540, h: 720, href: "https://www.instagram.com/p/DNSWCbfMMM9/", pos: [71, 60, 11] },
  { kind: "Collaborate", caption: "In the room with other artists", img: "network/sofa.jpg", w: 720, h: 480, href: `mailto:${CHANNELS.booking}?subject=${encodeURIComponent("Collaboration")}`, pos: [20, 71, 14] },
  { kind: "Wear", caption: "Vans eyewear, AFRIQUE night", img: "network/afrique.jpg", w: 480, h: 720, href: CHANNELS.instagram, pos: [5, 54, 10] },
  { kind: "Wear", caption: "On the runway", img: "img-14.jpg", w: 640, h: 800, href: CHANNELS.instagram, pos: [87, 66, 9] },
];

const CLOCKS = [
  { city: "Kampala", tz: "Africa/Kampala" },
  { city: "Zurich", tz: "Europe/Zurich" },
];

function useClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/**
 * "Jenva 24/7": the Network block of 247artists.com. The section pins and the
 * photo tiles pop up around a centre card, one after another, as you scroll:
 * the studio, the stages, the radio, collaborations and brand shoots.
 */
export default function Network() {
  const root = useRef<HTMLElement>(null);
  const now = useClock();

  useGSAP(
    () => {
      const el = root.current!;
      const tiles = gsap.utils.toArray<HTMLElement>(".s-net__tile", el);
      const card = el.querySelector<HTMLElement>(".s-net__card")!;
      const big = el.querySelector<HTMLElement>(".s-net__big")!;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        el.classList.add("is-pinned");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.fromTo(big, { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2 }, 0)
          .fromTo(card, { y: 80, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 1, ease: "power2.out" }, 0);
        tiles.forEach((t, i) => {
          const r = (i % 2 ? 1 : -1) * (6 + (i % 3) * 3);
          tl.fromTo(
            t,
            { scale: 0.3, y: 90, rotation: r * 2, autoAlpha: 0 },
            { scale: 1, y: 0, rotation: r * 0.35, autoAlpha: 1, duration: 0.9, ease: "back.out(2)" },
            0.6 + i * 0.35,
          );
        });
        tl.to(tiles, { y: (i) => (i % 2 ? -30 : -60), duration: 1.4 }, ">");
        return () => {
          el.classList.remove("is-pinned");
          gsap.set([...tiles, card, big], { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  const time = (tz: string) =>
    now ? now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }) : "--:--";

  return (
    <section id="network" ref={root} className="s-net" aria-label="Jenva 24/7">
      <div className="s-net__sticky">
        <p className="s-net__big" aria-hidden="true">
          24/7
        </p>

        <div className="s-net__card">
          <h2 className="sticker sticker--coral s-net__sticker">Network</h2>
          <p className="s-net__title">Jenva 24/7.</p>
          <p className="s-net__lede">Studio, stage, radio, runway. Somewhere it is always on.</p>
          <div className="s-net__clocks">
            {CLOCKS.map((c) => (
              <div key={c.city} className="s-net__clock">
                <span className="s-net__clock-city">{c.city}</span>
                <span className="s-net__clock-time" suppressHydrationWarning>
                  {time(c.tz)}
                </span>
              </div>
            ))}
          </div>
          <a className="s-net__cta" href={CHANNELS.instagram} target="_blank" rel="noopener">
            Join the movement <span aria-hidden="true">↗</span>
          </a>
        </div>

        <ul className="s-net__tiles">
          {TILES.map((t) => (
            <li
              key={t.img}
              className="s-net__tile"
              style={{ "--l": `${t.pos[0]}%`, "--t": `${t.pos[1]}%`, "--w": t.pos[2], "--ar": `${t.w} / ${t.h}` } as React.CSSProperties}
            >
              <a href={t.href} target={t.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/media/${t.img}`} alt={`${t.kind}: ${t.caption}`} width={t.w} height={t.h} loading="lazy" decoding="async" />
                <span className="s-net__chip">{t.kind}</span>
                <span className="s-net__cap">{t.caption}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

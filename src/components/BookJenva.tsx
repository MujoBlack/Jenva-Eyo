"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CHANNELS } from "@/lib/content";
import "./book-jenva.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
 * Booking packages, laid out like the Memberships block on 247artists.com.
 * The contents are a starting point modelled on what similar Afrobeats acts
 * offer (club PA, DJ-backed sets, full band shows); edit freely.
 */
const PACKAGES = [
  {
    name: "Club PA",
    tag: "Clubs & parties",
    length: "20–30 min",
    colour: "sun",
    items: ["Jenva live over backing tracks", "Your DJ or ours, plus a hype man", "The singles everyone knows", "Meet and greet after the set"],
  },
  {
    name: "Live Set",
    tag: "Concerts & events",
    length: "45–60 min",
    colour: "green",
    items: ["Jenva with his DJ", "Dancers on request", "The hits plus new music", "Sound check and simple tech rider"],
  },
  {
    name: "Festival Show",
    tag: "Festivals & big stages",
    length: "60–90 min",
    colour: "coral",
    items: ["Live band: drums, keys, sax", "Dancers and a full stage show", "Full tech rider and stage plan", "Travel from Zurich, Europe-wide"],
  },
];

const mail = (name: string) =>
  `mailto:${CHANNELS.booking}?subject=${encodeURIComponent(`Booking: ${name}`)}&body=${encodeURIComponent(
    "Date:\nCity / venue:\nType of event:\nExpected audience:\n",
  )}`;

export default function BookJenva() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".s-book__card", el);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        cards.forEach((c, i) => {
          gsap.fromTo(
            c,
            { y: 140 + i * 60 },
            {
              y: 0,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 0.6 },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="book" ref={root} className="s-book" aria-label="Book Jenva">
      <div className="s-book__inner">
        <header className="s-book__head">
          <h2 className="sticker sticker--green s-book__sticker">Book Jenva</h2>
          <p className="s-book__title">
            Bring the
            <br />
            show to
            <br />
            your city.
          </p>
          <p className="s-book__lede">
            Three ways to book. Every show is shaped around your stage, so prices are on request. Tugende charity
            shows too: just ask.
          </p>
        </header>

        <ul className="s-book__cards">
          {PACKAGES.map((p, i) => (
            <li key={p.name} className={`s-book__card s-book__card--${p.colour}`}>
              <span className="s-book__num">{String(i + 1).padStart(2, "0")}</span>
              <span className="s-book__tag">{p.tag}</span>
              <h3 className="s-book__name">{p.name}</h3>
              <p className="s-book__length">{p.length}</p>
              <ul className="s-book__items">
                {p.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <p className="s-book__price">Price on request</p>
              <a className="s-book__btn" href={mail(p.name)}>
                Book {p.name} <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

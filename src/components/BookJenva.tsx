"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { CHANNELS } from "@/lib/content";
import "./book-jenva.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/*
 * "Book Jenva": a 1:1 port of the Memberships block on 247artists.com
 * (s-pricing-home): sticky intro on the left, three tiers rising one after
 * another on the right, each hung on a thin vertical line, the middle one
 * highlighted with an offset shadow. On narrow screens the tiers pin and
 * stack. Content is ours: booking packages, prices on request.
 */
const PACKAGES = [
  {
    name: "Club PA",
    plus: 0,
    tag: "Clubs & parties",
    length: ["20–30", "min"],
    items: ["Jenva live over backing tracks", "Your DJ or ours, plus a hype man", "The singles everyone knows", "Meet and greet after the set"],
  },
  {
    name: "Live Set",
    plus: 1,
    tag: "Concerts & events",
    length: ["45–60", "min"],
    items: ["Jenva with his DJ", "Dancers on request", "The hits plus new music", "Sound check and simple tech rider"],
    highlight: true,
  },
  {
    name: "Festival",
    plus: 2,
    tag: "Festivals & big stages",
    length: ["60–90", "min"],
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
      const content = el.querySelector<HTMLElement>(".s-book__content")!;
      const suptitle = el.querySelector<HTMLElement>(".s-book__suptitle")!;
      const title = el.querySelector<HTMLElement>(".s-book__title")!;
      const text = el.querySelector<HTMLElement>(".s-book__text")!;
      const wrap = el.querySelector<HTMLElement>(".s-book__pricing")!;
      const tiers = gsap.utils.toArray<HTMLElement>(".s-book__tier", el);
      const names = gsap.utils.toArray<HTMLElement>(".s-book__name", el);

      // Sticky top keeps the intro centred in the viewport, as on 247.
      const setTop = () => el.style.setProperty("--content-top", `${Math.max(0, (window.innerHeight - content.offsetHeight) / 2)}px`);
      setTop();
      window.addEventListener("resize", setTop);

      // Offset-shadow background of the highlight tier, drawn like 247's SVG.
      const drawBg = () => {
        el.querySelectorAll<SVGSVGElement>(".s-book__bg").forEach((svg) => {
          const box = svg.parentElement!;
          const w = box.offsetWidth;
          const h = box.offsetHeight;
          svg.setAttribute("viewBox", `-11 0 ${w + 11} ${h + 11}`);
          svg.setAttribute("width", String(w + 11));
          svg.setAttribute("height", String(h + 11));
          svg.querySelector("path")!.setAttribute("d", `M0,1 L${w - 1},1 L${w - 1},${h} L${w - 11},${h + 10} L-10,${h + 10} L-10,10 Z`);
        });
      };
      drawBg();
      const ro = new ResizeObserver(drawBg);
      tiers.forEach((t) => ro.observe(t.querySelector(".s-book__box")!));

      const mm = gsap.matchMedia();
      mm.add(
        {
          horizontal: "(min-width: 1081px)",
          vertical: "(max-width: 1080px)",
          large: "(min-width: 988px)",
          motion: "(prefers-reduced-motion: no-preference)",
        },
        (c) => {
          const { horizontal, vertical, large, motion } = c.conditions!;
          if (!motion) return;
          const titleSplit = SplitText.create(title, { type: "lines,words", linesClass: "line", wordsClass: "word" });
          const textSplit = SplitText.create(text, { type: "lines,words", linesClass: "line", wordsClass: "word" });

          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 100%", end: "bottom 100%", scrub: 0.25 },
          });
          tl.addLabel("showContent", 0.5);
          if (horizontal) {
            tl.fromTo(tiers, { y: "100%" }, { y: "0%", ease: "power2.out", duration: 2, stagger: { each: 1 } }, 0);
          }
          if (large) {
            tl.fromTo(
              [suptitle, ...titleSplit.words],
              { y: "175%" },
              { y: "0%", ease: "power3.out", duration: 1.5, stagger: { each: 0.05 } },
              "showContent",
            );
            tl.fromTo(
              textSplit.words,
              { y: "100%" },
              { y: "0%", ease: "power3.out", duration: 0.66 * 1.5, stagger: { each: 0.01 } },
              "showContent+=.45",
            );
          }
          if (vertical) {
            const half = names[0] ? names[0].offsetHeight : 0;
            const r = 18 * 4;
            tiers.forEach((t, i) => {
              ScrollTrigger.create({
                trigger: t,
                start: `top ${r + i * half}px`,
                endTrigger: wrap,
                end: "bottom 100%",
                pin: true,
                pinSpacing: false,
              });
            });
          }
          return () => {
            titleSplit.revert();
            textSplit.revert();
          };
        },
      );

      return () => {
        window.removeEventListener("resize", setTop);
        ro.disconnect();
      };
    },
    { scope: root },
  );

  return (
    <section id="book" ref={root} className="s-book" aria-label="Book Jenva">
      <div className="s-book__container">
        <div className="s-book__content">
          <div className="s-book__suptitle-wrap">
            <h2 className="sticker sticker--green s-book__suptitle">Book Jenva</h2>
          </div>
          <p className="s-book__title">Bring the show to your city.</p>
          <p className="s-book__text">
            Three ways to book. Every show is shaped around your stage, so prices are on request. Tugende charity
            shows too: just ask.
          </p>
        </div>

        <ul className="s-book__pricing">
          {PACKAGES.map((p) => (
            <li key={p.name} className={`s-book__tier${p.highlight ? " is-highlight" : ""}`}>
              <div className="s-book__box">
                {p.highlight && (
                  <svg className="s-book__bg" aria-hidden="true" preserveAspectRatio="none">
                    <path />
                  </svg>
                )}
                <div className="s-book__inner">
                  <div className="s-book__header">
                    <p className="s-book__name">
                      Jenva
                      {Array.from({ length: p.plus }, (_, i) => (
                        <span key={i} className="s-book__plus" aria-hidden="true">
                          +
                        </span>
                      ))}
                      <span className="s-book__tag">{p.tag}</span>
                    </p>
                    <div className="s-book__row">
                      <h3 className="s-book__tier-title">{p.name}</h3>
                      <p className="s-book__price">
                        {p.length[0]}
                        <br />
                        {p.length[1]}
                      </p>
                    </div>
                  </div>
                  <ul className="s-book__benefits">
                    {p.items.map((it) => (
                      <li key={it} className="s-book__benefit">
                        {it}
                      </li>
                    ))}
                  </ul>
                  <div className="s-book__footer">
                    <a className={p.highlight ? "s-book__btn btn-cta" : "s-book__btn btn-simple"} href={mail(p.name)} data-text={`Book ${p.name}`}>
                      <span className="s-book__btn-inner" data-text={`Book ${p.name}`}>
                        Book {p.name}
                      </span>
                    </a>
                    <p className="s-book__bottom-text">Price on request</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

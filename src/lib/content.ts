export const LINKS = {
  paypal: "https://paypal.me/LwobawoShafic",
  stream: "https://tr.ee/AWrQQrpfB8",
  story: "https://mbu.ug/2024/10/20/jenva-music-magical-song/",
  designer: "https://fahaddeartist.com",
};

export type Img = { src: string; w: number; h: number };

const m = (name: string, w: number, h: number): Img => ({
  src: `/media/${name}`,
  w,
  h,
});

export const NAV = [
  { label: "Vibe", href: "#base", key: "base" },
  { label: "Tugende", href: "#story", key: "story" },
  { label: "Live", href: "#skills", key: "skills" },
  { label: "Music", href: "#makes", key: "makes" },
  { label: "24/7", href: "#network", key: "network" },
  { label: "Book", href: "#book", key: "book" },
] as const;

export const VIBE_PHRASES = [
  { label: "IT'S", text: "More than a Sound", doodle: { src: "/media/wavy-line-svg.svg", cls: "wave-svg" } },
  { label: "ME", text: "A world of expression", doodle: { src: "/media/eye-svg.svg", cls: "eye-svg" } },
  { label: "JENVA", text: "Born from rhythm", doodle: { src: "/media/wavy-line-svg.svg", cls: "gsap-svg" } },
  { label: "EYO", text: "Rooted in pure soul", doodle: { src: "/media/smiley-svg.svg", cls: "smiley-svg" } },
];

/** Scattered photos in the Vibe section, in the same order and slots as the original layout. */
export const VIBE_IMAGES: { slot: string; img: Img }[] = [
  { slot: "scroll-image-large _1", img: m("img-9.jpg", 640, 640) },
  { slot: "scroll-image-vertical _1", img: m("vibe-skate.jpg", 640, 800) },
  { slot: "scroll-image-small _1", img: m("vibe-dog.jpg", 640, 800) },
  { slot: "scroll-image-large _2", img: m("img-5.jpg", 640, 640) },
  { slot: "scroll-image-large _3", img: m("img-4.jpg", 640, 640) },
  { slot: "scroll-image-large heading-404", img: m("img-10.jpg", 640, 800) },
  { slot: "scroll-image-small _2", img: m("img-13.jpg", 640, 800) },
];

export const VIBE_ROWS: { row: string; items: { slot: string; img: Img }[] }[] = [
  {
    row: "scroll-row _1",
    items: [
      { slot: "scroll-image-small _5", img: m("img-14.jpg", 640, 800) },
      { slot: "scroll-image-horizontall _1", img: m("img-12.jpg", 640, 640) },
    ],
  },
  {
    row: "scroll-row _2",
    items: [
      { slot: "scroll-image-small _6", img: m("img-7.jpg", 640, 640) },
      { slot: "scroll-image-large _4", img: m("vibe-white.jpg", 640, 800) },
    ],
  },
];

export const TRACKS: { title: string; img: Img }[] = [
  { title: "Genva's Musics", img: m("design-1-copy.jpg", 2000, 1226) },
  { title: "Mapenzi", img: m("design-2.jpg", 2000, 1125) },
  { title: "I Don't", img: m("design-3.jpg", 1424, 1064) },
];

export type Show = {
  /** Card title. */
  name: string;
  /** Where, shown small above the title. */
  place: string;
  /** Date on the timeline and on the card's pill. */
  date: string;
  insta: string;
  /** Link text; defaults to "Watch on Insta". */
  watchLabel?: string;
  video: string;
};

/** Past shows, newest first. */
export const SHOWS: Show[] = [
  {
    name: "Club Kanzlei",
    place: "Kanzlei Club, Zurich · full set",
    date: "7 Nov 2026",
    insta: "https://youtu.be/u4l11pQgj48",
    watchLabel: "Watch on YouTube",
    video: "kanzlei",
  },
  {
    name: "Afro Summer Jam",
    place: "Landiwiese, Zurich",
    date: "12 Sep 2026",
    insta: "https://youtu.be/UkSGfwrDQCM",
    watchLabel: "Watch on YouTube",
    video: "afro-summer-jam",
  },
  {
    name: "Ghana Festival",
    place: "Helvetiaplatz, Zurich",
    date: "4 Jul 2025",
    insta: "https://www.instagram.com/reel/DL8BALQNdKm/",
    video: "ins-2",
  },
  {
    name: "Geneva",
    place: "Geneva",
    date: "Jun 2025",
    insta: "https://www.instagram.com/reel/DLNdrX-qHWu/",
    video: "ins-3",
  },
];

/** Upcoming shows: names only until dates and venues are confirmed. */
export const UPCOMING: { name: string; when: string; tag: string; note: string; big: string; tone: "sun" | "coral" | "green" }[] = [
  { name: "Afro Summer Jam 2027", when: "Summer 2027", tag: "Festival", note: "Open air · Switzerland", big: "2027", tone: "sun" },
  { name: "Afro-Pfingsten", when: "Pfingsten", tag: "Weekender", note: "Pentecost weekend", big: "Soon", tone: "coral" },
  { name: "Ghana Festival", when: "Date TBA", tag: "Festival", note: "Culture, food and music", big: "Soon", tone: "green" },
];

export const STATS = [
  { value: "8", title: "Cities performed", note: "none forgotten, all inspired" },
  { value: "327", title: "Beats dropped", note: "each one louder than the last" },
  { value: "21", title: "Songs released", note: "5 acoustic, 2 unforgettable" },
  { value: "100%", title: "Made from the soul", note: "under lights, over pure passion" },
];

export const RING_IMAGES: Img[] = [
  m("97aec48c-b06e-498c-8070-3129d485923b.jpg", 1067, 1600),
  m("d576836c-d5b0-4cf0-aeb2-1fb26f8c019e.jpg", 1440, 1681),
  m("a778e0cc-1afc-42ae-96fe-bbb2677c7914.jpg", 2000, 1334),
  m("47bff7d3-0e4d-4676-955e-03a803a9a330.jpg", 1333, 2000),
  m("0a89b07c-026d-4b0e-8a66-66ed2d5c5048.jpg", 938, 1367),
  m("becb5a0f-e06e-46dc-bc6a-fd5a2351883d.jpg", 1500, 2000),
  m("205f9815-3f07-43cf-a256-57cd9efe4c53.jpg", 1500, 2000),
  m("0f9614ea-1f45-40d1-a147-b9929a20a4cb.jpg", 848, 1184),
  m("cc57fe20-f8d5-4d4f-81cc-e2d158593dd1.jpg", 1440, 1800),
  m("ff313c44-0fe7-46ad-84f0-f8784b740da9.jpg", 848, 1184),
  m("e7afb1d3-41e0-4306-b5ca-689f5ad53c28.jpg", 1500, 2000),
  m("eb23b46b-cb8b-4e28-af96-9c3f4a5d7b03.jpg", 848, 1184),
  m("img-11.jpg", 640, 800),
  m("img-14.jpg", 640, 800),
  m("img-12.jpg", 640, 640),
  m("img-13.jpg", 640, 800),
  m("img-10.jpg", 640, 800),
  m("img-8.jpg", 640, 640),
  m("img-3.jpg", 640, 640),
  m("img-1.jpg", 640, 640),
  m("img-7.jpg", 640, 640),
  m("img-5.jpg", 640, 640),
  m("img-9.jpg", 640, 640),
  m("becb5a0f-e06e-46dc-bc6a-fd5a2351883d.jpg", 1500, 2000),
];

/** "Released": songs from YouTube (@JenvaEyo, @Jenvaaa) and Spotify, newest first. */
export type Release = { slug: string; title: string; year: number; yt: string; line: string; spotify?: string };

export const RELEASED: Release[] = [
  { slug: "nice-to-see-you", title: "Nice To See You", year: 2026, yt: "gTlWZDJqRZc", line: "The new single, with Tee J. Out on Spotify.", spotify: "https://open.spotify.com/album/3oVKIJmSUFbnZAFSz6m0Zo" },
  { slug: "tugende", title: "Where Pan / Tugende", year: 2026, yt: "1EuDQTnZ7kE", line: "Filmed with the Kibuli Kids dance crews." },
  { slug: "be-my-lover", title: "Be My Lover For Life", year: 2026, yt: "eoqNVUdv5eo", line: "Official music video." },
  { slug: "i-dont-go", title: "I Don't Go", year: 2025, yt: "1YWrAnxVvMI", line: "Official music video." },
  { slug: "mapenzi", title: "Mapenzi", year: 2025, yt: "QFArjX002CY", line: "Official music video." },
  { slug: "magical", title: "Magical", year: 2024, yt: "-5N7JQ_z4ew", line: "English, Swahili and Luganda. Filmed in Switzerland and Germany." },
  { slug: "yeye", title: "YeYe", year: 2024, yt: "ShV0mFTrrmE", line: "Featuring $aiD." },
];

export const CHANNELS = {
  youtube: "https://www.youtube.com/@JenvaEyo",
  spotify: "https://open.spotify.com/artist/1pWcaVS7oJ3XLjKMk3dm11",
  instagram: "https://www.instagram.com/jenvaa_/",
  studio: "https://nileflowhouse.com",
  booking: "bookingsslfiq@gmail.com",
};

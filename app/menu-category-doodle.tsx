type Doodle = { outline: string; detail?: string };

const doodles: Record<string, Doodle> = {
  all: { outline: "M3.5 4.5h7v6h-7z M13.5 4.5h7v6h-7z M3.5 13.5h7v6h-7z M13.5 13.5h7v6h-7z" },
  breakfast: { outline: "M3 16c1-4 3-8 6-9l3 2 3-2c3 1 5 5 6 9l-3-1-3 2H9l-3-2z", detail: "m8 8 2 8m6-8-2 8M12 9v7" },
  dessert: { outline: "M6 12h12l-2 8H8z M6 12c-2-2 0-4 2-4 0-3 4-4 6-2 2-1 4 1 4 3 2 1 1 3 0 3", detail: "M10 15l.5 3m3.5-3-.5 3M12 4l1-2" },
  sandwiches: { outline: "M3 12 12 4l9 8h-18zm0 4 4-2 4 2 4-2 6 2v3H3z", detail: "M8 10h1m4-2h1m2 2h1" },
  burgers: { outline: "M4 11a8 6 0 0 1 16 0H4zm0 6h16v1a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z", detail: "m3 14 4 1 4-1 4 1 6-1M10 7h.1m5 1h.1" },
  drinks: { outline: "M7 4h10l-1 16H8z", detail: "m8 10 3 1 5-1m-5 4h.1m2 3h.1" },
  milkshake: { outline: "M7 10h10l-2 10H9z M7 10a5 4 0 0 1 10 0", detail: "m13 6 2-4h3M11 13v4m2-4v4" },
  extras: { outline: "M5 9h14l-2 10H7z M4 9h16V6H4z", detail: "M12 11v6m-3-3h6" },
  specials: { outline: "m12 3 2.6 5.5 6 .8-4.3 4.3 1 6-5.3-2.8-5.3 2.8 1-6L3.4 9.3l6-.8z" },
  "classic coffee": { outline: "M5 9h12v4a6 6 0 0 1-12 0z", detail: "M17 10h2a2 2 0 1 1 0 4h-2M4 20h15M9 6c-2-2 2-2 0-4m5 4c-2-2 2-2 0-4" },
  "fries & chicken": { outline: "M3 11h10l-2 9H5z M5 11V5h3v6m1 0V3h3v8 M16 8c4-2 7 1 5 5l-3 2-2 4-3-2 2-4c-1-2-1-4 1-5z", detail: "m7 14 1 3" },
  "flavour coffee": { outline: "M4 8h13v5a6.5 6.5 0 0 1-13 0z", detail: "M17 10h2a2 2 0 1 1 0 4h-2M4 21h14m-7-6-2-2c-1-2 1-3 2-1 1-2 3-1 2 1zm0-10 1-2" },
  "non-coffee": { outline: "M5 9h12v4a6 6 0 0 1-12 0z", detail: "M17 10h2a2 2 0 1 1 0 4h-2M4 20h15M11 7c-4 0-5-4-5-4s5-1 5 4c0-4 4-4 4-4s1 4-4 4z" },
  "cold coffee": { outline: "M6 7h12l-2 13H8z", detail: "m14 7 2-4h3m-12 9 4 1 5-2m-5 5 2 1" },
  "iced freddos": { outline: "M7 8h10l-1 12H8z M7 8c0-2 2-3 3-3 0-2 4-2 4 0 2 0 3 1 3 3", detail: "M8 13h8m-7 3 2 1m2-2 2 1m0-12 2-2" },
  mojitos: { outline: "M6 7h12l-2 13H8z M8 7C5 6 6 3 9 3l2 4", detail: "m13 7 2-5m-7 9 3 2 5-2m-5 4c0-2 4-2 4-2s0 4-4 4z" },
  mocktails: { outline: "M4 6h16l-8 8z", detail: "M12 14v6m-4 0h8m-8-11h8m0-3 3-4m-4 1 3 2 2-2" },
  "iced teas": { outline: "M5 9h13l-2 11H7z M7 9a3 3 0 1 1 5-2", detail: "m14 9 2-6h3M7 14h10m-7 3h.1m3 0h.1" },
  pizza: { outline: "M4 6c6-4 14-4 16 1L12 21z", detail: "M5 9c4-3 10-3 14 0m-10 3h.1m5-1h.1m-3 5h.1" },
  pasta: { outline: "M3 13h18c-1 4-4 6-9 6s-8-2-9-6z", detail: "M6 11c-2-4 8-2 6-5-1-2-4 0-2 1m0 4c0-2 7-1 7-4 0-1-1-2-3-2m4 6c3-1 3-3 1-4" },
  shawarma: { outline: "M4 8c0-4 4-5 7-3l8 5c3 2 1 7-2 9-1 1-3 1-4 0L4 9z", detail: "m6 7 3 2 2-2m-4 6 7-5m-4 8 7-5m-4 8 7-5" },
  soup: { outline: "M3 12h18c-1 5-4 8-9 8s-8-3-9-8z", detail: "M4 12c2-2 14-2 16 0M9 7c-2-2 1-3 0-5m5 5c-2-2 1-3 0-5" },
  submarines: { outline: "M3 12c0-3 3-5 6-5h7c3 0 5 2 5 5v4c0 1-1 2-2 2H5c-1 0-2-1-2-2z", detail: "m4 13 4 1 4-1 4 1 4-1m-12-3 2-1m3 1 2-1" },
  cakes: { outline: "M4 10 14 5l6 5v9H4z", detail: "M4 10h16m-16 4h16m-16 2h16m-7-11c-1-2 1-3 2-2 1 1 0 2-1 2" },
  sundae: { outline: "M5 12h14c-1 4-3 6-7 6s-6-2-7-6z M6 12c-2-3 1-5 3-4 0-4 6-4 6 0 3-1 5 2 3 4", detail: "M12 18v3m-4 0h8m-4-16 2-3" },
  "set menu": { outline: "M3 6h18v13H3z", detail: "M6 9h6v7H6zm9 0h3v3h-3zm0 5h3v2h-3z" },
  surprises: { outline: "M4 9h16v4H4z M6 13h12v7H6z", detail: "M12 9v11m0-11C5 9 6 3 9 4c2 0 3 5 3 5s1-5 3-5c3-1 4 5-3 5z" },
};

export default function MenuCategoryDoodle({ category }: { category: string }) {
  const key = category.trim().toLowerCase();
  const doodle = Object.prototype.hasOwnProperty.call(doodles, key) ? doodles[key] : doodles.all;
  return (
    <svg className="category-doodle" viewBox="0 0 24 24" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth={1.55} strokeLinecap="round" strokeLinejoin="round">
      <path d={doodle.outline} fill="var(--category-doodle-fill)" />
      {doodle.detail && <path d={doodle.detail} />}
    </svg>
  );
}

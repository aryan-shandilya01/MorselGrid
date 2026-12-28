"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";

/**
 * "What's on your mind?" cuisine rail — circular food thumbnails derived from
 * the live menu, exactly like the category explorer on Zomato/Swiggy.
 */
export default function CategoryRail() {
  const catalog = useStore((s) => s.catalog);
  const search = useStore((s) => s.search);
  const setSearch = useStore((s) => s.setSearch);

  const categories = useMemo(() => {
    const seen = new Map<string, { image: string; count: number }>();
    for (const hub of catalog?.hubs ?? []) {
      for (const brand of hub.brands) {
        for (const item of brand.menuItems) {
          const entry = seen.get(item.category);
          if (entry) entry.count += 1;
          else seen.set(item.category, { image: item.image, count: 1 });
        }
      }
    }
    return [...seen.entries()].map(([name, meta]) => ({ name, ...meta }));
  }, [catalog]);

  if (categories.length === 0) return null;

  function pick(name: string) {
    setSearch(name);
    document.getElementById("mg-menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="mg-label mb-1">Craving something?</p>
          <h2 className="text-lg font-bold tracking-tight text-slate-50 sm:text-xl">What&apos;s on your mind?</h2>
        </div>
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="text-[11px] font-semibold text-brand-400 hover:text-brand-300"
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="mg-scroll flex gap-4 overflow-x-auto pb-2">
        {categories.map((cat) => {
          const active = search.trim().toLowerCase() === cat.name.toLowerCase();
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => pick(cat.name)}
              className="group flex w-[86px] shrink-0 flex-col items-center gap-2 text-center"
            >
              <span
                className={`relative grid h-[76px] w-[76px] place-items-center overflow-hidden rounded-full p-[3px] transition-all ${
                  active
                    ? "bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow"
                    : "bg-white/10 group-hover:bg-white/20"
                }`}
              >
                <span className="h-full w-full overflow-hidden rounded-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                </span>
              </span>
              <span className={`text-[11.5px] font-semibold leading-tight ${active ? "text-brand-300" : "text-slate-300"}`}>
                {cat.name}
              </span>
              <span className="text-[10px] text-slate-500">{cat.count} dishes</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

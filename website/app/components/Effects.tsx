"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localArticles } from "../lib/articles";

/** Cursor-following glow for any `.spot` card (fine pointers only). */
export function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      raf = 0;
      const card = (last?.target as Element | null)?.closest?.(".spot") as HTMLElement | null;
      if (!card || !last) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${last.clientX - rect.left}px`);
      card.style.setProperty("--my", `${last.clientY - rect.top}px`);
    };
    const onMove = (event: PointerEvent) => { last = event; if (!raf) raf = requestAnimationFrame(apply); };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => { document.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return null;
}

/** Thin progress line at the top of registered native articles. */
export function ReadingProgress() {
  const pathname = usePathname();
  const isArticle = localArticles.some((article) => article.url === pathname);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isArticle) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      bar.current?.style.setProperty("--progress", String(max > 0 ? Math.min(1, root.scrollTop / max) : 0));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [isArticle]);

  if (!isArticle) return null;
  return <div className="reading-progress" aria-hidden="true"><div ref={bar} className="reading-progress-bar" /></div>;
}

/**
 * Types through the hero topics once, then rests on the first one (no endless motion).
 * Screen readers get the full sentence from the parent; this text is decorative.
 */
export function RoleRotator({ items }: { items: string[] }) {
  const [text, setText] = useState(items[0]);
  const key = items.join("|");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = key.split("|");
    let index = 0, chars = words[0].length, deleting = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (deleting) {
        chars -= 1;
        setText(words[index].slice(0, chars));
        if (chars > 0) { timer = setTimeout(tick, 34); return; }
        deleting = false;
        index = (index + 1) % words.length;
        timer = setTimeout(tick, 220);
        return;
      }
      chars += 1;
      setText(words[index].slice(0, chars));
      if (chars < words[index].length) { timer = setTimeout(tick, 62); return; }
      if (index === 0) return; // one full cycle, then stop
      deleting = true;
      timer = setTimeout(tick, 1500);
    };
    timer = setTimeout(tick, 2400);
    return () => clearTimeout(timer);
  }, [key]);

  return <span className="role-rotator" aria-hidden="true">{text}<span className="caret" /></span>;
}

"use client";

import { useState, useSyncExternalStore } from "react";
import styles from "./next-shift.module.css";
import { duration, seek, subscribe, time } from "./player";
import type { Chapter } from "./program";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const useTime = (step: number) => useSyncExternalStore(subscribe, () => Math.floor(time() / step + 0.001) * step, () => 0);

/** "0:24 / 1:32" */
export function Clock({ chapters }: { chapters: Chapter[] }) {
  const now = useTime(1);
  return <span className={styles.clock}><span className="sr-only">Time </span>{clock(now)} / {clock(chapters.length ? duration() : 0)}</span>;
}

/** The whole story of a workplace: one part per chapter, and a range input on top for mouse, touch and keyboard. */
export default function Timeline({ chapters }: { chapters: Chapter[] }) {
  const now = useTime(0.1);
  const [point, setPoint] = useState<number | null>(null);
  const total = chapters.length ? duration() : 1;
  const starts = chapters.map((_, i) => chapters.slice(0, i).reduce((sum, c) => sum + c.length, 0));
  const at = (seconds: number) => chapters[Math.max(0, starts.findLastIndex((start) => seconds >= start - 0.05))];

  function keys(event: React.KeyboardEvent) {
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15 }[event.key];
    if (step) { event.preventDefault(); seek(time() + step); }
  }
  function hover(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    setPoint(event.pointerType === "touch" ? null : Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)));
  }

  return (
    <div className={styles.timeline} onPointerMove={hover} onPointerLeave={() => setPoint(null)}>
      <div className={styles.parts} aria-hidden="true">
        {chapters.map((c, i) => (
          <span key={c.name} style={{ flexGrow: c.length, "--done": Math.min(1, Math.max(0, (now - starts[i]) / c.length)) } as React.CSSProperties} />
        ))}
      </div>
      <input
        type="range" min={0} max={total} step={0.1} value={Math.min(now, total)}
        aria-label="Timeline" aria-valuetext={chapters.length ? `${clock(now)} of ${clock(total)}, ${at(now).title}` : undefined}
        style={{ "--at": now / total } as React.CSSProperties}
        onChange={(event) => seek(Number(event.target.value))} onKeyDown={keys}
      />
      {point !== null && chapters.length > 0 && <span className={styles.peek} style={{ left: `clamp(90px, ${point * 100}%, 100% - 90px)` }} aria-hidden="true">{at(point * total).title} <b>{clock(point * total)}</b></span>}
    </div>
  );
}

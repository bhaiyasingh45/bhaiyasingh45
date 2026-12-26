"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./next-shift.module.css";

/** A button that opens a short list, above it when there is room. Choosing, Escape, or leaving the list closes it. */
export default function Picker({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [below, setBelow] = useState(false);
  const [room, setRoom] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function toggle() {
    // The longest list is about 410 px tall and the sticky header takes another 69.
    const { top, bottom } = button.current!.getBoundingClientRect();
    const over = top - 69, under = window.innerHeight - bottom, opensBelow = top < 490 && under > over;
    setBelow(opensBelow);
    setRoom(Math.max(160, (opensBelow ? under : over) - 16)); // a longer list scrolls
    setOpen(!open);
  }
  function close() { setOpen(false); button.current?.focus({ preventScroll: true }); }

  return (
    <div
      className={styles.picker}
      ref={root}
      onKeyDown={(event) => { if (open && event.key === "Escape") { event.preventDefault(); close(); } }}
      onBlur={(event) => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
    >
      <button type="button" className={styles.pick} ref={button} aria-expanded={open} aria-controls={id} aria-label={`${label}: ${value}`} onClick={toggle}>
        <span>{value}</span>
        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m1 1.5 5 5 5-5" /></svg>
      </button>
      <div className={styles.menu} id={id} data-below={below} hidden={!open} style={{ maxHeight: room }} onClick={(event) => { if ((event.target as Element).closest("a, button")) close(); }}>{children}</div>
    </div>
  );
}

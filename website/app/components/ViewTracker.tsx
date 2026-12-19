"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { recordOpen, recordView } from "./views-store";

// Records one anonymous view per route change and counts clicks on links marked with
// data-open-id (Medium posts) as "opened from this site". The server de-duplicates.
export default function ViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/engagement") recordView(pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[data-open-id]");
      const id = link?.getAttribute("data-open-id");
      if (id) recordOpen(id);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}

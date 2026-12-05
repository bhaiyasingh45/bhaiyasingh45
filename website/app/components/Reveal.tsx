"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Adds "in-view" to any .reveal element as it scrolls into view.
export default function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    // Content is visible unless an active observer owns its pending animation.
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;
    const tracked = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.remove("reveal-pending");
          e.target.classList.add("in-view");
          io.unobserve(e.target);
        }
      }),
      { threshold: 0 },
    );
    const observeSections = () => {
      main.querySelectorAll<HTMLElement>(".reveal").forEach((el) => {
        if (tracked.has(el)) return;
        tracked.add(el);
        // Never hide content already visible or passed during scroll restoration.
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("in-view");
          return;
        }
        io.observe(el);
        el.classList.add("reveal-pending");
      });
    };
    observeSections();
    // Route content may arrive after this shared-layout effect (streaming).
    const mutations = new MutationObserver(observeSections);
    mutations.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mutations.disconnect();
      tracked.forEach((el) => el.classList.remove("reveal-pending"));
    };
  }, [pathname]);
  return null;
}

"use client";

import Link from "next/link";
import { industryPath } from "../lib/next-shift";
import { requestTask } from "./task-request";

/** Opens a task on the stage. Without JavaScript it is a normal link to the industry page. */
export default function TaskLink({ slug, task, className, children }: { slug: string; task: string; className?: string; children: React.ReactNode }) {
  return (
    <Link
      className={className}
      href={`${industryPath(slug)}#${task}`}
      scroll={false}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        requestTask({ slug, key: task });
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("stage")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      }}
    >
      {children}
    </Link>
  );
}

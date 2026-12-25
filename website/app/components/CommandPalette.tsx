"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { localArticles } from "../lib/articles";
import { certifications } from "../lib/certifications";
import { experiments, repoUrl } from "../lib/lab";
import { industries, industryPath } from "../lib/next-shift";
import { projects, projectUrl } from "../lib/projects";
import { navigation, socials } from "../lib/site";
import { ArrowRightIcon, ArrowUpRightIcon, SearchIcon } from "./Icons";
import { toggleTheme } from "./theme";
import { recordOpen } from "./views-store";

type Group = "Pages" | "The Next Shift" | "Actions" | "Articles" | "Videos" | "Projects" | "AI Lab" | "Credentials" | "Elsewhere";
type Entry = { key: string; group: Group; title: string; hint?: string; href?: string; external?: boolean; openId?: string; keywords?: string; run?: () => void };
type RemoteItem = { id: string; kind: "video" | "post"; title: string; url: string; category: string; isShort: boolean };

const groupOrder: Group[] = ["Pages", "The Next Shift", "Articles", "Videos", "Projects", "AI Lab", "Credentials", "Actions", "Elsewhere"];

const staticEntries: Entry[] = [
  ...navigation.map((item): Entry => ({ key: `page:${item.href}`, group: "Pages", title: item.label, hint: item.href, href: item.href })),
  ...industries.map((i): Entry => ({ key: `next-shift:${i.slug}`, group: "The Next Shift", title: i.name, hint: i.headline, href: industryPath(i.slug), keywords: `robots automation future 3d ${i.tasks.map((t) => t.title).join(" ")}` })),
  ...localArticles.map((a): Entry => ({ key: a.id, group: "Articles", title: a.title, hint: `${a.category} · on this site`, href: a.url })),
  ...projects.map((p): Entry => ({ key: `project:${p.repo}`, group: "Projects", title: p.name, hint: p.tags.join(" · "), href: projectUrl(p.repo), external: true, keywords: p.description })),
  ...experiments.map((e): Entry => ({ key: `lab:${e.repo}`, group: "AI Lab", title: e.name, hint: e.kind, href: e.live ?? repoUrl(e.repo), external: true, keywords: e.detail })),
  ...certifications.map((c): Entry => ({ key: `cert:${c.name}`, group: "Credentials", title: c.name, hint: c.issuer, href: c.href ?? "/certifications", external: !!c.href })),
  { key: "action:theme", group: "Actions", title: "Switch dark / light theme", hint: "Appearance", keywords: "theme dark light mode", run: toggleTheme },
  { key: "action:copy", group: "Actions", title: "Copy link to this page", hint: "Share", keywords: "share url copy", run: () => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); } },
  ...socials.map((s): Entry => ({ key: `social:${s.key}`, group: "Elsewhere", title: s.label, hint: s.href.replace("https://", ""), href: s.href, external: true })),
];

function search(entries: Entry[], query: string): Entry[] {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) {
    // Empty query: a short launchpad rather than everything.
    const pick = (group: Group, n: number) => entries.filter((e) => e.group === group).slice(0, n);
    return [...pick("Pages", 9), ...pick("Articles", 3), ...pick("Videos", 3), ...pick("Actions", 2)];
  }
  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const text = `${title} ${entry.hint ?? ""} ${entry.keywords ?? ""} ${entry.group}`.toLowerCase();
      if (!tokens.every((t) => text.includes(t))) return null;
      const score = title.startsWith(tokens[0]) ? 0 : title.includes(tokens[0]) ? 1 : 2;
      return { entry, score };
    })
    .filter((x): x is { entry: Entry; score: number } => !!x)
    .sort((a, b) => a.score - b.score || groupOrder.indexOf(a.entry.group) - groupOrder.indexOf(b.entry.group))
    .slice(0, 40)
    .map((x) => x.entry);
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export default function CommandPalette() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const loaded = useRef(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState<Entry[]>([]);

  const open = useCallback(() => {
    const node = dialog.current;
    if (!node || node.open) return;
    node.showModal();
    input.current?.focus();
    if (!loaded.current) {
      loaded.current = true;
      fetch("/api/search")
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then(({ items }: { items: RemoteItem[] }) => setRemote(items.map((item): Entry => ({
          key: item.id,
          group: item.kind === "video" ? "Videos" : "Articles",
          title: item.title,
          hint: `${item.category}${item.isShort ? " · Short" : ""} · ${item.kind === "video" ? "YouTube" : "Medium"}`,
          href: item.url,
          external: true,
          openId: item.id.startsWith("medium:") ? item.id : undefined,
        }))))
        .catch(() => { loaded.current = false; });
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); open(); }
      else if (event.key === "/" && !isTyping(event.target)) { event.preventDefault(); open(); }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("bs-palette-open", open);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("bs-palette-open", open); };
  }, [open]);

  const results = useMemo(() => search([...staticEntries, ...remote], query), [query, remote]);
  const grouped = useMemo(() => groupOrder
    .map((group) => ({ group, items: results.filter((r) => r.group === group) }))
    .filter((g) => g.items.length), [results]);
  const flat = grouped.flatMap((g) => g.items);
  // Option ids/indices for aria-activedescendant, derived without mutating during render.
  const position = new Map(flat.map((entry, i) => [entry.key, i]));
  const current = Math.min(active, Math.max(flat.length - 1, 0));

  function choose(entry: Entry) {
    dialog.current?.close();
    if (entry.run) entry.run();
    else if (entry.href && entry.external) {
      if (entry.openId) recordOpen(entry.openId);
      window.open(entry.href, "_blank", "noopener,noreferrer");
    } else if (entry.href) router.push(entry.href);
  }

  function move(delta: number) {
    if (!flat.length) return;
    const next = (current + delta + flat.length) % flat.length;
    setActive(next);
    document.getElementById(`palette-${next}`)?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
    else if (event.key === "Enter" && flat[current]) { event.preventDefault(); choose(flat[current]); }
  }

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search the site"
      onClose={() => { setQuery(""); setActive(0); }}
      onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
    >
      <div className="palette-panel">
        <div className="palette-search">
          <SearchIcon size={18} />
          <input
            ref={input}
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-autocomplete="list"
            aria-activedescendant={flat.length ? `palette-${current}` : undefined}
            aria-label="Search pages, projects, videos, posts and credentials"
            placeholder="Search pages, projects, videos, posts…"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd>esc</kbd>
        </div>
        <div id="palette-list" role="listbox" aria-label="Results" className="palette-list">
          {grouped.map(({ group, items }) => (
            <div role="group" aria-label={group} key={group}>
              <div className="palette-group" aria-hidden="true">{group}</div>
              {items.map((entry) => {
                const i = position.get(entry.key) ?? -1;
                return (
                  <div
                    key={entry.key}
                    id={`palette-${i}`}
                    role="option"
                    aria-selected={i === current}
                    className={i === current ? "palette-item is-active" : "palette-item"}
                    onMouseMove={() => { if (i !== current) setActive(i); }}
                    onClick={() => choose(entry)}
                  >
                    <span className="palette-item-text"><strong>{entry.title}</strong>{entry.hint && <small>{entry.hint}</small>}</span>
                    {entry.external ? <ArrowUpRightIcon size={15} /> : <ArrowRightIcon size={15} />}
                  </div>
                );
              })}
            </div>
          ))}
          {!flat.length && <p className="palette-empty">No matches. Try “agents”, “RAG”, “GITEX” or “Azure”.</p>}
        </div>
        <div className="palette-footer" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </dialog>
  );
}

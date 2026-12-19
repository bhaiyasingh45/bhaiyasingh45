"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { certifications } from "../lib/certifications";
import { compactNumber } from "../lib/format";
import { experiments, repoUrl } from "../lib/lab";
import { projects, projectUrl } from "../lib/projects";
import { links, navigation, profile, socials, toolbox } from "../lib/site";
import { setTheme, toggleTheme } from "./theme";
import { requestTotals, useViewState } from "./views-store";

type Lite = { id: string; title: string; url: string };
type Line = { id: number; kind: "input" | "output" | "error"; content: React.ReactNode };

const commands: [string, string][] = [
  ["help", "list commands"],
  ["whoami", "who runs this site"],
  ["about", "a short bio"],
  ["stack", "tools I build with"],
  ["projects", "selected builds on GitHub"],
  ["lab", "experiments with committed code"],
  ["videos", "latest YouTube uploads"],
  ["posts", "latest writing"],
  ["certs", "certifications"],
  ["socials", "where to find me"],
  ["ls", "list pages"],
  ["cd <page>", "go to a page, e.g. cd blog"],
  ["open <site>", "github · linkedin · youtube · medium · hf"],
  ["theme <dark|light>", "switch appearance"],
  ["views", "live site counters"],
  ["clear", "clear the screen"],
];
const names = ["help", "whoami", "about", "stack", "projects", "lab", "videos", "posts", "blog", "certs", "socials", "contact", "ls", "cd", "open", "theme", "views", "stats", "date", "echo", "clear", "sudo"];
const openTargets: Record<string, string> = { github: links.github, linkedin: links.linkedin, youtube: links.youtube, medium: links.medium, hf: links.huggingface, huggingface: links.huggingface };
const chips = ["help", "whoami", "projects", "videos", "posts", "certs", "stack", "sudo hire-me"];


const A = ({ href, children }: { href: string; children: React.ReactNode }) =>
  href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} target="_blank" rel="noreferrer">{children}</a>;

const boot: Line[] = [
  { id: 0, kind: "output", content: <span className="term-dim">bhaiya-os v2.0 · neural shell</span> },
  { id: 1, kind: "output", content: <>Type <b>help</b> or tap a command below. Try <b>whoami</b>.</> },
];

export default function Terminal({ videos, posts }: { videos: Lite[]; posts: Lite[] }) {
  const router = useRouter();
  const views = useViewState();
  const [lines, setLines] = useState<Line[]>(boot);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const nextId = useRef(boot.length);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { requestTotals(); }, []);
  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight }); }, [lines]);

  const list = (items: { label: React.ReactNode; href: string; note?: string }[]) => (
    <ol className="term-list">{items.map((item, i) => <li key={i}><A href={item.href}>{item.label}</A>{item.note && <span className="term-dim"> — {item.note}</span>}</li>)}</ol>
  );

  function respond(raw: string): React.ReactNode[] | "clear" {
    const [cmd = "", ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    switch (cmd.toLowerCase()) {
      case "": return [];
      case "help": return [<div key="h" className="term-help">{commands.map(([c, d]) => <div key={c}><b>{c}</b><span>{d}</span></div>)}</div>];
      case "whoami": return [<><b>{profile.name}</b> — {profile.role} @ {profile.company} · {profile.location}</>, <span key="tagline" className="term-dim">Building agentic systems, RAG pipelines and voice AI, and sharing what I learn.</span>];
      case "about": return ["I turn emerging AI research into dependable, real-world systems: architecture, experiments, implementation and evaluation.", <>More: <A href="/about">cd about</A></>];
      case "stack": return [<div key="s" className="term-help">{toolbox.map(({ area, tools }) => <div key={area}><b>{area}</b><span>{tools.join(" · ")}</span></div>)}</div>];
      case "projects": return [list(projects.map((p) => ({ label: p.name, href: projectUrl(p.repo), note: p.tags.join(", ") }))), <><A href="/projects">cd projects</A> for details</>];
      case "lab": return [list(experiments.map((e) => ({ label: e.name, href: e.live ?? repoUrl(e.repo), note: e.kind.toLowerCase() })))];
      case "videos": return videos.length ? [list(videos.map((v) => ({ label: v.title, href: v.url })))] : ["The video feed is unavailable right now. Try: open youtube"];
      case "posts": case "blog": return posts.length ? [list(posts.map((p) => ({ label: p.title, href: p.url })))] : ["Posts are unavailable right now. Try: cd blog"];
      case "certs": return [list(certifications.map((c) => ({ label: c.name, href: c.href ?? "/certifications", note: c.issuer })))];
      case "socials": case "contact": return [list(socials.map((s) => ({ label: s.label, href: s.href })))];
      case "ls": return [<div key="ls" className="term-ls">{navigation.map((n) => <A key={n.href} href={n.href}>{n.command}/</A>)}</div>];
      case "cd": {
        if (!arg || arg === "~" || arg === "/" || arg === "..") { router.push("/"); return ["→ /"]; }
        const page = navigation.find((n) => n.command === arg.replace(/\/$/, "") || n.label.toLowerCase() === arg);
        if (!page) return [`cd: no such page: ${arg}. Try: ls`];
        router.push(page.href);
        return [`→ ${page.href}`];
      }
      case "open": {
        const href = openTargets[arg];
        if (!href) return [`open: unknown target "${arg}". Options: ${Object.keys(openTargets).join(", ")}`];
        window.open(href, "_blank", "noopener,noreferrer");
        return [`Opening ${arg}…`];
      }
      case "theme":
        if (arg === "dark" || arg === "light") setTheme(arg); else toggleTheme();
        return [`Theme switched${arg ? ` to ${arg}` : ""}.`];
      case "views": case "stats":
        if (views.status === "unavailable") return ["Counters are offline right now."];
        if (views.total === null) return ["Counting… run views again in a second."];
        return [<>👁 <b>{compactNumber(views.total)}</b> page views · <b>{compactNumber(views.visitors ?? 0)}</b> visitors (anonymous, no cookies)</>];
      case "date": return [new Date().toString()];
      case "echo": return [args.join(" ")];
      case "clear": return "clear";
      case "sudo":
        if (/^hire[- ]?me$/.test(arg)) { window.open(links.linkedin, "_blank", "noopener,noreferrer"); return [<span key="s" className="term-ok">Access granted ✓ Opening LinkedIn…</span>]; }
        return ["Nice try. This incident has been reported to /dev/null."];
      default: return [<span key="e" className="term-err">command not found: {cmd}. Type <b>help</b>.</span>];
    }
  }

  function run(raw: string) {
    const output = respond(raw);
    if (raw.trim()) setHistory((h) => [...h.slice(-30), raw.trim()]);
    setCursor(null);
    setValue("");
    if (output === "clear") { setLines([]); return; }
    const start = nextId.current;
    nextId.current += output.length + 1;
    const added: Line[] = [
      { id: start, kind: "input", content: raw },
      ...output.map((content, i) => ({ id: start + 1 + i, kind: "output" as const, content })),
    ];
    setLines((current) => [...current.slice(-60), ...added]);
  }

  function complete() {
    const [cmd, ...rest] = value.split(" ");
    if (!rest.length) {
      const matches = names.filter((n) => n.startsWith(cmd.toLowerCase()));
      if (matches.length === 1) setValue(`${matches[0]} `);
      return;
    }
    const pool = cmd === "cd" ? navigation.map((n) => n.command) : cmd === "open" ? Object.keys(openTargets) : cmd === "theme" ? ["dark", "light"] : [];
    const match = pool.filter((p) => p.startsWith(rest.join(" ").toLowerCase()));
    if (match.length === 1) setValue(`${cmd} ${match[0]}`);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab") { event.preventDefault(); complete(); }
    else if (event.key === "ArrowUp" && history.length) {
      event.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next); setValue(history[next]);
    } else if (event.key === "ArrowDown" && cursor !== null) {
      event.preventDefault();
      const next = cursor + 1;
      if (next >= history.length) { setCursor(null); setValue(""); } else { setCursor(next); setValue(history[next]); }
    } else if (event.key === "l" && event.ctrlKey) { event.preventDefault(); setLines([]); }
  }

  return (
    <div className="terminal" onClick={(event) => { if (!(event.target as Element).closest("a,button")) input.current?.focus({ preventScroll: true }); }}>
      <div className="terminal-bar" aria-hidden="true">
        <span className="dot dot-r" /><span className="dot dot-y" /><span className="dot dot-g" />
        <span className="terminal-title">bhaiya@ai-lab: ~</span>
      </div>
      <div className="terminal-screen" ref={screen} role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((line) => (
          <div key={line.id} className={`term-line term-${line.kind}`}>
            {line.kind === "input" ? <><span className="term-prompt">bhaiya@ai-lab:~$</span> {line.content}</> : line.content}
          </div>
        ))}
        <form className="term-form" onSubmit={(event) => { event.preventDefault(); run(value); }}>
          <label htmlFor="terminal-input" className="term-prompt">bhaiya@ai-lab:~$</label>
          <input
            id="terminal-input"
            ref={input}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </form>
      </div>
      <div className="terminal-chips" aria-label="Suggested commands">
        {chips.map((chip) => <button key={chip} type="button" onClick={() => run(chip)}>{chip}</button>)}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import LikeButton from "../components/LikeButton";
import ViewCount from "../components/ViewCount";
import { findIndustry, industries, industryPath, sceneId } from "../lib/next-shift";
import type { StageHandle } from "./engine";
import { ReadinessBadge, SourceLinks } from "./Evidence";
import Picker from "./Picker";
import ShiftImages from "./ShiftImages";
import styles from "./next-shift.module.css";
import { onTaskRequest, takeRequest } from "./task-request";
import { useVoice } from "./useVoice";

const noSubscribe = () => () => {};
const namesTask = () => window.location.hash.length > 1;
/** Kept for the visit, so that the voice does not return after a visitor has turned it off. */
let wantsVoice = true;
const canFill = () => document.fullscreenEnabled === true;
const filled = () => document.fullscreenElement?.id === "stage";
function onFill(listener: () => void) {
  document.addEventListener("fullscreenchange", listener);
  return () => document.removeEventListener("fullscreenchange", listener);
}
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Phones and data-saver visitors choose to load the 3D scene; the stills already work. */
function startsAlone() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return window.matchMedia("(min-width: 900px)").matches && !connection?.saveData;
}

export default function Stage() {
  const params = useParams<{ industry?: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const onHub = !params.industry;
  const industry = findIndustry(params.industry) ?? industries[0];
  const { slug } = industry;

  const host = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const divider = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const stage = useRef<StageHandle | null>(null);
  const split = useRef(0.5);
  const introduced = useRef(false);
  /** The clip during which the visitor took the divider: the voice then leaves it alone. */
  const taken = useRef("");

  const auto = useSyncExternalStore(noSubscribe, startsAlone, () => false);
  const [asked, setAsked] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [readySlug, setReadySlug] = useState<string | null>(null);
  const [failure, setFailure] = useState<"" | "load" | "webgl">("");
  const [progress, setProgress] = useState(0);
  const [picked, setPicked] = useState<{ slug: string; key: string } | null>(null);
  const [playing, setPlaying] = useState(true);
  const [touring, setTouring] = useState(false);
  const [voice, setVoice] = useState(wantsVoice);
  const [hushed, setHushed] = useState(false);
  const [voiceFailed, setVoiceFailed] = useState(false);
  const [details, setDetails] = useState(false);
  const fillable = useSyncExternalStore(noSubscribe, canFill, () => false);
  const full = useSyncExternalStore(onFill, filled, () => false);
  const [chosenMode, setChosenMode] = useState<"slide" | "split" | null>(null);

  const started = auto || asked;
  const ready = readySlug === slug;
  const task = industry.tasks.find((t) => picked?.slug === slug && t.key === picked.key) ?? null;

  // A whole workplace reads best with the slider; one task needs both workers fully in view.
  const mode = chosenMode ?? (task ? "split" : "slide");

  const place = industries.indexOf(industry);
  const before = industries.at(place - 1)!, after = industries[(place + 1) % industries.length];
  // The voice starts at once, over the still images. Only a link to one task waits for its scene.
  const linked = useSyncExternalStore(noSubscribe, namesTask, () => false);
  const { line, done: spoken, blocked, unlock } = useVoice({
    place: onHub && !task ? "hub" : slug, clip: task?.key ?? "intro",
    on: voice, waiting: linked && started && !ready && !failure, paused: hushed,
    onFail: () => { setVoice(false); setVoiceFailed(true); },
  });
  const who = line?.who;
  const stop = `${slug}/${task?.key ?? ""}`;

  const heading = onHub ? "The Next Shift" : industry.name;
  const summary = task ? task.title : onHub ? "Nine workplaces, each shown twice: people on the day shift, robots on the next one. Drag the line to compare." : `${industry.headline}.`;

  function paintSplit(value: number) {
    split.current = value;
    view.current?.style.setProperty("--split", String(value));
    const node = divider.current;
    node?.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    node?.setAttribute("aria-valuetext", `${Math.round(value * 100)}% day shift, ${Math.round(100 - value * 100)}% next shift`);
  }
  function moveSplit(value: number) {
    introduced.current = true; taken.current = stop;
    const next = Math.min(1, Math.max(0, value));
    paintSplit(next);
    stage.current?.setSplit(next);
  }
  function choose(key: string | null, keepTour = false) {
    if (!keepTour) stopTour();
    setPicked(key ? { slug, key } : null);
    stage.current?.select(key);
    window.history.replaceState(null, "", key ? `#${key}` : window.location.pathname);
  }
  function stopTour() { setTouring(false); stage.current?.setTouring(false); }
  function changePlaying(value: boolean) { setPlaying(value); stage.current?.setPlaying(value); }
  function speak(value: boolean) {
    wantsVoice = value;
    setVoice(value); setHushed(false); setVoiceFailed(false);
    if (value) unlock();
  }
  function toggleTour() {
    if (touring) { stopTour(); return; }
    setHushed(false); setTouring(true); changePlaying(true); stage.current?.setTouring(true);
    // With the voice the tour opens on the introduction; without it, on the first task.
    if (!task && !voice) choose(industry.tasks[0].key, true);
  }
  function tourStep(key: string | null) {
    if (key) { choose(key, true); return; }
    router.push(industryPath(after.slug), { scroll: false });
  }

  // The engine outlives renders, so it calls the latest handlers through this ref.
  const live = useRef({ tourStep, stopTour, paintSplit });
  useEffect(() => { live.current = { tourStep, stopTour, paintSplit }; });

  useEffect(() => {
    if (!started) return;
    let current = true;
    (async () => {
      try {
        const { createStage } = await import("./engine");
        if (!current || !host.current || !labels.current) return;
        if (!stage.current) {
          const reduced = reducedMotion();
          try {
            stage.current = createStage(host.current, {
              labels: labels.current,
              font: getComputedStyle(document.body).fontFamily,
              reduced,
              onProgress: setProgress,
              onSplit: (value) => live.current.paintSplit(value),
              onInteract: () => live.current.stopTour(),
              onTourStep: (key) => live.current.tourStep(key),
            });
          } catch (error) { console.error(error); setFailure("webgl"); return; }
          if (reduced) setPlaying(false);
          stage.current.setSplit(split.current);
        }
        const keys = findIndustry(slug)!.tasks.map((t) => t.key);
        const wanted = takeRequest(slug) ?? window.location.hash.slice(1);
        const first = keys.includes(wanted) ? wanted : null;
        const shown = await stage.current.show(sceneId(slug), keys, first);
        if (!current || !shown) return;
        setPicked(first ? { slug, key: first } : null);
        setFailure("");
        setReadySlug(slug);
        if (!introduced.current) { introduced.current = true; if (!first) stage.current.hint(); }
      } catch (error) { console.error(error); if (current) setFailure("load"); }
    })();
    return () => { current = false; };
  }, [started, slug, attempt]);

  useEffect(() => () => { stage.current?.dispose(); stage.current = null; }, []);

  useEffect(() => { if (ready) stage.current?.setMode(mode); }, [ready, mode]);

  // A tour stays on each stop until its narration has ended.
  useEffect(() => { if (ready) stage.current?.setHeld(voice && !spoken, spoken); }, [ready, voice, spoken, task, slug]);

  // The divider opens the side that the voice is describing, unless the visitor asked for less motion.
  useEffect(() => { if (ready && mode === "slide" && who && taken.current !== stop && !reducedMotion()) stage.current?.glide(who === "day" ? 0.7 : who === "next" ? 0.3 : 0.5); }, [ready, mode, who, stop]);

  // A link further down the page asked for a task in the industry already on the stage.
  useEffect(() => onTaskRequest(() => {
    if (!ready) return;
    const key = takeRequest(slug);
    if (key) { live.current.stopTour(); setPicked({ slug, key }); stage.current?.select(key); }
  }), [ready, slug]);

  // On wide screens the controls float over the scene; the camera makes room when details open.
  useEffect(() => {
    const node = dock.current;
    if (!node) return;
    const measure = () => {
      const covers = getComputedStyle(node).position === "absolute" ? node.offsetHeight + 16 : 0;
      view.current?.style.setProperty("--covered", `${covers}px`);
      stage.current?.setInset(covers);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node); measure();
    return () => observer.disconnect();
  }, [ready]);

  function toggleFull() {
    if (full) document.exitFullscreen();
    else document.getElementById("stage")?.requestFullscreen().catch(() => {});
  }
  function drag(event: React.PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !view.current) return;
    const box = view.current.getBoundingClientRect();
    moveSplit((event.clientX - box.left) / box.width);
  }
  function nudge(event: React.KeyboardEvent) {
    const steps: Record<string, number> = { ArrowLeft: -0.02, ArrowDown: -0.02, ArrowRight: 0.02, ArrowUp: 0.02, PageDown: -0.1, PageUp: 0.1, Home: -1, End: 1 };
    const step = steps[event.key];
    if (step) { event.preventDefault(); moveSplit(split.current + step); }
  }

  return (
    <section className={styles.stage} id="stage" aria-label="Day shift and next shift, compared" data-mode={mode} data-ready={ready} data-task={!!task} data-hub={onHub} data-who={who}>
      <div className={styles.view} ref={view}>
        <div className={styles.stills}><ShiftImages slug={slug} name={industry.name} sizes="100vw" priority /></div>
        <div className={styles.canvas} ref={host} aria-hidden="true" />
        <div className={styles.labels} ref={labels}>
          {ready && industry.tasks.map((t) => <button type="button" key={t.key} data-task={t.key} tabIndex={-1} aria-hidden="true" onClick={() => choose(t.key)}>{t.title}</button>)}
        </div>
        {/* Dark ink over the day scene, white over the evening one, cut by the same divider. */}
        <div className={`${styles.head} ${styles.headDay}`}><h1>{heading}</h1><p>{summary}</p></div>
        <div className={`${styles.head} ${styles.headNext}`} aria-hidden="true"><strong>{heading}</strong><p>{summary}</p></div>
        <span className={`${styles.quiet} ${styles.quietDay}`} aria-hidden="true" /><span className={`${styles.quiet} ${styles.quietNext}`} aria-hidden="true" />
        <span className={`${styles.tag} ${styles.tagDay}`} aria-hidden="true">Day shift: people</span>
        <span className={`${styles.tag} ${styles.tagNext}`} aria-hidden="true">Next shift: robots</span>
        <div
          className={styles.divider}
          ref={divider}
          role="slider"
          tabIndex={mode === "slide" ? 0 : -1}
          aria-label="Divider between day shift and next shift"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
          aria-valuetext="50% day shift, 50% next shift"
          onPointerDown={(event) => { event.preventDefault(); event.currentTarget.focus({ preventScroll: true }); event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={drag}
          onKeyDown={nudge}
        >
          <span className={styles.grip}><svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 1 1 7l6 6M15 1l6 6-6 6" /></svg></span>
        </div>
        {!ready && (
          <div className={styles.status} role="status">
            {failure === "webgl" ? <p>This browser cannot draw the 3D scene. The still images and every task below still work.</p>
              : failure === "load" ? <><p>The 3D scene did not load. Check your connection, then try again.</p><button type="button" onClick={() => { setFailure(""); setAttempt((n) => n + 1); }}>Try again</button></>
              : started ? <p><span className={styles.loaded} style={{ "--done": progress } as React.CSSProperties} />Loading the 3D scene</p>
              : <button type="button" onClick={() => setAsked(true)}>Start the 3D scene (about 6 MB)</button>}
          </div>
        )}
        {ready && (
          <div className={styles.corner}>
            <div className={styles.modes} role="group" aria-label="How to compare">
              <button type="button" aria-pressed={mode === "slide"} onClick={() => setChosenMode("slide")}>Slider</button>
              <button type="button" aria-pressed={mode === "split"} onClick={() => setChosenMode("split")}>Side by side</button>
            </div>
            {fillable && (
              <button type="button" className={styles.fill} onClick={toggleFull} aria-label={full ? "Leave full screen" : "Full screen"} title={full ? "Leave full screen" : "Full screen"}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={full ? "M7 2v5H2M11 2v5h5M7 16v-5H2M11 16v-5h5" : "M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5"} /></svg>
              </button>
            )}
          </div>
        )}
      </div>

      <div className={styles.dock} ref={dock} data-details={details}>
        <div className={styles.compare} id="stage-details" aria-live={touring ? "off" : "polite"}>
          <div><h2>Day shift</h2><p>{task?.today ?? industry.today}</p></div>
          <div>
            <h2>Next shift {task && <ReadinessBadge value={task.readiness} />}</h2>
            {task
              ? <><p>{task.next} <strong>People still:</strong> {task.people[0].toLowerCase() + task.people.slice(1)}</p><p className={styles.evidence}>{task.evidence} <SourceLinks sources={task.sources} /></p></>
              : <p>{!onHub ? "" : `${industry.headline}. `}{industry.intro} <SourceLinks sources={industry.sources} /></p>}
          </div>
        </div>
        <div className={styles.bar}>
          <nav className={styles.places} aria-label="Workplaces">
            <Link className={styles.step} href={industryPath(before.slug)} scroll={false} aria-label={`Previous workplace: ${before.name}`} onClick={stopTour}><Arrow d="M7 1 1 7l6 6" /></Link>
            <Picker label="Workplace" value={industry.name}>
              {industries.map((item) => (
                <Link key={item.slug} href={industryPath(item.slug)} scroll={false} aria-current={item.slug === slug ? (onHub ? "true" : "page") : undefined} onClick={stopTour}>{item.name}</Link>
              ))}
            </Picker>
            <Link className={styles.step} href={industryPath(after.slug)} scroll={false} aria-label={`Next workplace: ${after.name}`} onClick={stopTour}><Arrow d="m1 1 6 6-6 6" /></Link>
          </nav>
          <Picker label="Task" value={task?.title ?? "All tasks"}>
            <button type="button" aria-pressed={!task} onClick={() => choose(null)}>All tasks</button>
            {industry.tasks.map((t) => <button type="button" key={t.key} aria-pressed={t.key === task?.key} onClick={() => choose(t.key)}>{t.title}</button>)}
          </Picker>
          <div className={styles.reactions}>
            <ViewCount path={pathname} className={styles.views} />
            <LikeButton path={pathname} className={styles.like} />
          </div>
          <div className={styles.controls}>
            <button type="button" className={styles.sound} data-sound="" aria-label={voice && !blocked ? "Turn the voice off" : "Turn the voice on"} title={voice && !blocked ? "Turn the voice off" : "Turn the voice on"} onClick={() => speak(!voice || blocked)}>
              <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={voice && !blocked ? "M1 5.5v5h3l4 3.5V2L4 5.5zM11.5 5.5a3.5 3.5 0 0 1 0 5M14 3a7 7 0 0 1 0 10" : "M1 5.5v5h3l4 3.5V2L4 5.5zM12 5.5l5 5M17 5.5l-5 5"} /></svg>
            </button>
            <button type="button" className={styles.detailsToggle} aria-expanded={details} aria-controls="stage-details" onClick={() => setDetails(!details)}>{details ? "Hide details" : "Details"}</button>
            {ready && <>
              <button type="button" aria-pressed={touring} onClick={toggleTour}>{touring ? "Stop tour" : "Play tour"}</button>
              <button type="button" onClick={() => { if (playing) stopTour(); changePlaying(!playing); setHushed(playing); }}>{playing ? "Pause" : "Play"}</button>
            </>}
          </div>
        </div>
        {(voice || voiceFailed) && (
          <p className={styles.caption} data-empty={!line && !voiceFailed && !blocked} role={voiceFailed ? "status" : undefined}>
            <span>{voiceFailed ? "The voice did not start. Check your connection and sound settings, then turn the voice on again." : line?.text}</span>
            {blocked && !voiceFailed && <strong>Click or tap anywhere to hear the voice</strong>}
          </p>
        )}
      </div>
    </section>
  );
}

function Arrow({ d }: { d: string }) {
  return <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

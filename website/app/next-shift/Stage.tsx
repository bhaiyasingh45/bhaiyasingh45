"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import LikeButton from "../components/LikeButton";
import ViewCount from "../components/ViewCount";
import { findIndustry, industries, industryPath, sceneId } from "../lib/next-shift";
import type { StageHandle } from "./engine";
import { ReadinessBadge, SourceLinks } from "./Evidence";
import Picker from "./Picker";
import { attach, choose as playFrom, currentLine, getFirstState, getState, hold, open, setSpeed, speeds, subscribe, toggleMusic, togglePlay, toggleSound } from "./player";
import { programFor } from "./program";
import ShiftImages from "./ShiftImages";
import styles from "./next-shift.module.css";
import { onTaskRequest, takeRequest } from "./task-request";
import Timeline, { Clock } from "./Timeline";

const noSubscribe = () => () => {};
const namesTask = () => window.location.hash.length > 1;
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
  const pathname = usePathname();
  const onHub = !params.industry;
  const industry = findIndustry(params.industry) ?? industries[0];
  const { slug } = industry;

  const root = useRef<HTMLElement>(null);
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
  const [details, setDetails] = useState(false);
  const fillable = useSyncExternalStore(noSubscribe, canFill, () => false);
  const full = useSyncExternalStore(onFill, filled, () => false);
  const [chosenMode, setChosenMode] = useState<"slide" | "split" | null>(null);

  const started = auto || asked;
  const ready = readySlug === slug;
  // The player knows the place in the story; the scene, the words and the controls follow it.
  const player = useSyncExternalStore(subscribe, getState, getFirstState);
  const { chapters, paused, ended, blocked, failed, sound, music, speed } = player;
  const chapter = chapters[player.index];
  const task = industry.tasks.find((t) => t.key === chapter?.key) ?? null;

  // A whole workplace reads best with the slider; one task needs both workers fully in view. The stills only slide.
  const mode = chosenMode ?? (task && ready ? "split" : "slide");

  const place = industries.indexOf(industry);
  const before = industries.at(place - 1)!, after = industries[(place + 1) % industries.length];
  // The story starts at once, over the still images. Only a link to one task waits for its scene.
  const linked = useSyncExternalStore(noSubscribe, namesTask, () => false);
  const waiting = linked && started && !ready && !failure;
  const line = currentLine(player);
  const who = line?.who;
  const stop = chapter?.name ?? "";
  const audible = sound && !blocked;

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
  function choose(key: string | null) {
    playFrom(key);
    stage.current?.select(key);
    window.history.replaceState(null, "", key ? `#${key}` : window.location.pathname);
  }

  // The engine outlives renders, so it calls the latest handlers through this ref.
  const live = useRef({ choose, paintSplit });
  useEffect(() => { live.current = { choose, paintSplit }; });

  useEffect(() => attach(root.current!, reducedMotion()), []);
  useEffect(() => hold(waiting), [waiting]);
  useEffect(() => open(programFor(slug, onHub), takeRequest(slug) ?? window.location.hash.slice(1)), [slug, onHub]);

  useEffect(() => {
    if (!started) return;
    let current = true;
    (async () => {
      try {
        const { createStage } = await import("./engine");
        if (!current || !host.current || !labels.current) return;
        if (!stage.current) {
          try {
            stage.current = createStage(host.current, {
              labels: labels.current,
              font: getComputedStyle(document.body).fontFamily,
              reduced: reducedMotion(),
              onProgress: setProgress,
              onSplit: (value) => live.current.paintSplit(value),
            });
          } catch (error) { console.error(error); setFailure("webgl"); return; }
          stage.current.setSplit(split.current);
        }
        const { chapters: story, index } = getState(), first = story[index]?.key ?? null;
        const shown = await stage.current.show(sceneId(slug), first);
        if (!current || !shown) return;
        setFailure("");
        setReadySlug(slug);
        if (!introduced.current) { introduced.current = true; if (!first) stage.current.hint(); }
      } catch (error) { console.error(error); if (current) setFailure("load"); }
    })();
    return () => { current = false; };
  }, [started, slug, attempt]);

  useEffect(() => () => { stage.current?.dispose(); stage.current = null; }, []);

  useEffect(() => { if (ready) stage.current?.setMode(mode); }, [ready, mode]);

  const key = task?.key ?? null;
  useEffect(() => { if (ready) stage.current?.select(key); }, [ready, slug, key]);
  useEffect(() => { if (ready) { stage.current?.setPlaying(!paused); stage.current?.setSpeed(speed); } }, [ready, paused, speed]);

  // The divider opens the side that the voice is describing, unless the visitor asked for less motion.
  useEffect(() => { if (ready && mode === "slide" && who && taken.current !== stop && !reducedMotion()) stage.current?.glide(who === "day" ? 0.7 : who === "next" ? 0.3 : 0.5); }, [ready, mode, who, stop]);

  // A link further down the page asked for a task in the workplace already on the stage.
  useEffect(() => onTaskRequest(() => { const wanted = takeRequest(slug); if (wanted) live.current.choose(wanted); }), [slug]);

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
    <section className={styles.stage} ref={root} id="stage" aria-label="Day shift and next shift, compared" data-mode={mode} data-ready={ready} data-task={!!task} data-hub={onHub} data-who={who}>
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
                <Icon d={full ? "M7 2v5H2M11 2v5h5M7 16v-5H2M11 16v-5h5" : "M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5"} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className={styles.dock} ref={dock} data-details={details}>
        <div className={styles.compare} id="stage-details">
          <div><h2>Day shift</h2><p>{task?.today ?? industry.today}</p></div>
          <div>
            <h2>Next shift {task && <ReadinessBadge value={task.readiness} />}</h2>
            {task
              ? <><p>{task.next} <strong>People still:</strong> {task.people[0].toLowerCase() + task.people.slice(1)}</p><p className={styles.evidence}>{task.evidence} <SourceLinks sources={task.sources} /></p></>
              : <p>{!onHub ? "" : `${industry.headline}. `}{industry.intro} <SourceLinks sources={industry.sources} /></p>}
          </div>
        </div>
        <div data-player=""><Timeline chapters={chapters} /></div>
        <div className={styles.bar}>
          <div className={styles.transport} role="group" aria-label="Player" data-player="">
            <button type="button" className={styles.icon} aria-label={ended ? "Watch again" : paused ? "Play" : "Pause"} title={ended ? "Watch again" : paused ? "Play" : "Pause"} onClick={togglePlay}>
              <Icon d={ended ? "M3 3v4.5h4.5M3.4 7.2A6 6 0 1 1 3 10" : paused ? "M4.5 2.5v13l11-6.5z" : "M5.5 3v12M12.5 3v12"} />
            </button>
            <Clock chapters={chapters} />
            <Picker label="Speed" value={`${speed}×`}>
              {speeds.map((value) => <button type="button" key={value} aria-pressed={value === speed} onClick={() => setSpeed(value)}>{value === 1 ? "1× (normal)" : `${value}×`}</button>)}
            </Picker>
            <button type="button" className={styles.icon} aria-pressed={music} data-off={!music || !audible} aria-label="Background music" title={music ? "Turn the music off" : "Turn the music on"} onClick={toggleMusic}>
              <Icon d="M6.5 14V4l8.5-2v10M6.5 14a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM15 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" />
            </button>
            <button type="button" className={styles.icon} data-sound="" data-off={!audible} aria-label={audible ? "Turn all sound off" : "Turn the sound on"} title={audible ? "Turn all sound off" : "Turn the sound on"} onClick={toggleSound}>
              <Icon d={audible ? "M1 6.5v5h3l4 3.5V3L4 6.5zM11.5 6.5a3.5 3.5 0 0 1 0 5M14 4a7 7 0 0 1 0 10" : "M1 6.5v5h3l4 3.5V3L4 6.5zM12 6.5l5 5M17 6.5l-5 5"} />
            </button>
          </div>
          <nav className={styles.places} aria-label="Workplaces">
            <Link className={styles.step} href={industryPath(before.slug)} scroll={false} aria-label={`Previous workplace: ${before.name}`}><Arrow d="M7 1 1 7l6 6" /></Link>
            <Picker label="Workplace" value={industry.name}>
              {industries.map((item) => (
                <Link key={item.slug} href={industryPath(item.slug)} scroll={false} aria-current={item.slug === slug ? (onHub ? "true" : "page") : undefined}>{item.name}</Link>
              ))}
            </Picker>
            <Link className={styles.step} href={industryPath(after.slug)} scroll={false} aria-label={`Next workplace: ${after.name}`}><Arrow d="m1 1 6 6-6 6" /></Link>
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
            <button type="button" aria-expanded={details} aria-controls="stage-details" onClick={() => setDetails(!details)}>{details ? "Hide details" : "Details"}</button>
          </div>
        </div>
        {ended ? (
          <div className={styles.finished} role="status" data-player="">
            <p>{industry.name}: finished</p>
            <button type="button" onClick={togglePlay}>Watch again</button>
            <Link href={industryPath(after.slug)} scroll={false}>Next: {after.name}</Link>
          </div>
        ) : (
          <p className={styles.caption} data-empty={!line}>
            <span>{line?.text}</span>
            {blocked && <strong>Click or tap anywhere to hear the voice</strong>}
            {failed && !blocked && <strong>This recording did not load, so the words go on without the voice.</strong>}
          </p>
        )}
      </div>
    </section>
  );
}

function Icon({ d }: { d: string }) {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
function Arrow({ d }: { d: string }) {
  return <svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

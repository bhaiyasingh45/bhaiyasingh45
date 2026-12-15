"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./article.module.css";

const workflows = [
  { name: "Email", request: "Draft a project update", steps: ["Read the request", "Choose recipients", "Draft the message", "Review before sending"], kind: "mail" },
  { name: "Spreadsheet", request: "Add up these rows", steps: ["Read the cells", "Select the data", "Calculate the total", "Check the result"], kind: "sheet" },
  { name: "Calendar", request: "Move my team review", steps: ["Read the calendar", "Select the meeting", "Change the time", "Review the new slot"], kind: "calendar" },
  { name: "Presentation", request: "Turn this into a bar chart", steps: ["Read the slide", "Select the chart", "Change the format", "Review the slide"], kind: "slides" },
  { name: "Design canvas", request: "Enlarge the heading", steps: ["Read the layout", "Select the heading", "Adjust the size", "Review the composition"], kind: "design" },
] as const;

function Cursor({ phase }: { phase: number }) {
  return <span className={styles.demoCursor} data-position={phase} aria-hidden="true"><svg viewBox="0 0 24 28" width="20" height="24"><path d="M2 2v21l6-6 5 9 4-2-5-9h9L2 2Z" fill="#2459a9" stroke="white" strokeWidth="1.5" /></svg></span>;
}

export default function WorkflowShowcase() {
  const [frame, setFrame] = useState(0);
  const [mode, setMode] = useState<"auto" | "playing" | "paused">("auto");
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const region = useRef<HTMLDivElement>(null);
  const playing = mode !== "paused" && (!reduced || mode === "playing") && visible && foreground;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(media.matches);
    const syncVisibility = () => setForeground(document.visibilityState === "visible");
    syncMotion(); syncVisibility();
    media.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    if (observer && region.current) observer.observe(region.current); else setVisible(true);
    return () => { media.removeEventListener("change", syncMotion); document.removeEventListener("visibilitychange", syncVisibility); observer?.disconnect(); };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % 20), 1800);
    return () => window.clearInterval(timer);
  }, [playing]);

  const requestedPlayback = mode !== "paused" && (!reduced || mode === "playing");
  return <div ref={region} className={styles.showcase} data-playing={playing}>
    <div className={styles.demoToolbar}>
      <p>Five illustrative workflows</p>
      <div><button type="button" onClick={() => setMode(requestedPlayback ? "paused" : "playing")}>{requestedPlayback ? "Pause animations" : "Play animations"}</button><button type="button" onClick={() => { setMode("paused"); setFrame((value) => (value + 1) % 20); }}>Next step</button></div>
    </div>
    <div className={styles.demoGrid} aria-label="Illustrations of desktop tasks">
      {workflows.map((workflow, index) => {
        const phase = (frame + index) % 4;
        const edited = phase >= 2;
        return <figure key={workflow.kind} className={styles.demoWindow} data-demo={workflow.kind} data-phase={phase}>
          <figcaption><span className={styles.windowDots} aria-hidden="true"><i /><i /><i /></span><strong>{workflow.name}</strong><span className={styles.exampleTag}>Example</span></figcaption>
          <p className={styles.demoRequest}>“{workflow.request}”</p>
          <div className={styles.demoWorkspace}>
            {workflow.kind === "mail" && <div className={styles.mockMail}>
              <p data-active={phase === 1}><span>To</span>Project team</p><p><span>Subject</span>Weekly update</p>
              <div className={styles.messageDraft} data-active={phase === 2}>{edited ? "The draft is ready. Please review the latest changes before Friday." : "Your message…"}</div>
              <p className={styles.draftState}>{phase === 3 ? "Draft ready for your review" : "Draft only"}</p>
            </div>}
            {workflow.kind === "sheet" && <div className={styles.mockSheet}>
              <div><span>Month</span><span>Units</span></div><div data-active={phase === 1}><span>January</span><span>120</span></div><div data-active={phase === 1}><span>February</span><span>180</span></div><div data-active={phase === 2}><strong>Total</strong><strong>{edited ? "300" : "—"}</strong></div>
            </div>}
            {workflow.kind === "calendar" && <div className={styles.mockCalendar}>
              <div><span>10:00</span><span data-active={edited}>{edited ? "Team review" : "Available"}</span></div><div><span>12:00</span><span>Lunch</span></div><div><span>14:00</span><span data-active={phase === 1}>{edited ? "Available" : "Team review"}</span></div>
            </div>}
            {workflow.kind === "slides" && <div className={styles.mockSlide}>
              <strong>Quarterly results</strong><div className={styles.mockChart} data-edited={edited}><svg viewBox="0 0 280 80" preserveAspectRatio="none" aria-hidden="true"><polyline points="8,65 90,40 175,52 272,8" fill="none" stroke="#3574c6" strokeWidth="3" /></svg><span /><span /><span /><span /></div><p>{edited ? "Bar chart" : "Line chart"}<span>Q1–Q4</span></p>
            </div>}
            {workflow.kind === "design" && <div className={styles.mockDesign}>
              <span>Product launch</span><strong data-edited={edited}>A fresh start</strong><span className={styles.designShape} aria-hidden="true" /><span>Illustrative canvas</span>
            </div>}
            <Cursor phase={phase} />
          </div>
          <ol className={styles.demoSteps} aria-label={`${workflow.name} workflow steps`}>{workflow.steps.map((step, i) => <li key={step} aria-current={i === phase ? "step" : undefined}><span aria-hidden="true">{i < phase ? "✓" : i + 1}</span>{step}</li>)}</ol>
        </figure>;
      })}
    </div>
    <p className={styles.note}>Illustrative animations with fictional data—not recordings, a live agent or access to your device. Real tasks may need permissions and review. <a href="https://openai.com/index/meet-skydive/">Watch OpenAI’s actual product demo</a>.</p>
  </div>;
}

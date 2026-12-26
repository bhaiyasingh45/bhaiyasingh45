"use client";

import { useEffect, useRef } from "react";

type Node = { x: number; y: number; vx: number; vy: number; r: number };
const LINK = 132;
const POINTER = 170;

// Decorative neural-network field behind the home hero. Pauses when offscreen or the tab is
// hidden, draws one still frame for reduced motion, and re-reads colours on theme change.
export default function NeuralCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, frame = 0, running = false, onScreen = true;
    let nodes: Node[] = [];
    const pointer = { x: -1e4, y: -1e4 };
    let colors = { node: "#7ee3f8", line: "61,214,245", accent: "185,163,255" };

    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      colors = {
        node: css.getPropertyValue("--canvas-node").trim() || colors.node,
        line: css.getPropertyValue("--canvas-line").trim() || colors.line,
        accent: css.getPropertyValue("--canvas-accent").trim() || colors.accent,
      };
    };

    const seed = () => {
      const count = Math.round(Math.min(92, Math.max(26, (width * height) / 13000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32, r: 0.9 + Math.random() * 1.7,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${colors.line},${(1 - d / LINK) * 0.34})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const p = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (p < POINTER) {
          ctx.strokeStyle = `rgba(${colors.accent},${(1 - p / POINTER) * 0.6})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
        }
      }
      ctx.fillStyle = colors.node;
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill(); }
    };

    const step = () => {
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        const dx = pointer.x - n.x, dy = pointer.y - n.y, d = Math.hypot(dx, dy);
        if (d < POINTER && d > 1) { n.x += (dx / d) * 0.22; n.y += (dy / d) * 0.22; }
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || reduce || !onScreen || document.visibilityState !== "visible") return;
      running = true;
      frame = requestAnimationFrame(step);
    };
    const stop = () => { running = false; cancelAnimationFrame(frame); };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width; height = rect.height;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed(); draw();
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left; pointer.y = event.clientY - rect.top;
    };
    const onLeave = () => { pointer.x = pointer.y = -1e4; };
    const onVisibility = () => (document.visibilityState === "visible" ? start() : stop());
    const onTheme = () => { readColors(); if (!running) draw(); };

    const resizeObserver = new ResizeObserver(resize);
    const visibility = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) start(); else stop(); });
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("bs-themechange", onTheme);
    readColors();
    resizeObserver.observe(canvas);
    visibility?.observe(canvas);
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      visibility?.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("bs-themechange", onTheme);
    };
  }, []);

  return <canvas ref={ref} className="neural-canvas" aria-hidden="true" />;
}

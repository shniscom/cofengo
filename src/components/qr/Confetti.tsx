"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f0c27b", "#c1854a", "#faf5ee", "#d9534f", "#7a8f5a", "#9a6fb0"];

export default function Confetti({ power = 1 }: { power?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const burst = () =>
      Array.from({ length: Math.round(90 * power) }, () => ({
        x: canvas.width / 2,
        y: canvas.height * 0.42,
        vx: (Math.random() - 0.5) * 13,
        vy: -Math.random() * 15 - 3,
        size: Math.random() * 7 + 5,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      }));
    let pieces = burst();
    const extra = power > 1 ? [setTimeout(() => (pieces = pieces.concat(burst())), 600), setTimeout(() => (pieces = pieces.concat(burst())), 1200)] : [];
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of pieces) {
        p.vy += 0.28;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, (p.size / 2) * Math.abs(Math.cos(p.angle * 3)) + 1);
        ctx.restore();
      }
      pieces = pieces.filter((p) => p.y < canvas.height + 20);
      frame = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      extra.forEach(clearTimeout);
    };
  }, [power]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50" aria-hidden="true" />;
}

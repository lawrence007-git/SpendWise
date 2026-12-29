"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/landing/Logo";

// Sample data: the sign is one month's salary, split by what happened to it
const income = 20000;
const spent = 4550.5;
const spentShare = spent / income;

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

type Dot = {
  x: number;
  y: number;
  hx: number;
  hy: number;
  size: number;
  phase: number;
  spent: boolean;
};

function PesoParticles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -999, y: -999 };
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;

    // Draw the peso sign off screen, then keep a dot wherever it has ink
    // Colors come from the theme, and are read again when it changes
    let keptColor = "";
    let spentColor = "";
    const readColors = () => {
      const styles = getComputedStyle(canvas);
      keptColor = styles.getPropertyValue("--success").trim();
      spentColor = styles.getPropertyValue("--destructive").trim();
    };
    readColors();

    const build = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const mask = document.createElement("canvas");
      mask.width = width;
      mask.height = height;
      const m = mask.getContext("2d")!;
      m.font = `bold ${Math.min(width, height) * 0.9}px "Segoe UI", Arial, sans-serif`;
      m.textAlign = "center";
      m.textBaseline = "middle";
      m.fillText("₱", width / 2, height / 2);

      const ink = m.getImageData(0, 0, width, height).data;
      dots = [];
      for (let y = 0; y < height; y += 5) {
        for (let x = 0; x < width; x += 5) {
          const inside = ink[(y * width + x) * 4 + 3] > 128;
          // a few strays outside the shape, like dust
          if (!inside && Math.random() > 0.008) continue;
          const hx = x + Math.random() * 4 - 2;
          const hy = y + Math.random() * 4 - 2;
          dots.push({
            hx,
            hy,
            x: still ? hx : Math.random() * width,
            y: still ? hy : Math.random() * height,
            size: Math.random() * 1.8 + 0.7,
            phase: Math.random() * Math.PI * 2,
            spent: false,
          });
        }
      }
      // the top of the sign is the part already spent, in true proportion
      const byHeight = [...dots].sort((a, b) => a.hy - b.hy);
      byHeight.slice(0, Math.round(dots.length * spentShare)).forEach((d) => {
        d.spent = true;
      });
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 70) {
          d.x += (dx / distance) * ((70 - distance) / 8);
          d.y += (dy / distance) * ((70 - distance) / 8);
        }
        // spent money keeps lifting away, what you still have stays put
        const lift = d.spent && !still ? (time / 60 + d.phase * 20) % 40 : 0;
        d.x += (d.hx - d.x) * 0.06;
        d.y += (d.hy - lift - d.y) * 0.06;

        const shine = still ? 0.8 : 0.6 + 0.4 * Math.sin(time / 600 + d.phase);
        ctx.fillStyle = d.spent ? spentColor : keptColor;
        ctx.globalAlpha = d.spent ? shine * (1 - lift / 50) : shine;
        ctx.fillRect(d.x, d.y, d.size, d.size);
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
    };
    const leave = () => {
      pointer.x = pointer.y = -999;
    };

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      build();
      frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    const themeWatcher = new MutationObserver(() => {
      readColors();
      if (still) draw(0);
    });
    themeWatcher.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    if (!still) {
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeWatcher.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden />
  );
}

export function AuthVisual() {
  return (
    <aside className="relative hidden min-h-0 overflow-hidden border-r bg-background text-foreground lg:flex lg:flex-col">
      <div className="px-10 pt-8">
        <Logo />
      </div>

      <div className="relative min-h-0 flex-1">
        <PesoParticles />
      </div>

      <div className="px-10 pb-10 text-center">
        <h2 className="text-balance font-display text-4xl font-semibold tracking-tight xl:text-5xl">
          Know where every peso goes.
        </h2>
        <p className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-destructive" aria-hidden />
            Spent {peso.format(spent)}
          </span>
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-success" aria-hidden />
            Still yours {peso.format(income - spent)}
          </span>
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Sample month on a {peso.format(income)} salary
        </p>
      </div>
    </aside>
  );
}

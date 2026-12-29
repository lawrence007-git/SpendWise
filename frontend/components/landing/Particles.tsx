"use client";

import { useEffect, useRef } from "react";

const TAU = Math.PI * 2;
const W = 680;
const H = 380;

export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const N =
      window.innerWidth < 1024
        ? 800
        : (navigator.hardwareConcurrency ?? 4) <= 4
          ? 1500
          : 2200;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Draw a shape off screen and keep random points inside it
    const sample = (draw: (x: CanvasRenderingContext2D) => void) => {
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const x = off.getContext("2d", { willReadFrequently: true })!;
      x.lineWidth = 14;
      x.textAlign = "center";
      x.textBaseline = "middle";
      draw(x);
      const d = x.getImageData(0, 0, W, H).data;
      const points: [number, number][] = [];
      for (let i = 0; i < W * H; i += 3)
        if (d[i * 4 + 3] > 128)
          points.push([(i % W) - W / 2, Math.floor(i / W) - H / 2]);
      return Array.from(
        { length: N },
        () => points[Math.floor(Math.random() * points.length)],
      );
    };

    const peso = sample((x) => {
      x.font = "bold 330px Arial";
      x.fillText("₱", 340, 200);
    });
    const chart = sample((x) =>
      [100, 160, 130, 220, 180, 290].forEach((h, i) =>
        x.fillRect(130 + i * 75, 340 - h, 48, h),
      ),
    );
    const steps = sample((x) => {
      [130, 340, 550].forEach((v, i) => {
        x.beginPath();
        x.arc(v, 190, 60, 0, TAU);
        x.stroke();
        x.font = "bold 60px Arial";
        x.fillText(String(i + 1), v, 193);
      });
      x.fillRect(190, 186, 90, 8);
      x.fillRect(400, 186, 90, 8);
    });
    const shield = sample((x) => {
      x.beginPath();
      x.moveTo(340, 40);
      x.lineTo(450, 85);
      x.quadraticCurveTo(450, 270, 340, 345);
      x.quadraticCurveTo(230, 270, 230, 85);
      x.closePath();
      x.stroke();
      x.beginPath();
      x.moveTo(290, 185);
      x.lineTo(328, 225);
      x.lineTo(395, 145);
      x.stroke();
    });
    const shapes: Record<string, [number, number][]> = {
      peso,
      chart,
      steps,
      shield,
    };

    const P = peso.map(() => ({
      x: (Math.random() - 0.5) * W,
      y: (Math.random() - 0.5) * H,
      z: 0,
      d: Math.random() * 50 - 25,
    }));

    let t = 0;
    let active: Element | null = null;
    let lastX = 0;
    let lastY = 0;
    let last = performance.now();
    let frame = 0;
    let w = 0;
    let h = 0;

    const slots = Array.from(document.querySelectorAll("[data-shape]"));
    let blue = "";
    const readColor = () => {
      blue = getComputedStyle(canvas).getPropertyValue("--primary");
    };
    readColor();
    const theme = new MutationObserver(readColor);
    theme.observe(document.documentElement, { attributes: true });

    const resize = () => {
      const ratio = 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) t += dt;
      const ease = 1 - Math.pow(0.91, dt * 60);

      g.clearRect(0, 0, w, h);
      // follow the empty slot closest to the middle of the screen
      let slot: Element | null = null;
      let best = Infinity;
      slots.forEach((el) => {
        const r = el.getBoundingClientRect();
        const gap = Math.abs(r.top + r.height / 2 - h / 2);
        if (gap < best) [slot, best] = [el, gap];
      });
      if (slot) {
        const el = slot as HTMLElement;
        const r = el.getBoundingClientRect();
        const name = el.dataset.shape!;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const size = Math.min(
          r.width / (name === "steps" ? 580 : 460),
          r.height / 330,
        );
        // on a new slot, keep the dots where they are so they fly across
        if (active && active !== slot) {
          P.forEach((p) => {
            p.x += lastX - cx;
            p.y += lastY - cy;
          });
        }
        active = slot;
        lastX = cx;
        lastY = cy;

        P.forEach((p, i) => {
          let x: number, y: number, z: number;
          let color = blue;
          if (name === "peso") {
            const a = t * 1.1;
            const q = peso[i][0];
            x = q * Math.cos(a) + p.d * Math.sin(a);
            y = peso[i][1];
            z = p.d * Math.cos(a) - q * Math.sin(a);
          } else if (name === "rings") {
            const n = i % 3;
            const a = i * 0.618 * TAU + t * (0.5 + n * 0.2);
            x = (n - 1) * 160 + Math.cos(a) * 70;
            y = Math.sin(a) * 45 + p.d * 0.4;
            z = Math.sin(a) * 70;
            color = ["#3fd39a", "#ffb445", "#ff6b6b"][n];
          } else {
            [x, y] = shapes[name][i];
            z = p.d * 0.5;
            if (name === "chart" && x > 160) color = "#ff6b6b";
          }
          p.x += (x * size - p.x) * ease;
          p.y += (y * size - p.y) * ease;
          p.z += (z - p.z) * ease;
          const k = 600 / (600 - p.z);
          const dot = Math.max(1, 1.8 + p.z / 120);
          g.fillStyle = color;
          g.fillRect(cx + p.x * k, cy + p.y * k, dot, dot);
        });
      }
      if (onScreen.size) frame = requestAnimationFrame(draw);
      else {
        frame = 0;
        g.clearRect(0, 0, w, h);
      }
    };

    const onScreen = new Set<Element>();
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) =>
        e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target),
      );
      if (onScreen.size && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    slots.forEach((el) => watch.observe(el));

    resize();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      theme.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}

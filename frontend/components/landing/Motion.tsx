"use client";

import { useEffect } from "react";

const ease = "cubic-bezier(0.23, 1, 0.32, 1)";

// Animates each part of the page the first time it scrolls into view
export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = document.querySelectorAll<HTMLElement>(
      "#top :is(h1, p, h1 ~ div), main section:not(#top) :is(h2, h2 + p, li, dl > div, .rounded-2xl, .rounded-3xl, [style*='height'], [style*='width'])",
    );
    const running: Animation[] = [];
    const seen = new IntersectionObserver((entries) => {
      entries
        .filter(
          (e) =>
            !e.isIntersecting &&
            !(e.target as HTMLElement).style.height &&
            !(e.target as HTMLElement).style.width,
        )
        .forEach((e) => ((e.target as HTMLElement).style.opacity = "0"));
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, order) => {
          const el = e.target as HTMLElement;
          let from: Keyframe = {
            opacity: 0,
            transform: "translateY(48px) scale(0.94)",
          };
          if (el.matches("h1, h2"))
            from = {
              opacity: 0,
              clipPath: "inset(0 0 100% 0)",
              transform: "translateY(32px)",
            };
          if (el.matches("li"))
            from = { opacity: 0, transform: "translateX(-48px)" };
          // chart bars grow, budget bars fill
          if (el.style.height) {
            el.style.transformOrigin = "bottom";
            from = { transform: "scaleY(0)" };
          } else if (el.style.width) {
            el.style.transformOrigin = "left";
            from = { transform: "scaleX(0)" };
          }
          const to: Keyframe = { opacity: 1, transform: "none" };
          if (from.clipPath) to.clipPath = "inset(0 0 -20% 0)";
          running.push(
            el.animate([from, to], {
              duration: 800,
              delay: order * 90,
              easing: ease,
              fill: "backwards",
            }),
          );
          el.style.opacity = "";
        });
    });
    items.forEach((el) => {
      if (!el.style.height && !el.style.width) el.style.opacity = "0";
      seen.observe(el);
    });
    // cards keep floating, lean with scroll and tilt toward the mouse
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main :is(li, .rounded-2xl, .rounded-3xl, dl > div)",
      ),
    );
    cards.forEach((el, i) => {
      running.push(
        el.animate([{ translate: "0 -7px" }, { translate: "0 7px" }], {
          duration: 2600 + (i % 4) * 400,
          delay: -i * 500,
          direction: "alternate",
          iterations: Infinity,
          easing: "ease-in-out",
        }),
      );
    });
    const headings = document.querySelectorAll<HTMLElement>(
      "main section:not(#top) h2",
    );
    const onScroll = () => {
      headings.forEach((el) => {
        const off = el.getBoundingClientRect().top / window.innerHeight - 0.5;
        el.style.translate = `${off * 60}px 0`;
      });
    };
    const onMove = (e: PointerEvent) => {
      const hit = (e.target as Element).closest<HTMLElement>(
        "li, .rounded-2xl, .rounded-3xl, dl > div",
      );
      cards.forEach((el) => {
        if (el !== hit) el.style.transform = "";
      });
      if (!hit || !cards.includes(hit)) return;
      const box = hit.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      hit.style.transition = "transform 150ms ease-out";
      hit.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg) scale(1.02)`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      seen.disconnect();
      running.forEach((a) => a.cancel());
      items.forEach((el) => (el.style.opacity = ""));
    };
  }, []);
  return null;
}

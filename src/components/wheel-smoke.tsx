"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function WheelSmoke({ active, origin }: { active: boolean; origin: RefObject<HTMLSpanElement | null> }) {
  const smokeRef = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!active || reduced) return;
    const svg = smokeRef.current!;
    const wheel = origin.current!;
    const scale = wheel.parentElement!.clientWidth / 238;
    const particles = Array.from(svg.querySelectorAll<SVGCircleElement>(".loading-puff"), (node) => ({ node, age: 1, life: 0.7, x: 0, y: 0, speed: 0 }));
    let frame = 0;
    let last = performance.now();
    let previous = wheel.getBoundingClientRect();
    let cursor = 0;
    const tick = (now: number) => {
      const dt = Math.max(0.001, Math.min((now - last) / 1000, 0.05));
      const point = wheel.getBoundingClientRect();
      const bounds = svg.getBoundingClientRect();
      const distance = Math.max(0, point.x - previous.x);
      const speed = distance / dt;
      if (speed > 60 && point.x > -20 && point.x < bounds.right) {
        const count = Math.min(6, Math.max(1, Math.ceil(distance / 10)));
        for (let index = 1; index <= count; index++) {
          const puff = particles[cursor % particles.length];
          puff.x = previous.x + distance * index / count - bounds.x;
          puff.y = previous.y + (point.y - previous.y) * index / count - bounds.y;
          puff.age = 0;
          puff.life = 0.7 + (cursor % 4) * 0.08;
          puff.speed = 15 + Math.min(speed, 700) * 0.06;
          cursor++;
        }
      }
      particles.forEach((puff, index) => {
        puff.age += dt;
        const progress = Math.min(1, puff.age / puff.life);
        puff.x -= puff.speed * dt;
        puff.y -= (8 + index % 4 * 3) * dt;
        puff.node.setAttribute("cx", String(puff.x));
        puff.node.setAttribute("cy", String(puff.y));
        puff.node.setAttribute("r", String(scale * (5 + 28 * progress)));
        puff.node.style.opacity = String(Math.sin(progress * Math.PI) * (1 - progress) * 0.75);
      });
      previous = point;
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      particles.forEach(({ node }) => { node.style.opacity = "0"; });
    };
  }, [active, reduced, origin]);

  return (
    <svg ref={smokeRef} className="loading-smoke" aria-hidden="true">
      <defs>
        <radialGradient id="wheel-smoke">
          <stop stopColor="#8f9ba8" stopOpacity="0.6" />
          <stop offset="0.45" stopColor="#adb8c4" stopOpacity="0.28" />
          <stop offset="1" stopColor="#cbd2da" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 48 }, (_, index) => <circle key={index} className="loading-puff" r="0" fill="url(#wheel-smoke)" />)}
    </svg>
  );
}

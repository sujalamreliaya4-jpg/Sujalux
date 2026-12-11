"use client";

import { useEffect, useRef, useState } from "react";
import { cubicBezier } from "motion";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const stops = [
  0, 0.05, 0.08, 0.116, 0.14, 0.16, 0.28, 0.43, 0.47, 0.5, 0.64, 0.76, 0.79,
  0.814, 0.85, 0.89, 0.94, 1,
];
const phases = [
  [0.05, "idle"],
  [0.08, "crouch-on"],
  [0.14, "jump-on"],
  [0.16, "land-on"],
  [0.28, "walk-out"],
  [0.43, "run-out"],
  [0.5, "turn"],
  [0.64, "run-back"],
  [0.76, "walk-back"],
  [0.79, "prepare-jump"],
  [0.85, "jump-off"],
  [0.94, "land"],
  [1, "idle"],
] as const;
const rise = (t: number) => 1 - (1 - t) ** 2;
const fall = (t: number) => t * t;
const linear = (t: number) => t;
const verticalEase = stops
  .slice(1)
  .map((_, index) =>
    index === 2 || index === 12
      ? rise
      : index === 3 || index === 13
        ? fall
        : linear,
  );
// Match walking and running velocities at their handoffs, then brake before stopping.
const horizontalEase = stops.slice(1).map((_, index) => {
  if (index === 5) return fall;
  if (index === 6) return cubicBezier(1 / 3, 0.45, 2 / 3, 1);
  if (index === 9) return cubicBezier(1 / 3, 0, 2 / 3, 0.74);
  if (index === 10) return rise;
  return linear;
});

export function MascotJourney() {
  const trackRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const visible = useInView(trackRef, { amount: 1 });
  const progress = useMotionValue(0);
  const phaseRef = useRef("idle");
  const [phase, setPhase] = useState("idle");
  const [route, setRoute] = useState({
    start: 0,
    middle: 0,
    floor: 0,
    jump: 0,
  });

  useEffect(() => {
    const track = trackRef.current!;
    const home = homeRef.current!;
    const rail = railRef.current!;
    const measure = () => {
      const sprite = home.getBoundingClientRect();
      const line = rail.getBoundingClientRect();
      const next = {
        start: line.left - sprite.left,
        middle: line.left + line.width / 2 - sprite.left - sprite.width / 2,
        floor: line.top - sprite.top - sprite.height,
        jump: sprite.height * 0.45,
      };
      setRoute((previous) =>
        previous.start === next.start &&
        previous.middle === next.middle &&
        previous.floor === next.floor &&
        previous.jump === next.jump
          ? previous
          : next,
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(home);
    observer.observe(rail);
    measure();
    return () => observer.disconnect();
  }, []);

  const walkEnd = route.start + (route.middle - route.start) * 0.35;
  const returnWalkStart = route.start + (route.middle - route.start) * 0.25;
  const up = Math.sqrt(2 - route.floor + route.jump);
  const down = Math.sqrt(route.jump);
  const ontoRatio = route.jump > 0 ? up / (up + down) : 0.6;
  const offRatio =
    route.jump > 0 ? down / (down + Math.sqrt(route.jump - route.floor)) : 0.4;
  const times = [...stops];
  times[3] = 0.08 + 0.06 * ontoRatio;
  times[13] = 0.79 + 0.06 * offRatio;
  const x = useTransform(
    progress,
    times,
    [
      0,
      0,
      0,
      route.start * ontoRatio,
      route.start,
      route.start,
      walkEnd,
      route.middle,
      route.middle,
      route.middle,
      returnWalkStart,
      route.start,
      route.start,
      route.start * (1 - offRatio),
      0,
      0,
      0,
      0,
    ],
    { ease: horizontalEase },
  );
  const y = useTransform(
    progress,
    times,
    [
      0,
      0,
      2,
      route.floor - route.jump,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor,
      route.floor - route.jump,
      0,
      2,
      0,
      0,
    ],
    { ease: verticalEase },
  );
  const facing = useTransform(progress, (value) =>
    value >= 0.48 && value < 0.93 ? -1 : 1,
  );

  useMotionValueEvent(progress, "change", (value) => {
    const next = phases.find(([until]) => value < until)?.[1] ?? "idle";
    if (phaseRef.current !== next) {
      phaseRef.current = next;
      setPhase(next);
    }
  });

  useEffect(() => {
    progress.set(0);
    if (reduceMotion || !visible || route.middle <= route.start) return;
    const animation = animate(progress, [0, 1], {
      duration: 12,
      ease: "linear",
      repeat: Infinity,
    });
    return () => animation.stop();
  }, [route, reduceMotion, visible, progress]);

  return (
    <div className="mascot-line" ref={trackRef}>
      <div className="mascot-home" ref={homeRef} aria-hidden="true">
        <motion.div
          className="mascot-traveller"
          data-phase={phase}
          style={{ x, y }}
        >
          <motion.div className="mascot-facing" style={{ scaleX: facing }}>
            <svg
              className="mascot-drawing"
              width="56"
              height="44"
              viewBox="0 0 56 44"
              fill="none"
            >
              {[14.6087, 23.1304, 37.7391, 46.2609].map((hip, index) => (
                <g
                  className={`mascot-leg${index % 2 ? " mascot-leg--alternate" : ""}`}
                  style={{ transformOrigin: `${hip - 2.43478}px 24.3478px` }}
                  key={hip}
                >
                  <rect
                    x={hip}
                    y="24.3478"
                    width="19.4783"
                    height="4.86956"
                    transform={`rotate(90 ${hip} 24.3478)`}
                    fill="#DC6950"
                  />
                </g>
              ))}
              <g className="mascot-body">
                <path
                  d="M9.73914 0H46.26084V12.174H56V21.91313H46.26084V30.43484H9.73914V21.91313H0V12.174H9.73914Z"
                  fill="#DC6950"
                />
                <g className="mascot-eyes">
                  <rect
                    x="40.1739"
                    y="3.65222"
                    width="4.86957"
                    height="4.86957"
                    transform="rotate(90 40.1739 3.65222)"
                    fill="#141414"
                  />
                  <rect
                    x="20.6956"
                    y="3.65222"
                    width="4.86957"
                    height="4.86957"
                    transform="rotate(90 20.6956 3.65222)"
                    fill="#141414"
                  />
                </g>
              </g>
            </svg>
          </motion.div>
        </motion.div>
      </div>
      <span ref={railRef} className="mascot-rail" aria-hidden="true" />
    </div>
  );
}

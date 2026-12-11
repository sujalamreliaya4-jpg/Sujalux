"use client";

import Image from "next/image";
import { createContext, useEffect, useRef, useState } from "react";
import { WheelSmoke } from "@/components/wheel-smoke";

export const SiteReady = createContext(false);

export function SiteIntro({ children }: { children: React.ReactNode }) {
  const avatarRef = useRef<HTMLImageElement>(null);
  const wheelRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState("waiting");
  const [progress, setProgress] = useState(0);
  const ready = phase === "revealing" || phase === "ready";

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const timers: number[] = [];
    const delay = (ms: number) => new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, ms));
    });
    const decode = (image: HTMLImageElement | null) => image?.decode().catch(() => {});
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    async function enter() {
      await Promise.race([decode(avatarRef.current), delay(2500)]);
      if (cancelled) return;
      setPhase("rolling");
      const duration = reduced ? 300 : 4400;
      const started = performance.now();
      const tick = (now: number) => {
        setProgress(Math.min(99, Math.floor((now - started) / duration * 100)));
        if (now - started < duration) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      await Promise.all([
        delay(duration),
        Promise.race([
          Promise.all([
            document.fonts.ready,
            decode(document.querySelector<HTMLImageElement>(".portrait img")),
          ]),
          delay(5000),
        ]),
      ]);
      if (cancelled) return;
      cancelAnimationFrame(frame);
      setProgress(100);
      await delay(reduced ? 0 : 180);
      if (cancelled) return;
      setPhase("revealing");
      await delay(reduced ? 0 : 1200);
      if (!cancelled) setPhase("ready");
    }
    enter();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <SiteReady.Provider value={ready}>
      {phase !== "ready" && (
        <div className="site-loader" data-phase={phase} role="status" aria-label="Loading Sujal Work. Just a moment, please wait.">
          <div className="loading-scene" aria-hidden="true">
            <WheelSmoke active={phase === "rolling"} origin={wheelRef} />
            <div className="loading-avatar">
              <div className="loading-rider">
                <span ref={wheelRef} className="loading-wheel-origin" />
                <div className="loading-crop">
                  <Image ref={avatarRef} src="/assets/loading-chair-avatar.png" width={1024} height={1536} alt="" preload sizes="360px" />
                </div>
              </div>
            </div>
            <div className="loading-message">
              <p className="loading-caption">Just a Moment. Please <span>wait..</span></p>
              <p className="loading-support">A little patience. A lot of thoughtful design.</p>
              <svg className="loading-marks" viewBox="0 0 45.0006 44.0006" fill="none">
                <image href="/assets/loading-mark-one.svg" x="10" y="1" width="23.0006" height="33.0006" transform="translate(43.0006 0) scale(-1 1)" />
                <image href="/assets/loading-mark-two.svg" width="8" height="25.0003" transform="translate(8 0) scale(-1 1)" />
                <image href="/assets/loading-mark-three.svg" x="16" y="34" width="29.0006" height="10.0006" transform="translate(61.0006 0) scale(-1 1)" />
              </svg>
            </div>
            <span className="loading-counter">{String(progress).padStart(2, "0")}</span>
            <div className="loading-progress">
              <span style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
          </div>
        </div>
      )}
      <div className="site-content" data-ready={ready}>{children}</div>
    </SiteReady.Provider>
  );
}

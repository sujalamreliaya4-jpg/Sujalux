"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { animate, inView, scroll, stagger } from "motion";
import { motion } from "motion/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import Image from "next/image";
import { skills } from "@/lib/portfolio";
import { SiteReady } from "@/components/site-intro";

export function ScrollEffects() {
  const reduceMotion = useReducedMotion();
  const ready = useContext(SiteReady);
  useEffect(() => {
    if (reduceMotion || !ready) return;
    const smoothScroll = new Lenis({
      autoRaf: true,
      content: document.body,
      lerp: 0.09,
      wheelMultiplier: 0.9,
      anchors: true,
    });
    const revealElements = document.querySelectorAll<HTMLElement>("[data-reveal]");
    revealElements.forEach((element) => {
      Object.assign(element.style, { opacity: "0", transform: "translateY(32px)" });
    });
    const subtitle = document.querySelector(".hero-subtitle");
    const animations = subtitle ? [
      animate(
        subtitle,
        { opacity: [0, 1] },
        { duration: 0.7, ease: "easeOut" },
      ),
    ] : [];
    const stops = [
      inView(
        "[data-reveal]",
        (element) => {
          animations.push(animate(
            element,
            { opacity: [0, 1], y: [32, 0] },
            { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          ));
        },
        { amount: 0.1 },
      ),
    ];
    const counters = document.querySelectorAll<HTMLElement>("[data-count]");
    counters.forEach((counter) => { counter.textContent = "0+"; });
    stops.push(inView(
      "[data-count]",
      (counter) => {
        const target = Number(counter.getAttribute("data-count"));
        animations.push(animate(0, target, {
          duration: 1.6,
          ease: "easeOut",
          onUpdate: (value) => { counter.textContent = `${Math.floor(value)}+`; },
          onComplete: () => { counter.textContent = `${target}+`; },
        }));
      },
      { amount: 0.5 },
    ));
    const headingWords = document.querySelectorAll<HTMLElement>(
      "[data-text-reveal] .text-word-inner",
    );
    headingWords.forEach((word) => {
      Object.assign(word.style, {
        opacity: "0",
        transform: "translateY(115%)",
        filter: "blur(12px)",
      });
    });
    stops.push(inView(
      "[data-text-reveal]",
      (element) => {
        animations.push(animate(
          element.querySelectorAll(".text-word-inner"),
          {
            opacity: [0, 1],
            y: ["115%", "0%"],
            filter: ["blur(12px)", "blur(0px)"],
          },
          { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: stagger(0.12) },
        ));
      },
      { amount: 0.5 },
    ));
    document.querySelectorAll<HTMLElement>("[data-scroll-text]").forEach((element) => {
      const words = element.querySelectorAll<HTMLElement>(".text-word-inner");
      stops.push(scroll((progress) => {
        words.forEach((word, index) => {
          word.style.opacity = String(
            0.2 + 0.8 * Math.max(0, Math.min(1, progress * words.length - index)),
          );
        });
      }, { target: element, offset: ["start 85%", "end 45%"] }));
    });
    return () => {
      smoothScroll.destroy();
      stops.forEach((stop) => stop());
      animations.forEach((animation) => animation.cancel());
      counters.forEach((counter) => { counter.textContent = `${counter.dataset.count}+`; });
      revealElements.forEach((element) => element.removeAttribute("style"));
      document.querySelectorAll<HTMLElement>(".text-word-inner").forEach((word) => {
        word.removeAttribute("style");
      });
    };
  }, [reduceMotion, ready]);
  return null;
}

function SkillRow({
  row,
  index,
  reduceMotion,
}: {
  row: (typeof skills)[number];
  index: number;
  reduceMotion: boolean;
}) {
  const windowRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const viewport = windowRef.current!;
    const sequence = sequenceRef.current!;
    const fillWidth = () => {
      const sequenceWidth = sequence.getBoundingClientRect().width;
      if (sequenceWidth > 0)
        setCopies(
          Math.max(2, Math.ceil(viewport.clientWidth / sequenceWidth) + 1),
        );
    };
    const observer = new ResizeObserver(fillWidth);
    observer.observe(viewport);
    observer.observe(sequence);
    fillWidth();
    return () => observer.disconnect();
  }, []);

  const end = `${-100 / copies}%`;
  return (
    <div ref={windowRef} className={`marquee-window marquee-${index}`}>
      <motion.div
        className="marquee-track"
        animate={
          reduceMotion
            ? { x: 0 }
            : { x: index === 0 ? ["0%", end] : [end, "0%"] }
        }
        transition={{
          duration: reduceMotion ? 0 : 8,
          ease: "linear",
          repeat: reduceMotion ? 0 : Infinity,
        }}
      >
        {Array.from({ length: copies }, (_, copy) => (
          <ul
            ref={copy === 0 ? sequenceRef : undefined}
            className="marquee-set"
            key={copy}
            aria-hidden={copy > 0 ? true : undefined}
          >
            {row.map(([label, icon]) => (
              <li className="skill-pill" key={label}>
                <Image
                  src={`/assets/${icon}`}
                  alt=""
                  width={icon.startsWith("interaction") ? 26 : 24}
                  height={icon.startsWith("interaction") ? 26 : 24}
                />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        ))}
      </motion.div>
    </div>
  );
}

export function SkillStrips() {
  const reduceMotion = useReducedMotion();
  return (
    <section
      className="skill-strips"
      aria-label="Design and development skills"
    >
      {skills.map((row, index) => (
        <SkillRow
          key={index}
          row={row}
          index={index}
          reduceMotion={reduceMotion}
        />
      ))}
    </section>
  );
}

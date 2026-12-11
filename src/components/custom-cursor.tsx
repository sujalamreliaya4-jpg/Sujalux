"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const spring = { stiffness: 380, damping: 32, mass: 0.6 };
const idleShape = { width: 32, height: 32, borderRadius: 16, accent: false, snapped: false };

export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const outlineX = useSpring(-100, spring);
  const outlineY = useSpring(-100, spring);
  const [shape, setShape] = useState(idleShape);

  useEffect(() => {
    if (reduceMotion) return;
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const root = document.documentElement;
    let visible = false;
    let point = { x: -100, y: -100 };
    const hide = () => {
      visible = false;
      root.classList.remove("has-custom-cursor");
    };
    const update = () => {
      const element = document.elementFromPoint(point.x, point.y);
      if (!element || element.closest("[data-native-cursor], input, textarea, select, [contenteditable='true'], [contenteditable=''], iframe, :disabled, [aria-disabled='true']")) {
        hide();
        return;
      }
      const target = element.closest("a[href], button, [role='button']");
      const bounds = target?.getBoundingClientRect();
      const nextShape = target && bounds ? {
        width: bounds.width + 8,
        height: bounds.height + 8,
        borderRadius: Math.max(6, parseFloat(getComputedStyle(target).borderTopLeftRadius) + 4),
        accent: target.matches(".hire-button"),
        snapped: true,
      } : idleShape;
      setShape((current) =>
        current.width === nextShape.width && current.height === nextShape.height &&
        current.borderRadius === nextShape.borderRadius && current.accent === nextShape.accent &&
        current.snapped === nextShape.snapped ? current : nextShape,
      );
      const centerX = bounds ? bounds.left + bounds.width / 2 : point.x;
      const centerY = bounds ? bounds.top + bounds.height / 2 : point.y;
      x.set(point.x);
      y.set(point.y);
      if (visible) {
        outlineX.set(centerX);
        outlineY.set(centerY);
      } else {
        outlineX.jump(centerX);
        outlineY.jump(centerY);
      }
      visible = true;
      root.classList.add("has-custom-cursor");
    };
    const move = (event: PointerEvent) => {
      if (!pointer.matches || event.pointerType !== "mouse") {
        hide();
        return;
      }
      point = { x: event.clientX, y: event.clientY };
      update();
    };
    const refresh = () => { if (visible) update(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", refresh, { passive: true });
    window.addEventListener("resize", refresh);
    window.addEventListener("blur", hide);
    window.addEventListener("keydown", hide);
    root.addEventListener("pointerleave", hide);
    pointer.addEventListener("change", hide);
    return () => {
      hide();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("resize", refresh);
      window.removeEventListener("blur", hide);
      window.removeEventListener("keydown", hide);
      root.removeEventListener("pointerleave", hide);
      pointer.removeEventListener("change", hide);
    };
  }, [reduceMotion, x, y, outlineX, outlineY]);

  return (
    <>
      <motion.div
        className="cursor-follower"
        aria-hidden="true"
        data-accent={shape.accent}
        data-snapped={shape.snapped}
        style={{ x: outlineX, y: outlineY }}
      >
        <motion.span
          className="cursor-outline"
          initial={false}
          animate={{ width: shape.width, height: shape.height, borderRadius: shape.borderRadius }}
          transition={{ type: "spring", ...spring }}
        />
      </motion.div>
      <motion.span
        className="cursor-dot"
        aria-hidden="true"
        data-accent={shape.accent}
        style={{ x, y }}
      />
    </>
  );
}

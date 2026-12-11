"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const photos = ["front", "middle", "back"];
const rotations = [-15, 11.5, 0];

export function KnowMePhotos() {
  const [active, setActive] = useState(0);
  const dragged = useRef(false);
  const reducedMotion = useReducedMotion();
  const nextPhoto = () => setActive((current) => (current + 1) % photos.length);

  return (
    <button
      type="button"
      className="know-photo-stack"
      data-native-cursor
      aria-label={`Show next photo of Sujal. Photo ${active + 1} of ${photos.length}. Drag left or right to change photo.`}
      onPointerDown={() => { dragged.current = false; }}
      onClick={(event) => { if (event.detail === 0 || !dragged.current) nextPhoto(); }}
    >
      {photos.map((photo, index) => {
        const depth = (index - active + photos.length) % photos.length;
        return (
          <motion.span
            key={photo}
            className={`know-photo-card know-photo-${photos[depth]}`}
            aria-hidden="true"
            initial={false}
            animate={{ x: 0, rotate: rotations[depth] }}
            style={{ zIndex: photos.length - depth }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
            drag={depth === 0 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.7}
            dragMomentum={false}
            dragSnapToOrigin
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, { offset }) => { if (Math.abs(offset.x) > 50) nextPhoto(); }}
          >
            <Image src={`/assets/about-${photo}.jpg`} width={3024} height={4032} sizes="(max-width: 767px) 255px, 389px" alt="" draggable={false} preload={index === 0} />
          </motion.span>
        );
      })}
    </button>
  );
}

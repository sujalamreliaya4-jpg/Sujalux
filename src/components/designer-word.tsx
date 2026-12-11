"use client";

import { useEffect, useRef, useState, type SVGProps } from "react";

function HoverLetters({ label, ...props }: { label: string } & Pick<SVGProps<SVGTextElement>, "className" | "y" | "textLength" | "dominantBaseline">) {
  const textRef = useRef<SVGTextElement>(null);
  const [layout, setLayout] = useState<{
    baseline: number;
    width: number;
    letters: { x: number; y: number; width: number; height: number }[];
  }>();

  useEffect(() => {
    const measure = () => {
      const text = textRef.current;
      if (!text) return;
      setLayout({
        baseline: text.y.baseVal.getItem(0).value,
        width: text.textLength.baseVal.value,
        letters: Array.from(label, (_, index) => {
          const { x, y, width, height } = text.getExtentOfChar(index);
          return { x, y, width, height };
        }),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(textRef.current!.ownerSVGElement!);
    document.fonts.ready.then(measure);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [label]);

  return (
    <>
      <text {...props} ref={textRef} x="0" lengthAdjust="spacingAndGlyphs">{label}</text>
      {layout?.letters.map(({ x, y, width, height }, index) => (
        <g className="hover-letter" key={index}>
          <svg x={x} y={y} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <text {...props} className="hover-letter-fill" x={-x} y={layout.baseline - y} textLength={layout.width} lengthAdjust="spacingAndGlyphs">
              {label}
            </text>
          </svg>
          <rect className="hover-letter-hit" x={x} y={y} width={width} height={height} />
        </g>
      ))}
    </>
  );
}

export function DesignerWord() {
  return (
    <svg className="designer-word" viewBox="0 0 1440 340" aria-hidden="true">
      <g className="designer-entrance">
        <HoverLetters label="DESIGNER" className="designer-base" y={338} textLength={1440} />
      </g>
    </svg>
  );
}

export function FooterBanner() {
  return (
    <svg className="footer-banner" aria-hidden="true">
      <HoverLetters label="LETS SOLVE YOUR PROBLEMS" y="50%" dominantBaseline="central" textLength="100%" />
    </svg>
  );
}

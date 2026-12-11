"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Point = { x: number; y: number; dx: number; dy: number; vx: number; vy: number; px: number; py: number };

export function LiquidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0, height = 0, frame = 0, lastTime = 0, visible = false;
    let rows: Point[][] = [], paths: Point[][] = [];
    let gapX = 41, gapY = 42, startX = 0, startY = 0, strokeWidth = 1;
    let squares: { x: number; y: number; width: number; height: number; color: string }[] = [];
    const pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
    const background = getComputedStyle(document.body).backgroundColor;
    const color = getComputedStyle(canvas).color;
    const clamp = (value: number) => Math.max(-48, Math.min(48, value));

    const trace = (points: Point[]) => {
      context.moveTo(points[0].px, points[0].py);
      for (let index = 0; index < points.length - 1; index++) {
        const a = points[Math.max(0, index - 1)], b = points[index];
        const c = points[index + 1], d = points[Math.min(points.length - 1, index + 2)];
        context.bezierCurveTo(
          b.px + (c.px - a.px) / 6, b.py + (c.py - a.py) / 6,
          c.px - (d.px - b.px) / 6, c.py - (d.py - b.py) / 6,
          c.px, c.py,
        );
      }
    };
    const displace = (x: number, y: number) => {
      const column = Math.min(rows[0].length - 2, Math.max(0, Math.floor((x - startX) / gapX)));
      const row = Math.min(rows.length - 2, Math.max(0, Math.floor((y - startY) / gapY)));
      const fx = (x - rows[row][column].x) / gapX, fy = (y - rows[row][column].y) / gapY;
      let dx = 0, dy = 0;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const weight = (i ? fx : 1 - fx) * (j ? fy : 1 - fy);
        dx += rows[row + j][column + i].dx * weight;
        dy += rows[row + j][column + i].dy * weight;
      }
      return { x: x + dx, y: y + dy };
    };
    const paint = (dt: number) => {
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);
      const damping = Math.pow(0.89, dt);
      let moving = false;
      for (const row of rows) {
        for (const point of row) {
          const distance = pointer.inside ? Math.hypot(point.x - pointer.x, point.y - pointer.y) : 260;
          const influence = Math.max(0, 1 - distance / 260) ** 2;
          point.vx = (point.vx + (pointer.vx * influence * 0.28 - point.dx * 0.025) * dt) * damping;
          point.vy = (point.vy + (pointer.vy * influence * 0.28 - point.dy * 0.025) * dt) * damping;
          point.dx = clamp(point.dx + point.vx * dt);
          point.dy = clamp(point.dy + point.vy * dt);
          if (Math.abs(point.dx) + Math.abs(point.dy) + Math.abs(point.vx) + Math.abs(point.vy) < 0.02)
            point.dx = point.dy = point.vx = point.vy = 0;
          else moving = true;
          point.px = point.x + point.dx;
          point.py = point.y + point.dy;
        }
      }
      context.strokeStyle = color;
      context.lineWidth = strokeWidth;
      context.beginPath();
      paths.forEach(trace);
      context.stroke();
      for (const square of squares) {
        const corners = [
          displace(square.x, square.y), displace(square.x + square.width, square.y),
          displace(square.x + square.width, square.y + square.height), displace(square.x, square.y + square.height),
        ];
        context.fillStyle = square.color;
        context.beginPath();
        context.moveTo(corners[0].x, corners[0].y);
        corners.slice(1).forEach((point) => context.lineTo(point.x, point.y));
        context.closePath();
        context.fill();
      }
      pointer.vx *= Math.pow(0.8, dt);
      pointer.vy *= Math.pow(0.8, dt);
      return moving || Math.abs(pointer.vx) + Math.abs(pointer.vy) > 0.02;
    };

    const tick = (time: number) => {
      const moving = paint(Math.min(2, Math.max(0.25, (time - lastTime) / (1000 / 60))));
      lastTime = time;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      pointer.inside = false;
      pointer.vx = pointer.vy = 0;
    };
    const sync = () => {
      if (!visible || document.hidden) stop();
      else if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const grid = getComputedStyle(canvas.parentElement!, "::before");
      [gapX, gapY] = grid.backgroundSize.split(" ").map(parseFloat);
      strokeWidth = parseFloat(grid.backgroundImage.match(/[\d.]+px/)?.[0] || "1");
      const centered = grid.backgroundPositionX.match(/calc\(50% - ([\d.]+)px\)/);
      // CSS background percentages position a tile within the remaining space.
      const offsetX = centered ? (width - gapX) / 2 - Number(centered[1]) : parseFloat(grid.backgroundPositionX);
      const offsetY = parseFloat(grid.backgroundPositionY);
      startX = ((offsetX % gapX) + gapX) % gapX - gapX * 2 + strokeWidth / 2;
      startY = ((offsetY % gapY) + gapY) % gapY - gapY * 2 + strokeWidth / 2;
      rows = [];
      for (let y = startY; y <= height + gapY * 2; y += gapY) {
        const row: Point[] = [];
        for (let x = startX; x <= width + gapX * 2; x += gapX)
          row.push({ x, y, dx: 0, dy: 0, vx: 0, vy: 0, px: x, py: y });
        rows.push(row);
      }
      paths = [...rows];
      for (let column = 0; column < rows[0].length; column++) paths.push(rows.map((row) => row[column]));
      squares = Array.from(canvas.parentElement!.querySelectorAll<HTMLElement>(":scope > .grid-squares span"), (square) => {
        const rect = square.getBoundingClientRect();
        return { x: rect.left - bounds.left, y: rect.top - bounds.top, width: rect.width, height: rect.height, color: getComputedStyle(square).backgroundColor };
      });
      paint(0);
      canvas.dataset.active = "true";
    };
    const move = (event: PointerEvent) => {
      if (!visible || event.pointerType === "touch") return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
      const inside = x >= 0 && x <= width && y >= 0 && y <= height;
      if (pointer.inside && inside) {
        pointer.vx = clamp(pointer.vx + x - pointer.x);
        pointer.vy = clamp(pointer.vy + y - pointer.y);
      }
      pointer.x = x;
      pointer.y = y;
      pointer.inside = inside;
      sync();
    };

    const sizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize();
    sizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      stop();
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      delete canvas.dataset.active;
      canvas.width = canvas.height = 0;
    };
  }, [reduceMotion]);

  return <canvas ref={canvasRef} className="hero-liquid-background" aria-hidden="true" />;
}

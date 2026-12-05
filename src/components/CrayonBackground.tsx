import { useLayoutEffect, useState, type CSSProperties } from "react";
import { useLocation } from "react-router-dom";

const DRAWINGS = {
  sun: [0, 35, 220, 250],
  cloud: [1290, 70, 246, 200],
  tree: [0, 340, 230, 270],
  house: [1300, 330, 236, 260],
  flower: [0, 640, 210, 250],
  car: [1280, 640, 256, 190],
  water: [1365, 845, 130, 160],
} as const;
const PLACEMENTS = [
  ["sun", 6, 2, 135, -12], ["cloud", 77, 5, 160, 9],
  ["flower", 23, 23, 105, 16], ["house", 87, 25, 135, -10],
  ["car", 12, 35, 155, 8], ["water", 66, 40, 75, -15],
  ["tree", 81, 52, 145, 12], ["sun", 43, 60, 100, 20],
  ["cloud", 3, 67, 155, -12], ["flower", 61, 74, 110, -9],
  ["house", 22, 84, 125, 14], ["car", 78, 92, 150, -8],
  ["water", 47, 96, 65, 12],
] as const;

export default function CrayonBackground() {
  const { pathname } = useLocation();
  const [layout, setLayout] = useState<{ width: number; height: number; blocked: { left: number; top: number; right: number; bottom: number }[] }>();
  useLayoutEffect(() => {
    if (pathname !== "/") { setLayout(undefined); return; }
    const main = document.querySelector("main");
    if (!main) return;
    const hero = main.querySelector('[data-crayon-ready]');
    let disposed = false;
    let measuredWidth: number | undefined;
    let frame = 0;
    let queued = false;
    const measure = () => {
      const rect = main.getBoundingClientRect();
      measuredWidth = rect.width;
      const elements = main.querySelectorAll('.category-flashcard, section.bg-muted, article, h1, h2, p, input, button');
      const blocked = Array.from(elements).filter(element => !element.closest('.category-flashcard')).concat(Array.from(main.querySelectorAll('.category-flashcard'))).map(element => {
        const box = element.getBoundingClientRect();
        return { left: box.left - rect.left - 16, top: box.top - rect.top - 16, right: box.right - rect.left + 16, bottom: box.bottom - rect.top + 16 };
      }).filter(box => box.right > box.left && box.bottom > box.top);
      setLayout({ width: rect.width, height: rect.height, blocked });
    };
    const schedule = () => {
      if (disposed || queued || hero?.getAttribute('data-crayon-ready') !== 'true') return;
      const width = main.getBoundingClientRect().width;
      if (measuredWidth === width) return;
      queued = true;
      // Content readiness includes the data request and hero entrance animation.
      // Font readiness and two frames let the final layout reach the browser.
      (document.fonts?.ready ?? Promise.resolve()).then(() => {
        if (disposed) return;
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            queued = false;
            if (!disposed) measure();
          });
        });
      });
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(main);
    const readiness = new MutationObserver(schedule);
    if (hero) readiness.observe(hero, { attributes: true, attributeFilter: ['data-crayon-ready'] });
    schedule();
    return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); readiness.disconnect(); };
  }, [pathname]);
  // Never paint the fallback percentage positions on the homepage. Measure
  // synchronously before the browser paints, including after route changes.
  if (pathname === "/" && !layout) return null;
  const occupied = layout ? [...layout.blocked] : [];
  // A small page-specific offset avoids the same arrangement on every route.
  const offset = pathname.length % 5;
  return <div className="crayon-scatter" aria-hidden="true">
    {PLACEMENTS.map(([name, left, top, width, rotation], index) => {
      const [x, y, cropWidth, cropHeight] = DRAWINGS[name];
      let drawingWidth = width as number;
      let drawingLeft: string = `${left + (index % 2 ? -offset : offset)}%`;
      let drawingTop: string = `${top}%`;
      if (pathname === "/" && layout) {
        // Keep the original drawing size, accounting for rotation, and find actual
        // whitespace around both the cards and the page copy instead of a fixed row.
        const angle = Math.abs(rotation) * Math.PI / 180;
        const height = cropHeight * drawingWidth / cropWidth;
        const boxWidth = drawingWidth * Math.cos(angle) + height * Math.sin(angle);
        const boxHeight = height * Math.cos(angle) + drawingWidth * Math.sin(angle);
        const originX = layout.width * (left + (index % 2 ? -offset : offset)) / 100;
        const originY = layout.height * top / 100;
        const free = (x: number, y: number) => x >= 8 && y >= 8 && x + boxWidth <= layout.width - 8 && y + boxHeight <= layout.height - 8 && !occupied.some(box => x < box.right && x + boxWidth > box.left && y < box.bottom && y + boxHeight > box.top);
        let position = free(originX, originY) ? { x: originX, y: originY } : undefined;
        if (!position) {
          let distance = Infinity;
          for (let y = 16; y + boxHeight < layout.height - 8; y += 32) {
            for (let x = 16; x + boxWidth < layout.width - 8; x += 24) {
              if (!free(x, y)) continue;
              const score = (x - originX) ** 2 + (y - originY) ** 2;
              if (score < distance) { position = { x, y }; distance = score; }
            }
          }
        }
        // On narrow screens omit a doodle if it cannot fit without covering content.
        if (!position) return null;
        occupied.push({ left: position.x - 12, top: position.y - 12, right: position.x + boxWidth + 12, bottom: position.y + boxHeight + 12 });
        drawingLeft = `${position.x + (boxWidth - drawingWidth) / 2}px`;
        drawingTop = `${position.y + (boxHeight - height) / 2}px`;
      }
      const scale = drawingWidth / cropWidth;
      return <span key={index} className="crayon-doodle" style={{
        left: drawingLeft, top: drawingTop,
        width: drawingWidth, height: cropHeight * scale,
        backgroundImage: `url(${import.meta.env.BASE_URL}crayon-margins.png)`,
        backgroundSize: `${1536 * scale}px ${1024 * scale}px`,
        backgroundPosition: `${-x * scale}px ${-y * scale}px`,
        transform: `rotate(${rotation}deg)`,
      } as CSSProperties} />;
    })}
  </div>;
}

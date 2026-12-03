import type { CSSProperties } from "react";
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
  // A small page-specific offset avoids the same arrangement on every route.
  const offset = pathname.length % 5;
  return <div className="crayon-scatter" aria-hidden="true">
    {PLACEMENTS.map(([name, left, top, width, rotation], index) => {
      const [x, y, cropWidth, cropHeight] = DRAWINGS[name];
      const scale = width / cropWidth;
      return <span key={index} className="crayon-doodle" style={{
        left: `${left + (index % 2 ? -offset : offset)}%`, top: `${top}%`,
        width, height: cropHeight * scale,
        backgroundImage: `url(${import.meta.env.BASE_URL}crayon-margins.png)`,
        backgroundSize: `${1536 * scale}px ${1024 * scale}px`,
        backgroundPosition: `${-x * scale}px ${-y * scale}px`,
        transform: `rotate(${rotation}deg)`,
      } as CSSProperties} />;
    })}
  </div>;
}

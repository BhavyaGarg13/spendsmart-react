import { useEffect, useState } from "react";
import "./insights.css";

export default function ScoreRing({ score, label, size = 160 }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(id);
  }, [score]);

  const color = score >= 75 ? "var(--accent-2)" : score >= 50 ? "var(--warn)" : "var(--danger)";

  return (
    <div className="ring" style={{ width: size, height: size }} role="img"
         aria-label={`Financial health score ${score} out of 100, ${label}`}>
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r={r} className="ring-track" />
        <circle cx="60" cy="60" r={r} className="ring-fill" stroke={color}
          strokeDasharray={c} strokeDashoffset={c * (1 - shown / 100)}
          transform="rotate(-90 60 60)" />
      </svg>
      <div className="ring-text">
        <strong>{score}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
import { motion } from "motion/react";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}

export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  label,
  className = "",
}: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(score, 0), 100) / 100;
  const dashOffset = circumference * (1 - progress);

  const scoreColor =
    score >= 80
      ? "oklch(68% 0.15 70)"
      : score >= 60
        ? "oklch(75% 0.12 90)"
        : "oklch(65% 0.18 25)";

  return (
    <div
      className={`flex flex-col items-center gap-1 ${className}`}
      data-ocid="score_ring"
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Score: ${score} out of 100`}
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="oklch(0.22 0.01 260)"
            strokeWidth={strokeWidth}
          />
          {/* Gold gradient progress ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={scoreColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
            style={
              {
                filter: `drop-shadow(0 0 6px ${scoreColor})`,
              } as React.CSSProperties
            }
          />
        </svg>
        {/* Score text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="font-display font-bold"
            style={{ fontSize: size * 0.25, color: scoreColor }}
          >
            {score}
          </span>
        </div>
      </div>
      {label && (
        <span className="text-label text-muted-foreground text-center">
          {label}
        </span>
      )}
    </div>
  );
}

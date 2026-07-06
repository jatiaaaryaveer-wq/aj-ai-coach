import { motion } from "motion/react";

interface MetricBarProps {
  label: string;
  score: number;
  delay?: number;
  className?: string;
}

export function MetricBar({
  label,
  score,
  delay = 0,
  className = "",
}: MetricBarProps) {
  const clampedScore = Math.min(Math.max(score, 0), 100);
  const barColor =
    clampedScore >= 80
      ? "oklch(68% 0.15 70)"
      : clampedScore >= 60
        ? "oklch(75% 0.12 90)"
        : "oklch(65% 0.18 25)";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-label text-xs">{label}</span>
        <span
          className="font-display font-bold text-sm"
          style={{ color: barColor }}
        >
          {clampedScore}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${barColor}, oklch(85% 0.18 75))`,
            boxShadow: `0 0 8px ${barColor}60`,
          }}
          initial={{ width: 0 }}
          animate={{ width: `${clampedScore}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay }}
        />
      </div>
    </div>
  );
}

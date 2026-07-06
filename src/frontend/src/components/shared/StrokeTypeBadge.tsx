import type { StrokeType } from "@/types";

interface StrokeTypeBadgeProps {
  strokeType: StrokeType;
  size?: "sm" | "md";
  className?: string;
}

const STROKE_CONFIG: Record<
  StrokeType,
  { label: string; emoji: string; color: string; bg: string }
> = {
  serve: {
    label: "Serve",
    emoji: "🎾",
    color: "oklch(68% 0.15 70)",
    bg: "oklch(68% 0.15 70 / 0.15)",
  },
  forehand: {
    label: "Forehand",
    emoji: "⚡",
    color: "oklch(75% 0.18 150)",
    bg: "oklch(75% 0.18 150 / 0.15)",
  },
  backhand: {
    label: "Backhand",
    emoji: "🔥",
    color: "oklch(72% 0.18 25)",
    bg: "oklch(72% 0.18 25 / 0.15)",
  },
  volley: {
    label: "Volley",
    emoji: "💫",
    color: "oklch(78% 0.14 260)",
    bg: "oklch(78% 0.14 260 / 0.15)",
  },
  overhead: {
    label: "Overhead",
    emoji: "☄️",
    color: "oklch(80% 0.12 300)",
    bg: "oklch(80% 0.12 300 / 0.15)",
  },
};

export function StrokeTypeBadge({
  strokeType,
  size = "md",
  className = "",
}: StrokeTypeBadgeProps) {
  const config = STROKE_CONFIG[strokeType];
  const sizeClasses =
    size === "sm" ? "text-xs px-2 py-0.5" : "text-xs px-3 py-1";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold border ${sizeClasses} ${className}`}
      style={{
        color: config.color,
        background: config.bg,
        borderColor: `${config.color}40`,
      }}
    >
      <span>{config.emoji}</span>
      {config.label}
    </span>
  );
}

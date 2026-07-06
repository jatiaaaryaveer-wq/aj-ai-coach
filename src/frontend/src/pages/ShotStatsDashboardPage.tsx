import { Layout } from "@/components/Layout";
import { BarChart3 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

// ─── Types & Constants
const SHOT_TYPES = ["All", "Serve", "Forehand", "Backhand", "Volley"] as const;
type ShotType = (typeof SHOT_TYPES)[number];

const TIME_RANGES = ["7D", "30D", "90D"] as const;
type TimeRange = (typeof TIME_RANGES)[number];

const GOLD = "oklch(68% 0.15 70)";
const ORANGE = "oklch(68% 0.18 50)";
const BLUEGRAY = "oklch(60% 0.04 240)";

// ─── Mock Data
type Zone = {
  id: string;
  label: string;
  row: number;
  col: number;
  counts: Record<ShotType, number>;
};

const ZONES: Zone[] = [
  {
    id: "net-deuce",
    label: "Net Deuce",
    row: 0,
    col: 0,
    counts: { All: 0, Serve: 4, Forehand: 18, Backhand: 6, Volley: 22 },
  },
  {
    id: "net-body",
    label: "Net Centre",
    row: 0,
    col: 1,
    counts: { All: 0, Serve: 2, Forehand: 8, Backhand: 4, Volley: 14 },
  },
  {
    id: "net-ad",
    label: "Net Ad",
    row: 0,
    col: 2,
    counts: { All: 0, Serve: 3, Forehand: 10, Backhand: 19, Volley: 17 },
  },
  {
    id: "mid-deuce",
    label: "Mid Deuce",
    row: 1,
    col: 0,
    counts: { All: 0, Serve: 0, Forehand: 28, Backhand: 12, Volley: 5 },
  },
  {
    id: "mid-body",
    label: "Mid Centre",
    row: 1,
    col: 1,
    counts: { All: 0, Serve: 0, Forehand: 14, Backhand: 20, Volley: 3 },
  },
  {
    id: "mid-ad",
    label: "Mid Ad",
    row: 1,
    col: 2,
    counts: { All: 0, Serve: 0, Forehand: 11, Backhand: 31, Volley: 4 },
  },
  {
    id: "base-deuce",
    label: "Base Deuce",
    row: 2,
    col: 0,
    counts: { All: 0, Serve: 38, Forehand: 42, Backhand: 5, Volley: 1 },
  },
  {
    id: "base-body",
    label: "Base Centre",
    row: 2,
    col: 1,
    counts: { All: 0, Serve: 24, Forehand: 16, Backhand: 9, Volley: 1 },
  },
  {
    id: "base-ad",
    label: "Base Ad",
    row: 2,
    col: 2,
    counts: { All: 0, Serve: 31, Forehand: 7, Backhand: 38, Volley: 2 },
  },
];
for (const z of ZONES) {
  z.counts.All =
    z.counts.Serve + z.counts.Forehand + z.counts.Backhand + z.counts.Volley;
}

const WIN_RATES = [
  { label: "Serve", rate: 71, proAvg: 79 },
  { label: "Forehand", rate: 67, proAvg: 82 },
  { label: "Backhand", rate: 58, proAvg: 76 },
  { label: "Volley", rate: 62, proAvg: 74 },
];

const SPARKLINE_DATA: Record<TimeRange, Record<string, number[]>> = {
  "7D": {
    Serve: [64, 67, 65, 70, 68, 71, 71],
    Forehand: [60, 63, 61, 64, 66, 67, 67],
    Backhand: [50, 52, 55, 54, 57, 58, 58],
    Volley: [58, 59, 60, 61, 61, 62, 62],
  },
  "30D": {
    Serve: [
      55, 58, 60, 62, 64, 65, 67, 68, 69, 70, 71, 72, 70, 71, 72, 71, 72, 71,
      72, 73, 71, 72, 72, 71, 71, 71, 72, 71, 71, 71,
    ],
    Forehand: [
      52, 54, 55, 57, 58, 59, 60, 61, 62, 63, 64, 65, 64, 65, 65, 66, 66, 65,
      66, 67, 66, 67, 67, 67, 67, 67, 68, 67, 67, 67,
    ],
    Backhand: [
      44, 45, 46, 48, 49, 50, 51, 52, 52, 53, 54, 55, 54, 55, 56, 56, 57, 57,
      57, 58, 58, 57, 58, 58, 58, 58, 58, 58, 58, 58,
    ],
    Volley: [
      53, 54, 55, 56, 57, 57, 58, 59, 59, 60, 60, 61, 61, 61, 61, 62, 62, 61,
      62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62,
    ],
  },
  "90D": {
    Serve: [
      48, 50, 52, 54, 55, 57, 58, 60, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71,
      71,
    ],
    Forehand: [
      44, 46, 47, 49, 50, 52, 53, 55, 57, 58, 59, 61, 62, 63, 64, 65, 66, 67,
      67,
    ],
    Backhand: [
      38, 40, 41, 43, 44, 46, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 57, 58,
      58,
    ],
    Volley: [
      46, 47, 48, 50, 51, 52, 53, 55, 56, 57, 58, 59, 60, 61, 61, 62, 62, 62,
      62,
    ],
  },
};

// ─── Helpers
function zoneCount(zone: Zone, filter: ShotType): number {
  return zone.counts[filter];
}

function zoneColor(count: number, max: number): string {
  const ratio = max > 0 ? count / max : 0;
  if (ratio >= 0.65) return GOLD;
  if (ratio >= 0.35) return ORANGE;
  return BLUEGRAY;
}

function makePolylinePoints(values: number[], w: number, h: number): string {
  const n = values.length;
  if (n === 0) return "";
  const minV = Math.min(...values) - 5;
  const maxV = Math.max(...values) + 5;
  const range = maxV - minV || 1;
  return values
    .map((v, i) => {
      const x = n === 1 ? w / 2 : (i / (n - 1)) * w;
      const y = h - ((v - minV) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

// ─── Sub-components
function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <h2
        className="text-sm font-display font-bold uppercase tracking-widest whitespace-nowrap"
        style={{ color: GOLD }}
      >
        {title}
      </h2>
      <div
        className="flex-1 h-px"
        style={{ background: `linear-gradient(90deg, ${GOLD}50, transparent)` }}
      />
    </div>
  );
}

function FilterTabs<T extends string>({
  options,
  active,
  onChange,
  ocidPrefix,
}: {
  options: readonly T[];
  active: T;
  onChange: (v: T) => void;
  ocidPrefix: string;
}) {
  return (
    <div
      className="flex gap-1 p-1 rounded-xl mb-4 overflow-x-auto no-scrollbar"
      style={{ background: "oklch(0.16 0.01 260)" }}
    >
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          data-ocid={`${ocidPrefix}.${String(opt).toLowerCase()}`}
          className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
          style={{
            background: active === opt ? GOLD : "transparent",
            color: active === opt ? "oklch(0.08 0 0)" : "oklch(0.55 0.005 260)",
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function CourtHeatmap({ filter }: { filter: ShotType }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const counts = ZONES.map((z) => zoneCount(z, filter));
  const maxCount = Math.max(...counts);

  const W = 300;
  const H = 180;
  const ml = 20;
  const mr = 16;
  const mt = 12;
  const mb = 12;
  const courtW = W - ml - mr;
  const courtH = H - mt - mb;
  const cellW = courtW / 3;
  const cellH = courtH / 3;

  const activeZone = ZONES.find((z) => z.id === activeId);

  return (
    <div className="relative">
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ borderRadius: 10 }}
        role="img"
        aria-label="Tennis court shot heatmap"
      >
        {/* Court background */}
        <rect
          x={ml}
          y={mt}
          width={courtW}
          height={courtH}
          rx={4}
          fill="oklch(0.16 0.02 240)"
          stroke="oklch(0.28 0.02 240)"
          strokeWidth={1}
        />
        {/* Centre service line */}
        <line
          x1={ml + courtW / 2}
          y1={mt}
          x2={ml + courtW / 2}
          y2={mt + courtH}
          stroke="oklch(0.32 0.02 240)"
          strokeWidth={0.8}
          strokeDasharray="3,2"
        />
        {/* Horizontal zone dividers */}
        {[1, 2].map((r) => (
          <line
            key={r}
            x1={ml}
            y1={mt + r * cellH}
            x2={ml + courtW}
            y2={mt + r * cellH}
            stroke="oklch(0.32 0.02 240)"
            strokeWidth={0.8}
            strokeDasharray="3,2"
          />
        ))}
        {/* Vertical zone dividers */}
        {[1, 2].map((c) => (
          <line
            key={c}
            x1={ml + c * cellW}
            y1={mt}
            x2={ml + c * cellW}
            y2={mt + courtH}
            stroke="oklch(0.32 0.02 240)"
            strokeWidth={0.8}
            strokeDasharray="3,2"
          />
        ))}
        {/* Net bar */}
        <rect
          x={ml}
          y={mt + cellH - 2}
          width={courtW}
          height={4}
          fill="oklch(0.48 0.02 240 / 0.7)"
          rx={2}
        />
        <text
          x={W / 2}
          y={mt + cellH + 7}
          textAnchor="middle"
          fontSize={6}
          fill="oklch(0.50 0.02 240)"
          fontWeight="bold"
        >
          NET
        </text>
        {/* Zone circles */}
        {ZONES.map((zone) => {
          const cx = ml + zone.col * cellW + cellW / 2;
          const cy = mt + zone.row * cellH + cellH / 2;
          const count = zoneCount(zone, filter);
          const ratio = maxCount > 0 ? count / maxCount : 0;
          const radius = 6 + ratio * 14;
          const color = zoneColor(count, maxCount);
          const isActive = activeId === zone.id;
          return (
            <g
              key={zone.id}
              style={{ cursor: "pointer" }}
              tabIndex={0}
              onClick={() => setActiveId(isActive ? null : zone.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ")
                  setActiveId(isActive ? null : zone.id);
              }}
              aria-label={`${zone.label}: ${zoneCount(zone, filter)} shots`}
            >
              {/* Invisible hit-area */}
              <circle cx={cx} cy={cy} r={radius + 8} fill="transparent" />
              <motion.circle
                cx={cx}
                cy={cy}
                animate={{
                  r: isActive ? radius + 3 : radius,
                  opacity: ratio > 0 ? 0.88 : 0.25,
                }}
                transition={{ duration: 0.2 }}
                fill={color}
                style={{
                  filter: isActive
                    ? `drop-shadow(0 0 6px ${color})`
                    : `drop-shadow(0 0 2px ${color}40)`,
                }}
              />
              <text
                x={cx}
                y={cy + 3.5}
                textAnchor="middle"
                fontSize={count >= 10 ? 6 : 7}
                fontWeight="bold"
                fill="oklch(0.08 0 0)"
                style={{ pointerEvents: "none" }}
              >
                {count > 0 ? count : ""}
              </text>
            </g>
          );
        })}
        {/* Zone row labels */}
        {(["NET", "MID", "BASE"] as const).map((lbl, i) => (
          <text
            key={lbl}
            x={8}
            y={mt + cellH * i + cellH / 2 + 3}
            textAnchor="middle"
            fontSize={5.5}
            fill="oklch(0.42 0.01 260)"
            transform={`rotate(-90, 8, ${mt + cellH * i + cellH / 2 + 3})`}
          >
            {lbl}
          </text>
        ))}
      </svg>

      {/* Active zone tooltip */}
      <AnimatePresence>
        {activeZone && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="mt-2 px-3 py-2 rounded-lg flex items-center justify-between"
            style={{
              background: "oklch(0.18 0.02 240)",
              border: `1px solid ${GOLD}30`,
            }}
          >
            <span className="text-xs text-muted-foreground">
              {activeZone.label}
            </span>
            <span className="text-sm font-bold" style={{ color: GOLD }}>
              {zoneCount(activeZone, filter)} shots
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 justify-center">
        {[
          { color: GOLD, label: "High" },
          { color: ORANGE, label: "Medium" },
          { color: BLUEGRAY, label: "Low" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: color }}
            />
            <span className="text-[10px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function WinRateBars() {
  return (
    <div className="flex flex-col gap-5">
      {WIN_RATES.map((item, i) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          data-ocid={`shot_stats.win_rate.${i + 1}`}
        >
          <div className="flex justify-between items-baseline mb-1.5">
            <span className="text-sm font-semibold text-foreground">
              {item.label} Win Rate
            </span>
            <span
              className="text-base font-display font-black"
              style={{ color: GOLD }}
            >
              {item.rate}%
            </span>
          </div>
          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ background: "oklch(0.20 0.01 260)" }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${GOLD}, oklch(75% 0.18 75))`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${item.rate}%` }}
              transition={{ duration: 0.8, ease: "easeOut", delay: i * 0.1 }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5">
            <div
              className="h-px rounded-full"
              style={{
                width: `${item.proAvg}%`,
                background: "oklch(0.38 0.01 260)",
              }}
            />
            <span
              className="text-[10px] ml-2 shrink-0"
              style={{ color: "oklch(0.50 0.005 260)" }}
            >
              Pro avg: {item.proAvg}%
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function SparklineGrid({ timeRange }: { timeRange: TimeRange }) {
  const strokes = ["Serve", "Forehand", "Backhand", "Volley"] as const;
  const W = 100;
  const H = 36;

  return (
    <div className="grid grid-cols-2 gap-3">
      {strokes.map((stroke, i) => {
        const values = SPARKLINE_DATA[timeRange][stroke];
        const lastVal = values[values.length - 1];
        const firstVal = values[0];
        const delta = lastVal - firstVal;
        const trend = delta > 0 ? "+" : "";
        const points = makePolylinePoints(values, W, H);
        const color = delta >= 0 ? GOLD : ORANGE;
        const gradId = `grad-${stroke}-${timeRange}`;

        return (
          <motion.div
            key={stroke}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-xl p-3"
            style={{
              background: "oklch(0.16 0.01 260)",
              border: "1px solid oklch(0.22 0.01 260)",
            }}
            data-ocid={`shot_stats.sparkline.${i + 1}`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-[11px] font-bold text-foreground">
                {stroke}
              </span>
              <span className="text-[10px] font-bold" style={{ color }}>
                {trend}
                {delta}%
              </span>
            </div>
            <svg
              width="100%"
              viewBox={`0 0 ${W} ${H}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={`${stroke} consistency trend`}
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={GOLD} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                </linearGradient>
              </defs>
              <polyline
                points={`${points} ${W},${H} 0,${H}`}
                fill={`url(#${gradId})`}
                stroke="none"
              />
              <polyline
                points={points}
                fill="none"
                stroke={GOLD}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex justify-between mt-1.5">
              <span
                className="text-[9px]"
                style={{ color: "oklch(0.40 0.005 260)" }}
              >
                {firstVal}%
              </span>
              <span className="text-[10px] font-bold" style={{ color: GOLD }}>
                {lastVal}%
              </span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Page
export default function ShotStatsDashboardPage() {
  const [shotFilter, setShotFilter] = useState<ShotType>("All");
  const [timeRange, setTimeRange] = useState<TimeRange>("7D");

  return (
    <Layout>
      <div className="px-5 pt-6 pb-10" data-ocid="shot_stats.page">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 size={16} style={{ color: GOLD }} />
            <span
              className="text-[11px] uppercase tracking-widest font-bold"
              style={{ color: GOLD }}
            >
              Shot Stats
            </span>
          </div>
          <h1 className="font-display text-2xl font-black text-foreground">
            Performance Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            AI-powered stroke breakdown &amp; trend analysis
          </p>
        </motion.div>

        {/* Section 1 — Court Heatmap */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          className="rounded-2xl p-4 border border-border mb-6"
          style={{ background: "oklch(0.18 0.01 260)" }}
          data-ocid="shot_stats.heatmap_section"
        >
          <SectionHeader title="Court Heatmap" />
          <FilterTabs
            options={SHOT_TYPES}
            active={shotFilter}
            onChange={setShotFilter}
            ocidPrefix="shot_stats.heatmap_filter"
          />
          <CourtHeatmap filter={shotFilter} />
        </motion.section>

        {/* Section 2 — Win Rates */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className="rounded-2xl p-4 border border-border mb-6"
          style={{ background: "oklch(0.18 0.01 260)" }}
          data-ocid="shot_stats.win_rates_section"
        >
          <SectionHeader title="Win Rates" />
          <WinRateBars />
        </motion.section>

        {/* Section 3 — Consistency Trends */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="rounded-2xl p-4 border border-border"
          style={{ background: "oklch(0.18 0.01 260)" }}
          data-ocid="shot_stats.trends_section"
        >
          <SectionHeader title="Consistency Trends" />
          <FilterTabs
            options={TIME_RANGES}
            active={timeRange}
            onChange={setTimeRange}
            ocidPrefix="shot_stats.trend_filter"
          />
          <SparklineGrid timeRange={timeRange} />
        </motion.section>
      </div>
    </Layout>
  );
}

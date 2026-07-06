import { createActor } from "@/backend";
import type { CourtPosition, ShotPatternRecord } from "@/backend";
import { Layout } from "@/components/Layout";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import {
  Download,
  MapPin,
  Share2,
  Target,
  TrendingDown,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const COLD = "oklch(48% 0.15 240)";
const WARM = "oklch(65% 0.18 50)";
const HOT = "oklch(55% 0.22 30)";

// ── Demo data (used when backend has no records yet) ─────────────────────────
const DEMO_SHOTS: ShotPatternRecord[] = [
  {
    strokeType: "Forehand",
    position: { x: 0.68, y: 0.72 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Forehand",
    position: { x: 0.71, y: 0.68 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Forehand",
    position: { x: 0.62, y: 0.8 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Forehand",
    position: { x: 0.75, y: 0.75 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Backhand",
    position: { x: 0.25, y: 0.65 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Backhand",
    position: { x: 0.22, y: 0.7 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Backhand",
    position: { x: 0.3, y: 0.58 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Serve",
    position: { x: 0.48, y: 0.1 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Serve",
    position: { x: 0.55, y: 0.12 },
    wasWinner: false,
    underPressure: false,
  },
  {
    strokeType: "Serve",
    position: { x: 0.4, y: 0.08 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Volley",
    position: { x: 0.52, y: 0.35 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Volley",
    position: { x: 0.6, y: 0.3 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Forehand",
    position: { x: 0.78, y: 0.82 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Backhand",
    position: { x: 0.18, y: 0.78 },
    wasWinner: false,
    underPressure: true,
  },
  {
    strokeType: "Forehand",
    position: { x: 0.65, y: 0.6 },
    wasWinner: true,
    underPressure: false,
  },
  {
    strokeType: "Backhand",
    position: { x: 0.35, y: 0.62 },
    wasWinner: false,
    underPressure: false,
  },
  {
    strokeType: "Serve",
    position: { x: 0.44, y: 0.09 },
    wasWinner: false,
    underPressure: false,
  },
  {
    strokeType: "Volley",
    position: { x: 0.55, y: 0.28 },
    wasWinner: false,
    underPressure: true,
  },
];

// ── Hooks ─────────────────────────────────────────────────────────────────────
function useShotPatterns(userId: string) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ShotPatternRecord[]>({
    queryKey: ["shotPatterns", userId],
    queryFn: async () => {
      if (!actor) return DEMO_SHOTS;
      try {
        const result = await actor.getShotPatterns();
        return result.length > 0 ? result : DEMO_SHOTS;
      } catch {
        return DEMO_SHOTS;
      }
    },
    enabled: !isFetching,
    placeholderData: DEMO_SHOTS,
  });
}

// ── Density helpers ───────────────────────────────────────────────────────────
function gridDensity(shots: ShotPatternRecord[], cols = 8, rows = 10) {
  const grid = Array.from(
    { length: rows },
    () => Array(cols).fill(0) as number[],
  );
  for (const s of shots) {
    const col = Math.min(Math.floor(s.position.x * cols), cols - 1);
    const row = Math.min(Math.floor(s.position.y * rows), rows - 1);
    grid[row][col]++;
  }
  return grid;
}

function densityColor(val: number, max: number): string {
  if (max === 0) return "transparent";
  const ratio = val / max;
  if (ratio < 0.33)
    return `${COLD}${Math.round(ratio * 3 * 180 + 30)
      .toString(16)
      .padStart(2, "0")}`;
  if (ratio < 0.66)
    return `${WARM}${Math.round((ratio - 0.33) * 3 * 180 + 60)
      .toString(16)
      .padStart(2, "0")}`;
  return `${HOT}${Math.round((ratio - 0.66) * 3 * 255 + 100)
    .toString(16)
    .padStart(2, "0")}`;
}

function shotColor(record: ShotPatternRecord): string {
  if (record.wasWinner) return GOLD;
  if (record.underPressure) return "oklch(55% 0.22 30)";
  return COLD;
}

// ── Derived stats ─────────────────────────────────────────────────────────────
function deriveStats(shots: ShotPatternRecord[]) {
  const winners = shots.filter((s) => s.wasWinner);
  const errors = shots.filter((s) => !s.wasWinner);

  const dtl = winners.filter(
    (s) => s.position.x > 0.6 || s.position.x < 0.4,
  ).length;
  const dtlPct =
    winners.length > 0 ? Math.round((dtl / winners.length) * 100) : 0;

  const adErrors = errors.filter((s) => s.position.x < 0.4).length;
  const adErrorPct =
    errors.length > 0 ? Math.round((adErrors / errors.length) * 100) : 0;

  const pressureErrors = errors.filter((s) => s.underPressure).length;
  const pressurePct =
    errors.length > 0 ? Math.round((pressureErrors / errors.length) * 100) : 0;

  const serveWinners = winners.filter((s) => s.strokeType === "Serve").length;
  const totalServes = shots.filter((s) => s.strokeType === "Serve").length;
  const serveWinPct =
    totalServes > 0 ? Math.round((serveWinners / totalServes) * 100) : 0;

  return {
    dtlPct,
    adErrorPct,
    pressurePct,
    serveWinPct,
    winners: winners.length,
    errors: errors.length,
    total: shots.length,
  };
}

// ── Vulnerability zones ───────────────────────────────────────────────────────
function vulnerabilityZones(shots: ShotPatternRecord[]) {
  const errors = shots.filter((s) => !s.wasWinner);
  const buckets: Record<string, { count: number; label: string }> = {
    "ad-deep": { count: 0, label: "Ad Court Deep" },
    "ad-mid": { count: 0, label: "Ad Court Mid" },
    "deuce-deep": { count: 0, label: "Deuce Court Deep" },
    "deuce-mid": { count: 0, label: "Deuce Court Mid" },
    center: { count: 0, label: "Center Service Box" },
  };
  for (const e of errors) {
    const { x, y } = e.position;
    if (x < 0.4 && y > 0.6) buckets["ad-deep"].count++;
    else if (x < 0.4 && y <= 0.6) buckets["ad-mid"].count++;
    else if (x > 0.6 && y > 0.6) buckets["deuce-deep"].count++;
    else if (x > 0.6 && y <= 0.6) buckets["deuce-mid"].count++;
    else buckets.center.count++;
  }
  return Object.entries(buckets)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 2)
    .map(([key, val]) => ({ key, ...val }));
}

// ── SVG Tennis Court ──────────────────────────────────────────────────────────
const W = 280;
const H = 420;
const PAD = 24;
const CW = W - PAD * 2; // court width
const CH = H - PAD * 2; // court height

function toSvgX(nx: number) {
  return PAD + nx * CW;
}
function toSvgY(ny: number) {
  return PAD + ny * CH;
}

interface CourtSvgProps {
  shots: ShotPatternRecord[];
  filter: string;
  courtRef: React.RefObject<SVGSVGElement | null>;
}

function CourtSvg({ shots, filter, courtRef }: CourtSvgProps) {
  const filtered =
    filter === "All" ? shots : shots.filter((s) => s.strokeType === filter);
  const density = gridDensity(filtered);
  const maxDensity = Math.max(...density.flat());

  return (
    <svg
      ref={courtRef}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      className="rounded-2xl"
      style={{ background: "oklch(0.15 0.04 180)" }}
      aria-label="Tennis court shot heatmap"
      role="img"
    >
      {/* Density heatmap cells */}
      {density.map((row, ri) =>
        row.map((val, ci) => {
          if (val === 0) return null;
          const cellW = CW / 8;
          const cellH = CH / 10;
          return (
            <rect
              // biome-ignore lint/suspicious/noArrayIndexKey: grid coordinates are stable positional indices
              key={`cell-row${ri}-col${ci}`}
              x={PAD + ci * cellW}
              y={PAD + ri * cellH}
              width={cellW}
              height={cellH}
              fill={densityColor(val, maxDensity)}
              opacity={0.55}
            />
          );
        }),
      )}

      {/* Court outline */}
      <rect
        x={PAD}
        y={PAD}
        width={CW}
        height={CH}
        fill="none"
        stroke="oklch(0.55 0.05 180)"
        strokeWidth="2"
        rx="2"
      />

      {/* Service boxes T-line (y=0.4 of court) */}
      <line
        x1={PAD}
        y1={toSvgY(0.4)}
        x2={PAD + CW}
        y2={toSvgY(0.4)}
        stroke="oklch(0.45 0.05 180)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {/* Center service line */}
      <line
        x1={toSvgX(0.5)}
        y1={toSvgY(0.4)}
        x2={toSvgX(0.5)}
        y2={PAD}
        stroke="oklch(0.45 0.05 180)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      {/* Net */}
      <line
        x1={PAD}
        y1={toSvgY(0.5)}
        x2={PAD + CW}
        y2={toSvgY(0.5)}
        stroke={GOLD}
        strokeWidth="2.5"
        opacity={0.7}
      />
      <text
        x={PAD + CW / 2}
        y={toSvgY(0.5) + 13}
        textAnchor="middle"
        fill={GOLD}
        fontSize="9"
        fontFamily="monospace"
        opacity={0.7}
      >
        NET
      </text>

      {/* Side labels */}
      <text
        x={PAD - 4}
        y={PAD + 20}
        textAnchor="end"
        fill="oklch(0.45 0.05 180)"
        fontSize="8"
      >
        Ad
      </text>
      <text
        x={PAD + CW + 4}
        y={PAD + 20}
        textAnchor="start"
        fill="oklch(0.45 0.05 180)"
        fontSize="8"
      >
        Deuce
      </text>

      {/* Shot dots (animated via motion) */}
      {filtered.map((s, i) => (
        <motion.circle
          key={`shot-${s.strokeType}-${Math.round(s.position.x * 1000)}-${Math.round(s.position.y * 1000)}-${i}`}
          cx={toSvgX(s.position.x)}
          cy={toSvgY(s.position.y)}
          r={6}
          fill={shotColor(s)}
          opacity={0.85}
          stroke="oklch(0.12 0 0)"
          strokeWidth="1"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.85 }}
          transition={{
            delay: i * 0.04,
            duration: 0.3,
            type: "spring",
            stiffness: 200,
          }}
        />
      ))}
    </svg>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  sub,
  color,
  index,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 + index * 0.08 }}
      className="rounded-2xl p-4 border flex flex-col gap-2"
      style={{
        background: `${color}10`,
        borderColor: `${color}35`,
      }}
    >
      <div className="flex items-center justify-between">
        <div style={{ color }} className="opacity-80">
          {icon}
        </div>
        <span className="font-display font-black text-2xl" style={{ color }}>
          {value}
        </span>
      </div>
      <div>
        <p className="font-display font-bold text-sm text-foreground">
          {label}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const FILTERS = ["All", "Serve", "Forehand", "Backhand", "Volley"];

export default function ShotPatternTendenciesPage() {
  const courtRef = useRef<SVGSVGElement | null>(null);
  const [filter, setFilter] = useState("All");
  const { data: shots = DEMO_SHOTS, isLoading } = useShotPatterns("player-1");

  const stats = deriveStats(shots);
  const zones = vulnerabilityZones(shots);

  async function handleShare() {
    if (!courtRef.current) return;
    const svgEl = courtRef.current;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    const blob = new Blob([svgData], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    img.onload = async () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(async (pngBlob) => {
        if (!pngBlob) return;
        if (
          navigator.share &&
          navigator.canShare({
            files: [
              new File([pngBlob], "court-heatmap.png", { type: "image/png" }),
            ],
          })
        ) {
          await navigator.share({
            title: "My Shot Pattern Heatmap",
            text: "Check out my shot tendencies — AJ AI Coach",
            files: [
              new File([pngBlob], "court-heatmap.png", { type: "image/png" }),
            ],
          });
        } else {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(pngBlob);
          a.download = "court-heatmap.png";
          a.click();
        }
      }, "image/png");
    };
    img.src = url;
  }

  return (
    <Layout>
      <div className="px-5 pt-6 pb-28" data-ocid="shot_patterns.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p
            className="text-[10px] font-bold uppercase tracking-widest mb-1"
            style={{ color: GOLD }}
          >
            TACTICAL INTELLIGENCE
          </p>
          <h1 className="font-display text-2xl font-black text-foreground">
            Shot Patterns
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Where you play — and where you win.
          </p>
        </motion.div>

        {/* Stroke filter tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex gap-1.5 overflow-x-auto pb-2 mb-5 scrollbar-none"
          data-ocid="shot_patterns.filter_tabs"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-smooth"
              style={{
                background: filter === f ? GOLD : "oklch(0.18 0.01 260)",
                color:
                  filter === f ? "oklch(12% 0 0)" : "oklch(0.55 0.005 260)",
                border: `1px solid ${filter === f ? GOLD : "oklch(0.24 0.01 260)"}`,
              }}
              data-ocid={`shot_patterns.filter.${f.toLowerCase()}`}
            >
              {f}
            </button>
          ))}
        </motion.div>

        {/* Court Heatmap */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="mb-5 relative"
          data-ocid="shot_patterns.court_heatmap"
        >
          {isLoading ? (
            <div
              className="rounded-2xl flex items-center justify-center"
              style={{ height: 340, background: "oklch(0.15 0.04 180)" }}
              data-ocid="shot_patterns.loading_state"
            >
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: `${GOLD}40`, borderTopColor: GOLD }}
                />
                <p className="text-xs text-muted-foreground">
                  Loading court data…
                </p>
              </div>
            </div>
          ) : (
            <CourtSvg shots={shots} filter={filter} courtRef={courtRef} />
          )}

          {/* Legend overlay */}
          <div
            className="absolute top-3 right-3 flex flex-col gap-1.5 rounded-xl p-2.5"
            style={{
              background: "oklch(0.12 0 0 / 0.85)",
              backdropFilter: "blur(8px)",
            }}
          >
            {[
              { color: GOLD, label: "Winner" },
              { color: COLD, label: "Error" },
              { color: "oklch(55% 0.22 30)", label: "Pressure" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: l.color }}
                />
                <span className="text-[9px] text-muted-foreground">
                  {l.label}
                </span>
              </div>
            ))}
          </div>

          {/* Share button */}
          <button
            type="button"
            onClick={handleShare}
            className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-smooth active:scale-95"
            style={{
              background: `${GOLD}20`,
              border: `1px solid ${GOLD}50`,
              color: GOLD,
              backdropFilter: "blur(8px)",
            }}
            data-ocid="shot_patterns.share_button"
          >
            <Share2 size={12} />
            Share
          </button>
        </motion.div>

        {/* Download button (alternate) */}
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl mb-6 text-sm font-bold transition-smooth active:scale-[0.98]"
          style={{
            background: "oklch(0.18 0.01 260)",
            border: `1px solid ${GOLD}35`,
            color: GOLD,
          }}
          data-ocid="shot_patterns.download_button"
        >
          <Download size={15} />
          Download Heatmap Snapshot
        </motion.button>

        {/* Stat cards */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3"
        >
          ATTACK PATTERNS
        </motion.p>
        <div
          className="grid grid-cols-2 gap-3 mb-6"
          data-ocid="shot_patterns.stats_grid"
        >
          <StatCard
            icon={<Zap size={16} />}
            label="Winners Down the Line"
            value={`${stats.dtlPct}%`}
            sub={`${stats.winners} total winners`}
            color={GOLD}
            index={0}
          />
          <StatCard
            icon={<TrendingDown size={16} />}
            label="Errors in Ad Court"
            value={`${stats.adErrorPct}%`}
            sub={`${stats.errors} total errors`}
            color="oklch(55% 0.22 30)"
            index={1}
          />
          <StatCard
            icon={<Target size={16} />}
            label="Errors Under Pressure"
            value={`${stats.pressurePct}%`}
            sub="of all error shots"
            color="oklch(55% 0.18 240)"
            index={2}
          />
          <StatCard
            icon={<MapPin size={16} />}
            label="Serve Win Rate"
            value={`${stats.serveWinPct}%`}
            sub={`from ${shots.filter((s) => s.strokeType === "Serve").length} serves`}
            color="oklch(72% 0.18 150)"
            index={3}
          />
        </div>

        {/* Vulnerability zones */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-2xl p-4 border mb-5"
          style={{
            background:
              "linear-gradient(135deg, oklch(14% 0.025 30), oklch(14% 0.01 260))",
            borderColor: "oklch(55% 0.22 30 / 0.35)",
          }}
          data-ocid="shot_patterns.vulnerability_panel"
        >
          <p
            className="text-[10px] font-bold uppercase tracking-widest mb-3"
            style={{ color: "oklch(55% 0.22 30)" }}
          >
            ⚠ VULNERABILITY ZONES
          </p>
          {zones.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No error clusters detected — clean game!
            </p>
          ) : (
            <div className="space-y-3">
              {zones.map((z, i) => (
                <div
                  key={z.key}
                  className="flex items-center justify-between"
                  data-ocid={`shot_patterns.vuln_zone.${i + 1}`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black"
                      style={{
                        background: "oklch(55% 0.22 30 / 0.15)",
                        color: "oklch(55% 0.22 30)",
                      }}
                    >
                      #{i + 1}
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-foreground">
                        {z.label}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {z.count} unforced errors
                      </p>
                    </div>
                  </div>
                  <div
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                    style={{
                      background: "oklch(55% 0.22 30 / 0.15)",
                      color: "oklch(55% 0.22 30)",
                    }}
                  >
                    High Risk
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Density heatmap legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="flex items-center gap-4 justify-center"
          data-ocid="shot_patterns.heatmap_legend"
        >
          <p className="text-[10px] text-muted-foreground">Density:</p>
          {[
            { color: COLD, label: "Low" },
            { color: WARM, label: "Mid" },
            { color: HOT, label: "High" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ background: l.color }}
              />
              <span className="text-[10px] text-muted-foreground">
                {l.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </Layout>
  );
}

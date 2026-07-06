import { Layout } from "@/components/Layout";
import { ScoreRing } from "@/components/shared/ScoreRing";
import { StrokeTypeBadge } from "@/components/shared/StrokeTypeBadge";
import { useListMyAnalyses, useMyPlayerStats } from "@/hooks/useBackend";
import type { StrokeType } from "@/types";
import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, Flame, Trophy, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ────────────────────────────────────────────────────────────
// Constants
// ────────────────────────────────────────────────────────────
const FILTER_OPTIONS: Array<{ label: string; value: StrokeType | "all" }> = [
  { label: "All", value: "all" },
  { label: "Serve", value: "serve" },
  { label: "Forehand", value: "forehand" },
  { label: "Backhand", value: "backhand" },
  { label: "Volley", value: "volley" },
];

const GOLD = "oklch(68% 0.15 70)";
const CARD_BG = "oklch(0.17 0.01 260)";

// ────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────
function formatDate(ts: bigint): string {
  const d = new Date(Number(ts) / 1_000_000);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function toBestScore(
  entries: Array<{
    bestScore: bigint;
    strokeType: import("@/backend").StrokeType;
  }>,
): number {
  if (!entries.length) return 0;
  return Math.max(...entries.map((s) => Number(s.bestScore)));
}

// ────────────────────────────────────────────────────────────
// Custom Tooltip
// ────────────────────────────────────────────────────────────
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-3 py-2 text-xs border"
      style={{
        background: CARD_BG,
        borderColor: `${GOLD}40`,
        color: "oklch(0.92 0.01 260)",
      }}
    >
      <p className="text-muted-foreground mb-0.5">{label}</p>
      <p className="font-display font-black" style={{ color: GOLD }}>
        {payload[0].value}
        <span className="font-normal ml-0.5 text-[10px]">pts</span>
      </p>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// StatCard
// ────────────────────────────────────────────────────────────
function StatCard({
  icon,
  label,
  value,
  color,
  delay,
  ocid,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  delay: number;
  ocid: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="rounded-2xl p-3 border border-border flex flex-col gap-1.5"
      style={{ background: CARD_BG }}
      data-ocid={ocid}
    >
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-label text-[9px]">{label}</span>
      </div>
      <span
        className="font-display font-black text-lg leading-none"
        style={{ color }}
      >
        {value}
      </span>
    </motion.div>
  );
}

// ────────────────────────────────────────────────────────────
// Main Page
// ────────────────────────────────────────────────────────────
export default function ProgressPage() {
  const [activeFilter, setActiveFilter] = useState<StrokeType | "all">("all");
  const navigate = useNavigate();

  const { data: allAnalyses = [], isLoading: loadingAnalyses } =
    useListMyAnalyses(null);
  const { data: stats, isLoading: loadingStats } = useMyPlayerStats();

  const filtered = useMemo(() => {
    if (activeFilter === "all") return allAnalyses;
    return allAnalyses.filter((a) => (a.strokeType as string) === activeFilter);
  }, [allAnalyses, activeFilter]);

  const chartData = useMemo(() => {
    return [...filtered]
      .filter((a) => a.overallScore != null)
      .sort((a, b) => Number(a.createdAt) - Number(b.createdAt))
      .map((a) => ({
        date: formatDate(a.createdAt),
        score: Number(a.overallScore ?? 0n),
      }));
  }, [filtered]);

  const bestScore = stats ? toBestScore(stats.bestScorePerStrokeType) : 0;
  const isLoading = loadingAnalyses || loadingStats;
  const isEmpty = !isLoading && allAnalyses.length === 0;

  return (
    <Layout>
      <div className="px-5 pt-6 pb-24" data-ocid="progress.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-label mb-1">YOUR JOURNEY</p>
          <h1 className="font-display text-2xl font-black text-foreground mb-5">
            Progress Tracker
          </h1>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="grid grid-cols-3 gap-3 mb-6"
          data-ocid="progress.stats_grid"
        >
          <StatCard
            icon={<Flame size={16} style={{ color: "oklch(72% 0.18 25)" }} />}
            label="STREAK"
            value={isLoading ? "—" : `${stats?.currentStreakDays ?? 0}d`}
            color="oklch(72% 0.18 25)"
            delay={0.08}
            ocid="progress.streak_stat"
          />
          <StatCard
            icon={<Trophy size={16} style={{ color: GOLD }} />}
            label="SESSIONS"
            value={isLoading ? "—" : String(stats?.totalAnalysesCount ?? 0)}
            color={GOLD}
            delay={0.12}
            ocid="progress.sessions_stat"
          />
          <StatCard
            icon={
              <span
                className="font-black text-[10px]"
                style={{ color: "oklch(75% 0.18 150)" }}
              >
                TOP
              </span>
            }
            label="BEST SCORE"
            value={isLoading ? "—" : bestScore > 0 ? String(bestScore) : "—"}
            color="oklch(75% 0.18 150)"
            delay={0.16}
            ocid="progress.best_score_stat"
          />
        </motion.div>

        {/* Loading skeleton */}
        {isLoading && (
          <div className="space-y-3" data-ocid="progress.loading_state">
            {Array.from({ length: 3 }, (_, i) => `skel-${i}`).map((id) => (
              <div
                key={id}
                className="rounded-2xl h-16 border border-border animate-pulse"
                style={{ background: CARD_BG }}
              />
            ))}
          </div>
        )}

        {/* Empty state */}
        {isEmpty && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="progress.empty_state"
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mb-5 border"
              style={{ background: `${GOLD}15`, borderColor: `${GOLD}30` }}
            >
              <span className="text-3xl">📊</span>
            </div>
            <h2 className="font-display font-black text-xl text-foreground mb-2">
              No sessions yet
            </h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-[220px]">
              Upload your first stroke video to start tracking your progress.
            </p>
            <button
              type="button"
              onClick={() => navigate({ to: "/upload" })}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all active:scale-95"
              style={{ background: GOLD, color: "oklch(0.12 0 0)" }}
              data-ocid="progress.upload_button"
            >
              <Upload size={15} />
              Upload First Video
            </button>
          </motion.div>
        )}

        {/* Chart + History */}
        {!isLoading && !isEmpty && (
          <>
            {/* Chart section */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="rounded-2xl p-4 border border-border mb-5"
              style={{ background: CARD_BG }}
              data-ocid="progress.chart_section"
            >
              <p className="text-label mb-3">SCORE OVER TIME</p>
              {/* Filter tabs */}
              <div
                className="flex mb-4 overflow-x-auto"
                style={{ scrollbarWidth: "none" }}
              >
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setActiveFilter(opt.value)}
                    className="relative flex-shrink-0 px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      color:
                        activeFilter === opt.value
                          ? GOLD
                          : "oklch(0.55 0.005 260)",
                    }}
                    data-ocid={`progress.filter_${opt.value}`}
                  >
                    {opt.label}
                    {activeFilter === opt.value && (
                      <motion.div
                        layoutId="filter-underline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                        style={{ background: GOLD }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 35,
                        }}
                      />
                    )}
                  </button>
                ))}
              </div>
              {/* Chart */}
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart
                    data={chartData}
                    margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="oklch(0.22 0.01 260)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fill: "oklch(0.55 0.005 260)", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: "oklch(0.55 0.005 260)", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ stroke: `${GOLD}30` }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke={GOLD}
                      strokeWidth={2.5}
                      dot={{ fill: GOLD, r: 4, strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: "oklch(75% 0.18 75)" }}
                      isAnimationActive
                      animationDuration={900}
                      animationEasing="ease-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[160px] text-muted-foreground text-xs">
                  No data for this stroke type
                </div>
              )}
            </motion.section>

            {/* Session history */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.26 }}
              data-ocid="progress.history_section"
            >
              <div className="flex items-center gap-2 mb-3">
                <p className="text-label">SESSION HISTORY</p>
                {filtered.length > 0 && (
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{ background: `${GOLD}20`, color: GOLD }}
                  >
                    {filtered.length}
                  </span>
                )}
              </div>

              {filtered.length === 0 ? (
                <p
                  className="text-muted-foreground text-xs text-center py-6"
                  data-ocid="progress.filtered_empty_state"
                >
                  No sessions for this stroke type yet
                </p>
              ) : (
                <div className="space-y-2" data-ocid="progress.history_list">
                  {[...filtered]
                    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
                    .map((analysis, i) => (
                      <motion.button
                        key={String(analysis.id)}
                        type="button"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.28 + i * 0.05 }}
                        onClick={() =>
                          navigate({
                            to: "/analysis/$id",
                            params: { id: String(analysis.id) },
                          })
                        }
                        className="w-full flex items-center gap-3 rounded-2xl p-3 border border-border text-left transition-all active:scale-[0.98]"
                        style={{ background: CARD_BG }}
                        data-ocid={`progress.session_item.${i + 1}`}
                      >
                        <ScoreRing
                          score={Number(analysis.overallScore ?? 0n)}
                          size={44}
                          strokeWidth={4}
                        />
                        <div className="flex-1 min-w-0">
                          <StrokeTypeBadge
                            strokeType={
                              analysis.strokeType as string as StrokeType
                            }
                            size="sm"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDate(analysis.createdAt)}
                          </p>
                        </div>
                        <ChevronRight
                          size={16}
                          className="text-muted-foreground flex-shrink-0"
                        />
                      </motion.button>
                    ))}
                </div>
              )}
            </motion.section>
          </>
        )}
      </div>
    </Layout>
  );
}

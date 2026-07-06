import { createActor } from "@/backend";
import type { FormMomentum, FormSnapshot } from "@/backend";
import { FormTrend } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Flame,
  Minus,
  Plus,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const GOLD = "oklch(68% 0.15 70)";
const GOLD_DIM = "oklch(68% 0.15 70 / 0.15)";
const GOLD_BORDER = "oklch(68% 0.15 70 / 0.3)";
const STREAK_THRESHOLD = 70;

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useFormMomentum() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<FormMomentum>({
    queryKey: ["formMomentum"],
    queryFn: async () => {
      if (!actor) throw new Error("actor not ready");
      return actor.getFormMomentum();
    },
    enabled: !!actor && !isFetching,
  });
}

function useRecordFormSnapshot() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("actor not ready");
      const sessionId = `session-${Date.now()}`;
      const score = BigInt(Math.floor(Math.random() * 20) + 72);
      await actor.recordFormSnapshot(sessionId, score);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["formMomentum"] });
    },
  });
}

// ─── Animated Ring ────────────────────────────────────────────────────────────

function ConfidenceRing({ value }: { value: number }) {
  const motionVal = useMotionValue(0);
  const displayVal = useTransform(motionVal, (v) => Math.round(v));
  const circumference = 2 * Math.PI * 52;
  const dashOffset = useTransform(
    motionVal,
    [0, 100],
    [circumference, circumference * (1 - value / 100)],
  );

  useEffect(() => {
    const ctrl = animate(motionVal, value, { duration: 1.4, ease: "easeOut" });
    return ctrl.stop;
  }, [value, motionVal]);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 140, height: 140 }}
    >
      <svg
        width="140"
        height="140"
        className="-rotate-90"
        role="img"
        aria-label="Confidence ring"
      >
        {/* Track */}
        <circle
          cx="70"
          cy="70"
          r="52"
          fill="none"
          stroke="oklch(0.22 0.01 260)"
          strokeWidth="10"
        />
        {/* Progress */}
        <motion.circle
          cx="70"
          cy="70"
          r="52"
          fill="none"
          stroke={GOLD}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: dashOffset }}
          filter={`drop-shadow(0 0 8px ${GOLD})`}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className="font-display font-black text-3xl"
          style={{ color: GOLD }}
        >
          {displayVal}
        </motion.span>
        <span className="text-[10px] font-semibold text-muted-foreground tracking-widest uppercase">
          Confidence
        </span>
      </div>
    </div>
  );
}

// ─── Trend Badge ─────────────────────────────────────────────────────────────

function TrendBadge({ trend }: { trend: FormTrend }) {
  if (trend === FormTrend.rising) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
        style={{
          background: "oklch(68% 0.15 70 / 0.15)",
          color: GOLD,
          border: `1px solid ${GOLD_BORDER}`,
        }}
        data-ocid="form_momentum.trend_badge"
      >
        <TrendingUp size={12} />
        Rising
      </span>
    );
  }
  if (trend === FormTrend.declining) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
        style={{
          background: "oklch(65% 0.2 25 / 0.15)",
          color: "oklch(65% 0.2 25)",
          border: "1px solid oklch(65% 0.2 25 / 0.3)",
        }}
        data-ocid="form_momentum.trend_badge"
      >
        <TrendingDown size={12} />
        Declining
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
      style={{
        background: "oklch(0.22 0.01 260)",
        color: "oklch(0.65 0.005 260)",
        border: "1px solid oklch(0.3 0.01 260)",
      }}
      data-ocid="form_momentum.trend_badge"
    >
      <Minus size={12} />
      Steady
    </span>
  );
}

// ─── Chart ───────────────────────────────────────────────────────────────────

function SessionChart({ snapshots }: { snapshots: FormSnapshot[] }) {
  const data = snapshots.map((s, i) => ({
    session: `S${i + 1}`,
    score: Number(s.avgTechniqueScore),
  }));

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart
        data={data}
        margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
      >
        <XAxis
          dataKey="session"
          tick={{
            fill: "oklch(0.45 0.005 260)",
            fontSize: 10,
            fontFamily: "var(--font-body)",
          }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{
            fill: "oklch(0.45 0.005 260)",
            fontSize: 10,
            fontFamily: "var(--font-body)",
          }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "oklch(0.16 0.01 260)",
            border: `1px solid ${GOLD_BORDER}`,
            borderRadius: 10,
            color: GOLD,
            fontFamily: "var(--font-display)",
            fontSize: 12,
          }}
          itemStyle={{ color: GOLD }}
          labelStyle={{ color: "oklch(0.55 0.005 260)", fontSize: 10 }}
          formatter={(v: number) => [`${v}/100`, "Score"]}
        />
        <ReferenceLine
          y={STREAK_THRESHOLD}
          stroke="oklch(0.35 0.01 260)"
          strokeDasharray="4 4"
          label={{
            value: "Threshold",
            fill: "oklch(0.38 0.005 260)",
            fontSize: 9,
            position: "insideTopRight",
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke={GOLD}
          strokeWidth={2.5}
          dot={{ fill: GOLD, r: 4, strokeWidth: 0 }}
          activeDot={{
            fill: GOLD,
            r: 6,
            strokeWidth: 2,
            stroke: "oklch(0.1 0 0)",
          }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── Drop Alert ───────────────────────────────────────────────────────────────

function DropAlert({ snapshots }: { snapshots: FormSnapshot[] }) {
  if (snapshots.length < 2) return null;
  const last = Number(snapshots[snapshots.length - 1].avgTechniqueScore);
  const prev = Number(snapshots[snapshots.length - 2].avgTechniqueScore);
  if (prev - last < 10) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl p-4 flex gap-3 items-start"
      style={{
        background: "oklch(65% 0.2 25 / 0.08)",
        border: "1.5px solid oklch(65% 0.2 25 / 0.5)",
      }}
      data-ocid="form_momentum.drop_alert"
    >
      <AlertTriangle
        size={18}
        className="mt-0.5 shrink-0"
        style={{ color: "oklch(65% 0.2 25)" }}
      />
      <div>
        <p
          className="font-display font-bold text-sm"
          style={{ color: "oklch(65% 0.2 25)" }}
        >
          Form Drop Detected
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Your score dropped {prev - last} points vs last session. Consider a
          rest day or recovery drill.
        </p>
      </div>
    </motion.div>
  );
}

// ─── Streak Card ──────────────────────────────────────────────────────────────

function StreakCard({ count }: { count: number }) {
  const xpBonus = count >= 7 ? "+3x XP" : count >= 3 ? "+1.5x XP" : null;
  return (
    <div
      className="rounded-2xl p-4 flex items-center justify-between"
      style={{ background: GOLD_DIM, border: `1px solid ${GOLD_BORDER}` }}
      data-ocid="form_momentum.streak_card"
    >
      <div className="flex items-center gap-3">
        <Flame size={24} style={{ color: GOLD }} />
        <div>
          <p
            className="font-display font-black text-2xl"
            style={{ color: GOLD }}
          >
            {count}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {count === 1 ? "session" : "sessions"} above threshold
          </p>
        </div>
      </div>
      {xpBonus && (
        <span
          className="text-xs font-bold px-2.5 py-1 rounded-full"
          style={{
            background: GOLD_DIM,
            color: GOLD,
            border: `1px solid ${GOLD_BORDER}`,
          }}
        >
          {xpBonus}
        </span>
      )}
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-5 px-4 pt-6 pb-8">
      <Skeleton className="h-8 w-40 rounded-xl" />
      <div
        className="rounded-2xl p-5 flex flex-col items-center gap-4"
        style={{ background: "oklch(0.15 0.01 260)" }}
      >
        <Skeleton className="w-36 h-36 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-20 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FormMomentumPage() {
  const { data, isLoading, isError } = useFormMomentum();
  const record = useRecordFormSnapshot();
  const lastSnapshotRef = useRef<number | null>(null);

  const snapshots = data?.lastFiveSnapshots ?? [];
  const confidence = Number(data?.confidencePrediction ?? 0);
  const streakCount = Number(data?.streakCount ?? 0);
  const trend = data?.trend ?? FormTrend.steady;

  // track last snapshot score for drop detection
  if (snapshots.length > 0) {
    lastSnapshotRef.current = Number(
      snapshots[snapshots.length - 1].avgTechniqueScore,
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-5 px-4 pt-6 pb-10">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-display font-black text-2xl text-foreground tracking-tight">
                Form Momentum
              </h1>
              <p className="text-muted-foreground text-xs mt-1">
                Track your technique across sessions
              </p>
            </div>
            {data && <TrendBadge trend={trend} />}
          </div>
        </motion.div>

        {isLoading && <PageSkeleton />}

        {isError && (
          <div
            className="rounded-2xl p-4 text-sm text-center"
            style={{
              background: "oklch(65% 0.2 25 / 0.08)",
              border: "1px solid oklch(65% 0.2 25 / 0.3)",
              color: "oklch(65% 0.2 25)",
            }}
            data-ocid="form_momentum.error_state"
          >
            Failed to load form momentum data. Please try again.
          </div>
        )}

        {data && (
          <>
            {/* Confidence ring + streak */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="rounded-2xl p-5 flex flex-col items-center gap-4"
              style={{
                background: "oklch(0.14 0.01 260)",
                border: "1px solid oklch(0.24 0.01 260)",
              }}
              data-ocid="form_momentum.confidence_panel"
            >
              <ConfidenceRing value={confidence} />
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  AI prediction of your next session performance
                </p>
              </div>
            </motion.div>

            {/* Session chart */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="rounded-2xl p-4"
              style={{
                background: "oklch(0.14 0.01 260)",
                border: "1px solid oklch(0.24 0.01 260)",
              }}
              data-ocid="form_momentum.chart_panel"
            >
              <p className="font-display font-bold text-sm text-foreground mb-3">
                Last 5 Sessions
              </p>
              {snapshots.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center h-32 gap-2"
                  data-ocid="form_momentum.chart_empty_state"
                >
                  <p className="text-muted-foreground text-sm">
                    No sessions recorded yet
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Log your first session below
                  </p>
                </div>
              ) : (
                <SessionChart snapshots={snapshots} />
              )}
            </motion.div>

            {/* Drop alert */}
            {snapshots.length >= 2 && <DropAlert snapshots={snapshots} />}

            {/* Streak card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
            >
              <StreakCard count={streakCount} />
            </motion.div>

            {/* Score summary row */}
            {snapshots.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.35 }}
                className="grid grid-cols-3 gap-3"
                data-ocid="form_momentum.stats_row"
              >
                {[
                  {
                    label: "Latest",
                    value: Number(
                      snapshots[snapshots.length - 1].avgTechniqueScore,
                    ),
                  },
                  {
                    label: "Best",
                    value: Math.max(
                      ...snapshots.map((s) => Number(s.avgTechniqueScore)),
                    ),
                  },
                  {
                    label: "Avg",
                    value: Math.round(
                      snapshots.reduce(
                        (acc, s) => acc + Number(s.avgTechniqueScore),
                        0,
                      ) / snapshots.length,
                    ),
                  },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="rounded-xl p-3 flex flex-col items-center gap-1"
                    style={{
                      background: "oklch(0.14 0.01 260)",
                      border: "1px solid oklch(0.24 0.01 260)",
                    }}
                  >
                    <span
                      className="font-display font-black text-xl"
                      style={{ color: GOLD }}
                    >
                      {value}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {label}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </>
        )}

        {/* Log session button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.45 }}
        >
          <Button
            type="button"
            className="w-full h-12 font-display font-bold text-sm tracking-wide rounded-2xl flex items-center justify-center gap-2"
            style={{
              background: record.isPending
                ? GOLD_DIM
                : "linear-gradient(135deg, oklch(68% 0.15 70), oklch(60% 0.12 55))",
              color: record.isPending ? GOLD : "oklch(0.1 0 0)",
              border: record.isPending ? `1px solid ${GOLD_BORDER}` : "none",
              boxShadow: record.isPending
                ? "none"
                : "0 4px 20px oklch(68% 0.15 70 / 0.35)",
            }}
            onClick={() => record.mutate()}
            disabled={record.isPending}
            data-ocid="form_momentum.log_session_button"
          >
            {record.isPending ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "linear",
                }}
              >
                <Plus size={16} />
              </motion.div>
            ) : (
              <Plus size={16} />
            )}
            {record.isPending ? "Logging Session…" : "Log New Session"}
          </Button>

          {record.isSuccess && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-xs mt-2"
              style={{ color: GOLD }}
              data-ocid="form_momentum.success_state"
            >
              ✓ Session logged — form momentum updated
            </motion.p>
          )}
          {record.isError && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-xs mt-2"
              style={{ color: "oklch(65% 0.2 25)" }}
              data-ocid="form_momentum.error_state"
            >
              Failed to log session. Please try again.
            </motion.p>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}

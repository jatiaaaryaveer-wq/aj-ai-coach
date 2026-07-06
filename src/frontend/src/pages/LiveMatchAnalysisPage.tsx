import {
  MatchPointType,
  MatchPointWinner,
  StrokeType as MatchStrokeType,
} from "@/backend";
import type { MatchSession } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useAddMatchPoint,
  useCreateMatchSession,
  useEndMatchSession,
  useListMyMatchSessions,
} from "@/hooks/useBackend";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Trophy,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

// ── Types ────────────────────────────────────────────────────────────
type View = "lobby" | "active" | "summary";

type PointEntry = {
  pointType: MatchPointType;
  stroke: MatchStrokeType;
  winner: MatchPointWinner;
};

// ── Tennis score helpers ─────────────────────────────────────────────
const POINT_LABELS: Record<number, string> = {
  0: "0",
  1: "15",
  2: "30",
  3: "40",
};
function formatPoint(n: bigint): string {
  const v = Number(n);
  return POINT_LABELS[v] ?? "AD";
}

// ── Config ────────────────────────────────────────────────────────────
const POINT_TYPES: {
  type: MatchPointType;
  label: string;
  emoji: string;
  color: string;
}[] = [
  {
    type: MatchPointType.ace,
    label: "Ace",
    emoji: "🎯",
    color: "oklch(68% 0.15 70)",
  },
  {
    type: MatchPointType.winner,
    label: "Winner",
    emoji: "⚡",
    color: "oklch(70% 0.18 145)",
  },
  {
    type: MatchPointType.forced_error,
    label: "Forced Err",
    emoji: "💥",
    color: "oklch(78% 0.17 85)",
  },
  {
    type: MatchPointType.unforced_error,
    label: "Unforced",
    emoji: "😬",
    color: "oklch(65% 0.18 40)",
  },
  {
    type: MatchPointType.fault,
    label: "Fault",
    emoji: "⚠️",
    color: "oklch(65% 0.15 55)",
  },
  {
    type: MatchPointType.double_fault,
    label: "Dbl Fault",
    emoji: "❌",
    color: "oklch(62% 0.2 25)",
  },
];

const STROKES: { type: MatchStrokeType; label: string; emoji: string }[] = [
  { type: MatchStrokeType.serve, label: "Serve", emoji: "🎾" },
  { type: MatchStrokeType.forehand, label: "FH", emoji: "✊" },
  { type: MatchStrokeType.backhand, label: "BH", emoji: "🤜" },
  { type: MatchStrokeType.volley, label: "Volley", emoji: "🏃" },
];

// ── AI insight generator ──────────────────────────────────────────────
function generateMatchInsight(
  points: PointEntry[],
  session: MatchSession,
): string {
  const total = points.length;
  if (total === 0)
    return "No points logged. Start tracking to get AI insights.";

  const playerPts = points.filter(
    (p) => p.winner === MatchPointWinner.player,
  ).length;
  const winRate = Math.round((playerPts / total) * 100);

  const aces = points.filter((p) => p.pointType === MatchPointType.ace).length;
  const winners = points.filter(
    (p) => p.pointType === MatchPointType.winner,
  ).length;
  const unforced = points.filter(
    (p) =>
      p.pointType === MatchPointType.unforced_error &&
      p.winner === MatchPointWinner.opponent,
  ).length;
  const doubleFaults = points.filter(
    (p) => p.pointType === MatchPointType.double_fault,
  ).length;

  const strokeCounts: Partial<Record<MatchStrokeType, number>> = {};
  for (const p of points) {
    strokeCounts[p.stroke] = (strokeCounts[p.stroke] ?? 0) + 1;
  }
  const topStroke = Object.entries(strokeCounts).sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0] as MatchStrokeType | undefined;

  const insights: string[] = [];

  if (winRate >= 65)
    insights.push(
      `Dominant performance — ${winRate}% point win rate. You're controlling this match.`,
    );
  else if (winRate >= 50)
    insights.push(
      `Competitive edge — ${winRate}% win rate. Keep the pressure on.`,
    );
  else
    insights.push(
      `Hanging in there at ${winRate}% win rate. Focus on forcing errors rather than going for winners.`,
    );

  if (aces >= 2) insights.push(`${aces} aces — your serve is a weapon today.`);
  if (doubleFaults >= 2)
    insights.push(
      `${doubleFaults} double faults — target 70%+ first-serve percentage.`,
    );
  if (unforced >= 3)
    insights.push(
      `${unforced} unforced errors costing points. Dial in crosscourt consistency.`,
    );
  if (winners >= 3)
    insights.push(`${winners} winners — your offensive instincts are sharp.`);
  if (topStroke)
    insights.push(
      `Your ${topStroke} is your most-used shot — mix in more variety.`,
    );

  const setsWon = session.sets.filter(
    (s) => s.winner === MatchPointWinner.player,
  ).length;
  if (setsWon > 0)
    insights.push(`Set${setsWon > 1 ? "s" : ""} won: ${setsWon}.`);

  return insights.slice(0, 3).join(" ");
}

// ── ScoreBoard ─────────────────────────────────────────────────────────
function ScoreBoard({ session }: { session: MatchSession }) {
  const sc = session.currentScore;
  return (
    <div
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, oklch(18% 0.04 260), oklch(13% 0.02 260))",
        border: "1px solid oklch(68% 0.15 70 / 0.35)",
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% -10%, oklch(68% 0.15 70 / 0.18), transparent 60%)",
        }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <Badge
            className="text-[10px] font-bold px-2 py-0.5"
            style={{
              background: "oklch(68% 0.15 70 / 0.15)",
              color: "oklch(68% 0.15 70)",
              border: "1px solid oklch(68% 0.15 70 / 0.3)",
            }}
          >
            <Activity size={9} className="mr-1" />
            SET {String(sc.currentSet)}
          </Badge>
          <span className="text-xs text-muted-foreground font-mono">
            {String(session.rallyCount)} rallies
          </span>
        </div>
        <div className="grid grid-cols-3 items-center gap-2 mb-3">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">YOU</p>
            <motion.div
              key={String(sc.playerGames)}
              initial={{ scale: 1.3, color: "oklch(68% 0.15 70)" }}
              animate={{ scale: 1, color: "oklch(92% 0.01 260)" }}
              transition={{ duration: 0.4 }}
              className="font-display font-black text-5xl leading-none"
            >
              {String(sc.playerGames)}
            </motion.div>
            <p className="text-xs text-muted-foreground mt-1">games</p>
          </div>
          <div className="text-center">
            <div
              className="mx-auto w-10 h-10 rounded-full flex items-center justify-center"
              style={{
                background: "oklch(68% 0.15 70 / 0.12)",
                border: "1px solid oklch(68% 0.15 70 / 0.3)",
              }}
            >
              <span className="text-lg">🎾</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">OPP</p>
            <motion.div
              key={`${String(sc.opponentGames)}-opp`}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.4 }}
              className="font-display font-black text-5xl leading-none text-foreground"
            >
              {String(sc.opponentGames)}
            </motion.div>
            <p className="text-xs text-muted-foreground mt-1">games</p>
          </div>
        </div>
        <div
          className="rounded-xl p-3 flex items-center justify-between"
          style={{
            background: "oklch(0.14 0.01 260)",
            border: "1px solid oklch(0.24 0.01 260)",
          }}
        >
          <div className="text-center flex-1">
            <motion.p
              key={String(sc.playerPoints)}
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="font-display font-black text-2xl"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              {formatPoint(sc.playerPoints)}
            </motion.p>
          </div>
          <div className="text-xs text-muted-foreground px-3">pts</div>
          <div className="text-center flex-1">
            <motion.p
              key={`${String(sc.opponentPoints)}-op`}
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
              className="font-display font-black text-2xl text-foreground"
            >
              {formatPoint(sc.opponentPoints)}
            </motion.p>
          </div>
        </div>
        {session.sets.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {session.sets.map((set, i) => (
              <div
                key={`set-${i}-${set.playerGames}-${set.opponentGames}`}
                className="text-xs font-mono px-2 py-1 rounded-lg"
                style={{
                  background:
                    set.winner === MatchPointWinner.player
                      ? "oklch(68% 0.15 70 / 0.15)"
                      : "oklch(0.18 0.01 260)",
                  border:
                    set.winner === MatchPointWinner.player
                      ? "1px solid oklch(68% 0.15 70 / 0.35)"
                      : "1px solid oklch(0.24 0.01 260)",
                  color:
                    set.winner === MatchPointWinner.player
                      ? "oklch(68% 0.15 70)"
                      : "oklch(0.55 0.005 260)",
                }}
              >
                S{i + 1}: {String(set.playerGames)}-{String(set.opponentGames)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── StatsPanel ────────────────────────────────────────────────────────
function StatsPanel({ points }: { points: PointEntry[] }) {
  const total = points.length;
  const playerPts = points.filter(
    (p) => p.winner === MatchPointWinner.player,
  ).length;
  const winRate = total > 0 ? Math.round((playerPts / total) * 100) : 0;

  const strokeCounts: Partial<
    Record<MatchStrokeType, { win: number; total: number }>
  > = {};
  for (const p of points) {
    if (!strokeCounts[p.stroke]) strokeCounts[p.stroke] = { win: 0, total: 0 };
    const entry = strokeCounts[p.stroke];
    if (!entry) continue;
    entry.total += 1;
    if (p.winner === MatchPointWinner.player) entry.win += 1;
  }

  const typeCounts: Partial<Record<MatchPointType, number>> = {};
  for (const p of points) {
    typeCounts[p.pointType] = (typeCounts[p.pointType] ?? 0) + 1;
  }

  return (
    <div className="space-y-3">
      <div
        className="rounded-xl p-4"
        style={{
          background: "oklch(0.15 0.01 260)",
          border: "1px solid oklch(0.22 0.01 260)",
        }}
        data-ocid="live-match.stats_panel"
      >
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider">
            Point Win Rate
          </p>
          <span
            className="font-display font-black text-2xl"
            style={{
              color: winRate >= 50 ? "oklch(68% 0.15 70)" : "oklch(62% 0.2 25)",
            }}
          >
            {winRate}%
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "oklch(68% 0.15 70)" }}
            initial={{ width: 0 }}
            animate={{ width: `${winRate}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          <span>{playerPts} pts won</span>
          <span>{total} total</span>
        </div>
      </div>
      {Object.entries(strokeCounts).length > 0 && (
        <div
          className="rounded-xl p-4"
          style={{
            background: "oklch(0.15 0.01 260)",
            border: "1px solid oklch(0.22 0.01 260)",
          }}
        >
          <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-3">
            Stroke Breakdown
          </p>
          <div className="space-y-2">
            {Object.entries(strokeCounts).map(([stroke, data]) => {
              if (!data) return null;
              const rate = Math.round((data.win / data.total) * 100);
              return (
                <div key={stroke} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-16 capitalize">
                    {stroke}
                  </span>
                  <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${rate}%`,
                        background: "oklch(68% 0.15 70)",
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono text-muted-foreground w-8 text-right">
                    {data.total}x
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {Object.entries(typeCounts).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(typeCounts).map(([type, count]) => (
            <div
              key={type}
              className="text-xs px-2 py-1 rounded-lg font-mono"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.25 0.01 260)",
                color: "oklch(0.65 0.005 260)",
              }}
            >
              {type.replace("_", " ")} ×{count}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── PointLogger ───────────────────────────────────────────────────────
function PointLogger({
  onLogPoint,
  isPending,
}: {
  onLogPoint: (entry: PointEntry) => void;
  isPending: boolean;
}) {
  const [step, setStep] = useState<"type" | "stroke" | "winner">("type");
  const [chosenType, setChosenType] = useState<MatchPointType | null>(null);
  const [chosenStroke, setChosenStroke] = useState<MatchStrokeType | null>(
    null,
  );

  function selectType(pt: MatchPointType) {
    setChosenType(pt);
    setStep("stroke");
  }

  function selectStroke(st: MatchStrokeType) {
    setChosenStroke(st);
    setStep("winner");
  }

  function selectWinner(w: MatchPointWinner) {
    if (!chosenType || !chosenStroke) return;
    onLogPoint({ pointType: chosenType, stroke: chosenStroke, winner: w });
    setChosenType(null);
    setChosenStroke(null);
    setStep("type");
  }

  function reset() {
    setChosenType(null);
    setChosenStroke(null);
    setStep("type");
  }

  const stepLabel =
    step === "type"
      ? "What happened?"
      : step === "stroke"
        ? "Which stroke?"
        : "Who won?";

  return (
    <div
      className="rounded-2xl p-4 space-y-3"
      style={{
        background: "oklch(0.15 0.01 260)",
        border: "1px solid oklch(0.24 0.01 260)",
      }}
      data-ocid="live-match.point_logger"
    >
      <div className="flex items-center justify-between">
        <p className="font-display font-bold text-sm text-foreground">
          {stepLabel}
        </p>
        {step !== "type" && (
          <button
            type="button"
            onClick={reset}
            className="text-xs text-muted-foreground underline"
            data-ocid="live-match.reset_button"
          >
            reset
          </button>
        )}
      </div>
      {(chosenType ?? chosenStroke) && (
        <div className="flex gap-2 flex-wrap">
          {chosenType && (
            <div
              className="text-xs px-2 py-1 rounded-lg font-bold"
              style={{
                background: "oklch(68% 0.15 70 / 0.12)",
                color: "oklch(68% 0.15 70)",
                border: "1px solid oklch(68% 0.15 70 / 0.3)",
              }}
            >
              {chosenType.replace("_", " ")}
            </div>
          )}
          {chosenStroke && (
            <div
              className="text-xs px-2 py-1 rounded-lg font-bold"
              style={{
                background: "oklch(70% 0.18 145 / 0.12)",
                color: "oklch(70% 0.18 145)",
                border: "1px solid oklch(70% 0.18 145 / 0.3)",
              }}
            >
              {chosenStroke}
            </div>
          )}
        </div>
      )}
      <AnimatePresence mode="wait">
        {step === "type" && (
          <motion.div
            key="type"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-3 gap-2"
          >
            {POINT_TYPES.map((pt) => (
              <button
                key={pt.type}
                type="button"
                disabled={isPending}
                onClick={() => selectType(pt.type)}
                className="rounded-xl py-4 flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
                style={{
                  background: "oklch(0.18 0.015 260)",
                  border: `1px solid ${pt.color}33`,
                }}
                data-ocid={`live-match.point_type.${pt.type}`}
              >
                <span className="text-2xl">{pt.emoji}</span>
                <span
                  className="text-[11px] font-display font-bold leading-tight text-center"
                  style={{ color: pt.color }}
                >
                  {pt.label}
                </span>
              </button>
            ))}
          </motion.div>
        )}
        {step === "stroke" && (
          <motion.div
            key="stroke"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-4 gap-2"
          >
            {STROKES.map((s) => (
              <button
                key={s.type}
                type="button"
                disabled={isPending}
                onClick={() => selectStroke(s.type)}
                className="rounded-xl py-4 flex flex-col items-center gap-1 active:scale-95 transition-transform"
                style={{
                  background: "oklch(0.18 0.015 260)",
                  border: "1px solid oklch(0.26 0.01 260)",
                }}
                data-ocid={`live-match.stroke.${s.type}`}
              >
                <span className="text-xl">{s.emoji}</span>
                <span className="text-[10px] font-display font-bold text-muted-foreground">
                  {s.label}
                </span>
              </button>
            ))}
          </motion.div>
        )}
        {step === "winner" && (
          <motion.div
            key="winner"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 gap-3"
          >
            <button
              type="button"
              disabled={isPending}
              onClick={() => selectWinner(MatchPointWinner.player)}
              className="rounded-2xl py-6 flex flex-col items-center gap-2 active:scale-95 transition-transform"
              style={{
                background:
                  "linear-gradient(135deg, oklch(68% 0.15 70 / 0.2), oklch(68% 0.15 70 / 0.08))",
                border: "2px solid oklch(68% 0.15 70 / 0.5)",
              }}
              data-ocid="live-match.winner_player_button"
            >
              <span className="text-2xl">🏆</span>
              <span
                className="font-display font-black text-sm"
                style={{ color: "oklch(68% 0.15 70)" }}
              >
                YOU
              </span>
              <span className="text-[10px] text-muted-foreground">
                won this point
              </span>
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => selectWinner(MatchPointWinner.opponent)}
              className="rounded-2xl py-6 flex flex-col items-center gap-2 active:scale-95 transition-transform"
              style={{
                background: "oklch(0.18 0.015 260)",
                border: "2px solid oklch(0.3 0.01 260)",
              }}
              data-ocid="live-match.winner_opponent_button"
            >
              <span className="text-2xl">😤</span>
              <span className="font-display font-black text-sm text-foreground">
                OPPONENT
              </span>
              <span className="text-[10px] text-muted-foreground">
                won this point
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── LobbyView ──────────────────────────────────────────────────────────
function LobbyView({
  sessions,
  onStart,
  onResume,
  isCreating,
}: {
  sessions: MatchSession[];
  onStart: () => void;
  onResume: (s: MatchSession) => void;
  isCreating: boolean;
}) {
  const active = sessions.filter((s) => s.status === "active");
  const completed = sessions
    .filter((s) => s.status === "completed")
    .slice(0, 5);

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="rounded-2xl p-6 text-center relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, oklch(18% 0.04 260), oklch(13% 0.02 260))",
          border: "1px solid oklch(68% 0.15 70 / 0.3)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% -20%, oklch(68% 0.15 70 / 0.15), transparent 65%)",
          }}
        />
        <div className="relative z-10 space-y-4">
          <div
            className="mx-auto w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
            style={{
              background: "oklch(68% 0.15 70 / 0.15)",
              border: "1px solid oklch(68% 0.15 70 / 0.3)",
            }}
          >
            ⚡
          </div>
          <div>
            <h2 className="font-display font-black text-xl text-foreground">
              Live Match Analysis
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Track every point in real-time — AI insights after each session
            </p>
          </div>
          <Button
            onClick={onStart}
            disabled={isCreating}
            className="w-full font-display font-bold rounded-xl h-14 text-base"
            style={{
              background:
                "linear-gradient(135deg, oklch(68% 0.15 70), oklch(72% 0.18 75))",
              color: "oklch(12% 0 0)",
            }}
            data-ocid="live-match.start_button"
          >
            {isCreating ? (
              <span className="flex items-center gap-2">
                <Clock size={16} className="animate-spin" /> Starting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Zap size={16} /> New Match Session
              </span>
            )}
          </Button>
        </div>
      </motion.div>

      {active.length > 0 && (
        <section data-ocid="live-match.active_sessions">
          <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">
            Resume Session
          </p>
          <div className="space-y-2">
            {active.map((s, i) => (
              <Card
                key={String(s.id)}
                className="flex items-center justify-between p-4 cursor-pointer"
                style={{
                  background: "oklch(0.15 0.01 260)",
                  border: "1px solid oklch(68% 0.15 70 / 0.25)",
                }}
                onClick={() => onResume(s)}
                data-ocid={`live-match.active_session.${i + 1}`}
              >
                <div>
                  <p className="font-display font-bold text-sm text-foreground">
                    Match #{String(s.id)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {String(s.currentScore.playerGames)}–
                    {String(s.currentScore.opponentGames)} games
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className="text-[10px] font-bold"
                    style={{
                      background: "oklch(68% 0.15 70 / 0.15)",
                      color: "oklch(68% 0.15 70)",
                      border: "1px solid oklch(68% 0.15 70 / 0.3)",
                    }}
                  >
                    LIVE
                  </Badge>
                  <ChevronRight size={14} className="text-muted-foreground" />
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section data-ocid="live-match.recent_sessions">
          <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">
            Recent Matches
          </p>
          <div className="space-y-2">
            {completed.map((s, i) => {
              const playerSets = s.sets.filter(
                (set) => set.winner === MatchPointWinner.player,
              ).length;
              const oppSets = s.sets.length - playerSets;
              return (
                <Card
                  key={String(s.id)}
                  className="flex items-center justify-between p-4"
                  style={{
                    background: "oklch(0.14 0.01 260)",
                    border: "1px solid oklch(0.22 0.01 260)",
                  }}
                  data-ocid={`live-match.completed_session.${i + 1}`}
                >
                  <div>
                    <p className="font-display font-bold text-sm text-foreground">
                      Match #{String(s.id)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.sets.length > 0
                        ? `${playerSets}–${oppSets} sets`
                        : "No sets logged"}
                    </p>
                  </div>
                  <div
                    className="text-xs font-display font-bold px-2 py-1 rounded-lg"
                    style={{
                      background:
                        s.winner === MatchPointWinner.player
                          ? "oklch(68% 0.15 70 / 0.12)"
                          : "oklch(62% 0.2 25 / 0.12)",
                      color:
                        s.winner === MatchPointWinner.player
                          ? "oklch(68% 0.15 70)"
                          : "oklch(62% 0.2 25)",
                    }}
                  >
                    {s.winner === MatchPointWinner.player
                      ? "WIN"
                      : s.winner
                        ? "LOSS"
                        : "END"}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {sessions.length === 0 && (
        <div
          className="rounded-2xl p-8 text-center"
          style={{
            background: "oklch(0.14 0.01 260)",
            border: "1px dashed oklch(0.28 0.01 260)",
          }}
          data-ocid="live-match.empty_state"
        >
          <p className="text-3xl mb-3">🎾</p>
          <p className="font-display font-bold text-sm text-foreground">
            No matches yet
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Start your first session to track points and get AI insights
          </p>
        </div>
      )}
    </div>
  );
}

// ── ActiveMatchView ────────────────────────────────────────────────────
function ActiveMatchView({
  session,
  localPoints,
  onLogPoint,
  onEndMatch,
  isLogging,
  isEnding,
}: {
  session: MatchSession;
  localPoints: PointEntry[];
  onLogPoint: (entry: PointEntry) => void;
  onEndMatch: (winner: MatchPointWinner) => void;
  isLogging: boolean;
  isEnding: boolean;
}) {
  const [showEndModal, setShowEndModal] = useState(false);

  return (
    <div className="space-y-4">
      <ScoreBoard session={session} />
      <PointLogger onLogPoint={onLogPoint} isPending={isLogging || isEnding} />
      <StatsPanel points={localPoints} />
      <Button
        variant="outline"
        onClick={() => setShowEndModal(true)}
        disabled={isEnding}
        className="w-full font-display font-bold rounded-xl h-12"
        style={{
          border: "1px solid oklch(62% 0.2 25 / 0.5)",
          color: "oklch(62% 0.2 25)",
          background: "oklch(62% 0.2 25 / 0.06)",
        }}
        data-ocid="live-match.end_match_button"
      >
        End Match
      </Button>

      <AnimatePresence>
        {showEndModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center"
            style={{ background: "oklch(0 0 0 / 0.7)" }}
            data-ocid="live-match.end_modal"
          >
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ type: "spring", damping: 25 }}
              className="w-full max-w-md rounded-t-3xl p-6 space-y-5"
              style={{
                background: "oklch(0.16 0.015 260)",
                border: "1px solid oklch(0.26 0.01 260)",
                borderBottom: "none",
              }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display font-black text-lg text-foreground">
                  End Match
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEndModal(false)}
                  className="text-muted-foreground text-xl w-8 h-8 flex items-center justify-center"
                  data-ocid="live-match.end_modal_close"
                >
                  ×
                </button>
              </div>
              <p className="text-sm text-muted-foreground">
                Who won the match?
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isEnding}
                  onClick={() => {
                    onEndMatch(MatchPointWinner.player);
                    setShowEndModal(false);
                  }}
                  className="rounded-2xl py-6 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(68% 0.15 70 / 0.2), oklch(68% 0.15 70 / 0.08))",
                    border: "2px solid oklch(68% 0.15 70 / 0.6)",
                  }}
                  data-ocid="live-match.end_winner_player"
                >
                  <Trophy size={24} style={{ color: "oklch(68% 0.15 70)" }} />
                  <span
                    className="font-display font-black text-sm"
                    style={{ color: "oklch(68% 0.15 70)" }}
                  >
                    I WON
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isEnding}
                  onClick={() => {
                    onEndMatch(MatchPointWinner.opponent);
                    setShowEndModal(false);
                  }}
                  className="rounded-2xl py-6 flex flex-col items-center gap-2 active:scale-95 transition-transform"
                  style={{
                    background: "oklch(0.18 0.015 260)",
                    border: "2px solid oklch(0.3 0.01 260)",
                  }}
                  data-ocid="live-match.end_winner_opponent"
                >
                  <span className="text-2xl">😔</span>
                  <span className="font-display font-black text-sm text-foreground">
                    OPPONENT
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── SummaryView ───────────────────────────────────────────────────────
function SummaryView({
  session,
  points,
  onNewMatch,
}: {
  session: MatchSession;
  points: PointEntry[];
  onNewMatch: () => void;
}) {
  const total = points.length;
  const playerPts = points.filter(
    (p) => p.winner === MatchPointWinner.player,
  ).length;
  const winRate = total > 0 ? Math.round((playerPts / total) * 100) : 0;
  const aces = points.filter((p) => p.pointType === MatchPointType.ace).length;
  const winners = points.filter(
    (p) => p.pointType === MatchPointType.winner,
  ).length;
  const unforced = points.filter(
    (p) => p.pointType === MatchPointType.unforced_error,
  ).length;
  const doubleFaults = points.filter(
    (p) => p.pointType === MatchPointType.double_fault,
  ).length;
  const insight = generateMatchInsight(points, session);
  const isWin = session.winner === MatchPointWinner.player;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
    >
      <div
        className="rounded-2xl p-6 text-center relative overflow-hidden"
        style={{
          background: isWin
            ? "linear-gradient(135deg, oklch(18% 0.05 80), oklch(14% 0.03 70))"
            : "linear-gradient(135deg, oklch(16% 0.04 260), oklch(13% 0.02 260))",
          border: `1px solid ${isWin ? "oklch(68% 0.15 70 / 0.5)" : "oklch(0.28 0.01 260)"}`,
        }}
        data-ocid="live-match.summary_banner"
      >
        <div
          className="absolute inset-0"
          style={{
            background: isWin
              ? "radial-gradient(ellipse at 50% -10%, oklch(68% 0.15 70 / 0.2), transparent 60%)"
              : "none",
          }}
        />
        <div className="relative z-10 space-y-2">
          <p className="text-4xl">{isWin ? "🏆" : "💪"}</p>
          <h2
            className="font-display font-black text-3xl"
            style={{
              color: isWin ? "oklch(68% 0.15 70)" : "oklch(0.75 0.01 260)",
            }}
          >
            {isWin ? "VICTORY" : session.winner ? "LOSS" : "MATCH ENDED"}
          </h2>
          <p className="text-sm text-muted-foreground">
            Match #{String(session.id)}
          </p>
        </div>
      </div>

      {session.sets.length > 0 && (
        <div
          className="rounded-2xl p-4"
          style={{
            background: "oklch(0.15 0.01 260)",
            border: "1px solid oklch(0.22 0.01 260)",
          }}
          data-ocid="live-match.summary_sets"
        >
          <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-3">
            Sets
          </p>
          <div className="space-y-2">
            {session.sets.map((set, i) => (
              <div
                key={`summary-set-${i}-${String(set.playerGames)}-${String(set.opponentGames)}`}
                className="flex items-center justify-between"
              >
                <span className="text-xs text-muted-foreground">
                  Set {i + 1}
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className="font-display font-black text-lg"
                    style={{
                      color:
                        set.winner === MatchPointWinner.player
                          ? "oklch(68% 0.15 70)"
                          : "oklch(0.55 0.005 260)",
                    }}
                  >
                    {String(set.playerGames)}
                  </span>
                  <span className="text-muted-foreground">–</span>
                  <span
                    className="font-display font-black text-lg"
                    style={{
                      color:
                        set.winner === MatchPointWinner.opponent
                          ? "oklch(62% 0.2 25)"
                          : "oklch(0.55 0.005 260)",
                    }}
                  >
                    {String(set.opponentGames)}
                  </span>
                  <CheckCircle2
                    size={14}
                    style={{
                      color:
                        set.winner === MatchPointWinner.player
                          ? "oklch(68% 0.15 70)"
                          : "oklch(0.35 0.005 260)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div
        className="grid grid-cols-2 gap-3"
        data-ocid="live-match.summary_stats"
      >
        {[
          {
            label: "Points Won",
            value: `${playerPts}/${total}`,
            sub: `${winRate}% rate`,
          },
          {
            label: "Aces",
            value: String(aces),
            sub: aces >= 3 ? "Lethal" : "",
          },
          {
            label: "Winners",
            value: String(winners),
            sub: winners >= 3 ? "Dominant" : "",
          },
          {
            label: "Double Faults",
            value: String(doubleFaults),
            sub: doubleFaults === 0 ? "Clean!" : "",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl p-4 text-center"
            style={{
              background: "oklch(0.15 0.01 260)",
              border: "1px solid oklch(0.22 0.01 260)",
            }}
          >
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p
              className="font-display font-black text-2xl mt-1"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              {stat.value}
            </p>
            {stat.sub && (
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {stat.sub}
              </p>
            )}
          </div>
        ))}
      </div>

      <div
        className="rounded-2xl p-5 space-y-3"
        style={{
          background:
            "linear-gradient(135deg, oklch(16% 0.035 80), oklch(14% 0.02 260))",
          border: "1px solid oklch(68% 0.15 70 / 0.3)",
        }}
        data-ocid="live-match.ai_insight"
      >
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
            style={{
              background: "oklch(68% 0.15 70 / 0.15)",
              border: "1px solid oklch(68% 0.15 70 / 0.3)",
            }}
          >
            🧠
          </div>
          <p
            className="font-display font-bold text-sm"
            style={{ color: "oklch(68% 0.15 70)" }}
          >
            AI Match Insight
          </p>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {insight}
        </p>
      </div>

      {unforced > 0 && (
        <div
          className="rounded-xl p-4 flex items-start gap-3"
          style={{
            background: "oklch(62% 0.2 25 / 0.07)",
            border: "1px solid oklch(62% 0.2 25 / 0.3)",
          }}
        >
          <span className="text-lg">⚠️</span>
          <div>
            <p
              className="font-display font-bold text-sm"
              style={{ color: "oklch(65% 0.18 40)" }}
            >
              {unforced} Unforced Error{unforced > 1 ? "s" : ""}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Focus on rally consistency — hit 1 more ball than your opponent
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 pb-6">
        <Button
          onClick={onNewMatch}
          className="font-display font-bold rounded-xl h-12"
          style={{
            background:
              "linear-gradient(135deg, oklch(68% 0.15 70), oklch(72% 0.18 75))",
            color: "oklch(12% 0 0)",
          }}
          data-ocid="live-match.summary_new_match_button"
        >
          <Zap size={14} className="mr-1" /> New Match
        </Button>
        <Button
          variant="outline"
          onClick={onNewMatch}
          className="font-display font-bold rounded-xl h-12"
          style={{
            border: "1px solid oklch(0.28 0.01 260)",
            color: "oklch(0.65 0.005 260)",
          }}
          data-ocid="live-match.summary_back_button"
        >
          Back to Lobby
        </Button>
      </div>
    </motion.div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function LiveMatchAnalysisPage() {
  const { data: sessions = [], refetch } = useListMyMatchSessions();
  const createSession = useCreateMatchSession();
  const addPoint = useAddMatchPoint();
  const endSession = useEndMatchSession();

  const [view, setView] = useState<View>("lobby");
  const [activeSession, setActiveSession] = useState<MatchSession | null>(null);
  const [localPoints, setLocalPoints] = useState<PointEntry[]>([]);

  async function handleStart() {
    const session = await createSession.mutateAsync({ matchNotes: "" });
    setActiveSession(session);
    setLocalPoints([]);
    setView("active");
  }

  function handleResume(session: MatchSession) {
    setActiveSession(session);
    setLocalPoints([]);
    setView("active");
  }

  async function handleLogPoint(entry: PointEntry) {
    if (!activeSession) return;
    const updated = await addPoint.mutateAsync({
      sessionId: activeSession.id,
      point: {
        stroke: entry.stroke,
        pointType: entry.pointType,
        winner: entry.winner,
        timestamp: BigInt(Date.now()),
      },
    });
    if (updated) setActiveSession(updated);
    setLocalPoints((prev) => [...prev, entry]);
  }

  async function handleEndMatch(winner: MatchPointWinner) {
    if (!activeSession) return;
    const updated = await endSession.mutateAsync({
      id: activeSession.id,
      winner,
    });
    if (updated) setActiveSession(updated);
    await refetch();
    setView("summary");
  }

  function handleNewMatch() {
    setActiveSession(null);
    setLocalPoints([]);
    setView("lobby");
  }

  return (
    <Layout>
      <div className="px-4 py-5 max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-5">
          {view !== "lobby" ? (
            <button
              type="button"
              onClick={() => {
                if (view === "summary") handleNewMatch();
                else setView("lobby");
              }}
              className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              data-ocid="live-match.back_button"
            >
              <ArrowLeft size={16} className="text-foreground" />
            </button>
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: "oklch(68% 0.15 70 / 0.12)",
                border: "1px solid oklch(68% 0.15 70 / 0.25)",
              }}
            >
              <Activity size={16} style={{ color: "oklch(68% 0.15 70)" }} />
            </div>
          )}
          <div className="flex-1">
            <h1 className="font-display font-black text-lg text-foreground leading-tight">
              {view === "lobby"
                ? "Live Match Analysis"
                : view === "active"
                  ? `Match #${String(activeSession?.id ?? "—")}`
                  : "Match Summary"}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {view === "lobby"
                ? "Real-time point tracking"
                : view === "active"
                  ? "Tap to log each point"
                  : "AI-powered post-match breakdown"}
            </p>
          </div>
          {view === "active" && (
            <Badge
              className="text-[10px] font-bold px-2 py-0.5 animate-pulse"
              style={{
                background: "oklch(68% 0.15 70 / 0.15)",
                color: "oklch(68% 0.15 70)",
                border: "1px solid oklch(68% 0.15 70 / 0.3)",
              }}
            >
              <Activity size={9} className="mr-1" />
              LIVE
            </Badge>
          )}
        </div>

        <AnimatePresence mode="wait">
          {view === "lobby" && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LobbyView
                sessions={sessions}
                onStart={handleStart}
                onResume={handleResume}
                isCreating={createSession.isPending}
              />
            </motion.div>
          )}
          {view === "active" && activeSession && (
            <motion.div
              key="active"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <ActiveMatchView
                session={activeSession}
                localPoints={localPoints}
                onLogPoint={handleLogPoint}
                onEndMatch={handleEndMatch}
                isLogging={addPoint.isPending}
                isEnding={endSession.isPending}
              />
            </motion.div>
          )}
          {view === "summary" && activeSession && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <SummaryView
                session={activeSession}
                points={localPoints}
                onNewMatch={handleNewMatch}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

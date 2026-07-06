import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import {
  useListMyTempoSnapshots,
  useRecordTempoSnapshot,
  useTempoStats,
} from "@/hooks/useBackend";
import type { TempoSnapshot, TempoZone } from "@/types";
import { Activity, BarChart3, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const GOLD = "oklch(68% 0.15 70)";
const GREEN = "oklch(0.72 0.12 140)";
const AMBER = "oklch(0.65 0.18 60)";
const RED = "oklch(0.48 0.2 20)";

function getZoneColor(zone: TempoZone | null): string {
  if (!zone) return GOLD;
  if ("optimal" in zone) return GREEN;
  if ("acceptable" in zone) return AMBER;
  return RED;
}

function getZoneLabel(zone: TempoZone): string {
  if ("optimal" in zone) return "OPTIMAL";
  if ("acceptable" in zone) return "ACCEPTABLE";
  return "NEEDS WORK";
}

function bpmToZone(bpm: number): TempoZone {
  if (bpm >= 120) return { optimal: null };
  if (bpm >= 80) return { acceptable: null };
  return { needs_work: null };
}

function getCoachingCue(zone: TempoZone, stroke: string): string {
  const s = stroke.toLowerCase();
  if ("optimal" in zone) {
    const cues = [
      `Excellent ${s} rhythm — maintain this cadence under pressure.`,
      `Pro-level ${s} tempo. Lock this in during competition.`,
      `Your ${s} swing speed is in the elite zone. Stay consistent.`,
    ];
    return cues[Math.floor(Math.random() * cues.length)];
  }
  if ("acceptable" in zone) {
    const cues = [
      `Good ${s} tempo — minor timing adjustments will push you to optimal.`,
      `${s.charAt(0).toUpperCase() + s.slice(1)} cadence is solid. Focus on loading phase consistency.`,
      `Close to optimal — tighten your ${s} preparation window.`,
    ];
    return cues[Math.floor(Math.random() * cues.length)];
  }
  const cues = [
    `Your ${s} tempo needs work — slow your backswing and accelerate through contact.`,
    `${s.charAt(0).toUpperCase() + s.slice(1)} timing is off. Practice mirror drills at 70% speed.`,
    `Focus on ${s} rhythm — film your shadow swings and count your beat.`,
  ];
  return cues[Math.floor(Math.random() * cues.length)];
}

// ─── Waveform Bars Component ─────────────────────────────────────────────────
const BAR_COUNT = 28;

const WAVEFORM_BARS = Array.from({ length: BAR_COUNT }, (_, i) => ({
  id: `waveform-bar-${i}`,
  seed: (i * 7 + 3) % 10,
  delay: i * 0.05,
}));

const SKELETON_BARS = Array.from(
  { length: BAR_COUNT },
  (_, i) => `skeleton-bar-${i}`,
);

function WaveformVisualizer({ snapshots }: { snapshots: TempoSnapshot[] }) {
  const zoneColor = useMemo(() => {
    if (snapshots.length === 0) return GOLD;
    const zoneCounts = { optimal: 0, acceptable: 0, needs_work: 0 };
    for (const s of snapshots) {
      if ("optimal" in s.tempoZone) zoneCounts.optimal++;
      else if ("acceptable" in s.tempoZone) zoneCounts.acceptable++;
      else zoneCounts.needs_work++;
    }
    const max = Math.max(...Object.values(zoneCounts));
    if (zoneCounts.optimal === max) return GREEN;
    if (zoneCounts.acceptable === max) return AMBER;
    return RED;
  }, [snapshots]);

  return (
    <div className="relative w-full">
      {/* Waveform bars */}
      <div
        className="flex items-end justify-center gap-[3px] w-full"
        style={{ height: 88 }}
        aria-label="Swing tempo waveform visualizer"
      >
        {WAVEFORM_BARS.map((bar) => (
          <div
            key={bar.id}
            className="rounded-sm flex-1"
            style={{
              height: `${20 + bar.seed * 6}%`,
              background: `linear-gradient(to top, ${zoneColor}, ${zoneColor}88)`,
              animation: `waveform-bar ${0.8 + (bar.seed % 5) * 0.18}s ease-in-out infinite alternate`,
              animationDelay: `${bar.delay % 1}s`,
              minWidth: 6,
              maxWidth: 14,
              boxShadow: `0 0 6px ${zoneColor}55`,
            }}
          />
        ))}
      </div>

      {/* Zone legend below waveform */}
      <div
        className="flex items-center justify-center gap-4 mt-4"
        style={{ color: "oklch(0.55 0.005 260)" }}
      >
        {["SERVE", "FOREHAND", "BACKHAND"].map((label, idx) => (
          <span key={label} className="flex items-center gap-2">
            {idx > 0 && (
              <span
                className="w-px h-3 inline-block"
                style={{ background: `${GOLD}50` }}
              />
            )}
            <span
              className="text-[10px] font-bold tracking-widest font-mono"
              style={{ color: "oklch(0.5 0.008 260)" }}
            >
              {label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Consistency Ring ─────────────────────────────────────────────────────────
function ConsistencyRing({ value }: { value: number }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;
  return (
    <svg
      width={60}
      height={60}
      viewBox="0 0 60 60"
      role="img"
      aria-label="Consistency ring indicator"
    >
      <circle
        cx={30}
        cy={30}
        r={r}
        fill="none"
        stroke="oklch(0.22 0 0)"
        strokeWidth={5}
      />
      <circle
        cx={30}
        cy={30}
        r={r}
        fill="none"
        stroke={GOLD}
        strokeWidth={5}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 30 30)"
        style={{ filter: `drop-shadow(0 0 4px ${GOLD}80)` }}
      />
      <text
        x={30}
        y={35}
        textAnchor="middle"
        fill={GOLD}
        fontSize={11}
        fontWeight={700}
        fontFamily="'Geist Mono', monospace"
      >
        {value}
      </text>
    </svg>
  );
}

// ─── Session Row ──────────────────────────────────────────────────────────────
function SessionRow({ snap, index }: { snap: TempoSnapshot; index: number }) {
  const zoneColor = getZoneColor(snap.tempoZone);
  const zoneLabel = getZoneLabel(snap.tempoZone);
  const date = new Date(Number(snap.sessionDate) / 1_000_000);
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="rounded-xl p-3 flex flex-col gap-2"
      style={{
        background: "oklch(0.16 0.005 260)",
        border: "1px solid oklch(0.22 0.01 260)",
        borderLeft: `3px solid ${zoneColor}`,
      }}
      data-ocid={`tempo.session.item.${index + 1}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest"
            style={{
              background: `${GOLD}18`,
              color: GOLD,
              border: `1px solid ${GOLD}35`,
            }}
          >
            {snap.strokeType}
          </span>
          <span
            className="text-[10px]"
            style={{ color: "oklch(0.45 0.005 260)" }}
          >
            {dateStr}
          </span>
        </div>
        <span
          className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest"
          style={{
            background: `${zoneColor}18`,
            color: zoneColor,
            border: `1px solid ${zoneColor}35`,
          }}
        >
          {zoneLabel}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <span
          className="font-mono font-bold text-2xl"
          style={{ color: GOLD, letterSpacing: "-0.03em" }}
        >
          {snap.bpm}
          <span
            className="text-[10px] font-normal ml-1"
            style={{ color: "oklch(0.5 0.01 260)" }}
          >
            BPM
          </span>
        </span>
        <div className="flex-1">
          <div
            className="h-1.5 rounded-full"
            style={{ background: "oklch(0.22 0 0)" }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${snap.consistencyScore}%`,
                background: `linear-gradient(to right, ${zoneColor}88, ${zoneColor})`,
                boxShadow: `0 0 6px ${zoneColor}55`,
              }}
            />
          </div>
          <div className="flex justify-between mt-0.5">
            <span className="text-[9px]" style={{ color: "oklch(0.4 0 0)" }}>
              Consistency
            </span>
            <span className="text-[9px] font-mono" style={{ color: zoneColor }}>
              {snap.consistencyScore}/100
            </span>
          </div>
        </div>
      </div>

      <p
        className="text-[10px] italic"
        style={{ color: "oklch(0.5 0.01 260)" }}
      >
        &ldquo;{snap.coachingCue}&rdquo;
      </p>
    </motion.div>
  );
}

// ─── Record Session Form ──────────────────────────────────────────────────────
const STROKE_TYPES = ["Serve", "Forehand", "Backhand", "Volley", "Smash"];

function RecordSessionForm({ onClose }: { onClose: () => void }) {
  const [stroke, setStroke] = useState("Forehand");
  const [bpm, setBpm] = useState(110);
  const [consistency, setConsistency] = useState(75);
  const record = useRecordTempoSnapshot();

  const zone = bpmToZone(bpm);
  const cue = getCoachingCue(zone, stroke);
  const zoneColor = getZoneColor(zone);

  const handleSubmit = () => {
    record.mutate(
      {
        id: `snap-${Date.now()}`,
        strokeType: stroke,
        bpm,
        consistencyScore: consistency,
        tempoZone: zone,
        coachingCue: cue,
        sessionDate: BigInt(Date.now() * 1_000_000),
        createdAt: BigInt(Date.now() * 1_000_000),
      },
      {
        onSuccess: () => {
          toast.success("Session recorded!", { description: cue });
          onClose();
        },
        onError: () => toast.error("Failed to record session"),
      },
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      className="rounded-2xl p-4 flex flex-col gap-4"
      style={{
        background: "oklch(0.16 0.005 260)",
        border: `1px solid ${GOLD}30`,
      }}
    >
      {/* Stroke type */}
      <div>
        <span
          className="text-[10px] font-bold tracking-widest uppercase mb-2 block"
          style={{ color: "oklch(0.5 0.01 260)" }}
        >
          Stroke Type
        </span>
        <div className="flex flex-wrap gap-2">
          {STROKE_TYPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStroke(s)}
              data-ocid={`tempo.stroke_type.${s.toLowerCase()}`}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
              style={{
                background: stroke === s ? `${GOLD}20` : "oklch(0.2 0 0)",
                color: stroke === s ? GOLD : "oklch(0.5 0.005 260)",
                border: `1px solid ${stroke === s ? `${GOLD}50` : "oklch(0.26 0.01 260)"}`,
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* BPM slider */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <span
            className="text-[10px] font-bold tracking-widest uppercase"
            style={{ color: "oklch(0.5 0.01 260)" }}
          >
            Swing BPM
          </span>
          <span
            className="font-mono font-bold text-sm"
            style={{ color: zoneColor }}
          >
            {bpm} BPM
          </span>
        </div>
        <input
          type="range"
          min={60}
          max={200}
          value={bpm}
          onChange={(e) => setBpm(Number(e.target.value))}
          data-ocid="tempo.bpm_slider"
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: zoneColor }}
        />
        <div
          className="flex justify-between text-[9px] font-mono mt-1"
          style={{ color: "oklch(0.38 0 0)" }}
        >
          <span>60</span>
          <span>130</span>
          <span>200</span>
        </div>
      </div>

      {/* Consistency slider */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <span
            className="text-[10px] font-bold tracking-widest uppercase"
            style={{ color: "oklch(0.5 0.01 260)" }}
          >
            Consistency
          </span>
          <span className="font-mono font-bold text-sm" style={{ color: GOLD }}>
            {consistency}/100
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={consistency}
          onChange={(e) => setConsistency(Number(e.target.value))}
          data-ocid="tempo.consistency_slider"
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{ accentColor: GOLD }}
        />
      </div>

      {/* Auto zone preview */}
      <div
        className="rounded-xl p-3 flex items-center gap-3"
        style={{
          background: `${zoneColor}10`,
          border: `1px solid ${zoneColor}30`,
        }}
      >
        <div
          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ background: zoneColor, boxShadow: `0 0 8px ${zoneColor}` }}
        />
        <div>
          <p
            className="text-[9px] font-bold uppercase tracking-widest"
            style={{ color: zoneColor }}
          >
            Zone: {getZoneLabel(zone)}
          </p>
          <p
            className="text-[10px] italic mt-0.5"
            style={{ color: "oklch(0.5 0.01 260)" }}
          >
            &ldquo;{cue}&rdquo;
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          data-ocid="tempo.cancel_button"
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={handleSubmit}
          disabled={record.isPending}
          data-ocid="tempo.submit_button"
          className="flex-1 font-bold"
          style={{ background: GOLD, color: "oklch(0.1 0 0)" }}
        >
          {record.isPending ? "Saving…" : "Record Session"}
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Share Card ───────────────────────────────────────────────────────────────
function ShareCard({
  stats,
  snapshots,
}: {
  stats: {
    streak: number;
    consistency: number;
    bestBpm: number;
    sessions: number;
  };
  snapshots: TempoSnapshot[];
}) {
  const topZone = useMemo(() => {
    if (snapshots.length === 0) return "—";
    const counts = { optimal: 0, acceptable: 0, needs_work: 0 };
    for (const s of snapshots) {
      if ("optimal" in s.tempoZone) counts.optimal++;
      else if ("acceptable" in s.tempoZone) counts.acceptable++;
      else counts.needs_work++;
    }
    if (
      counts.optimal >= counts.acceptable &&
      counts.optimal >= counts.needs_work
    )
      return "OPTIMAL";
    if (counts.acceptable >= counts.needs_work) return "ACCEPTABLE";
    return "NEEDS WORK";
  }, [snapshots]);

  return (
    <div
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{
        background: "oklch(0.14 0.008 70)",
        border: `1px solid ${GOLD}40`,
        boxShadow: `0 0 40px ${GOLD}15`,
      }}
      data-ocid="tempo.share_card"
    >
      {/* Shimmer overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(105deg, transparent 40%, ${GOLD}08 50%, transparent 60%)`,
          animation: "shimmer 3s ease-in-out infinite",
        }}
      />

      <p
        className="text-[9px] font-bold tracking-[0.25em] uppercase mb-4"
        style={{ color: `${GOLD}90` }}
      >
        YOUR RHYTHM PROFILE
      </p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          {
            label: "Consistency",
            value: `${stats.consistency}/100`,
            icon: "💯",
          },
          { label: "Best BPM", value: String(stats.bestBpm), icon: "⚡" },
          { label: "Streak", value: `${stats.streak}d`, icon: "🔥" },
          { label: "Top Zone", value: topZone, icon: "🎯" },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl p-2.5"
            style={{ background: "oklch(0.12 0 0 / 0.6)" }}
          >
            <p className="text-lg">{item.icon}</p>
            <p
              className="font-mono font-bold text-sm mt-1"
              style={{ color: GOLD }}
            >
              {item.value}
            </p>
            <p
              className="text-[9px] uppercase tracking-wide mt-0.5"
              style={{ color: "oklch(0.45 0.01 260)" }}
            >
              {item.label}
            </p>
          </div>
        ))}
      </div>

      <Button
        type="button"
        size="sm"
        className="w-full font-bold text-xs tracking-widest uppercase"
        style={{
          background: `${GOLD}20`,
          color: GOLD,
          border: `1px solid ${GOLD}40`,
        }}
        data-ocid="tempo.share_button"
      >
        ↗ SHARE
      </Button>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TempoAnalyzerPage() {
  const [showForm, setShowForm] = useState(false);
  const { data: snapshots = [], isLoading: snapsLoading } =
    useListMyTempoSnapshots();
  const { data: statsRaw, isLoading: statsLoading } = useTempoStats();

  const stats = {
    streak: statsRaw ? Number(statsRaw.currentStreakDays) : 0,
    consistency: statsRaw ? Number(statsRaw.avgConsistencyScore) : 0,
    bestBpm: statsRaw ? Number(statsRaw.bestBpm) : 0,
    sessions: statsRaw ? Number(statsRaw.totalSessions) : 0,
  };

  const isLoading = snapsLoading || statsLoading;

  return (
    <Layout>
      <div className="flex flex-col gap-0 pb-6">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="px-5 pt-6 pb-5"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.14 0.01 70 / 0.6) 0%, transparent 100%)",
          }}
        >
          <p
            className="text-[9px] font-bold tracking-[0.3em] uppercase font-mono mb-1"
            style={{ color: GOLD }}
          >
            WAVEFORM ANALYSIS
          </p>
          <h1
            className="font-display font-black text-4xl tracking-tight uppercase leading-none"
            style={{ color: "oklch(0.97 0.005 70)" }}
          >
            SWING
          </h1>
          <h1
            className="font-display font-black text-4xl tracking-tight uppercase leading-none"
            style={{ color: GOLD }}
          >
            TEMPO
          </h1>
          <p className="text-sm mt-2" style={{ color: "oklch(0.55 0.01 260)" }}>
            Your rhythm. Your edge.
          </p>
        </motion.div>

        {/* ── Animated Waveform ── */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.85 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.1 }}
          className="mx-5 rounded-2xl p-4 mb-5"
          style={{
            background: "oklch(0.15 0.008 260)",
            border: "1px solid oklch(0.24 0.01 260)",
          }}
          data-ocid="tempo.waveform_section"
        >
          {isLoading ? (
            <div
              className="flex items-end justify-center gap-[3px] w-full"
              style={{ height: 88 }}
            >
              {SKELETON_BARS.map((barId) => (
                <div
                  key={barId}
                  className="rounded-sm flex-1 animate-pulse"
                  style={{
                    height: "30%",
                    background: "oklch(0.22 0 0)",
                    minWidth: 6,
                    maxWidth: 14,
                  }}
                />
              ))}
            </div>
          ) : (
            <WaveformVisualizer snapshots={snapshots} />
          )}
        </motion.div>

        {/* ── Stats Grid ── */}
        <div className="px-5 mb-5">
          <div className="grid grid-cols-2 gap-3">
            {/* Streak */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                background: "oklch(0.16 0.005 260)",
                border: "1px solid oklch(0.22 0.01 260)",
              }}
              data-ocid="tempo.streak_card"
            >
              <Zap
                size={20}
                style={{ color: GOLD, filter: `drop-shadow(0 0 6px ${GOLD})` }}
              />
              <div>
                <p
                  className="font-mono font-black text-2xl"
                  style={{ color: GOLD }}
                >
                  {stats.streak}
                </p>
                <p
                  className="text-[9px] font-bold uppercase tracking-widest"
                  style={{ color: "oklch(0.45 0.01 260)" }}
                >
                  STREAK
                </p>
              </div>
            </motion.div>

            {/* Consistency */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                background: "oklch(0.16 0.005 260)",
                border: "1px solid oklch(0.22 0.01 260)",
              }}
              data-ocid="tempo.consistency_card"
            >
              <ConsistencyRing value={stats.consistency} />
              <div>
                <p
                  className="text-[9px] font-bold uppercase tracking-widest"
                  style={{ color: "oklch(0.45 0.01 260)" }}
                >
                  CONSISTENCY
                </p>
                <p
                  className="text-[9px] mt-0.5"
                  style={{ color: "oklch(0.35 0 0)" }}
                >
                  out of 100
                </p>
              </div>
            </motion.div>

            {/* Best BPM */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-2xl p-4"
              style={{
                background: "oklch(0.16 0.005 260)",
                border: "1px solid oklch(0.22 0.01 260)",
              }}
              data-ocid="tempo.best_bpm_card"
            >
              <p
                className="text-[9px] font-bold uppercase tracking-widest mb-1"
                style={{ color: "oklch(0.45 0.01 260)" }}
              >
                BEST BPM
              </p>
              <p
                className="font-mono font-black text-3xl leading-none"
                style={{ color: GOLD }}
              >
                {stats.bestBpm || "—"}
              </p>
              <p
                className="text-[9px] font-mono mt-1"
                style={{ color: "oklch(0.35 0 0)" }}
              >
                beats/min
              </p>
            </motion.div>

            {/* Sessions */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl p-4 flex items-center gap-3"
              style={{
                background: "oklch(0.16 0.005 260)",
                border: "1px solid oklch(0.22 0.01 260)",
              }}
              data-ocid="tempo.sessions_card"
            >
              <Activity size={20} style={{ color: GOLD }} />
              <div>
                <p
                  className="font-mono font-black text-2xl"
                  style={{ color: GOLD }}
                >
                  {stats.sessions}
                </p>
                <p
                  className="text-[9px] font-bold uppercase tracking-widest"
                  style={{ color: "oklch(0.45 0.01 260)" }}
                >
                  SESSIONS
                </p>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ── Tempo Zones ── */}
        <div className="px-5 mb-5">
          <p
            className="text-[9px] font-bold tracking-[0.25em] uppercase mb-3"
            style={{ color: "oklch(0.4 0.01 260)" }}
          >
            TEMPO ZONES
          </p>
          <div className="flex flex-col gap-2.5">
            {(
              [
                {
                  zone: "optimal" as const,
                  color: GREEN,
                  label: "OPTIMAL ZONE",
                  bpm: "120–160 BPM",
                  cue: "Keep this rhythm — this is your competitive sweet spot.",
                  tip: "Maintain explosive load-and-drive cadence.",
                },
                {
                  zone: "acceptable" as const,
                  color: AMBER,
                  label: "ACCEPTABLE ZONE",
                  bpm: "80–119 BPM",
                  cue: "Minor adjustments needed — sharpen your preparation.",
                  tip: "Work on forward swing acceleration timing.",
                },
                {
                  zone: "needs_work" as const,
                  color: RED,
                  label: "NEEDS WORK",
                  bpm: "<80 BPM",
                  cue: "Focus here — your timing is holding you back.",
                  tip: "Shadow drills at 70% pace, count your swing beat.",
                },
              ] as const
            ).map(({ color, label, bpm, cue, tip }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.08 }}
                className="rounded-xl p-3.5"
                style={{
                  background: `${color}08`,
                  borderLeft: `3px solid ${color}`,
                  border: `1px solid ${color}25`,
                  borderLeftWidth: 3,
                }}
                data-ocid={`tempo.zone_card.${i + 1}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="text-[9px] font-black uppercase tracking-widest"
                    style={{ color }}
                  >
                    {label}
                  </span>
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color }}
                  >
                    {bpm}
                  </span>
                </div>
                <p
                  className="text-[10px] italic mb-1"
                  style={{ color: "oklch(0.55 0.01 260)" }}
                >
                  {cue}
                </p>
                <p
                  className="text-[9px]"
                  style={{ color: "oklch(0.42 0.01 260)" }}
                >
                  💡 {tip}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* ── Session History ── */}
        <div className="px-5 mb-5">
          <div className="flex items-center justify-between mb-3">
            <p
              className="text-[9px] font-bold tracking-[0.25em] uppercase"
              style={{ color: "oklch(0.4 0.01 260)" }}
            >
              SESSION HISTORY
            </p>
            <BarChart3 size={14} style={{ color: "oklch(0.35 0.01 260)" }} />
          </div>

          {snapsLoading ? (
            <div
              className="flex flex-col gap-2.5"
              data-ocid="tempo.loading_state"
            >
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-xl animate-pulse"
                  style={{ background: "oklch(0.16 0 0)" }}
                />
              ))}
            </div>
          ) : snapshots.length === 0 ? (
            <div
              className="rounded-2xl p-8 flex flex-col items-center gap-3 text-center"
              style={{
                background: "oklch(0.14 0.005 260)",
                border: "1px dashed oklch(0.26 0.01 260)",
              }}
              data-ocid="tempo.empty_state"
            >
              <span className="text-4xl">🎾</span>
              <p
                className="text-sm font-bold"
                style={{ color: "oklch(0.55 0.01 260)" }}
              >
                No sessions yet
              </p>
              <p className="text-xs" style={{ color: "oklch(0.38 0.01 260)" }}>
                Record your first swing tempo below
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {snapshots.slice(0, 10).map((snap, i) => (
                <SessionRow key={snap.id} snap={snap} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* ── Record Session ── */}
        <div className="px-5 mb-5">
          <AnimatePresence>
            {!showForm ? (
              <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="w-full h-12 font-black text-sm tracking-widest uppercase"
                  style={{ background: GOLD, color: "oklch(0.1 0 0)" }}
                  data-ocid="tempo.record_session_button"
                >
                  + Record Session
                </Button>
              </motion.div>
            ) : (
              <RecordSessionForm onClose={() => setShowForm(false)} />
            )}
          </AnimatePresence>
        </div>

        {/* ── Share Card ── */}
        <div className="px-5">
          <ShareCard stats={stats} snapshots={snapshots} />
        </div>
      </div>
    </Layout>
  );
}

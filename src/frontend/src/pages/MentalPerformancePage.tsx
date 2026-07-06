import { Layout } from "@/components/Layout";
import {
  useListMyMentalSessions,
  useMyLatestMentalScore,
  useSaveMentalSession,
} from "@/hooks/useBackend";
import type { BreathingExercise, MentalSession } from "@/types";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const GOLD = "oklch(68% 0.15 70)";
const CARD_BG = "oklch(0.14 0.01 260)";
const CARD_BORDER = "oklch(0.22 0.01 260)";

// ─── Confidence score config ───────────────────────────────────────────────

const CONFIDENCE_EMOJIS: Record<number, string> = {
  1: "😔",
  2: "😟",
  3: "😕",
  4: "🙁",
  5: "😐",
  6: "🙂",
  7: "😊",
  8: "😄",
  9: "🔥",
  10: "🔥",
};

const CONFIDENCE_LABELS: Record<number, string> = {
  1: "Really low",
  2: "Struggling",
  3: "Below par",
  4: "Not great",
  5: "Neutral",
  6: "Decent",
  7: "Feeling good",
  8: "Strong",
  9: "On fire",
  10: "Unstoppable",
};

// ─── Breathing exercise config ─────────────────────────────────────────────

interface BreathingConfig {
  key: BreathingExercise;
  label: string;
  emoji: string;
  description: string;
  color: string;
  steps: Array<{ name: string; seconds: number }>;
}

const BREATHING_EXERCISES: BreathingConfig[] = [
  {
    key: "FourSevenEight",
    label: "4-7-8 Breathing",
    emoji: "🫁",
    description: "Calm nerves, reduce anxiety before big matches",
    color: "oklch(65% 0.18 280)",
    steps: [
      { name: "Inhale", seconds: 4 },
      { name: "Hold", seconds: 7 },
      { name: "Exhale", seconds: 8 },
    ],
  },
  {
    key: "BoxBreathing",
    label: "Box Breathing",
    emoji: "⬜",
    description: "Elite focus, used by Navy SEALs and pro athletes",
    color: "oklch(68% 0.15 170)",
    steps: [
      { name: "Inhale", seconds: 4 },
      { name: "Hold", seconds: 4 },
      { name: "Exhale", seconds: 4 },
      { name: "Hold", seconds: 4 },
    ],
  },
  {
    key: "BellyBreathing",
    label: "Belly Breathing",
    emoji: "🌊",
    description: "Deep relaxation and recovery after intense play",
    color: GOLD,
    steps: [
      { name: "Inhale deep", seconds: 5 },
      { name: "Hold", seconds: 2 },
      { name: "Exhale slow", seconds: 6 },
    ],
  },
];

// ─── Breathing Visualizer ─────────────────────────────────────────────────

function BreathingVisualizer({
  config,
  onComplete,
}: {
  config: BreathingConfig;
  onComplete: (durationSeconds: number) => void;
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [countdown, setCountdown] = useState(config.steps[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [active, setActive] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalSecondsRef = useRef(0);

  const currentStep = config.steps[stepIdx];
  const isInhale = currentStep.name.toLowerCase().includes("inhale");
  const isHold = currentStep.name.toLowerCase().includes("hold");

  const circleScale = isHold ? 1.15 : isInhale ? 1.3 : 0.85;
  const progress = 1 - countdown / currentStep.seconds;

  useEffect(() => {
    if (!active) return;
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // advance step
          setStepIdx((si) => {
            const next = (si + 1) % config.steps.length;
            if (next === 0) setCycles((c) => c + 1);
            setCountdown(config.steps[next].seconds);
            return next;
          });
          totalSecondsRef.current += 1;
          setTotalSeconds(totalSecondsRef.current);
          return currentStep.seconds;
        }
        totalSecondsRef.current += 1;
        setTotalSeconds(totalSecondsRef.current);
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [active, config.steps, currentStep.seconds]);

  function handleStop() {
    setActive(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    onComplete(totalSecondsRef.current);
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {/* Circle */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 200, height: 200 }}
      >
        {/* Outer ring */}
        <svg
          className="absolute inset-0"
          width="200"
          height="200"
          viewBox="0 0 200 200"
          aria-label="Breathing exercise animation"
        >
          <title>Breathing exercise animation</title>
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={CARD_BORDER}
            strokeWidth="4"
          />
          <motion.circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={config.color}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 90}`}
            animate={{
              strokeDashoffset:
                2 * Math.PI * 90 * (1 - (active ? progress : 0)),
            }}
            transition={{ duration: 0.9, ease: "linear" }}
            style={{ rotate: "-90deg", transformOrigin: "center" }}
          />
        </svg>
        {/* Pulsing inner circle */}
        <motion.div
          className="rounded-full flex flex-col items-center justify-center"
          animate={{ scale: active ? circleScale : 1 }}
          transition={{
            duration: currentStep.seconds * 0.9,
            ease: isInhale ? "easeIn" : isHold ? "linear" : "easeOut",
          }}
          style={{
            width: 120,
            height: 120,
            background: `${config.color}18`,
            border: `2px solid ${config.color}50`,
            boxShadow: active
              ? `0 0 40px ${config.color}30, 0 0 80px ${config.color}10`
              : "none",
          }}
        >
          <span className="text-2xl">{config.emoji}</span>
        </motion.div>
      </div>

      {/* Step label + countdown */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${stepIdx}-${active}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="text-center"
        >
          <p
            className="text-2xl font-display font-black tracking-tight"
            style={{ color: config.color }}
          >
            {active ? currentStep.name : "Ready"}
          </p>
          {active && (
            <p
              className="text-4xl font-display font-black mt-1"
              style={{ color: "oklch(0.85 0 0)" }}
            >
              {countdown}s
            </p>
          )}
          {active && (
            <p
              className="text-xs mt-1 font-semibold"
              style={{ color: "oklch(0.45 0.005 260)" }}
            >
              Cycle {cycles + 1}
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex gap-3">
        {!active ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setActive(true)}
            className="px-8 py-3 rounded-xl font-display font-bold text-sm"
            style={{
              background: `linear-gradient(135deg, ${config.color}, ${config.color}cc)`,
              color: "oklch(0.1 0 0)",
              boxShadow: `0 4px 24px ${config.color}40`,
            }}
            data-ocid="breathing.start_button"
          >
            Start Session
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleStop}
            className="px-8 py-3 rounded-xl font-display font-bold text-sm border"
            style={{
              borderColor: CARD_BORDER,
              color: "oklch(0.7 0.005 260)",
              background: CARD_BG,
            }}
            data-ocid="breathing.stop_button"
          >
            Finish ({Math.floor(totalSeconds / 60)}:
            {String(totalSeconds % 60).padStart(2, "0")})
          </motion.button>
        )}
      </div>
    </div>
  );
}

// ─── Confidence Logger ─────────────────────────────────────────────────────

function ConfidenceLogger() {
  const [score, setScore] = useState(7);
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const saveMutation = useSaveMentalSession();

  function handleSubmit() {
    saveMutation.mutate(
      {
        confidenceScore: score,
        breathingExercise: "BellyBreathing",
        notes: notes || undefined,
        durationSeconds: 0,
      },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast.success("Mental session logged!");
          setTimeout(() => setSubmitted(false), 3000);
          setNotes("");
        },
        onError: () => toast.error("Failed to save session"),
      },
    );
  }

  return (
    <div className="space-y-5">
      {/* Score selector */}
      <div className="flex flex-col items-center gap-3">
        <motion.div
          key={score}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl"
        >
          {CONFIDENCE_EMOJIS[score]}
        </motion.div>
        <div className="text-center">
          <p
            className="text-3xl font-display font-black"
            style={{ color: GOLD }}
          >
            {score}
            <span
              className="text-lg"
              style={{ color: "oklch(0.45 0.005 260)" }}
            >
              /10
            </span>
          </p>
          <p
            className="text-sm font-semibold mt-0.5"
            style={{ color: "oklch(0.6 0.01 260)" }}
          >
            {CONFIDENCE_LABELS[score]}
          </p>
        </div>
      </div>

      {/* Slider */}
      <div className="px-2">
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={score}
          onChange={(e) => setScore(Number(e.target.value))}
          className="w-full accent-primary h-2 rounded-full cursor-pointer"
          data-ocid="confidence.score_input"
        />
        <div
          className="flex justify-between text-[10px] mt-1 px-0.5"
          style={{ color: "oklch(0.4 0.005 260)" }}
        >
          <span>1</span>
          <span>5</span>
          <span>10</span>
        </div>
      </div>

      {/* Notes */}
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add notes (optional) — mindset, match context, how you're feeling..."
        rows={3}
        className="w-full rounded-xl px-4 py-3 text-sm resize-none outline-none transition-smooth"
        style={{
          background: "oklch(0.11 0.01 260)",
          border: "1px solid oklch(0.22 0.01 260)",
          color: "oklch(0.85 0 0)",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = `${GOLD}60`;
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "oklch(0.22 0.01 260)";
        }}
        data-ocid="confidence.notes_textarea"
      />

      {/* Submit */}
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center gap-2 py-3 rounded-xl"
            style={{
              background: "oklch(68% 0.18 145 / 0.15)",
              border: "1px solid oklch(68% 0.18 145 / 0.3)",
            }}
            data-ocid="confidence.success_state"
          >
            <span>✅</span>
            <span
              className="text-sm font-bold"
              style={{ color: "oklch(68% 0.18 145)" }}
            >
              Confidence logged!
            </span>
          </motion.div>
        ) : (
          <motion.button
            key="btn"
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleSubmit}
            disabled={saveMutation.isPending}
            className="w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wide"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
              color: "oklch(0.1 0 0)",
              boxShadow: `0 4px 24px ${GOLD}40`,
              opacity: saveMutation.isPending ? 0.7 : 1,
            }}
            data-ocid="confidence.submit_button"
          >
            {saveMutation.isPending ? "Logging..." : "Log Confidence Score"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Score Ring (mini) ─────────────────────────────────────────────────────

function MiniScoreRing({ score, size = 44 }: { score: number; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (score / 10) * circ;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-label="Confidence score ring"
    >
      <title>Confidence score ring</title>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={CARD_BORDER}
        strokeWidth="3"
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={GOLD}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - fill }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ rotate: "-90deg", transformOrigin: "center" }}
      />
      <text
        x={size / 2}
        y={size / 2 + 4}
        textAnchor="middle"
        fontSize="10"
        fontWeight="700"
        fill={GOLD}
        fontFamily="inherit"
      >
        {score}
      </text>
    </svg>
  );
}

// ─── Session history ───────────────────────────────────────────────────────

const EXERCISE_LABELS: Record<BreathingExercise, string> = {
  FourSevenEight: "4-7-8",
  BoxBreathing: "Box",
  BellyBreathing: "Belly",
};

function SessionHistory({ sessions }: { sessions: MentalSession[] }) {
  if (!sessions.length) {
    return (
      <div
        className="flex flex-col items-center gap-3 py-10 rounded-2xl"
        style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
        data-ocid="mental.history.empty_state"
      >
        <span className="text-4xl">🧠</span>
        <p
          className="text-sm font-semibold"
          style={{ color: "oklch(0.45 0.005 260)" }}
        >
          No sessions yet
        </p>
        <p className="text-xs" style={{ color: "oklch(0.35 0.005 260)" }}>
          Log your first confidence score above
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map((s, i) => {
        const date = new Date(Number(s.date) / 1_000_000);
        const dateStr = date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "2-digit",
        });
        return (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl"
            style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
            data-ocid={`mental.history.item.${i + 1}`}
          >
            <MiniScoreRing score={s.confidenceScore} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="text-sm font-bold truncate"
                  style={{ color: "oklch(0.85 0 0)" }}
                >
                  {CONFIDENCE_LABELS[s.confidenceScore] ??
                    `${s.confidenceScore}/10`}
                </span>
                <span
                  className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    background: `${GOLD}18`,
                    color: GOLD,
                    border: `1px solid ${GOLD}30`,
                  }}
                >
                  {EXERCISE_LABELS[s.breathingExercise]}
                </span>
              </div>
              {s.notes && (
                <p
                  className="text-xs mt-0.5 truncate"
                  style={{ color: "oklch(0.5 0.005 260)" }}
                >
                  {s.notes}
                </p>
              )}
              <p
                className="text-[10px] mt-0.5"
                style={{ color: "oklch(0.38 0.005 260)" }}
              >
                {dateStr} · {Math.ceil(s.durationSeconds / 60)} min
              </p>
            </div>
            <span className="text-xl flex-shrink-0">
              {CONFIDENCE_EMOJIS[s.confidenceScore] ?? "😐"}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Breathing Session State ───────────────────────────────────────────────

function BreathingSection() {
  const [selected, setSelected] = useState<BreathingConfig | null>(null);
  const saveMutation = useSaveMentalSession();

  function handleComplete(durationSeconds: number) {
    if (!selected || durationSeconds < 5) {
      setSelected(null);
      return;
    }
    saveMutation.mutate(
      {
        confidenceScore: 7,
        breathingExercise: selected.key,
        notes: undefined,
        durationSeconds,
      },
      {
        onSuccess: () =>
          toast.success(
            `${selected.label} session saved — ${durationSeconds}s`,
          ),
        onError: () => toast.error("Couldn't save session"),
      },
    );
    setSelected(null);
  }

  if (selected) {
    return (
      <div
        className="rounded-2xl overflow-hidden"
        style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
      >
        <div
          className="flex items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: CARD_BORDER }}
        >
          <div>
            <p
              className="font-display font-bold text-sm"
              style={{ color: selected.color }}
            >
              {selected.label}
            </p>
            <p className="text-xs" style={{ color: "oklch(0.45 0.005 260)" }}>
              {selected.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="text-sm px-3 py-1 rounded-lg"
            style={{
              background: "oklch(0.2 0.01 260)",
              color: "oklch(0.6 0.005 260)",
            }}
            data-ocid="breathing.close_button"
          >
            ✕
          </button>
        </div>
        <BreathingVisualizer config={selected} onComplete={handleComplete} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {BREATHING_EXERCISES.map((ex, i) => (
        <motion.button
          key={ex.key}
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setSelected(ex)}
          className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-left transition-smooth"
          style={{
            background: CARD_BG,
            border: `1px solid ${CARD_BORDER}`,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = `${ex.color}50`;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = CARD_BORDER;
          }}
          data-ocid={`breathing.exercise_button.${i + 1}`}
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{
              background: `${ex.color}15`,
              border: `1px solid ${ex.color}30`,
            }}
          >
            {ex.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="font-display font-bold text-sm"
              style={{ color: ex.color }}
            >
              {ex.label}
            </p>
            <p
              className="text-xs mt-0.5"
              style={{ color: "oklch(0.5 0.005 260)" }}
            >
              {ex.description}
            </p>
            <div className="flex gap-1.5 mt-1.5">
              {ex.steps.map((step) => (
                <span
                  key={step.name}
                  className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{ background: `${ex.color}18`, color: ex.color }}
                >
                  {step.name} {step.seconds}s
                </span>
              ))}
            </div>
          </div>
          <span style={{ color: "oklch(0.4 0.005 260)" }}>›</span>
        </motion.button>
      ))}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function MentalPerformancePage() {
  const { data: sessions = [] } = useListMyMentalSessions();
  const { data: latestScore } = useMyLatestMentalScore();

  return (
    <Layout>
      <div className="px-4 pt-6 pb-8 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1
                className="text-2xl font-display font-black tracking-tight"
                style={{ color: "oklch(0.92 0 0)" }}
              >
                Mental Game
              </h1>
              <p
                className="text-sm mt-0.5"
                style={{ color: "oklch(0.5 0.005 260)" }}
              >
                Track confidence, breathe, perform
              </p>
            </div>
            {latestScore != null && (
              <div
                className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl"
                style={{
                  background: `${GOLD}12`,
                  border: `1px solid ${GOLD}30`,
                }}
              >
                <span
                  className="text-lg font-display font-black"
                  style={{ color: GOLD }}
                >
                  {latestScore}
                </span>
                <span
                  className="text-[9px] font-bold"
                  style={{ color: "oklch(0.5 0.005 260)" }}
                >
                  LAST SCORE
                </span>
              </div>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            {[
              { label: "Sessions", value: sessions.length, emoji: "🧠" },
              {
                label: "Avg Score",
                value: sessions.length
                  ? (
                      sessions.reduce((a, s) => a + s.confidenceScore, 0) /
                      sessions.length
                    ).toFixed(1)
                  : "—",
                emoji: "📊",
              },
              {
                label: "Breath Time",
                value: sessions.length
                  ? `${Math.round(sessions.reduce((a, s) => a + s.durationSeconds, 0) / 60)}m`
                  : "—",
                emoji: "🫁",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1 py-3 rounded-xl"
                style={{
                  background: CARD_BG,
                  border: `1px solid ${CARD_BORDER}`,
                }}
              >
                <span className="text-lg">{stat.emoji}</span>
                <span
                  className="text-base font-display font-black"
                  style={{ color: GOLD }}
                >
                  {stat.value}
                </span>
                <span
                  className="text-[9px] font-semibold"
                  style={{ color: "oklch(0.4 0.005 260)" }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Confidence Logger */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl overflow-hidden"
          style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
          data-ocid="mental.confidence_section"
        >
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔥</span>
              <h2
                className="font-display font-bold text-base"
                style={{ color: "oklch(0.88 0 0)" }}
              >
                Confidence Score
              </h2>
            </div>
            <p
              className="text-xs mt-0.5"
              style={{ color: "oklch(0.45 0.005 260)" }}
            >
              How confident are you feeling right now?
            </p>
          </div>
          <div className="px-4 pb-5 pt-3">
            <ConfidenceLogger />
          </div>
        </motion.section>

        {/* Breathing Exercises */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          data-ocid="mental.breathing_section"
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🫁</span>
            <h2
              className="font-display font-bold text-base"
              style={{ color: "oklch(0.88 0 0)" }}
            >
              Breathing Exercises
            </h2>
          </div>
          <BreathingSection />
        </motion.section>

        {/* Session History */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.26 }}
          data-ocid="mental.history_section"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-lg">📋</span>
              <h2
                className="font-display font-bold text-base"
                style={{ color: "oklch(0.88 0 0)" }}
              >
                Session History
              </h2>
            </div>
            {sessions.length > 0 && (
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: `${GOLD}15`,
                  color: GOLD,
                  border: `1px solid ${GOLD}30`,
                }}
              >
                {sessions.length} logged
              </span>
            )}
          </div>
          <SessionHistory sessions={sessions} />
        </motion.section>
      </div>
    </Layout>
  );
}

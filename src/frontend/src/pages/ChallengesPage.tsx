import { Layout } from "@/components/Layout";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const GOLD = "oklch(68% 0.15 70)";
const CARD = "oklch(0.17 0.01 260)";

type Difficulty = "Easy" | "Medium" | "Hard";

const DIFF_STYLE: Record<Difficulty, { bg: string; color: string }> = {
  Easy: { bg: "oklch(72% 0.18 150 / 0.15)", color: "oklch(72% 0.18 150)" },
  Medium: { bg: "oklch(78% 0.17 85 / 0.15)", color: "oklch(78% 0.17 85)" },
  Hard: { bg: "oklch(62% 0.2 25 / 0.15)", color: "oklch(62% 0.2 25)" },
};

interface Challenge {
  id: string;
  name: string;
  reps: number;
  duration: number;
  difficulty: Difficulty;
  xp: number;
  emoji: string;
  steps: string[];
  formCues: string;
}

const CHALLENGES: Challenge[] = [
  {
    id: "c1",
    name: "Baseline Rally Master",
    reps: 30,
    duration: 15,
    difficulty: "Medium",
    xp: 20,
    emoji: "🎾",
    steps: [
      "Stand on the baseline, feet shoulder-width apart.",
      "Shadow-swing 30 forehands, focusing on hip rotation.",
      "Keep your non-dominant arm extended for balance.",
      "Complete 3 sets with 60s rest between each.",
    ],
    formCues:
      "Rotate hips first, contact at waist height, full follow-through over shoulder.",
  },
  {
    id: "c2",
    name: "Volley Precision",
    reps: 50,
    duration: 10,
    difficulty: "Easy",
    xp: 15,
    emoji: "⚡",
    steps: [
      "Position at the net service line.",
      "Execute 50 punch volleys into a target zone.",
      "Keep the racket face open and wrist firm.",
      "Alternate forehand and backhand volleys.",
    ],
    formCues: "Short backswing, punch through, eyes track the ball to contact.",
  },
  {
    id: "c3",
    name: "Serve Loading Drill",
    reps: 20,
    duration: 20,
    difficulty: "Hard",
    xp: 30,
    emoji: "🔥",
    steps: [
      "Start in serve stance, racket in trophy position.",
      "Slow-motion rep: emphasize loading the back leg.",
      "Drive up and through — don't arm the ball.",
      "Film 5 serves and compare your loading phase.",
    ],
    formCues:
      "Weight on back foot in trophy, explosive leg drive, contact at max reach.",
  },
  {
    id: "c4",
    name: "Footwork Agility",
    reps: 40,
    duration: 12,
    difficulty: "Medium",
    xp: 20,
    emoji: "👟",
    steps: [
      "Mark 4 cones at baseline corners and center.",
      "Sprint to each cone and shadow-swing on arrival.",
      "Return to center after each stroke — split step.",
      "Complete 40 reps as fast as possible with good form.",
    ],
    formCues:
      "Split step before opponent contact, small adjustment steps, stay on balls of feet.",
  },
  {
    id: "c5",
    name: "100 Forehands",
    reps: 100,
    duration: 30,
    difficulty: "Hard",
    xp: 40,
    emoji: "💪",
    steps: [
      "Shadow-swing 100 forehands in 4 sets of 25.",
      "Alternate inside-out, crosscourt, and down-the-line.",
      "Keep same grip and hip rotation throughout.",
      "Record your final set to check technique fatigue.",
    ],
    formCues:
      "Consistent grip pressure, contact in front of body, recover to neutral between each.",
  },
];

// AI-generated challenge based on simulated weak area
const AI_CHALLENGE: Challenge = {
  id: "ai1",
  name: "Balance Fix: Single-Leg Forehands",
  reps: 50,
  duration: 15,
  difficulty: "Hard",
  xp: 35,
  emoji: "🧠",
  steps: [
    "Stand on your non-dominant leg only.",
    "Swing 10 slow forehands focusing on staying balanced.",
    "Progress to faster swings — maintain control throughout.",
    "AI detected balance score 62% — this drill targets your exact weakness.",
  ],
  formCues:
    "Core tight, slight knee bend, don't rush — control beats speed here.",
};

const WEEK_CHALLENGE: Challenge = {
  id: "wc1",
  name: "Match Alcaraz Forehand 80% Similarity",
  reps: 80,
  duration: 25,
  difficulty: "Hard",
  xp: 50,
  emoji: "👑",
  steps: [
    "Review Alcaraz's forehand mechanics in the Pro Compare section.",
    "Shadow 80 forehands replicating his open-stance setup.",
    "Focus on his extreme wrist snap at contact — practice slow first.",
    "Upload your attempt — AI will score your similarity %.",
  ],
  formCues:
    "Open stance, heavy topspin, wrist snap at contact, recover fast — match his rhythm.",
};

type FilterType = "All" | Difficulty;
const FILTERS: FilterType[] = ["All", "Easy", "Medium", "Hard"];

interface ModalProps {
  challenge: Challenge;
  onClose: () => void;
  completed: Set<string>;
  onComplete: (id: string, xp: number) => void;
}

function ChallengeModal({
  challenge,
  onClose,
  completed,
  onComplete,
}: ModalProps) {
  const isDone = completed.has(challenge.id);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "oklch(0 0 0 / 0.75)" }}
      onClick={onClose}
      data-ocid="challenges.dialog"
    >
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        transition={{ type: "spring", damping: 28 }}
        className="w-full max-w-md rounded-t-3xl p-6 space-y-5 pb-10"
        style={{
          background: "oklch(0.18 0.015 260)",
          border: "1px solid oklch(0.27 0.01 260)",
          borderBottom: "none",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <span className="text-3xl">{challenge.emoji}</span>
            <h3 className="font-display font-black text-lg text-foreground mt-1">
              {challenge.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {challenge.reps} reps · {challenge.duration} min
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-muted-foreground text-lg"
            style={{ background: "oklch(0.22 0.01 260)" }}
            data-ocid="challenges.close_button"
          >
            ×
          </button>
        </div>

        <div
          className="rounded-xl p-3 space-y-2"
          style={{
            background: "oklch(0.14 0.01 260)",
            border: "1px solid oklch(0.22 0.01 260)",
          }}
        >
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Step-by-Step
          </p>
          {challenge.steps.map((step, i) => (
            <div key={step.slice(0, 20)} className="flex items-start gap-2.5">
              <span
                className="flex-shrink-0 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center mt-0.5"
                style={{ background: `${GOLD}20`, color: GOLD }}
              >
                {i + 1}
              </span>
              <p className="text-sm text-foreground/80">{step}</p>
            </div>
          ))}
        </div>

        <div
          className="rounded-xl p-3"
          style={{
            background: "oklch(68% 0.15 70 / 0.07)",
            border: `1px solid ${GOLD}30`,
          }}
        >
          <p
            className="text-[10px] font-bold uppercase tracking-widest mb-1"
            style={{ color: GOLD }}
          >
            Form Cues
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {challenge.formCues}
          </p>
        </div>

        <button
          type="button"
          disabled={isDone}
          onClick={() => {
            onComplete(challenge.id, challenge.xp);
            onClose();
          }}
          className="w-full h-14 rounded-2xl font-display font-black text-base transition-smooth active:scale-95 disabled:opacity-50"
          style={{
            background: isDone
              ? "oklch(0.22 0.01 260)"
              : `linear-gradient(135deg, ${GOLD}, oklch(72% 0.18 75))`,
            color: isDone ? "oklch(0.55 0.005 260)" : "oklch(12% 0 0)",
          }}
          data-ocid="challenges.confirm_button"
        >
          {isDone ? "✓ Completed" : `Mark Complete · +${challenge.xp} XP`}
        </button>
      </motion.div>
    </motion.div>
  );
}

function ChallengeCard({
  challenge,
  onOpen,
  completed,
  delay,
  ocid,
}: {
  challenge: Challenge;
  onOpen: (c: Challenge) => void;
  completed: Set<string>;
  delay: number;
  ocid: string;
}) {
  const isDone = completed.has(challenge.id);
  const diff = DIFF_STYLE[challenge.difficulty];
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={() => onOpen(challenge)}
      className="w-full text-left rounded-2xl p-4 border flex items-center gap-4 transition-smooth active:scale-[0.98]"
      style={{
        background: isDone ? "oklch(0.14 0.01 260)" : CARD,
        borderColor: isDone ? `${GOLD}30` : "oklch(0.22 0.01 260)",
        opacity: isDone ? 0.65 : 1,
      }}
      data-ocid={ocid}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: isDone ? `${GOLD}15` : "oklch(0.22 0.01 260)" }}
      >
        {isDone ? "✓" : challenge.emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display font-bold text-sm text-foreground truncate">
          {challenge.name}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {challenge.reps} reps · {challenge.duration} min
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span
            className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
            style={{ background: diff.bg, color: diff.color }}
          >
            {challenge.difficulty}
          </span>
          <span className="text-[10px] font-bold" style={{ color: GOLD }}>
            +{challenge.xp} XP
          </span>
        </div>
      </div>
      <div className="text-muted-foreground text-lg flex-shrink-0">›</div>
    </motion.button>
  );
}

export default function ChallengesPage() {
  const [filter, setFilter] = useState<FilterType>("All");
  const [selected, setSelected] = useState<Challenge | null>(null);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [totalXp, setTotalXp] = useState(0);

  function handleComplete(id: string, xp: number) {
    setCompleted((prev) => new Set([...prev, id]));
    setTotalXp((prev) => prev + xp);
    toast.success(`+${xp} XP earned! 🔥`, {
      description: "Challenge complete. Keep the streak alive.",
      duration: 4000,
    });
  }

  const filtered =
    filter === "All"
      ? CHALLENGES
      : CHALLENGES.filter((c) => c.difficulty === filter);

  return (
    <Layout>
      <div className="px-5 pt-6 pb-24" data-ocid="challenges.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-label mb-1">GAMIFIED TRAINING</p>
          <h1 className="font-display text-2xl font-black text-foreground">
            Challenges
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Earn XP. Level Up. Dominate.
          </p>
        </motion.div>

        {/* XP earned this session */}
        {totalXp > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-2xl p-3 border mb-5 flex items-center gap-3"
            style={{ background: `${GOLD}10`, borderColor: `${GOLD}35` }}
            data-ocid="challenges.xp_earned_banner"
          >
            <span className="text-2xl">⚡</span>
            <div>
              <p
                className="font-display font-black text-base"
                style={{ color: GOLD }}
              >
                +{totalXp} XP Earned
              </p>
              <p className="text-xs text-muted-foreground">This session</p>
            </div>
          </motion.div>
        )}

        {/* Challenge of the Week */}
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          onClick={() => setSelected(WEEK_CHALLENGE)}
          className="w-full text-left rounded-2xl p-5 border mb-6 relative overflow-hidden active:scale-[0.98] transition-smooth"
          style={{
            background:
              "linear-gradient(135deg, oklch(16% 0.04 80), oklch(13% 0.02 260))",
            borderColor: `${GOLD}55`,
          }}
          data-ocid="challenges.weekly_challenge_card"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 0% 0%, oklch(68% 0.15 70 / 0.12), transparent 60%)",
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full flex items-center gap-1"
                style={{
                  background: `${GOLD}20`,
                  color: GOLD,
                  border: `1px solid ${GOLD}40`,
                }}
              >
                🔥 CHALLENGE OF THE WEEK
              </span>
              <span
                className="font-display font-black text-sm"
                style={{ color: GOLD }}
              >
                +50 XP
              </span>
            </div>
            <p className="font-display font-black text-lg text-foreground leading-tight">
              {WEEK_CHALLENGE.name}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {WEEK_CHALLENGE.reps} reps · {WEEK_CHALLENGE.duration} min · Hard
            </p>
          </div>
        </motion.button>

        {/* Filter bar */}
        <div
          className="flex gap-2 mb-5 overflow-x-auto"
          style={{ scrollbarWidth: "none" }}
          data-ocid="challenges.filter_bar"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-bold border transition-smooth"
              style={{
                background: filter === f ? GOLD : "oklch(0.18 0.01 260)",
                color:
                  filter === f ? "oklch(12% 0 0)" : "oklch(0.55 0.005 260)",
                borderColor: filter === f ? GOLD : "oklch(0.24 0.01 260)",
              }}
              data-ocid={`challenges.filter.${f.toLowerCase()}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Challenge cards */}
        <div className="space-y-3 mb-5" data-ocid="challenges.list">
          {filtered.map((c, i) => (
            <ChallengeCard
              key={c.id}
              challenge={c}
              onOpen={setSelected}
              completed={completed}
              delay={0.12 + i * 0.07}
              ocid={`challenges.item.${i + 1}`}
            />
          ))}
        </div>

        {/* AI-Generated Challenge */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          data-ocid="challenges.ai_challenge_section"
        >
          <p className="text-label mb-3">AI-GENERATED FOR YOU</p>
          <div
            className="rounded-2xl p-4 border"
            style={{
              background: "oklch(14% 0.03 260)",
              borderColor: `${GOLD}30`,
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🧠</span>
              <div>
                <p className="font-display font-bold text-sm text-foreground">
                  Based on your balance score (62%)
                </p>
                <p className="text-xs text-muted-foreground">
                  AI detected this as your critical weakness
                </p>
              </div>
            </div>
            <ChallengeCard
              challenge={AI_CHALLENGE}
              onOpen={setSelected}
              completed={completed}
              delay={0.6}
              ocid="challenges.ai_challenge_card"
            />
          </div>
        </motion.section>

        {/* Modal */}
        <AnimatePresence>
          {selected && (
            <ChallengeModal
              challenge={selected}
              onClose={() => setSelected(null)}
              completed={completed}
              onComplete={handleComplete}
            />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

import { Layout } from "@/components/Layout";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const GOLD = "oklch(68% 0.15 70)";
const CARD = "oklch(0.17 0.01 260)";

function lcg(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "Professional";

interface Drill {
  id: string;
  name: string;
  reps: string;
  duration: number;
  xp: number;
  emoji: string;
}

interface Day {
  dayNum: number;
  focus: string;
  drills: Drill[];
}

interface Plan {
  level: SkillLevel;
  weakFocus: string;
  days: Day[];
  seed: number;
}

const SKILL_LEVELS: SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Professional",
];
const SKILL_LEVEL_COLORS: Record<SkillLevel, string> = {
  Beginner: "oklch(72% 0.18 150)",
  Intermediate: "oklch(78% 0.17 85)",
  Advanced: GOLD,
  Professional: "oklch(75% 0.18 50)",
};

const DRILL_POOL: Record<SkillLevel, Drill[]> = {
  Beginner: [
    {
      id: "b1",
      name: "Slow-Motion Forehand",
      reps: "20 reps",
      duration: 10,
      xp: 10,
      emoji: "🎾",
    },
    {
      id: "b2",
      name: "Cone Touch Footwork",
      reps: "3×10",
      duration: 8,
      xp: 8,
      emoji: "👟",
    },
    {
      id: "b3",
      name: "Serve Toss Practice",
      reps: "30 tosses",
      duration: 5,
      xp: 7,
      emoji: "🎯",
    },
    {
      id: "b4",
      name: "Wall Rally Drill",
      reps: "50 hits",
      duration: 12,
      xp: 12,
      emoji: "🏓",
    },
    {
      id: "b5",
      name: "Split Step Timing",
      reps: "40 reps",
      duration: 8,
      xp: 8,
      emoji: "⚡",
    },
    {
      id: "b6",
      name: "Grip & Swing Basics",
      reps: "25 reps",
      duration: 7,
      xp: 9,
      emoji: "✋",
    },
  ],
  Intermediate: [
    {
      id: "i1",
      name: "Crosscourt Forehand Rally",
      reps: "30 reps",
      duration: 15,
      xp: 18,
      emoji: "🎾",
    },
    {
      id: "i2",
      name: "Backhand Slice Control",
      reps: "20 reps",
      duration: 10,
      xp: 15,
      emoji: "✂️",
    },
    {
      id: "i3",
      name: "First Serve Consistency",
      reps: "25 serves",
      duration: 15,
      xp: 20,
      emoji: "🔥",
    },
    {
      id: "i4",
      name: "Volley-Lob Combo",
      reps: "15 combos",
      duration: 12,
      xp: 16,
      emoji: "🎯",
    },
    {
      id: "i5",
      name: "Lateral Agility Ladder",
      reps: "4×30s",
      duration: 10,
      xp: 14,
      emoji: "💨",
    },
    {
      id: "i6",
      name: "Topspin Forehand Depth",
      reps: "35 reps",
      duration: 15,
      xp: 18,
      emoji: "🌀",
    },
  ],
  Advanced: [
    {
      id: "a1",
      name: "Inside-Out Winner Drill",
      reps: "40 reps",
      duration: 20,
      xp: 28,
      emoji: "⚡",
    },
    {
      id: "a2",
      name: "Second Serve Kick",
      reps: "30 serves",
      duration: 18,
      xp: 25,
      emoji: "🎾",
    },
    {
      id: "a3",
      name: "Approach & Volley Pattern",
      reps: "20 combos",
      duration: 15,
      xp: 22,
      emoji: "🏃",
    },
    {
      id: "a4",
      name: "Return of Serve Aggression",
      reps: "30 reps",
      duration: 15,
      xp: 24,
      emoji: "💥",
    },
    {
      id: "a5",
      name: "Drop Shot Precision",
      reps: "25 reps",
      duration: 12,
      xp: 20,
      emoji: "🎭",
    },
    {
      id: "a6",
      name: "Full Court Footwork Sprint",
      reps: "8 sprints",
      duration: 12,
      xp: 22,
      emoji: "🔥",
    },
  ],
  Professional: [
    {
      id: "p1",
      name: "Alcaraz Forehand Blueprint",
      reps: "80 reps",
      duration: 35,
      xp: 50,
      emoji: "👑",
    },
    {
      id: "p2",
      name: "Djokovic Return Simulation",
      reps: "50 reps",
      duration: 25,
      xp: 45,
      emoji: "🧠",
    },
    {
      id: "p3",
      name: "Serve + 1 Pattern Mastery",
      reps: "40 combos",
      duration: 30,
      xp: 48,
      emoji: "⚡",
    },
    {
      id: "p4",
      name: "Net Rush & Passing Shot Defense",
      reps: "30 reps",
      duration: 25,
      xp: 42,
      emoji: "🎯",
    },
    {
      id: "p5",
      name: "Match Pressure Points Sim",
      reps: "2 sets",
      duration: 40,
      xp: 60,
      emoji: "🏆",
    },
    {
      id: "p6",
      name: "High Intensity Baseline Exchange",
      reps: "6×5min",
      duration: 35,
      xp: 55,
      emoji: "🔥",
    },
  ],
};

const DAY_FOCUSES = [
  "Forehand Power",
  "Serve & Return",
  "Footwork & Agility",
  "Backhand Depth",
  "Net Game & Volleys",
];

const WEAK_FOCUSES = [
  "Balance",
  "Footwork",
  "Serve Loading",
  "Backhand",
  "Rotation",
];

function generatePlan(seed: number): Plan {
  const rand = lcg(seed);
  const levelIdx = Math.floor(rand() * SKILL_LEVELS.length);
  const level = SKILL_LEVELS[levelIdx];
  const weakFocus = WEAK_FOCUSES[Math.floor(rand() * WEAK_FOCUSES.length)];
  const pool = [...DRILL_POOL[level]];

  const days: Day[] = DAY_FOCUSES.map((focus, dayIdx) => {
    const count = 2 + Math.floor(rand() * 2);
    const selected: Drill[] = [];
    const used = new Set<string>();
    for (let j = 0; j < count; j++) {
      const idx = Math.floor(rand() * pool.length);
      const drill = pool[idx];
      if (!used.has(drill.id)) {
        used.add(drill.id);
        selected.push({ ...drill, id: `d${dayIdx}-${drill.id}` });
      } else {
        selected.push({
          ...pool[(idx + 1) % pool.length],
          id: `d${dayIdx}-alt${j}`,
        });
      }
    }
    return { dayNum: dayIdx + 1, focus, drills: selected };
  });

  return { level, weakFocus, days, seed };
}

const STORAGE_KEY = "aj_training_plan_v1";

function loadState(): { completedDrills: string[]; planSeed: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw)
      return JSON.parse(raw) as { completedDrills: string[]; planSeed: number };
  } catch {}
  return { completedDrills: [], planSeed: Date.now() };
}

function saveState(completedDrills: string[], planSeed: number) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ completedDrills, planSeed }),
    );
  } catch {}
}

export default function TrainingPlanPage() {
  const [state, setState] = useState(() => loadState());
  const [openDay, setOpenDay] = useState<number | null>(1);

  const plan = generatePlan(state.planSeed);
  const completed = new Set(state.completedDrills);

  useEffect(() => {
    saveState(state.completedDrills, state.planSeed);
  }, [state]);

  const totalDrills = plan.days.reduce((s, d) => s + d.drills.length, 0);
  const completedCount = plan.days.reduce(
    (s, d) => s + d.drills.filter((dr) => completed.has(dr.id)).length,
    0,
  );
  const overallProgress = Math.round((completedCount / totalDrills) * 100);

  const totalTime = plan.days.reduce(
    (s, d) => s + d.drills.reduce((ds, dr) => ds + dr.duration, 0),
    0,
  );
  const totalXp = plan.days.reduce(
    (s, d) => d.drills.reduce((ds, dr) => ds + dr.xp, s),
    0,
  );

  const toggleDrill = useCallback(
    (drillId: string, xp: number, done: boolean) => {
      setState((prev) => {
        const newDrills = done
          ? prev.completedDrills.filter((id) => id !== drillId)
          : [...prev.completedDrills, drillId];
        if (!done) {
          toast.success(`+${xp} XP earned! 🎾`, {
            description: "Drill complete. Great work!",
            duration: 3500,
          });
        }
        return { ...prev, completedDrills: newDrills };
      });
    },
    [],
  );

  function regenerate() {
    const newSeed = Date.now();
    setState({ completedDrills: [], planSeed: newSeed });
    setOpenDay(1);
    toast("New plan generated! 🔄", {
      description: "5-day AI training plan refreshed.",
      duration: 3000,
    });
  }

  const levelColor = SKILL_LEVEL_COLORS[plan.level];

  return (
    <Layout>
      <div className="px-5 pt-6 pb-24" data-ocid="training-plan.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-label mb-1">AI COACHING</p>
          <h1 className="font-display text-2xl font-black text-foreground">
            Your Training Plan
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-Powered. Personalized. Built to Win.
          </p>
        </motion.div>

        {/* Plan overview */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="rounded-2xl p-5 border mb-5 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(16% 0.04 80), oklch(13% 0.02 260))",
            borderColor: `${GOLD}40`,
          }}
          data-ocid="training-plan.overview_card"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 100% 0%, oklch(68% 0.15 70 / 0.1), transparent 60%)",
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border"
                  style={{
                    background: `${levelColor}20`,
                    color: levelColor,
                    borderColor: `${levelColor}40`,
                  }}
                >
                  {plan.level}
                </span>
                <span
                  className="text-[10px] font-bold px-2 py-1 rounded-full"
                  style={{
                    background: "oklch(62% 0.2 25 / 0.15)",
                    color: "oklch(62% 0.2 25)",
                  }}
                >
                  Focus: {plan.weakFocus}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">5 days</span>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                {
                  label: "Total Time",
                  value: `${Math.round((totalTime / 60) * 10) / 10}h`,
                },
                { label: "Total XP", value: `+${totalXp}`, color: GOLD },
                {
                  label: "Completed",
                  value: `${completedCount}/${totalDrills}`,
                },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p
                    className="font-display font-black text-lg leading-none"
                    style={{ color: stat.color ?? "oklch(0.92 0.01 260)" }}
                  >
                    {stat.value}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
            {/* Overall progress bar */}
            <div>
              <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                <span>Overall Progress</span>
                <span
                  style={{ color: overallProgress === 100 ? GOLD : undefined }}
                >
                  {overallProgress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${GOLD}, oklch(72% 0.18 75))`,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Day cards */}
        <div className="space-y-3 mb-5" data-ocid="training-plan.days_list">
          {plan.days.map((day, dayIdx) => {
            const dayCompleted = day.drills.filter((dr) =>
              completed.has(dr.id),
            ).length;
            const dayTotal = day.drills.length;
            const dayProgress = Math.round((dayCompleted / dayTotal) * 100);
            const isDayDone = dayCompleted === dayTotal;
            const isOpen = openDay === day.dayNum;

            return (
              <motion.div
                key={`day-${day.dayNum}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + dayIdx * 0.07 }}
                className="rounded-2xl border overflow-hidden"
                style={{
                  background: isDayDone ? `${GOLD}0A` : CARD,
                  borderColor: isDayDone ? `${GOLD}40` : "oklch(0.22 0.01 260)",
                }}
                data-ocid={`training-plan.day.${day.dayNum}`}
              >
                <button
                  type="button"
                  onClick={() => setOpenDay(isOpen ? null : day.dayNum)}
                  className="w-full p-4 flex items-center justify-between text-left transition-smooth"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-black text-sm flex-shrink-0"
                      style={{
                        background: isDayDone
                          ? `${GOLD}20`
                          : "oklch(0.22 0.01 260)",
                        color: isDayDone ? GOLD : "oklch(0.55 0.005 260)",
                      }}
                    >
                      {isDayDone ? "✓" : `D${day.dayNum}`}
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-foreground">
                        Day {day.dayNum}: {day.focus}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {dayCompleted}/{dayTotal} drills · {dayProgress}% done
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${dayProgress}%`,
                          background: isDayDone ? GOLD : `${GOLD}80`,
                        }}
                      />
                    </div>
                    <motion.span
                      animate={{ rotate: isOpen ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-muted-foreground text-sm"
                    >
                      ›
                    </motion.span>
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-4 pb-4 space-y-2 border-t"
                        style={{ borderColor: "oklch(0.22 0.01 260)" }}
                      >
                        <div className="pt-3 space-y-2">
                          {day.drills.map((drill, drillIdx) => {
                            const isDrillDone = completed.has(drill.id);
                            return (
                              <button
                                key={drill.id}
                                type="button"
                                onClick={() =>
                                  toggleDrill(drill.id, drill.xp, isDrillDone)
                                }
                                className="w-full flex items-center gap-3 rounded-xl p-3 border text-left transition-smooth active:scale-[0.98]"
                                style={{
                                  background: isDrillDone
                                    ? `${GOLD}0A`
                                    : "oklch(0.14 0.01 260)",
                                  borderColor: isDrillDone
                                    ? `${GOLD}30`
                                    : "oklch(0.22 0.01 260)",
                                  opacity: isDrillDone ? 0.7 : 1,
                                }}
                                data-ocid={`training-plan.drill.${dayIdx + 1}.${drillIdx + 1}`}
                              >
                                <div
                                  className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-base"
                                  style={{
                                    background: isDrillDone
                                      ? `${GOLD}20`
                                      : "oklch(0.20 0.01 260)",
                                  }}
                                >
                                  {isDrillDone ? "✓" : drill.emoji}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p
                                    className="text-sm font-display font-bold truncate"
                                    style={{
                                      color: isDrillDone
                                        ? "oklch(0.55 0.005 260)"
                                        : "oklch(0.92 0.01 260)",
                                    }}
                                  >
                                    {drill.name}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">
                                    {drill.reps} · {drill.duration} min
                                  </p>
                                </div>
                                <span
                                  className="text-[10px] font-bold flex-shrink-0"
                                  style={{
                                    color: isDrillDone
                                      ? "oklch(0.45 0.005 260)"
                                      : GOLD,
                                  }}
                                >
                                  {isDrillDone ? "done" : `+${drill.xp}XP`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          className="w-full h-10 rounded-xl font-display font-bold text-sm mt-2 transition-smooth active:scale-95"
                          style={{
                            background: isDayDone
                              ? `${GOLD}15`
                              : `linear-gradient(135deg, ${GOLD}, oklch(72% 0.18 75))`,
                            color: isDayDone ? GOLD : "oklch(12% 0 0)",
                          }}
                          onClick={() => {
                            if (!isDayDone) {
                              for (const dr of day.drills) {
                                if (!completed.has(dr.id))
                                  toggleDrill(dr.id, dr.xp, false);
                              }
                            }
                          }}
                          data-ocid={`training-plan.start_day.${day.dayNum}`}
                        >
                          {isDayDone ? "Day Complete ✓" : "Start Day"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Regenerate */}
        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          onClick={regenerate}
          className="w-full h-12 rounded-2xl border font-display font-bold text-sm transition-smooth active:scale-95"
          style={{
            background: "oklch(0.14 0.01 260)",
            borderColor: "oklch(0.26 0.01 260)",
            color: "oklch(0.55 0.005 260)",
          }}
          data-ocid="training-plan.regenerate_button"
        >
          🔄 Regenerate Plan
        </motion.button>
      </div>
    </Layout>
  );
}

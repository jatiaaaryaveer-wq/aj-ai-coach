import { Layout } from "@/components/Layout";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const CARD = "oklch(0.17 0.01 260)";

type ShotType = "Serve" | "Forehand" | "Backhand" | "Volley";
const SHOTS: ShotType[] = ["Serve", "Forehand", "Backhand", "Volley"];

type Region = {
  id: string;
  label: string;
  sub: string;
  emoji: string;
  subMetrics: { label: string; score: number }[];
};

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

const SHOT_SEED: Record<ShotType, number> = {
  Serve: 0x1a2b3c,
  Forehand: 0x4d5e6f,
  Backhand: 0x7a8b9c,
  Volley: 0xadefc1,
};

const REGION_DEFS = [
  {
    id: "racket",
    label: "Racket Motion",
    sub: "Swing path & face angle",
    emoji: "🎾",
    subLabels: ["Swing Path", "Face Angle", "Follow-Through"],
  },
  {
    id: "upper",
    label: "Upper Body",
    sub: "Shoulder & chest rotation",
    emoji: "💪",
    subLabels: ["Shoulder Turn", "Arm Extension", "Wrist Snap"],
  },
  {
    id: "core",
    label: "Core Rotation",
    sub: "Hip drive & coil",
    emoji: "🔄",
    subLabels: ["Hip Rotation", "Coil Depth", "Weight Transfer"],
  },
  {
    id: "lower",
    label: "Lower Body",
    sub: "Knee bend & drive",
    emoji: "🦵",
    subLabels: ["Knee Bend", "Leg Drive", "Hip Stability"],
  },
  {
    id: "footwork",
    label: "Footwork",
    sub: "Court positioning & recovery",
    emoji: "👟",
    subLabels: ["Split Step", "Recovery Speed", "Court Position"],
  },
];

function buildRegions(shot: ShotType): Region[] {
  const rand = lcg(SHOT_SEED[shot]);
  return REGION_DEFS.map((def) => ({
    id: def.id,
    label: def.label,
    sub: def.sub,
    emoji: def.emoji,
    subMetrics: def.subLabels.map((lbl) => ({
      label: lbl,
      score: Math.floor(rand() * 40) + 55,
    })),
  }));
}

function scoreColor(score: number): string {
  if (score >= 85) return GOLD;
  if (score >= 75) return "oklch(72% 0.18 150)";
  if (score >= 60) return "oklch(78% 0.17 85)";
  return "oklch(62% 0.2 25)";
}

function scoreLabel(score: number): string {
  if (score >= 85) return "Elite";
  if (score >= 75) return "Strong";
  if (score >= 60) return "Developing";
  return "Needs Work";
}

const DRILL_MAP: Record<string, string> = {
  racket: "Shadow Swing Drill · 50 reps slow-motion",
  upper: "Shoulder Rotation Band Work · 3×15",
  core: "Medicine Ball Hip Rotations · 4×12",
  lower: "Lateral Lunge & Drive · 3×20",
  footwork: "Agility Ladder Drills · 10 min",
};

function RegionBar({
  region,
  score,
  isOpen,
  onClick,
  index,
}: {
  region: Region;
  score: number;
  isOpen: boolean;
  onClick: () => void;
  index: number;
}) {
  const color = scoreColor(score);
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 + index * 0.08 }}
    >
      <button
        type="button"
        onClick={onClick}
        className="w-full text-left rounded-2xl border overflow-hidden transition-smooth active:scale-[0.98]"
        style={{
          background: isOpen ? `${color}12` : CARD,
          borderColor: isOpen ? `${color}50` : "oklch(0.22 0.01 260)",
        }}
        data-ocid={`heatmap.region_${region.id}`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-lg">{region.emoji}</span>
              <div>
                <p className="font-display font-bold text-sm text-foreground">
                  {region.label}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {region.sub}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${color}20`, color }}
              >
                {scoreLabel(score)}
              </span>
              <span
                className="font-display font-black text-xl"
                style={{ color }}
              >
                {score}
              </span>
            </div>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{
                delay: 0.15 + index * 0.08,
                duration: 0.6,
                ease: "easeOut",
              }}
            />
          </div>
        </div>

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
                style={{ borderColor: `${color}25` }}
              >
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground pt-3">
                  Sub-metrics
                </p>
                {region.subMetrics.map((m) => (
                  <div key={m.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 truncate">
                      {m.label}
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${m.score}%`,
                          background: scoreColor(m.score),
                        }}
                      />
                    </div>
                    <span
                      className="text-xs font-display font-bold w-8 text-right"
                      style={{ color: scoreColor(m.score) }}
                    >
                      {m.score}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}

export default function HeatmapPage() {
  const [shot, setShot] = useState<ShotType>("Forehand");
  const [openRegion, setOpenRegion] = useState<string | null>(null);

  const regions = buildRegions(shot);
  const scores = regions.map(
    (r) =>
      r.subMetrics.reduce((sum, m) => sum + m.score, 0) / r.subMetrics.length,
  );
  const avgScores = scores.map(Math.round);
  const weakestIdx = avgScores.indexOf(Math.min(...avgScores));

  return (
    <Layout>
      <div className="px-5 pt-6 pb-24" data-ocid="heatmap.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-label mb-1">BODY ANALYSIS</p>
          <h1 className="font-display text-2xl font-black text-foreground">
            Technique Heatmap
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Know your body. Own your game.
          </p>
        </motion.div>

        {/* Shot toggle tabs */}
        <div
          className="flex p-1 rounded-xl mb-6"
          style={{ background: "oklch(0.15 0.01 260)" }}
          data-ocid="heatmap.shot_tabs"
        >
          {SHOTS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setShot(s);
                setOpenRegion(null);
              }}
              className="flex-1 py-2 rounded-lg text-xs font-bold transition-smooth"
              style={{
                background: shot === s ? GOLD : "transparent",
                color: shot === s ? "oklch(12% 0 0)" : "oklch(0.55 0.005 260)",
              }}
              data-ocid={`heatmap.shot_tab.${s.toLowerCase()}`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Region bars */}
        <div className="space-y-3 mb-5" data-ocid="heatmap.regions_list">
          {regions.map((region, i) => (
            <RegionBar
              key={region.id}
              region={region}
              score={avgScores[i]}
              isOpen={openRegion === region.id}
              onClick={() =>
                setOpenRegion(openRegion === region.id ? null : region.id)
              }
              index={i}
            />
          ))}
        </div>

        {/* Insight card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl p-4 border mb-5"
          style={{
            background:
              "linear-gradient(135deg, oklch(16% 0.035 80), oklch(14% 0.02 260))",
            borderColor: `${GOLD}35`,
          }}
          data-ocid="heatmap.insight_card"
        >
          <p
            className="text-[10px] font-bold uppercase tracking-widest mb-2"
            style={{ color: GOLD }}
          >
            AI INSIGHT
          </p>
          <p className="text-sm text-foreground/80 leading-relaxed">
            Your weakest zone is{" "}
            <span className="font-display font-bold text-foreground">
              {regions[weakestIdx].label}
            </span>
            {" ("}
            {avgScores[weakestIdx]}/100{")"}. Try:{" "}
            <span className="font-display font-bold" style={{ color: GOLD }}>
              {DRILL_MAP[regions[weakestIdx].id]}
            </span>
          </p>
        </motion.div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center gap-3 flex-wrap"
          data-ocid="heatmap.legend"
        >
          {[
            { color: "oklch(62% 0.2 25)", label: "<60 Needs Work" },
            { color: "oklch(78% 0.17 85)", label: "60–74 Developing" },
            { color: "oklch(72% 0.18 150)", label: "75–84 Strong" },
            { color: GOLD, label: "85+ Elite" },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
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

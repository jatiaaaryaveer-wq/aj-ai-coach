import type { MetricScores } from "@/backend";
import type { ProComparison, StrokeType } from "@/types";
import { matchProComparison } from "@/types";
import { motion } from "motion/react";

const GOLD = "oklch(68% 0.15 70)";
const GOLD_DIM = "oklch(68% 0.15 70 / 0.18)";
const GOLD_BORDER = "oklch(68% 0.15 70 / 0.45)";
const SILVER = "oklch(75% 0.01 260)";

function getCoachingInsight(
  proName: string,
  similarity: number,
  strokeType: StrokeType,
): string {
  const stroke =
    strokeType === "serve"
      ? "serve"
      : strokeType === "forehand"
        ? "forehand"
        : strokeType === "backhand"
          ? "backhand"
          : strokeType === "volley"
            ? "net game"
            : "overhead";
  if (similarity >= 80) {
    return `"Your ${stroke} mechanics carry the same elite DNA. You share ${proName}'s most defining traits — keep refining the fine details and the gap closes further."`;
  }
  if (similarity >= 60) {
    return `"Strong foundation that echoes ${proName}'s approach. The core mechanics are there — targeted drilling will sharpen the phases where your paths diverge."`;
  }
  return `"You're developing your own style. Study how ${proName} loads and drives through contact — those phases represent the biggest opportunity for rapid gains."`;
}

interface DualBarProps {
  playerScore: number;
  proScore: number;
  delay: number;
}

function DualBar({ playerScore, proScore, delay }: DualBarProps) {
  return (
    <div className="space-y-1">
      {/* Player bar */}
      <div
        className="relative h-2 rounded-full overflow-hidden"
        style={{ background: "oklch(0.14 0.01 260)" }}
      >
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${playerScore}%` }}
          transition={{ duration: 0.7, delay, ease: "easeOut" }}
          style={{ background: `linear-gradient(90deg, ${GOLD_DIM}, ${GOLD})` }}
        />
      </div>
      {/* Pro bar */}
      <div
        className="relative h-1 rounded-full overflow-hidden"
        style={{ background: "oklch(0.14 0.01 260)" }}
      >
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${proScore}%` }}
          transition={{ duration: 0.7, delay: delay + 0.08, ease: "easeOut" }}
          style={{ background: SILVER, opacity: 0.55 }}
        />
      </div>
    </div>
  );
}

interface SimilarityRingProps {
  value: number;
}

function SimilarityRing({ value }: SimilarityRingProps) {
  const size = 88;
  const stroke = 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        role="img"
        aria-label="Similarity ring"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="oklch(0.14 0.01 260)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={GOLD}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
          style={{ filter: `drop-shadow(0 0 4px ${GOLD})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-display font-black text-lg leading-none"
          style={{ color: GOLD }}
        >
          {value}%
        </span>
        <span className="text-[9px] font-semibold tracking-widest text-muted-foreground mt-0.5">
          MATCH
        </span>
      </div>
    </div>
  );
}

interface ProComparisonPanelProps {
  strokeType: StrokeType;
  playerScores: MetricScores;
}

export function ProComparisonPanel({
  strokeType,
  playerScores,
}: ProComparisonPanelProps) {
  const frontendScores = {
    footwork: Number(playerScores.footwork),
    balance: Number(playerScores.balance),
    contactPoint: Number(playerScores.contactPoint),
    rotation: Number(playerScores.rotation),
    followThrough: Number(playerScores.followThrough),
    timing: Number(playerScores.timing),
    weightTransfer: Number(playerScores.weightTransfer),
  };

  const comparison: ProComparison = matchProComparison(
    strokeType,
    frontendScores,
  );
  const insight = getCoachingInsight(
    comparison.proName,
    comparison.overallSimilarity,
    strokeType,
  );
  const insightLevel =
    comparison.overallSimilarity >= 80
      ? "elite resemblance"
      : comparison.overallSimilarity >= 60
        ? "strong foundation"
        : "developing style";

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.28 }}
      className="rounded-2xl p-4 border mb-5 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(145deg, oklch(0.17 0.016 260) 0%, oklch(0.14 0.012 260) 100%)",
        borderColor: GOLD_BORDER,
        boxShadow:
          "0 0 32px oklch(68% 0.15 70 / 0.08), 0 4px 16px oklch(0 0 0 / 0.4)",
      }}
      data-ocid="analysis.pro_comparison_section"
    >
      {/* Subtle gold glow top edge */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${GOLD_BORDER}, transparent)`,
        }}
      />

      {/* PRO MATCH badge */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-label">PRO COMPARISON</p>
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 280 }}
          className="text-[9px] font-black tracking-[0.18em] px-2.5 py-1 rounded-full"
          style={{
            background: GOLD_DIM,
            color: GOLD,
            border: `1px solid ${GOLD_BORDER}`,
            textShadow: `0 0 8px ${GOLD}`,
          }}
          data-ocid="analysis.pro_match_badge"
        >
          ★ PRO MATCH
        </motion.span>
      </div>

      {/* Pro header row */}
      <div className="flex items-center gap-3.5 mb-4">
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 220 }}
          className="w-16 h-16 rounded-full flex items-center justify-center text-3xl flex-shrink-0"
          style={{
            background: "oklch(0.14 0.018 260)",
            border: `2px solid ${GOLD_BORDER}`,
            boxShadow: `0 0 16px ${GOLD_DIM}`,
          }}
          data-ocid="analysis.pro_avatar"
        >
          {comparison.proImageEmoji}
        </motion.div>

        <div className="flex-1 min-w-0">
          <p
            className="font-display font-black text-lg leading-tight"
            style={{ color: GOLD }}
            data-ocid="analysis.pro_name"
          >
            {comparison.proName}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 capitalize">
            Specialty: {comparison.proStrokeSpecialty}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug line-clamp-2">
            {comparison.proSignatureStyle}
          </p>
        </div>

        <SimilarityRing value={comparison.overallSimilarity} />
      </div>

      {/* Similarity headline */}
      <div
        className="rounded-xl px-3.5 py-2.5 mb-4 text-center"
        style={{ background: "oklch(0.14 0.015 260)" }}
      >
        <p className="font-display font-black text-2xl" style={{ color: GOLD }}>
          {comparison.overallSimilarity}%
          <span className="text-sm font-semibold text-muted-foreground ml-1.5">
            similar to {comparison.proName}
          </span>
        </p>
        <p
          className="text-[11px] font-semibold tracking-wider uppercase mt-0.5"
          style={{
            color:
              comparison.overallSimilarity >= 80 ? GOLD : "oklch(78% 0.17 85)",
          }}
        >
          {insightLevel}
        </p>
      </div>

      {/* Phase breakdown */}
      <div className="space-y-3 mb-4" data-ocid="analysis.pro_phases">
        <div className="flex justify-between items-center mb-1">
          <p className="text-label">PHASE BREAKDOWN</p>
          <div className="flex items-center gap-3 text-[9px] font-semibold tracking-wider">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-1.5 rounded-full inline-block"
                style={{ background: GOLD }}
              />
              <span className="text-muted-foreground">YOU</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-1 rounded-full inline-block"
                style={{ background: SILVER, opacity: 0.55 }}
              />
              <span className="text-muted-foreground">PRO</span>
            </span>
          </div>
        </div>

        {comparison.phases.map((phase, i) => (
          <motion.div
            key={phase.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 + i * 0.07 }}
            data-ocid={`analysis.pro_phase.${i + 1}`}
          >
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-medium text-foreground">
                {phase.name}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className="text-[11px] font-bold tabular-nums"
                  style={{ color: GOLD }}
                >
                  {phase.playerScore}
                </span>
                <span className="text-[10px] text-muted-foreground font-mono">
                  vs
                </span>
                <span
                  className="text-[11px] font-medium tabular-nums"
                  style={{ color: SILVER, opacity: 0.75 }}
                >
                  {phase.proScore}
                </span>
                <span
                  className="text-[9px] font-bold tracking-wide px-1.5 py-0.5 rounded-full"
                  style={{
                    background:
                      phase.similarity >= 80
                        ? "oklch(68% 0.15 70 / 0.15)"
                        : "oklch(0.16 0.01 260)",
                    color:
                      phase.similarity >= 80 ? GOLD : "oklch(65% 0.01 260)",
                  }}
                >
                  {phase.similarity}%
                </span>
              </div>
            </div>
            <DualBar
              playerScore={phase.playerScore}
              proScore={phase.proScore}
              delay={0.4 + i * 0.06}
            />
          </motion.div>
        ))}
      </div>

      {/* Coaching insight quote */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="rounded-xl px-4 py-3"
        style={{
          background: "oklch(0.15 0.012 260)",
          borderLeft: `3px solid ${GOLD_BORDER}`,
        }}
        data-ocid="analysis.coaching_insight"
      >
        <p className="text-[10px] font-semibold tracking-widest text-muted-foreground mb-1.5 uppercase">
          AI Coaching Insight
        </p>
        <p
          className="text-xs text-foreground leading-relaxed italic"
          style={{ color: "oklch(0.8 0.01 260)" }}
        >
          {insight}
        </p>
      </motion.div>
    </motion.section>
  );
}

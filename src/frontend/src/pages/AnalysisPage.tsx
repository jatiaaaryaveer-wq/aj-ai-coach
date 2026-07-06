import { createActor } from "@/backend";
import type {
  MetricScores as BackendMetricScores,
  StrokeAnalysis,
} from "@/backend";
import { Layout } from "@/components/Layout";
import { GoldButton } from "@/components/shared/GoldButton";
import { MetricBar } from "@/components/shared/MetricBar";
import { ProComparisonPanel } from "@/components/shared/ProComparisonPanel";
import { ScoreRing } from "@/components/shared/ScoreRing";
import { StrokeTypeBadge } from "@/components/shared/StrokeTypeBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { getSkillTier } from "@/types";
import type { StrokeType } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, TrendingUp, Upload, Zap } from "lucide-react";
import { motion } from "motion/react";

const METRIC_KEYS: (keyof BackendMetricScores)[] = [
  "footwork",
  "balance",
  "contactPoint",
  "rotation",
  "followThrough",
  "timing",
  "weightTransfer",
];

const METRIC_LABELS: Record<keyof BackendMetricScores, string> = {
  footwork: "Footwork",
  balance: "Balance",
  contactPoint: "Contact Point",
  rotation: "Rotation",
  followThrough: "Follow-Through",
  timing: "Timing",
  weightTransfer: "Weight Transfer",
};

const STROKE_LABEL: Record<string, string> = {
  serve: "Serve",
  forehand: "Forehand",
  backhand: "Backhand",
  volley: "Volley",
  overhead: "Overhead",
};

function AnalysisSkeleton() {
  return (
    <div
      className="px-5 pt-4 pb-8 space-y-5"
      data-ocid="analysis.loading_state"
    >
      <Skeleton className="h-4 w-28 rounded-full" />
      <div className="space-y-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-8 w-48 rounded-lg" />
      </div>
      <Skeleton className="h-28 w-full rounded-3xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="flex gap-3">
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 flex-1 rounded-xl" />
      </div>
    </div>
  );
}

function AnalysisError() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[50vh] px-8 text-center gap-4"
      data-ocid="analysis.error_state"
    >
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
        style={{ background: "oklch(65% 0.18 25 / 0.15)" }}
      >
        🎾
      </div>
      <h2 className="font-display font-bold text-xl text-foreground">
        Analysis Not Found
      </h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        This analysis doesn't exist or is still processing. Check back soon.
      </p>
      <Link to="/upload">
        <GoldButton size="md" data-ocid="analysis.upload_button">
          <Upload size={16} /> Upload New Video
        </GoldButton>
      </Link>
    </div>
  );
}

export default function AnalysisPage() {
  const { id } = useParams({ from: "/analysis/$id" });
  const { actor, isFetching } = useActor(createActor);

  const { data: analysis, isLoading } = useQuery<StrokeAnalysis | null>({
    queryKey: ["analysis", id],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getStrokeAnalysis(BigInt(id));
    },
    enabled: !!actor && !isFetching,
  });

  const loading = isLoading || isFetching;

  if (loading)
    return (
      <Layout>
        <AnalysisSkeleton />
      </Layout>
    );
  if (!analysis)
    return (
      <Layout>
        <AnalysisError />
      </Layout>
    );

  const overallScore = analysis.overallScore
    ? Number(analysis.overallScore)
    : 0;
  const scores = analysis.scores;
  const strokeType = analysis.strokeType as unknown as StrokeType;
  const tips = analysis.improvementTips;
  const createdAt = new Date(Number(analysis.createdAt) / 1_000_000);
  const timeAgo = formatTimeAgo(createdAt);
  const skillTier = getSkillTier(overallScore);

  return (
    <Layout>
      <div className="px-5 pt-4 pb-8" data-ocid="analysis.page">
        {/* Back nav */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-4"
        >
          <Link
            to="/"
            className="flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors duration-200"
            data-ocid="analysis.back_link"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-5"
        >
          <div className="flex items-center gap-2 mb-2">
            <StrokeTypeBadge strokeType={strokeType} />
            <span className="text-xs text-muted-foreground">
              Analysis #{id} · {timeAgo}
            </span>
          </div>
          <h1 className="font-display text-2xl font-black text-foreground">
            {STROKE_LABEL[analysis.strokeType] ?? analysis.strokeType} Analysis
          </h1>
        </motion.div>

        {/* Overall Score Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex items-center gap-5 rounded-3xl p-5 mb-5 border border-border"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.18 0.015 260) 0%, oklch(0.14 0.01 260) 100%)",
            boxShadow: "0 8px 32px oklch(0.05 0 0 / 0.6)",
          }}
          data-ocid="analysis.score_panel"
        >
          <ScoreRing
            score={overallScore}
            size={96}
            strokeWidth={8}
            label="Overall"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <p className="text-label">STROKE SCORE</p>
              <span
                className="text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-full"
                style={{
                  background: skillTier.bgColor,
                  color: skillTier.color,
                  border: `1px solid ${skillTier.borderColor}`,
                }}
                data-ocid="analysis.skill_tier_badge"
              >
                {skillTier.tier.toUpperCase()}
              </span>
            </div>
            <p
              className="font-display font-black text-4xl leading-none"
              style={{ color: skillTier.color }}
            >
              {overallScore}
              <span className="text-base font-semibold text-muted-foreground">
                /100
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
              {skillTier.description}
            </p>
          </div>
        </motion.div>

        {/* Metric breakdown */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl p-4 border border-border mb-5"
          style={{ background: "oklch(0.17 0.01 260)" }}
          data-ocid="analysis.metrics_section"
        >
          <p className="text-label mb-4">TECHNIQUE BREAKDOWN</p>
          <div className="space-y-3.5">
            {METRIC_KEYS.map((key, i) => {
              const raw = scores ? scores[key] : BigInt(0);
              const value = Number(raw);
              return (
                <MetricBar
                  key={key}
                  label={METRIC_LABELS[key]}
                  score={value}
                  delay={0.18 + i * 0.07}
                />
              );
            })}
          </div>
        </motion.section>

        {/* AI Improvement Tips */}
        {tips.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.22 }}
            className="rounded-2xl p-4 border mb-5"
            style={{
              background: "oklch(68% 0.15 70 / 0.06)",
              borderColor: "oklch(68% 0.15 70 / 0.25)",
            }}
            data-ocid="analysis.tips_section"
          >
            <div className="flex items-center gap-2 mb-3">
              <Zap size={15} style={{ color: "oklch(68% 0.15 70)" }} />
              <p className="text-label">AI IMPROVEMENT TIPS</p>
            </div>
            <div className="space-y-2.5">
              {tips.map((tip, i) => (
                <motion.div
                  key={tip}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="flex items-start gap-3 rounded-xl px-3.5 py-3"
                  style={{
                    background: "oklch(0.14 0.012 260)",
                    borderLeft: `3px solid ${skillTier.color}`,
                  }}
                  data-ocid={`analysis.tip.${i + 1}`}
                >
                  <span
                    className="flex-shrink-0 font-mono text-[11px] font-bold tracking-tight mt-0.5 w-5 text-right"
                    style={{ color: skillTier.color }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed">
                    {tip}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Pro Comparison Panel */}
        {scores && (
          <ProComparisonPanel strokeType={strokeType} playerScores={scores} />
        )}

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.34 }}
          className="flex gap-3"
        >
          <Link to="/upload" className="flex-1">
            <GoldButton
              size="md"
              fullWidth
              data-ocid="analysis.upload_another_button"
            >
              <Upload size={15} /> Upload Another
            </GoldButton>
          </Link>
          <Link to="/progress" className="flex-1">
            <GoldButton
              variant="outline"
              size="md"
              fullWidth
              data-ocid="analysis.view_progress_button"
            >
              <TrendingUp size={15} /> View Progress
            </GoldButton>
          </Link>
        </motion.div>
      </div>
    </Layout>
  );
}

function formatTimeAgo(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

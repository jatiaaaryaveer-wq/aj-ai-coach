import { Layout } from "@/components/Layout";
import { GoldButton } from "@/components/shared/GoldButton";
import { ScoreRing } from "@/components/shared/ScoreRing";
import { StrokeTypeBadge } from "@/components/shared/StrokeTypeBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useListMyAnalyses, useMyPlayerStats } from "@/hooks/useBackend";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Flame, Lock, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";

const DAILY_CHALLENGES = [
  { id: "dc-1", title: "10 Serve Reps", xp: 50, done: false },
  { id: "dc-2", title: "Footwork Drill", xp: 30, done: true },
  { id: "dc-3", title: "Upload Backhand", xp: 80, done: false },
];

function LoginGate() {
  const { login } = useInternetIdentity();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center"
      data-ocid="home.login_gate"
    >
      <div
        className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
        style={{
          background:
            "linear-gradient(135deg, oklch(68% 0.15 70 / 0.15), oklch(68% 0.15 70 / 0.05))",
          border: "2px solid oklch(68% 0.15 70 / 0.3)",
        }}
      >
        <Lock size={32} style={{ color: "oklch(68% 0.15 70)" }} />
      </div>
      <h2 className="font-display text-2xl font-black text-foreground mb-2">
        Sign in to train
      </h2>
      <p className="text-muted-foreground text-sm mb-8 max-w-xs">
        Create your free account to unlock AI stroke analysis, progress
        tracking, and personalized drills.
      </p>
      <GoldButton
        size="lg"
        onClick={() => login()}
        data-ocid="home.login_button"
      >
        <Zap size={16} />
        Get Started Free
      </GoldButton>
    </motion.div>
  );
}

export default function HomePage() {
  const { isAuthenticated } = useInternetIdentity();

  const { data: analyses, isLoading: loadingAnalyses } =
    useListMyAnalyses(null);
  const { data: stats, isLoading: loadingStats } = useMyPlayerStats();

  if (!isAuthenticated) {
    return (
      <Layout>
        <LoginGate />
      </Layout>
    );
  }

  const streak = stats ? Number(stats.currentStreakDays) : null;
  const totalSessions = stats ? Number(stats.totalAnalysesCount) : null;
  const bestScore =
    stats && stats.bestScorePerStrokeType.length > 0
      ? Math.max(
          ...stats.bestScorePerStrokeType.map((s) => Number(s.bestScore)),
        )
      : null;

  const recentAnalyses = analyses ? analyses.slice(0, 3) : [];

  return (
    <Layout>
      <div className="px-5 pt-5 pb-4" data-ocid="home.page">
        {/* Academy branding badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center mb-5 pt-1"
          data-ocid="home.academy_badge"
        >
          <div
            className="flex flex-col items-center gap-1.5 px-5 py-3 rounded-2xl"
            style={{
              background: "oklch(0.16 0.01 260 / 0.85)",
              border: "1px solid oklch(68% 0.15 70 / 0.25)",
              backdropFilter: "blur(8px)",
            }}
          >
            <img
              src="/assets/images/aj-academy-logo.jpg"
              alt="AJ Tennis Academy"
              className="h-14 w-auto object-contain"
            />
            <span
              className="text-[9px] font-black tracking-[0.25em] uppercase"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              LEARN · TRAIN · COMPETE
            </span>
          </div>
        </motion.div>

        {/* Hero section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative rounded-3xl overflow-hidden mb-5"
          style={{ height: 200 }}
        >
          <img
            src="/assets/generated/tennis-hero.dim_800x600.jpg"
            alt="AI Tennis Analysis"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, oklch(12% 0 0 / 0.2) 0%, oklch(12% 0 0 / 0.75) 100%)",
            }}
          />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="text-label mb-1">WELCOME BACK</p>
            <h1 className="font-display text-2xl font-black text-foreground leading-tight">
              Ready to level up,{" "}
              <span style={{ color: "oklch(68% 0.15 70)" }}>Champion?</span>
            </h1>
          </div>
          {/* Streak badge */}
          {streak !== null && (
            <div
              className="absolute top-3 right-3 flex items-center gap-1 px-3 py-1.5 rounded-full"
              style={{
                background: "oklch(12% 0 0 / 0.85)",
                border: "1px solid oklch(68% 0.15 70 / 0.4)",
                backdropFilter: "blur(8px)",
              }}
            >
              <Flame size={14} style={{ color: "oklch(72% 0.18 25)" }} />
              <span
                className="font-display font-bold text-sm"
                style={{ color: "oklch(72% 0.18 25)" }}
              >
                {streak} day streak
              </span>
            </div>
          )}
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="grid grid-cols-3 gap-3 mb-5"
          data-ocid="home.stats_section"
        >
          {loadingStats
            ? Array.from({ length: 3 }, (_, i) => `stat-skel-${i}`).map(
                (key) => <Skeleton key={key} className="h-20 rounded-2xl" />,
              )
            : [
                {
                  label: "Best Score",
                  value: bestScore !== null ? String(bestScore) : "--",
                  icon: "🎯",
                },
                {
                  label: "Sessions",
                  value: totalSessions !== null ? String(totalSessions) : "--",
                  icon: "⚡",
                },
                {
                  label: "Streak",
                  value: streak !== null ? `${streak}d` : "--",
                  icon: "🔥",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl p-3 border border-border flex flex-col items-center gap-1"
                  style={{ background: "oklch(0.18 0.01 260)" }}
                >
                  <span className="text-lg">{stat.icon}</span>
                  <span
                    className="font-display font-black text-lg leading-none"
                    style={{ color: "oklch(68% 0.15 70)" }}
                  >
                    {stat.value}
                  </span>
                  <span className="text-label text-[10px]">{stat.label}</span>
                </div>
              ))}
        </motion.div>

        {/* Upload CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-5"
        >
          <Link to="/upload">
            <GoldButton size="lg" fullWidth data-ocid="home.analyze_button">
              <Zap size={18} />
              Analyze My Stroke
            </GoldButton>
          </Link>
        </motion.div>

        {/* Daily Challenges */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-5"
          data-ocid="home.challenges_section"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-foreground">
              Daily Challenges
            </h2>
            <span
              className="text-xs font-semibold"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              {DAILY_CHALLENGES.filter((c) => c.done).length}/
              {DAILY_CHALLENGES.length} done
            </span>
          </div>
          <div className="space-y-2">
            {DAILY_CHALLENGES.map((challenge, i) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07 }}
                className="flex items-center gap-3 rounded-xl p-3 border border-border"
                style={{
                  background: challenge.done
                    ? "oklch(68% 0.15 70 / 0.08)"
                    : "oklch(0.18 0.01 260)",
                  borderColor: challenge.done
                    ? "oklch(68% 0.15 70 / 0.3)"
                    : undefined,
                }}
                data-ocid={`home.challenge.${i + 1}`}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                  style={{
                    background: challenge.done
                      ? "oklch(68% 0.15 70 / 0.2)"
                      : "oklch(0.22 0.01 260)",
                  }}
                >
                  {challenge.done ? "✓" : "○"}
                </div>
                <span
                  className="flex-1 font-semibold text-sm"
                  style={{
                    color: challenge.done
                      ? "oklch(68% 0.15 70)"
                      : "oklch(0.92 0.01 260)",
                    textDecoration: challenge.done ? "line-through" : "none",
                  }}
                >
                  {challenge.title}
                </span>
                <span
                  className="text-xs font-bold"
                  style={{ color: "oklch(68% 0.15 70)" }}
                >
                  +{challenge.xp} XP
                </span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Recent Analyses */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          data-ocid="home.recent_section"
        >
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-foreground">
              Recent Sessions
            </h2>
            <Link
              to="/progress"
              className="flex items-center gap-0.5 text-xs font-semibold"
              style={{ color: "oklch(68% 0.15 70)" }}
              data-ocid="home.view_all_link"
            >
              View all <ChevronRight size={12} />
            </Link>
          </div>
          {loadingAnalyses ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }, (_, i) => `skel-${i}`).map((key) => (
                <Skeleton key={key} className="h-[72px] rounded-2xl" />
              ))}
            </div>
          ) : recentAnalyses.length === 0 ? (
            <div
              className="rounded-2xl p-6 border border-border flex flex-col items-center gap-3 text-center"
              style={{ background: "oklch(0.18 0.01 260)" }}
              data-ocid="home.recent_empty_state"
            >
              <span className="text-3xl">🎾</span>
              <p className="font-display font-bold text-foreground text-sm">
                No sessions yet
              </p>
              <p className="text-xs text-muted-foreground">
                Upload your first stroke video to get started.
              </p>
              <Link to="/upload">
                <GoldButton size="sm" data-ocid="home.empty_upload_button">
                  Upload Video
                </GoldButton>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentAnalyses.map((item, i) => {
                const score = item.overallScore ? Number(item.overallScore) : 0;
                return (
                  <motion.div
                    key={String(item.id)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.07 }}
                    data-ocid={`home.recent_item.${i + 1}`}
                  >
                    <Link
                      to="/analysis/$id"
                      params={{ id: String(item.id) }}
                      className="flex items-center gap-3 rounded-2xl p-3 border border-border transition-smooth hover:border-primary/30"
                      style={{ background: "oklch(0.18 0.01 260)" }}
                    >
                      <ScoreRing score={score} size={52} strokeWidth={5} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <StrokeTypeBadge
                            strokeType={
                              item.strokeType as
                                | "serve"
                                | "forehand"
                                | "backhand"
                                | "volley"
                            }
                            size="sm"
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {item.status === "complete"
                            ? `Score: ${score}`
                            : item.status}
                        </p>
                      </div>
                      <Trophy
                        size={16}
                        style={{ color: "oklch(68% 0.15 70)", flexShrink: 0 }}
                      />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.section>
      </div>
    </Layout>
  );
}

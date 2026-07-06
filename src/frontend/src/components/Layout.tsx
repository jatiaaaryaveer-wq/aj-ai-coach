import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  AudioLines,
  BarChart3,
  Brain,
  Calendar,
  Dumbbell,
  Film,
  Flame,
  GitBranch,
  HeartPulse,
  Home,
  Layers,
  MapIcon,
  Target,
  TrendingUp,
  Trophy,
  Upload,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const NAV_ITEMS = [
  { path: "/", icon: Home, label: "Home", ocid: "nav.home" },
  { path: "/upload", icon: Upload, label: "Analyze", ocid: "nav.upload" },
  {
    path: "/progress",
    icon: TrendingUp,
    label: "Progress",
    ocid: "nav.progress",
  },
  {
    path: "/leaderboard",
    icon: Trophy,
    label: "Rankings",
    ocid: "nav.leaderboard",
  },
  { path: "/profile", icon: User, label: "Profile", ocid: "nav.profile" },
];

const MORE_ITEMS = [
  {
    path: "/weekly-report",
    icon: TrendingUp,
    label: "Weekly Report",
    ocid: "nav.weekly_report",
    emoji: "📊",
  },
  {
    path: "/challenges",
    icon: Flame,
    label: "Challenges",
    ocid: "nav.challenges",
    emoji: "🔥",
  },
  {
    path: "/heatmap",
    icon: MapIcon,
    label: "Heatmap",
    ocid: "nav.heatmap",
    emoji: "🖤",
  },
  {
    path: "/training-plan",
    icon: Dumbbell,
    label: "Training Plan",
    ocid: "nav.training_plan",
    emoji: "💪",
  },
  {
    path: "/mental-performance",
    icon: Brain,
    label: "Mental",
    ocid: "nav.mental_performance",
    emoji: "🧠",
  },
  {
    path: "/tournament-center",
    icon: Trophy,
    label: "Tournaments",
    ocid: "nav.tournament_center",
    emoji: "🏆",
  },
  {
    path: "/opponent-scouting",
    icon: Target,
    label: "Scout",
    ocid: "nav.opponent_scouting",
    emoji: "🎯",
  },
  {
    path: "/match-day",
    icon: Calendar,
    label: "Match Day",
    ocid: "nav.match_day",
    emoji: "📅",
  },
  {
    path: "/shot-stats",
    icon: BarChart3,
    label: "Shot Stats",
    ocid: "nav.shot_stats",
    emoji: "📊",
  },
  {
    path: "/injury-risk",
    icon: HeartPulse,
    label: "Injury Risk",
    ocid: "nav.injury_risk",
    emoji: "🩺",
  },
  {
    path: "/form-momentum",
    icon: Activity,
    label: "Form",
    ocid: "nav.form_momentum",
    emoji: "📈",
  },
  {
    path: "/intensity-zones",
    icon: Layers,
    label: "Zones",
    ocid: "nav.intensity_zones",
    emoji: "⚡",
  },
  {
    path: "/shot-patterns",
    icon: BarChart3,
    label: "Shot Patterns",
    ocid: "nav.shot_patterns",
    emoji: "🎾",
  },
  {
    path: "/tempo-analyzer",
    icon: AudioLines,
    label: "Tempo",
    ocid: "nav.tempo_analyzer",
    emoji: "〰️",
  },
  {
    path: "/replay-vault",
    icon: Film,
    label: "Replay Vault",
    ocid: "nav.replay_vault",
    emoji: "🎬",
  },
  {
    path: "/bracket-tracker",
    icon: GitBranch,
    label: "Bracket Tracker",
    ocid: "nav.bracket_tracker",
    emoji: "🏅",
  },
];

const GOLD = "oklch(68% 0.15 70)";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [showMore, setShowMore] = useState(false);

  return (
    <div
      className="flex flex-col min-h-dvh bg-background"
      style={{ maxWidth: 480, margin: "0 auto" }}
    >
      {/* App Header */}
      <header
        className="sticky top-0 z-40 flex items-center justify-between px-5 py-4 border-b border-border"
        style={{
          background: "oklch(0.12 0 0 / 0.95)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/images/aj-academy-logo.jpg"
            alt="AJ Tennis Academy"
            className="h-10 w-auto object-contain rounded-lg"
          />
          <span className="font-display font-bold text-foreground tracking-tight">
            AJ AI Coach
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="px-2 py-1 rounded-full text-xs font-display font-bold"
            style={{
              background: "oklch(68% 0.15 70 / 0.15)",
              color: "oklch(68% 0.15 70)",
              border: "1px solid oklch(68% 0.15 70 / 0.3)",
            }}
          >
            LVL 12
          </div>
          <div
            className="relative flex items-center justify-center w-8 h-8 rounded-full text-sm"
            style={{ background: "oklch(0.22 0.01 260)" }}
          >
            🔔
            <span
              className="absolute top-0 right-0 w-2 h-2 rounded-full"
              style={{ background: "oklch(65% 0.2 25)" }}
            />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav
        className="fixed bottom-0 z-40 border-t border-border"
        style={{
          width: "100%",
          maxWidth: 480,
          background: "oklch(0.12 0 0 / 0.97)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        {/* More menu overlay */}
        <AnimatePresence>
          {showMore && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22 }}
              className="absolute bottom-full left-0 right-0 border-t border-border"
              style={{
                background: "oklch(0.13 0 0 / 0.98)",
                backdropFilter: "blur(16px)",
              }}
            >
              <div className="px-4 py-4 grid grid-cols-4 gap-3">
                {MORE_ITEMS.map((item) => {
                  const isActive = pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setShowMore(false)}
                      data-ocid={item.ocid}
                      className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-smooth"
                      style={{
                        background: isActive
                          ? `${GOLD}15`
                          : "oklch(0.18 0.01 260)",
                        border: `1px solid ${isActive ? `${GOLD}40` : "oklch(0.24 0.01 260)"}`,
                      }}
                    >
                      <span className="text-xl">{item.emoji}</span>
                      <span
                        className="text-[9px] font-bold text-center leading-tight"
                        style={{
                          color: isActive ? GOLD : "oklch(0.55 0.005 260)",
                        }}
                      >
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-around px-2 py-2 pb-safe">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === "/"
                ? pathname === "/"
                : pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                data-ocid={item.ocid}
                className="flex flex-col items-center gap-1 px-3 py-1.5 relative min-w-0"
                onClick={() => setShowMore(false)}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `${GOLD}12` }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                  />
                )}
                <motion.div
                  animate={{
                    scale: isActive ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <Icon
                    size={20}
                    style={{
                      color: isActive ? GOLD : "oklch(0.55 0.005 260)",
                      filter: isActive
                        ? `drop-shadow(0 0 6px ${GOLD} / 0.8)`
                        : "none",
                    }}
                  />
                </motion.div>
                <span
                  className="text-[10px] font-semibold tracking-wide"
                  style={{ color: isActive ? GOLD : "oklch(0.55 0.005 260)" }}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
          {/* More button */}
          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            className="flex flex-col items-center gap-1 px-3 py-1.5 relative min-w-0"
            data-ocid="nav.more_button"
          >
            {showMore && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute inset-0 rounded-xl"
                style={{ background: `${GOLD}12` }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
              />
            )}
            <span
              className="text-[18px] leading-5"
              style={{
                color: showMore ? GOLD : "oklch(0.55 0.005 260)",
                filter: showMore ? `drop-shadow(0 0 6px ${GOLD})` : "none",
              }}
            >
              …
            </span>
            <span
              className="text-[10px] font-semibold tracking-wide"
              style={{ color: showMore ? GOLD : "oklch(0.55 0.005 260)" }}
            >
              More
            </span>
          </button>
        </div>
        {/* Footer branding */}
        <div className="flex items-center justify-center gap-2.5 pb-3 pt-1">
          <img
            src="/assets/images/aj-academy-logo.jpg"
            alt="AJ Tennis Academy"
            className="h-8 w-auto object-contain rounded-md opacity-80"
          />
          <div className="flex flex-col">
            <span
              className="text-[10px] font-bold tracking-wide"
              style={{ color: "oklch(0.55 0.008 260)" }}
            >
              AJ Tennis Academy
            </span>
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[9px] underline underline-offset-2 transition-colors hover:opacity-70"
              style={{ color: "oklch(0.38 0.005 260)" }}
            >
              Built with Caffeine
            </a>
          </div>
        </div>
      </nav>
    </div>
  );
}

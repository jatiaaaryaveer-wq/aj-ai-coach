import { Layout } from "@/components/Layout";
import { Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";

const LEADERBOARD = [
  {
    rank: 1,
    name: "Zara Williams",
    xp: 9840,
    level: 18,
    ageGroup: "U18",
    avatar: "👑",
  },
  {
    rank: 2,
    name: "Kai Thompson",
    xp: 8210,
    level: 16,
    ageGroup: "U18",
    avatar: "🎾",
  },
  {
    rank: 3,
    name: "Maya Chen",
    xp: 7650,
    level: 15,
    ageGroup: "U18",
    avatar: "⭐",
  },
  {
    rank: 4,
    name: "Alex Jordan",
    xp: 4280,
    level: 12,
    ageGroup: "U18",
    avatar: "🎾",
    isMe: true,
  },
  {
    rank: 5,
    name: "Sam Rivera",
    xp: 3920,
    level: 11,
    ageGroup: "U18",
    avatar: "🔥",
  },
  {
    rank: 6,
    name: "Jordan Lee",
    xp: 3540,
    level: 10,
    ageGroup: "U18",
    avatar: "⚡",
  },
  {
    rank: 7,
    name: "Casey Park",
    xp: 3120,
    level: 9,
    ageGroup: "U18",
    avatar: "💫",
  },
];

const RANK_STYLES = [
  { color: "oklch(68% 0.15 70)", bg: "oklch(68% 0.15 70 / 0.15)", label: "🥇" },
  {
    color: "oklch(80% 0.02 260)",
    bg: "oklch(80% 0.02 260 / 0.1)",
    label: "🥈",
  },
  { color: "oklch(70% 0.12 55)", bg: "oklch(70% 0.12 55 / 0.1)", label: "🥉" },
];

export default function LeaderboardPage() {
  return (
    <Layout>
      <div className="px-5 pt-6 pb-4" data-ocid="leaderboard.page">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-label mb-1">U18 DIVISION</p>
          <h1 className="font-display text-2xl font-black text-foreground mb-5">
            Rankings
          </h1>
        </motion.div>

        {/* Top 3 podium */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-end justify-center gap-3 mb-6"
          data-ocid="leaderboard.podium"
        >
          {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map(
            (player, idx) => {
              const podiumRank = [2, 1, 3][idx];
              const heights = ["h-24", "h-32", "h-20"];
              const style = RANK_STYLES[podiumRank - 1];
              return (
                <div
                  key={player.rank}
                  className="flex flex-col items-center gap-2 flex-1"
                >
                  <div className="text-2xl">{player.avatar}</div>
                  <div className="text-center">
                    <p className="font-display font-bold text-xs text-foreground leading-tight">
                      {player.name.split(" ")[0]}
                    </p>
                    <div className="flex items-center justify-center gap-1 mt-0.5">
                      <Zap size={10} style={{ color: style.color }} />
                      <span
                        className="text-[10px] font-bold"
                        style={{ color: style.color }}
                      >
                        {(player.xp / 1000).toFixed(1)}k
                      </span>
                    </div>
                  </div>
                  <div
                    className={`w-full rounded-t-2xl flex items-center justify-center ${heights[idx]}`}
                    style={{
                      background: style.bg,
                      border: `1px solid ${style.color}40`,
                    }}
                  >
                    <span className="text-2xl">{style.label}</span>
                  </div>
                </div>
              );
            },
          )}
        </motion.div>

        {/* Full rankings list */}
        <div className="space-y-2" data-ocid="leaderboard.list">
          {LEADERBOARD.map((player, i) => {
            const rankStyle =
              player.rank <= 3 ? RANK_STYLES[player.rank - 1] : null;
            return (
              <motion.div
                key={player.rank}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.06 }}
                className="flex items-center gap-3 rounded-2xl p-3 border border-border"
                style={{
                  background: player.isMe
                    ? "oklch(68% 0.15 70 / 0.08)"
                    : "oklch(0.18 0.01 260)",
                  borderColor: player.isMe
                    ? "oklch(68% 0.15 70 / 0.4)"
                    : undefined,
                }}
                data-ocid={`leaderboard.player.${i + 1}`}
              >
                <span
                  className="font-display font-black text-base w-6 text-center"
                  style={{
                    color: rankStyle
                      ? rankStyle.color
                      : "oklch(0.55 0.005 260)",
                  }}
                >
                  {player.rank <= 3 ? rankStyle?.label : `#${player.rank}`}
                </span>
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                  style={{ background: "oklch(0.22 0.01 260)" }}
                >
                  {player.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-foreground">
                      {player.name}
                    </span>
                    {player.isMe && (
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded-full font-bold"
                        style={{
                          background: "oklch(68% 0.15 70 / 0.2)",
                          color: "oklch(68% 0.15 70)",
                        }}
                      >
                        YOU
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Lvl {player.level} · {player.ageGroup}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Zap size={12} style={{ color: "oklch(68% 0.15 70)" }} />
                  <span
                    className="font-display font-bold text-sm"
                    style={{ color: "oklch(68% 0.15 70)" }}
                  >
                    {player.xp.toLocaleString()}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Player of the week */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.55 }}
          className="mt-5 rounded-2xl p-4 border"
          style={{
            background: "oklch(68% 0.15 70 / 0.07)",
            borderColor: "oklch(68% 0.15 70 / 0.3)",
          }}
          data-ocid="leaderboard.player_of_week"
        >
          <div className="flex items-center gap-2 mb-2">
            <Trophy size={14} style={{ color: "oklch(68% 0.15 70)" }} />
            <p className="text-label">PLAYER OF THE WEEK</p>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
              style={{
                background: "oklch(68% 0.15 70 / 0.15)",
                border: "1px solid oklch(68% 0.15 70 / 0.4)",
              }}
            >
              👑
            </div>
            <div>
              <p
                className="font-display font-black text-lg"
                style={{ color: "oklch(68% 0.15 70)" }}
              >
                Zara Williams
              </p>
              <p className="text-xs text-muted-foreground">
                +340 XP this week · 5 sessions
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}

import { Layout } from "@/components/Layout";
import { useNavigate } from "@tanstack/react-router";
import {
  BarChart2,
  Brain,
  ChevronRight,
  Share2,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

const GOLD = "oklch(68% 0.15 70)";
const CARD = "oklch(0.17 0.01 260)";
const RED = "oklch(62% 0.2 25)";
const _GREEN = "oklch(72% 0.18 150)";

// LCG seeded by current week start timestamp
function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function getWeekSeed() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return Math.floor(monday.getTime() / 1000);
}

function getWeekRange() {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(monday)} – ${fmt(sunday)}`;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const INSIGHT_TEMPLATES = [
  (area: string, pct: number) =>
    `Your ${area} improved ${pct}% this week. Continue focusing on loading phase balance to push past 90.`,
  (area: string, pct: number) =>
    `Consistent ${area} work is paying off — ${pct}% gains recorded vs last week.`,
  (area: string, pct: number) =>
    `AI detected a ${pct}% consistency lift in your ${area}. Your weight transfer timing is improving.`,
  (_area: string, pct: number) =>
    `Weekly session streak maintained. Total output up ${pct}% — keep the momentum.`,
  (area: string, _pct: number) =>
    `${area} follow-through mechanics are more controlled. Racket face angle within pro tolerance range.`,
];

const AREAS = ["Forehand", "Backhand", "Serve", "Volley"];

function generateReport() {
  const rand = lcg(getWeekSeed());
  const scores = AREAS.map(() => Math.floor(rand() * 35) + 60);
  const daily = DAYS.map(() => Math.floor(rand() * 30) + 60);
  const insights = Array.from({ length: 3 }, (_, i) => {
    const tmpl = INSIGHT_TEMPLATES[i % INSIGHT_TEMPLATES.length];
    const area = AREAS[Math.floor(rand() * AREAS.length)];
    const pct = Math.floor(rand() * 14) + 5;
    return tmpl(area, pct);
  });
  const minIdx = scores.indexOf(Math.min(...scores));
  return { scores, daily, insights, minIdx };
}

export default function WeeklyReportPage() {
  const navigate = useNavigate();
  const report = generateReport();
  const weekRange = getWeekRange();

  function handleShare() {
    toast.success("Report link copied!", {
      description: "Share your weekly stats with your coach.",
      duration: 3500,
    });
  }

  const maxDaily = Math.max(...report.daily);

  return (
    <Layout>
      <div className="px-5 pt-6 pb-24" data-ocid="weekly-report.page">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <p className="text-label mb-1">AI PERFORMANCE REPORT</p>
          <h1 className="font-display text-2xl font-black text-foreground">
            Weekly Report
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{weekRange}</p>
        </motion.div>

        {/* Score cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="grid grid-cols-2 gap-3 mb-6"
          data-ocid="weekly-report.metrics_grid"
        >
          {AREAS.map((area, i) => {
            const score = report.scores[i];
            const isWeakest = i === report.minIdx;
            return (
              <motion.div
                key={area}
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.07 }}
                className="rounded-2xl p-4 border flex flex-col gap-2 relative overflow-hidden"
                style={{
                  background: isWeakest ? `${RED}0D` : CARD,
                  borderColor: isWeakest ? `${RED}55` : "oklch(0.22 0.01 260)",
                }}
                data-ocid={`weekly-report.score_card.${i + 1}`}
              >
                {isWeakest && (
                  <span
                    className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{ background: `${RED}30`, color: RED }}
                  >
                    WEAKEST
                  </span>
                )}
                <p className="text-label text-[10px]">
                  {area.toUpperCase()} AVG
                </p>
                <span
                  className="font-display font-black text-3xl leading-none"
                  style={{ color: isWeakest ? RED : GOLD }}
                >
                  {score}
                </span>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: isWeakest ? RED : GOLD }}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{
                      delay: 0.25 + i * 0.07,
                      duration: 0.6,
                      ease: "easeOut",
                    }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">out of 100</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Daily trend bar chart */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="rounded-2xl p-4 border border-border mb-5"
          style={{ background: CARD }}
          data-ocid="weekly-report.daily_chart"
        >
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={14} style={{ color: GOLD }} />
            <p className="text-label">7-DAY TREND</p>
          </div>
          <div className="flex items-end gap-1.5 h-20">
            {report.daily.map((val, i) => {
              const heightPct = (val / maxDaily) * 100;
              const todayIdx =
                new Date().getDay() === 0 ? 6 : new Date().getDay() - 1;
              const isToday = i === todayIdx;
              return (
                <div
                  key={DAYS[i]}
                  className="flex flex-col items-center flex-1 gap-1"
                >
                  <motion.div
                    className="w-full rounded-t-md"
                    style={{ background: isToday ? GOLD : `${GOLD}55` }}
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPct}%` }}
                    transition={{
                      delay: 0.3 + i * 0.05,
                      duration: 0.5,
                      ease: "easeOut",
                    }}
                  />
                  <span className="text-[9px] text-muted-foreground font-mono">
                    {DAYS[i]}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* AI Insights */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl p-4 border mb-5 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(16% 0.035 80), oklch(14% 0.02 260))",
            borderColor: `${GOLD}40`,
          }}
          data-ocid="weekly-report.insights_section"
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 0% 0%, oklch(68% 0.15 70 / 0.08), transparent 60%)",
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{
                  background: `${GOLD}20`,
                  border: `1px solid ${GOLD}40`,
                }}
              >
                <Brain size={13} style={{ color: GOLD }} />
              </div>
              <p className="text-label">AI INSIGHTS</p>
            </div>
            <div className="space-y-3">
              {report.insights.map((insight, i) => (
                <motion.div
                  key={insight.slice(0, 20)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <span
                    className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black mt-0.5"
                    style={{ background: `${GOLD}20`, color: GOLD }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-foreground/80 leading-relaxed">
                    {insight}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Weakest area callout */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl p-4 border mb-5 flex items-center gap-4"
          style={{ background: `${RED}0A`, borderColor: `${RED}40` }}
          data-ocid="weekly-report.weakest_callout"
        >
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: `${RED}15`, border: `1px solid ${RED}30` }}
          >
            🎯
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: RED }}
            >
              Focus Area This Week
            </p>
            <p className="font-display font-black text-base text-foreground mt-0.5">
              {AREAS[report.minIdx]}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Score {report.scores[report.minIdx]}/100 — needs the most
              attention
            </p>
          </div>
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="flex flex-col gap-3 pb-4"
        >
          <button
            type="button"
            onClick={() => navigate({ to: "/training-plan" })}
            className="w-full h-13 rounded-2xl flex items-center justify-between px-5 font-display font-bold text-sm transition-smooth active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, oklch(72% 0.18 75))`,
              color: "oklch(12% 0 0)",
            }}
            data-ocid="weekly-report.training_plan_button"
          >
            <span className="flex items-center gap-2">
              <TrendingUp size={15} /> View Training Plan
            </span>
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="w-full h-13 rounded-2xl flex items-center justify-between px-5 font-display font-bold text-sm border transition-smooth active:scale-95"
            style={{
              background: `${GOLD}10`,
              borderColor: `${GOLD}35`,
              color: GOLD,
            }}
            data-ocid="weekly-report.share_button"
          >
            <span className="flex items-center gap-2">
              <Share2 size={15} /> Share Report
            </span>
            <ChevronRight size={15} />
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}

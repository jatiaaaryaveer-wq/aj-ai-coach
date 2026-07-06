import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  PlusCircle,
  Swords,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const GOLD_DIM = "oklch(68% 0.15 70 / 0.7)";

// ── Types
type MatchResult = "win" | "loss";
interface MatchRecord {
  id: string;
  opponentName: string;
  date: string;
  result: MatchResult;
  score: string;
}

// ── Static Data
const NEXT_MATCH_DATE = new Date("2026-05-24T10:00:00");

const UPCOMING_MATCHES = [
  {
    opponent: "Luca Bianchi",
    date: "Sat 24 May",
    time: "10:00 AM",
    venue: "AJ Academy — Court 1",
    surface: "Hard",
    rank: "#8",
    threat: "High",
  },
  {
    opponent: "Kai Watanabe",
    date: "Mon 26 May",
    time: "2:30 PM",
    venue: "National Tennis Centre",
    surface: "Clay",
    rank: "#15",
    threat: "Medium",
  },
  {
    opponent: "Sam Torres",
    date: "Fri 30 May",
    time: "9:00 AM",
    venue: "City Sports Club",
    surface: "Grass",
    rank: "#22",
    threat: "Low",
  },
];

const MATCH_PREP = [
  {
    icon: "🎯",
    title: "Tactical Game Plan",
    desc: "AI-generated strategy vs Bianchi",
    tag: "Ready",
  },
  {
    icon: "💪",
    title: "Warm-Up Routine",
    desc: "12-min pre-match activation protocol",
    tag: "Ready",
  },
  {
    icon: "🧠",
    title: "Mental Priming",
    desc: "Focus ritual — 5 min breathing exercise",
    tag: "Start",
  },
  {
    icon: "📊",
    title: "Opponent Scout Report",
    desc: "Weaknesses: second serve, wide backhand",
    tag: "View",
  },
];

const SURFACE_COLOR: Record<string, string> = {
  Hard: "oklch(55% 0.18 240)",
  Clay: "oklch(62% 0.18 30)",
  Grass: "oklch(58% 0.2 145)",
};

const THREAT_COLOR: Record<string, string> = {
  High: "oklch(65% 0.2 25)",
  Medium: "oklch(68% 0.15 70)",
  Low: "oklch(58% 0.2 145)",
};

const LS_KEY = "aj_match_history";

function loadHistory(): MatchRecord[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as MatchRecord[];
  } catch {
    return [];
  }
}

function saveHistory(records: MatchRecord[]): void {
  localStorage.setItem(LS_KEY, JSON.stringify(records));
}

// ── Countdown Hook
interface TimeLeft {
  days: number;
  hrs: number;
  mins: number;
  secs: number;
}

function useCountdown(target: Date): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => {
    const diff = Math.max(0, target.getTime() - Date.now());
    const totalSecs = Math.floor(diff / 1000);
    return {
      days: Math.floor(totalSecs / 86400),
      hrs: Math.floor((totalSecs % 86400) / 3600),
      mins: Math.floor((totalSecs % 3600) / 60),
      secs: totalSecs % 60,
    };
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      const diff = Math.max(0, target.getTime() - Date.now());
      const totalSecs = Math.floor(diff / 1000);
      setTimeLeft({
        days: Math.floor(totalSecs / 86400),
        hrs: Math.floor((totalSecs % 86400) / 3600),
        mins: Math.floor((totalSecs % 3600) / 60),
        secs: totalSecs % 60,
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
    };
  }, [target]);
  return timeLeft;
}

// ── Countdown Unit
function CountUnit({ value, label }: { value: number; label: string }) {
  const prevRef = useRef(value);
  const changed = prevRef.current !== value;
  prevRef.current = value;
  const padded = String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center gap-0.5">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={padded}
          initial={changed ? { y: -16, opacity: 0 } : false}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 16, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="font-display font-black text-3xl leading-none tabular-nums"
          style={{ color: GOLD }}
        >
          {padded}
        </motion.span>
      </AnimatePresence>
      <span
        className="text-[9px] uppercase tracking-widest font-bold"
        style={{ color: GOLD_DIM }}
      >
        {label}
      </span>
    </div>
  );
}

export default function MatchDayPage() {
  const timeLeft = useCountdown(NEXT_MATCH_DATE);
  const [history, setHistory] = useState<MatchRecord[]>(loadHistory);
  const [showForm, setShowForm] = useState(false);
  const [formOpponent, setFormOpponent] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formResult, setFormResult] = useState<MatchResult>("win");
  const [formScore, setFormScore] = useState("");
  const [saved, setSaved] = useState(false);

  function handleLogResult() {
    if (!formOpponent.trim() || !formDate.trim()) return;
    const record: MatchRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      opponentName: formOpponent.trim(),
      date: formDate,
      result: formResult,
      score: formScore.trim() || "N/A",
    };
    const updated = [record, ...history];
    saveHistory(updated);
    setHistory(updated);
    setFormOpponent("");
    setFormDate("");
    setFormResult("win");
    setFormScore("");
    setShowForm(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const isMatchPassed = NEXT_MATCH_DATE.getTime() <= Date.now();

  return (
    <Layout>
      <div className="px-5 pt-6 pb-16" data-ocid="match_day.page">
        {/* Header with logo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6 flex items-center gap-3"
        >
          <img
            src="/assets/images/aj-logo.jpeg"
            alt="AJ AI Coach logo"
            className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
            style={{ border: `1.5px solid ${GOLD}` }}
          />
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Calendar size={13} style={{ color: GOLD }} />
              <span
                className="text-[11px] uppercase tracking-widest font-bold"
                style={{ color: GOLD }}
              >
                Match Day
              </span>
            </div>
            <h1 className="font-display text-2xl font-black text-foreground">
              Upcoming Matches
            </h1>
          </div>
        </motion.div>

        {/* F1 Countdown */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.04 }}
          className="rounded-2xl p-5 mb-6 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(16% 0.04 70 / 0.95) 0%, oklch(12% 0.01 260) 100%)",
            border: "1.5px solid oklch(68% 0.15 70 / 0.5)",
            boxShadow: "0 0 40px oklch(68% 0.15 70 / 0.14)",
          }}
          data-ocid="match_day.countdown_card"
        >
          <motion.div
            animate={{ opacity: [0.06, 0.16, 0.06] }}
            transition={{
              duration: 3.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute -right-6 top-1/2 -translate-y-1/2 w-32 h-32 rounded-full pointer-events-none"
            style={{ background: GOLD, filter: "blur(20px)" }}
          />
          <div className="flex items-center gap-2 mb-1">
            <Swords size={12} style={{ color: GOLD }} />
            <span
              className="text-[9px] font-black uppercase tracking-widest"
              style={{ color: GOLD }}
            >
              Next Match · Sat 24 May · 10:00 AM
            </span>
          </div>
          <p className="font-display font-black text-lg text-foreground mb-4">
            vs Luca Bianchi
          </p>
          {isMatchPassed ? (
            <p
              className="text-sm font-bold text-center"
              style={{ color: GOLD }}
            >
              Match time — good luck! 🎾
            </p>
          ) : (
            <div className="flex items-center justify-center gap-4">
              <CountUnit value={timeLeft.days} label="DAYS" />
              <span
                className="font-black text-2xl mb-4"
                style={{ color: GOLD_DIM }}
              >
                :
              </span>
              <CountUnit value={timeLeft.hrs} label="HRS" />
              <span
                className="font-black text-2xl mb-4"
                style={{ color: GOLD_DIM }}
              >
                :
              </span>
              <CountUnit value={timeLeft.mins} label="MINS" />
              <span
                className="font-black text-2xl mb-4"
                style={{ color: GOLD_DIM }}
              >
                :
              </span>
              <CountUnit value={timeLeft.secs} label="SECS" />
            </div>
          )}
        </motion.div>

        {/* Today's focus card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl p-4 mb-6 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(22% 0.05 70 / 0.9) 0%, oklch(15% 0.01 260 / 0.95) 100%)",
            border: "1.5px solid oklch(68% 0.15 70 / 0.55)",
            boxShadow: "0 0 28px oklch(68% 0.15 70 / 0.12)",
          }}
          data-ocid="match_day.next_match_card"
        >
          <motion.div
            animate={{ opacity: [0.07, 0.18, 0.07] }}
            transition={{
              duration: 4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-24 h-24 rounded-full pointer-events-none"
            style={{ background: GOLD }}
          />
          <div className="flex items-center gap-2 mb-3">
            <Swords size={13} style={{ color: GOLD }} />
            <span
              className="text-[10px] font-black uppercase tracking-widest"
              style={{ color: GOLD }}
            >
              Today's Focus
            </span>
          </div>
          <div className="flex items-center gap-2.5 mb-2">
            <img
              src="/assets/images/aj-logo.jpeg"
              alt="AJ AI Coach"
              className="w-7 h-7 rounded-lg object-cover flex-shrink-0"
              style={{ border: `1px solid ${GOLD}` }}
            />
            <p className="font-display font-black text-xl text-foreground">
              vs Luca Bianchi
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock size={10} />
              10:00 AM
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={10} />
              Court 1, AJ Academy
            </span>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: "oklch(65% 0.2 25 / 0.18)",
                color: "oklch(65% 0.2 25)",
                border: "1px solid oklch(65% 0.2 25 / 0.35)",
              }}
            >
              ⚠ HIGH THREAT
            </span>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: "oklch(55% 0.18 240 / 0.18)",
                color: "oklch(55% 0.18 240)",
                border: "1px solid oklch(55% 0.18 240 / 0.35)",
              }}
            >
              Hard Court
            </span>
          </div>
        </motion.div>

        {/* Match Prep Checklist */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.16 }}
          className="mb-6"
          data-ocid="match_day.prep_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <Target size={13} style={{ color: GOLD }} />
            <p
              className="text-[11px] uppercase tracking-widest font-bold"
              style={{ color: GOLD }}
            >
              Match Prep
            </p>
          </div>
          <div className="space-y-2">
            {MATCH_PREP.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 + i * 0.07 }}
                className="flex items-center gap-3 rounded-xl p-3 border border-border group cursor-pointer transition-all duration-200 hover:brightness-110"
                style={{ background: "oklch(0.18 0.01 260)" }}
                data-ocid={`match_day.prep_item.${i + 1}`}
              >
                <span className="text-xl">{item.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-foreground">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.desc}
                  </p>
                </div>
                <span
                  className="text-[10px] font-black uppercase tracking-wider flex-shrink-0 px-2.5 py-1 rounded-lg"
                  style={{
                    background: "oklch(68% 0.15 70 / 0.15)",
                    border: "1px solid oklch(68% 0.15 70 / 0.35)",
                    color: GOLD,
                  }}
                >
                  {item.tag}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Full Schedule */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.28 }}
          className="mb-6"
          data-ocid="match_day.schedule_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={13} style={{ color: GOLD }} />
            <p
              className="text-[11px] uppercase tracking-widest font-bold"
              style={{ color: GOLD }}
            >
              Full Schedule
            </p>
          </div>
          <div className="space-y-3">
            {UPCOMING_MATCHES.map((match, i) => (
              <motion.div
                key={match.opponent}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.32 + i * 0.08 }}
                className="rounded-2xl p-4 border border-border"
                style={{ background: "oklch(0.18 0.01 260)" }}
                data-ocid={`match_day.match_item.${i + 1}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Swords size={12} style={{ color: GOLD }} />
                      <p className="font-display font-black text-sm text-foreground">
                        vs {match.opponent}
                      </p>
                      <Badge
                        variant="outline"
                        className="text-[9px] px-1.5 py-0 border-border"
                      >
                        {match.rank}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock size={9} />
                        {match.date} · {match.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <MapPin size={9} className="text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground truncate">
                        {match.venue}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: `${SURFACE_COLOR[match.surface]}18`,
                        color: SURFACE_COLOR[match.surface],
                        border: `1px solid ${SURFACE_COLOR[match.surface]}35`,
                      }}
                    >
                      {match.surface}
                    </span>
                    <span
                      className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: `${THREAT_COLOR[match.threat]}18`,
                        color: THREAT_COLOR[match.threat],
                        border: `1px solid ${THREAT_COLOR[match.threat]}35`,
                      }}
                    >
                      {match.threat}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Log Match Result */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.38 }}
          className="mb-6"
          data-ocid="match_day.log_section"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={13} style={{ color: GOLD }} />
              <p
                className="text-[11px] uppercase tracking-widest font-bold"
                style={{ color: GOLD }}
              >
                Log Match Result
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm((p) => !p)}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-200 hover:brightness-110"
              style={{
                background: "oklch(68% 0.15 70 / 0.15)",
                border: "1px solid oklch(68% 0.15 70 / 0.4)",
                color: GOLD,
              }}
              data-ocid="match_day.log_form_toggle"
            >
              <PlusCircle size={12} />
              {showForm ? "Cancel" : "Add Result"}
            </button>
          </div>

          <AnimatePresence>
            {showForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div
                  className="rounded-2xl p-4 border space-y-3"
                  style={{
                    background: "oklch(0.17 0.015 260)",
                    borderColor: "oklch(68% 0.15 70 / 0.3)",
                  }}
                  data-ocid="match_day.log_form"
                >
                  <div>
                    <label
                      className="text-[10px] uppercase tracking-widest font-bold block mb-1.5"
                      style={{ color: GOLD_DIM }}
                      htmlFor="log-opponent"
                    >
                      Opponent Name
                    </label>
                    <input
                      id="log-opponent"
                      type="text"
                      value={formOpponent}
                      onChange={(e) => setFormOpponent(e.target.value)}
                      placeholder="e.g. Luca Bianchi"
                      className="w-full rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200"
                      style={{
                        background: "oklch(0.14 0.008 260)",
                        border: "1px solid oklch(0.28 0.01 260)",
                        caretColor: GOLD,
                      }}
                      data-ocid="match_day.opponent_input"
                    />
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label
                        className="text-[10px] uppercase tracking-widest font-bold block mb-1.5"
                        style={{ color: GOLD_DIM }}
                        htmlFor="log-date"
                      >
                        Date
                      </label>
                      <input
                        id="log-date"
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full rounded-xl px-3 py-2.5 text-sm text-foreground outline-none transition-all duration-200"
                        style={{
                          background: "oklch(0.14 0.008 260)",
                          border: "1px solid oklch(0.28 0.01 260)",
                          colorScheme: "dark",
                          caretColor: GOLD,
                        }}
                        data-ocid="match_day.date_input"
                      />
                    </div>
                    <div className="flex-1">
                      <label
                        className="text-[10px] uppercase tracking-widest font-bold block mb-1.5"
                        style={{ color: GOLD_DIM }}
                        htmlFor="log-score"
                      >
                        Score
                      </label>
                      <input
                        id="log-score"
                        type="text"
                        value={formScore}
                        onChange={(e) => setFormScore(e.target.value)}
                        placeholder="e.g. 6-3, 7-5"
                        className="w-full rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-all duration-200"
                        style={{
                          background: "oklch(0.14 0.008 260)",
                          border: "1px solid oklch(0.28 0.01 260)",
                          caretColor: GOLD,
                        }}
                        data-ocid="match_day.score_input"
                      />
                    </div>
                  </div>
                  <div>
                    <p
                      className="text-[10px] uppercase tracking-widest font-bold mb-2"
                      style={{ color: GOLD_DIM }}
                    >
                      Result
                    </p>
                    <div className="flex gap-2">
                      {(["win", "loss"] as MatchResult[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setFormResult(r)}
                          className="flex-1 py-2.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-200"
                          style={{
                            background:
                              formResult === r
                                ? r === "win"
                                  ? "oklch(55% 0.2 145 / 0.3)"
                                  : "oklch(65% 0.2 25 / 0.3)"
                                : "oklch(0.14 0.008 260)",
                            border:
                              formResult === r
                                ? r === "win"
                                  ? "1.5px solid oklch(55% 0.2 145 / 0.7)"
                                  : "1.5px solid oklch(65% 0.2 25 / 0.7)"
                                : "1px solid oklch(0.28 0.01 260)",
                            color:
                              formResult === r
                                ? r === "win"
                                  ? "oklch(72% 0.22 145)"
                                  : "oklch(70% 0.22 25)"
                                : "oklch(0.55 0.005 260)",
                          }}
                          data-ocid={`match_day.result_${r}`}
                        >
                          {r === "win" ? "✓ Win" : "✗ Loss"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogResult}
                    disabled={!formOpponent.trim() || !formDate.trim()}
                    className="w-full py-3 rounded-xl font-black text-sm uppercase tracking-widest transition-all duration-200 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: GOLD, color: "oklch(12% 0 0)" }}
                    data-ocid="match_day.save_result_button"
                  >
                    Save Result
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {saved && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="mt-3 rounded-xl px-4 py-2.5 flex items-center gap-2"
                style={{
                  background: "oklch(55% 0.2 145 / 0.15)",
                  border: "1px solid oklch(55% 0.2 145 / 0.4)",
                }}
                data-ocid="match_day.save_success_state"
              >
                <CheckCircle2
                  size={14}
                  style={{ color: "oklch(65% 0.2 145)" }}
                />
                <p
                  className="text-xs font-semibold"
                  style={{ color: "oklch(70% 0.2 145)" }}
                >
                  Match result saved!
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* Match History */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.44 }}
          className="mb-6"
          data-ocid="match_day.history_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={13} style={{ color: GOLD }} />
            <p
              className="text-[11px] uppercase tracking-widest font-bold"
              style={{ color: GOLD }}
            >
              Match History
            </p>
            {history.length > 0 && (
              <span
                className="ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: "oklch(68% 0.15 70 / 0.15)",
                  color: GOLD,
                  border: "1px solid oklch(68% 0.15 70 / 0.3)",
                }}
              >
                {history.length} match{history.length !== 1 ? "es" : ""}
              </span>
            )}
          </div>
          {history.length === 0 ? (
            <div
              className="rounded-2xl p-6 text-center border border-dashed"
              style={{
                background: "oklch(0.15 0.01 260)",
                borderColor: "oklch(0.26 0.01 260)",
              }}
              data-ocid="match_day.history_empty_state"
            >
              <p className="text-2xl mb-2">🎾</p>
              <p className="text-sm font-semibold text-foreground mb-1">
                No matches logged yet
              </p>
              <p className="text-xs text-muted-foreground">
                Log your first result to start tracking your record
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <AnimatePresence>
                {history.map((rec, i) => (
                  <motion.div
                    key={rec.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.28, delay: i * 0.05 }}
                    className="flex items-center gap-3 rounded-2xl p-3.5 border border-border"
                    style={{ background: "oklch(0.18 0.01 260)" }}
                    data-ocid={`match_day.history_item.${i + 1}`}
                  >
                    <div
                      className="w-14 flex-shrink-0 text-center py-1.5 rounded-xl font-black text-[11px] uppercase tracking-wider"
                      style={{
                        background:
                          rec.result === "win"
                            ? "oklch(55% 0.2 145 / 0.2)"
                            : "oklch(65% 0.2 25 / 0.2)",
                        border:
                          rec.result === "win"
                            ? "1px solid oklch(55% 0.2 145 / 0.5)"
                            : "1px solid oklch(65% 0.2 25 / 0.5)",
                        color:
                          rec.result === "win"
                            ? "oklch(72% 0.22 145)"
                            : "oklch(70% 0.22 25)",
                      }}
                    >
                      {rec.result === "win" ? "WIN" : "LOSS"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-foreground truncate">
                        vs {rec.opponentName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {rec.date}
                      </p>
                    </div>
                    <span
                      className="text-sm font-black flex-shrink-0"
                      style={{ color: GOLD }}
                    >
                      {rec.score}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.section>

        {/* XP Incentive */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.52 }}
          className="rounded-2xl p-3 flex items-center gap-3 border"
          style={{
            background: "oklch(68% 0.15 70 / 0.07)",
            borderColor: "oklch(68% 0.15 70 / 0.25)",
          }}
          data-ocid="match_day.xp_incentive"
        >
          <Zap size={18} style={{ color: GOLD }} />
          <p className="text-xs text-muted-foreground">
            <span style={{ color: GOLD }} className="font-bold">
              +150 XP
            </span>{" "}
            earned for completing match prep before your next match
          </p>
          <ChevronRight
            size={14}
            style={{ color: GOLD }}
            className="ml-auto flex-shrink-0"
          />
        </motion.div>
      </div>
    </Layout>
  );
}

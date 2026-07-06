import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useBracketStats,
  useDeleteBracketEntry,
  useListMyBracketEntries,
  useSaveBracketEntry,
  useUpdateBracketEntryStatus,
} from "@/hooks/useBackend";
import type { BracketEntry, MatchStatus } from "@/types";
import { ChevronRight, Plus, Swords, Trophy, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const ROUNDS = ["Quarter Final", "Semi Final", "Final", "Champion"];

type MatchStatusKey = "upcoming" | "in_progress" | "won" | "lost";

function getStatusKey(status: MatchStatus): MatchStatusKey {
  if ("upcoming" in status) return "upcoming";
  if ("in_progress" in status) return "in_progress";
  if ("won" in status) return "won";
  return "lost";
}

const STATUS_CONFIG: Record<
  MatchStatusKey,
  { label: string; color: string; bg: string; pulse: boolean }
> = {
  upcoming: {
    label: "UPCOMING",
    color: GOLD,
    bg: "oklch(68% 0.15 70 / 0.12)",
    pulse: false,
  },
  in_progress: {
    label: "IN PROGRESS",
    color: "oklch(60% 0.2 240)",
    bg: "oklch(60% 0.2 240 / 0.12)",
    pulse: true,
  },
  won: {
    label: "WON",
    color: "oklch(72% 0.18 145)",
    bg: "oklch(72% 0.18 145 / 0.15)",
    pulse: false,
  },
  lost: {
    label: "LOST",
    color: "oklch(62% 0.22 25)",
    bg: "oklch(62% 0.22 25 / 0.12)",
    pulse: false,
  },
};

const NEXT_STATUS: Record<MatchStatusKey, MatchStatus> = {
  upcoming: { in_progress: null },
  in_progress: { won: null },
  won: { won: null },
  lost: { lost: null },
};

const WIN_PROB_MOTIVATIONS: Record<
  string,
  { label: string; quote: string; color: string }
> = {
  HIGH: {
    label: "HIGH CHANCE",
    quote: "You've done the work. Trust the process and go dominate.",
    color: "oklch(72% 0.18 145)",
  },
  TRACK: {
    label: "ON TRACK",
    quote: "Stay consistent. Every point matters — execute your game plan.",
    color: GOLD,
  },
  UNDER: {
    label: "UNDERDOG",
    quote: "Underdogs win every day. Stay fearless and play your best tennis.",
    color: "oklch(60% 0.2 240)",
  },
};

// ─── Static Bracket Visualization ───────────────────────────────────────────

interface BracketSlot {
  round: string;
  player: string;
  opponent: string;
  status: MatchStatusKey;
  highlight?: boolean;
}

const MOCK_BRACKET: BracketSlot[][] = [
  [
    {
      round: "QF",
      player: "YOU",
      opponent: "T. Williams",
      status: "won",
      highlight: true,
    },
    { round: "QF", player: "A. Sharma", opponent: "R. Lee", status: "won" },
    { round: "QF", player: "C. Torres", opponent: "B. Patel", status: "won" },
    { round: "QF", player: "D. Khan", opponent: "E. Müller", status: "won" },
  ],
  [
    {
      round: "SF",
      player: "YOU",
      opponent: "A. Sharma",
      status: "in_progress",
      highlight: true,
    },
    {
      round: "SF",
      player: "C. Torres",
      opponent: "D. Khan",
      status: "upcoming",
    },
  ],
  [
    {
      round: "F",
      player: "YOU",
      opponent: "TBD",
      status: "upcoming",
      highlight: true,
    },
  ],
  [
    {
      round: "🏆",
      player: "CHAMPION",
      opponent: "",
      status: "upcoming",
      highlight: false,
    },
  ],
];

function BracketSlotCard({ slot }: { slot: BracketSlot }) {
  const cfg = STATUS_CONFIG[slot.status];
  return (
    <div
      className="rounded-lg px-2.5 py-1.5 min-w-[88px] text-center relative"
      style={{
        background: slot.highlight
          ? "oklch(68% 0.15 70 / 0.1)"
          : "oklch(0.17 0.01 260)",
        border: `1px solid ${slot.highlight ? "oklch(68% 0.15 70 / 0.5)" : "oklch(0.26 0.01 260)"}`,
        boxShadow: slot.highlight
          ? "0 0 12px oklch(68% 0.15 70 / 0.25)"
          : "none",
      }}
    >
      <div
        className="text-[9px] font-bold tracking-widest mb-0.5"
        style={{ color: GOLD }}
      >
        {slot.round}
      </div>
      <div
        className="text-[10px] font-bold leading-none mb-0.5"
        style={{ color: slot.highlight ? GOLD : "oklch(0.85 0.005 260)" }}
      >
        {slot.player}
      </div>
      {slot.opponent && (
        <div className="text-[9px]" style={{ color: "oklch(0.5 0.005 260)" }}>
          vs {slot.opponent}
        </div>
      )}
      <div
        className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full"
        style={{ background: cfg.color }}
      />
    </div>
  );
}

function BracketTree() {
  return (
    <div
      className="rounded-2xl p-4 overflow-x-auto"
      style={{
        background: "oklch(0.14 0.01 260)",
        border: "1px solid oklch(0.2 0.01 260)",
      }}
    >
      <div
        className="text-[10px] font-bold tracking-widest mb-3"
        style={{ color: GOLD }}
      >
        TOURNAMENT DRAW
      </div>
      <div className="flex items-center gap-0 min-w-max">
        {/* Round 1 — QF */}
        <div className="flex flex-col gap-6 mr-0">
          {MOCK_BRACKET[0].map((slot) => (
            <BracketSlotCard key={`${slot.round}-${slot.player}`} slot={slot} />
          ))}
        </div>
        {/* Connectors QF→SF */}
        <div
          className="flex flex-col justify-around h-full mx-1"
          style={{ gap: "0px" }}
        >
          {(["connector-qf-sf-0", "connector-qf-sf-1"] as const).map(
            (connKey) => (
              <div
                key={connKey}
                className="flex items-center"
                style={{ height: 60 }}
              >
                <div
                  className="w-3 border-t-2 border-r-2 rounded-tr-sm"
                  style={{
                    borderColor: "oklch(68% 0.15 70 / 0.4)",
                    height: 60,
                  }}
                />
              </div>
            ),
          )}
        </div>
        {/* Round 2 — SF */}
        <div className="flex flex-col gap-14 mr-0">
          {MOCK_BRACKET[1].map((slot) => (
            <BracketSlotCard key={`${slot.round}-${slot.player}`} slot={slot} />
          ))}
        </div>
        {/* Connectors SF→F */}
        <div className="flex flex-col justify-around mx-1">
          <div
            className="w-3 border-t-2 border-r-2 rounded-tr-sm"
            style={{ borderColor: "oklch(68% 0.15 70 / 0.4)", height: 60 }}
          />
        </div>
        {/* Round 3 — Final */}
        <div className="flex flex-col gap-6 mr-0">
          {MOCK_BRACKET[2].map((slot) => (
            <BracketSlotCard key={`${slot.round}-${slot.player}`} slot={slot} />
          ))}
        </div>
        {/* Connector F→Champion */}
        <div className="mx-1">
          <ChevronRight size={14} style={{ color: GOLD }} />
        </div>
        {/* Champion slot */}
        <div
          className="flex flex-col items-center justify-center rounded-xl px-3 py-3 gap-1"
          style={{
            background: "oklch(68% 0.15 70 / 0.1)",
            border: "1px solid oklch(68% 0.15 70 / 0.5)",
            boxShadow: "0 0 20px oklch(68% 0.15 70 / 0.3)",
          }}
        >
          <Trophy size={20} style={{ color: GOLD }} />
          <span className="text-[10px] font-bold" style={{ color: GOLD }}>
            CHAMPION
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Win Probability Ring ────────────────────────────────────────────────────

function WinProbRing({ pct }: { pct: number }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color =
    pct >= 65 ? "oklch(72% 0.18 145)" : pct >= 40 ? GOLD : "oklch(62% 0.22 25)";
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 72, height: 72 }}
    >
      <svg
        width="72"
        height="72"
        className="-rotate-90"
        role="img"
        aria-label="Win probability ring indicator"
      >
        <circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke="oklch(0.22 0.01 260)"
          strokeWidth="5"
        />
        <motion.circle
          cx="36"
          cy="36"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-sm font-bold" style={{ color }}>
          {pct}%
        </span>
      </div>
    </div>
  );
}

// ─── Scouting Card ───────────────────────────────────────────────────────────

function BarProgress({ value, color }: { value: number; color: string }) {
  return (
    <div
      className="h-1.5 rounded-full overflow-hidden"
      style={{ background: "oklch(0.22 0.01 260)" }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </div>
  );
}

interface EntryCardProps {
  entry: BracketEntry;
  index: number;
  onStatusUpdate: (id: string, next: MatchStatus) => void;
  onDelete: (id: string) => void;
}

function EntryCard({ entry, index, onStatusUpdate, onDelete }: EntryCardProps) {
  const sk = getStatusKey(entry.matchStatus);
  const cfg = STATUS_CONFIG[sk];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      data-ocid={`bracket.item.${index + 1}`}
      className="rounded-2xl p-4 space-y-3"
      style={{
        background: "oklch(0.16 0.01 260)",
        border: "1px solid oklch(0.23 0.01 260)",
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-bold tracking-wide truncate"
              style={{ color: GOLD }}
            >
              {entry.tournamentName}
            </span>
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: "oklch(68% 0.15 70 / 0.12)",
                color: GOLD,
                border: "1px solid oklch(68% 0.15 70 / 0.3)",
              }}
            >
              {entry.round}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <Swords size={12} style={{ color: "oklch(0.5 0.005 260)" }} />
            <span className="text-sm font-bold text-foreground">
              {entry.opponentName}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(entry.id)}
          data-ocid={`bracket.delete_button.${index + 1}`}
          className="flex-shrink-0 p-1 rounded-lg transition-colors"
          style={{ color: "oklch(0.45 0.01 260)" }}
        >
          <X size={14} />
        </button>
      </div>

      {/* Metrics */}
      <div className="flex items-center gap-3">
        <div className="flex-1 space-y-2">
          <div>
            <div className="flex justify-between mb-1">
              <span
                className="text-[10px]"
                style={{ color: "oklch(0.55 0.005 260)" }}
              >
                MY FORM
              </span>
              <span className="text-[10px] font-bold" style={{ color: GOLD }}>
                {entry.myCurrentFormScore}
              </span>
            </div>
            <BarProgress value={entry.myCurrentFormScore} color={GOLD} />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span
                className="text-[10px]"
                style={{ color: "oklch(0.55 0.005 260)" }}
              >
                OPP STRENGTH
              </span>
              <span
                className="text-[10px] font-bold"
                style={{ color: "oklch(62% 0.22 25)" }}
              >
                {entry.opponentScore}
              </span>
            </div>
            <BarProgress
              value={entry.opponentScore}
              color="oklch(62% 0.22 25)"
            />
          </div>
        </div>
        <div className="flex flex-col items-center gap-1">
          <WinProbRing pct={entry.predictedWinProbability} />
          <span
            className="text-[9px]"
            style={{ color: "oklch(0.45 0.005 260)" }}
          >
            WIN PROB
          </span>
        </div>
      </div>

      {/* Notes */}
      {entry.notes && (
        <p className="text-xs" style={{ color: "oklch(0.5 0.005 260)" }}>
          {entry.notes}
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <span
          className="text-[10px] font-bold px-2 py-1 rounded-full"
          style={{
            background: cfg.bg,
            color: cfg.color,
            border: `1px solid ${cfg.color}40`,
          }}
        >
          {cfg.pulse && (
            <span
              className="inline-block w-1.5 h-1.5 rounded-full mr-1 animate-pulse"
              style={{ background: cfg.color }}
            />
          )}
          {cfg.label}
        </span>
        {sk !== "won" && sk !== "lost" && (
          <button
            type="button"
            onClick={() => onStatusUpdate(entry.id, NEXT_STATUS[sk])}
            data-ocid={`bracket.status_button.${index + 1}`}
            className="text-[10px] font-bold px-2.5 py-1 rounded-lg transition-smooth"
            style={{
              background: "oklch(0.22 0.01 260)",
              color: "oklch(0.65 0.005 260)",
              border: "1px solid oklch(0.28 0.01 260)",
            }}
          >
            {sk === "upcoming" ? "Start Match" : "Mark Won"}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Add Match Form ──────────────────────────────────────────────────────────

interface AddMatchFormData {
  tournamentName: string;
  round: string;
  opponentName: string;
  opponentScore: number;
  myFormScore: number;
  notes: string;
}

const DEFAULT_FORM: AddMatchFormData = {
  tournamentName: "",
  round: "Quarter Final",
  opponentName: "",
  opponentScore: 50,
  myFormScore: 70,
  notes: "",
};

function calcWinProb(myForm: number, oppScore: number): number {
  const diff = myForm - oppScore;
  if (diff > 20) return Math.min(85, 65 + Math.round(diff * 0.5));
  if (diff > 0) return Math.min(70, 55 + Math.round(diff));
  if (diff > -20) return Math.max(35, 50 + Math.round(diff));
  return Math.max(20, 40 + Math.round(diff * 0.5));
}

interface AddMatchFormProps {
  onClose: () => void;
  onSubmit: (data: AddMatchFormData) => void;
  isSubmitting: boolean;
}

function AddMatchForm({ onClose, onSubmit, isSubmitting }: AddMatchFormProps) {
  const [form, setForm] = useState<AddMatchFormData>(DEFAULT_FORM);
  const winProb = calcWinProb(form.myFormScore, form.opponentScore);
  const probColor =
    winProb >= 65
      ? "oklch(72% 0.18 145)"
      : winProb >= 40
        ? GOLD
        : "oklch(62% 0.22 25)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="rounded-2xl p-4 space-y-4"
      data-ocid="bracket.add_form"
      style={{
        background: "oklch(0.16 0.01 260)",
        border: "1px solid oklch(68% 0.15 70 / 0.4)",
        boxShadow: "0 0 24px oklch(68% 0.15 70 / 0.15)",
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold" style={{ color: GOLD }}>
          ADD MATCH
        </span>
        <button type="button" onClick={onClose}>
          <X size={16} style={{ color: "oklch(0.5 0.01 260)" }} />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <span
            className="text-[10px] font-bold mb-1 block"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            TOURNAMENT NAME
          </span>
          <input
            data-ocid="bracket.tournament_input"
            className="w-full rounded-xl px-3 py-2 text-sm bg-background border text-foreground focus:outline-none"
            style={{ borderColor: "oklch(0.28 0.01 260)" }}
            value={form.tournamentName}
            onChange={(e) =>
              setForm((f) => ({ ...f, tournamentName: e.target.value }))
            }
            placeholder="e.g. City Open 2026"
          />
        </div>
        <div>
          <span
            className="text-[10px] font-bold mb-1 block"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            ROUND
          </span>
          <select
            data-ocid="bracket.round_select"
            className="w-full rounded-xl px-3 py-2 text-sm border focus:outline-none"
            style={{
              background: "oklch(0.14 0 0)",
              borderColor: "oklch(0.28 0.01 260)",
              color: "oklch(0.85 0.005 260)",
            }}
            value={form.round}
            onChange={(e) => setForm((f) => ({ ...f, round: e.target.value }))}
          >
            {ROUNDS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span
            className="text-[10px] font-bold mb-1 block"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            OPPONENT NAME
          </span>
          <input
            data-ocid="bracket.opponent_input"
            className="w-full rounded-xl px-3 py-2 text-sm bg-background border text-foreground focus:outline-none"
            style={{ borderColor: "oklch(0.28 0.01 260)" }}
            value={form.opponentName}
            onChange={(e) =>
              setForm((f) => ({ ...f, opponentName: e.target.value }))
            }
            placeholder="e.g. Alex Kim"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span
              className="text-[10px] font-bold"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              MY FORM SCORE
            </span>
            <span className="text-[10px] font-bold" style={{ color: GOLD }}>
              {form.myFormScore}
            </span>
          </div>
          <input
            data-ocid="bracket.my_form_slider"
            type="range"
            min={0}
            max={100}
            value={form.myFormScore}
            onChange={(e) =>
              setForm((f) => ({ ...f, myFormScore: +e.target.value }))
            }
            className="w-full accent-yellow-500"
          />
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span
              className="text-[10px] font-bold"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              OPPONENT STRENGTH
            </span>
            <span
              className="text-[10px] font-bold"
              style={{ color: "oklch(62% 0.22 25)" }}
            >
              {form.opponentScore}
            </span>
          </div>
          <input
            data-ocid="bracket.opp_score_slider"
            type="range"
            min={0}
            max={100}
            value={form.opponentScore}
            onChange={(e) =>
              setForm((f) => ({ ...f, opponentScore: +e.target.value }))
            }
            className="w-full accent-red-500"
          />
        </div>

        <div
          className="flex items-center justify-between rounded-xl px-3 py-2"
          style={{
            background: "oklch(0.12 0 0)",
            border: `1px solid ${probColor}40`,
          }}
        >
          <span
            className="text-[10px] font-bold"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            PREDICTED WIN PROBABILITY
          </span>
          <span className="text-lg font-black" style={{ color: probColor }}>
            {winProb}%
          </span>
        </div>

        <div>
          <span
            className="text-[10px] font-bold mb-1 block"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            NOTES (OPTIONAL)
          </span>
          <textarea
            data-ocid="bracket.notes_textarea"
            className="w-full rounded-xl px-3 py-2 text-sm bg-background border text-foreground focus:outline-none resize-none"
            style={{ borderColor: "oklch(0.28 0.01 260)" }}
            rows={2}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Tactics, reminders, opponent weaknesses..."
          />
        </div>
      </div>

      <Button
        type="button"
        disabled={isSubmitting || !form.tournamentName || !form.opponentName}
        onClick={() => onSubmit({ ...form })}
        data-ocid="bracket.submit_button"
        className="w-full font-bold rounded-xl h-11"
        style={{
          background: GOLD,
          color: "oklch(0.12 0 0)",
        }}
      >
        {isSubmitting ? "Saving..." : "Save Match"}
      </Button>
    </motion.div>
  );
}

// ─── Champion Probability Card ───────────────────────────────────────────────

function ChampionProbCard({ avgProb }: { avgProb: number }) {
  const cat = avgProb > 70 ? "HIGH" : avgProb >= 50 ? "TRACK" : "UNDER";
  const cfg = WIN_PROB_MOTIVATIONS[cat];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      data-ocid="bracket.champion_card"
      className="rounded-2xl p-4 relative overflow-hidden"
      style={{
        background: "oklch(0.15 0.01 260)",
        border: "1px solid oklch(68% 0.15 70 / 0.5)",
        boxShadow: "0 0 32px oklch(68% 0.15 70 / 0.18)",
      }}
    >
      {/* Shimmer */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(105deg, transparent 40%, oklch(68% 0.15 70 / 0.06) 50%, transparent 60%)",
          animation: "shimmer 2.5s ease-in-out infinite",
        }}
      />
      <div className="relative">
        <div className="flex items-center gap-2 mb-1">
          <Trophy size={16} style={{ color: GOLD }} />
          <span
            className="text-[10px] font-bold tracking-widest"
            style={{ color: GOLD }}
          >
            CHAMPION PROBABILITY
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-black" style={{ color: cfg.color }}>
            {cfg.label}
          </span>
          <span
            className="text-sm font-bold px-2 py-0.5 rounded-full"
            style={{ background: `${cfg.color}20`, color: cfg.color }}
          >
            {avgProb}% avg
          </span>
        </div>
        <p
          className="text-xs mt-2 leading-relaxed"
          style={{ color: "oklch(0.6 0.005 260)" }}
        >
          {cfg.quote}
        </p>
      </div>
    </motion.div>
  );
}

// ─── Stat Pill ───────────────────────────────────────────────────────────────

function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <div
      className="flex flex-col items-center px-3 py-2 rounded-xl"
      style={{
        background: "oklch(0.17 0.01 260)",
        border: "1px solid oklch(0.23 0.01 260)",
      }}
    >
      <span className="text-sm font-black" style={{ color: GOLD }}>
        {value}
      </span>
      <span
        className="text-[9px] font-bold tracking-wide mt-0.5"
        style={{ color: "oklch(0.45 0.005 260)" }}
      >
        {label}
      </span>
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function BracketTrackerPage() {
  const [showForm, setShowForm] = useState(false);

  const { data: entries = [] } = useListMyBracketEntries();
  const { data: stats } = useBracketStats();
  const saveMutation = useSaveBracketEntry();
  const updateMutation = useUpdateBracketEntryStatus();
  const deleteMutation = useDeleteBracketEntry();

  const tournamentsEntered = stats
    ? Number(stats.tournamentsEntered)
    : entries.length;
  const matchesWon = stats
    ? Number(stats.matchesWon)
    : entries.filter((e) => "won" in e.matchStatus).length;
  const matchesLost = stats
    ? Number(stats.matchesLost)
    : entries.filter((e) => "lost" in e.matchStatus).length;
  const avgProb = stats
    ? Number(stats.avgPredictedWinProb)
    : entries.length > 0
      ? Math.round(
          entries.reduce((s, e) => s + e.predictedWinProbability, 0) /
            entries.length,
        )
      : 62;

  async function handleAddMatch(data: AddMatchFormData) {
    const winProb = calcWinProb(data.myFormScore, data.opponentScore);
    await saveMutation.mutateAsync({
      tournamentName: data.tournamentName,
      round: data.round,
      opponentName: data.opponentName,
      opponentScore: data.opponentScore,
      myCurrentFormScore: data.myFormScore,
      predictedWinProbability: winProb,
      matchStatus: { upcoming: null },
      notes: data.notes ? data.notes : undefined,
    });
    setShowForm(false);
  }

  async function handleStatusUpdate(id: string, next: MatchStatus) {
    const key = getStatusKey(next);
    await updateMutation.mutateAsync({ id, status: key });
  }

  async function handleDelete(id: string) {
    await deleteMutation.mutateAsync(id);
  }

  return (
    <Layout>
      <div className="px-4 py-5 space-y-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          data-ocid="bracket.page"
        >
          <h1
            className="text-2xl font-black tracking-tighter uppercase leading-none"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: GOLD }}
          >
            BRACKET TRACKER
          </h1>
          <p
            className="text-sm mt-0.5"
            style={{ color: "oklch(0.5 0.005 260)" }}
          >
            Track your tournament run
          </p>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2" data-ocid="bracket.stats_row">
          <StatPill label="ENTERED" value={tournamentsEntered} />
          <StatPill label="WON" value={matchesWon} />
          <StatPill label="LOST" value={matchesLost} />
          <StatPill label="AVG WIN%" value={`${avgProb}%`} />
        </div>

        {/* Champion Prediction */}
        <ChampionProbCard avgProb={avgProb} />

        {/* Bracket Tree */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <BracketTree />
        </motion.div>

        {/* Matches section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              className="text-sm font-bold tracking-wide"
              style={{ color: GOLD }}
            >
              YOUR TOURNAMENT MATCHES
            </h2>
            <Button
              type="button"
              size="sm"
              onClick={() => setShowForm((v) => !v)}
              data-ocid="bracket.add_button"
              className="h-8 gap-1.5 rounded-xl font-bold text-xs"
              style={{ background: GOLD, color: "oklch(0.12 0 0)" }}
            >
              <Plus size={13} />
              Add Match
            </Button>
          </div>

          {/* Add Form */}
          <AnimatePresence>
            {showForm && (
              <AddMatchForm
                onClose={() => setShowForm(false)}
                onSubmit={handleAddMatch}
                isSubmitting={saveMutation.isPending}
              />
            )}
          </AnimatePresence>

          {/* Entry cards */}
          <AnimatePresence>
            {entries.length === 0 && !showForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                data-ocid="bracket.empty_state"
                className="flex flex-col items-center gap-3 py-10 rounded-2xl text-center"
                style={{
                  background: "oklch(0.15 0.01 260)",
                  border: "1px dashed oklch(0.25 0.01 260)",
                }}
              >
                <Trophy size={36} style={{ color: "oklch(0.3 0.01 260)" }} />
                <div>
                  <p
                    className="text-sm font-bold"
                    style={{ color: "oklch(0.5 0.005 260)" }}
                  >
                    No matches yet
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: "oklch(0.38 0.005 260)" }}
                  >
                    Add your first tournament match above
                  </p>
                </div>
              </motion.div>
            )}
            {entries.map((entry, i) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                index={i}
                onStatusUpdate={handleStatusUpdate}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Bottom spacer */}
        <div className="h-4" />
      </div>
    </Layout>
  );
}

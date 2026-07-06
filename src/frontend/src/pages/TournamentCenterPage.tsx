import { Layout } from "@/components/Layout";
import {
  useCreateTournament,
  useListMyTournaments,
  useUpdateChecklistItem,
  useUpdateTournament,
} from "@/hooks/useBackend";
import type { ChecklistItem, Tournament, TournamentResult } from "@/types";
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  MapPin,
  Plus,
  Star,
  Target,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const GOLD_15 = "oklch(68% 0.15 70 / 0.15)";
const GOLD_30 = "oklch(68% 0.15 70 / 0.30)";
const GOLD_50 = "oklch(68% 0.15 70 / 0.50)";

function useCountdown(targetDate: number) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, targetDate - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds, isPast: diff === 0 };
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center"
        style={{
          background: "oklch(0.17 0.01 260)",
          border: `1px solid ${GOLD_30}`,
          boxShadow: `0 0 18px ${GOLD_15}`,
        }}
      >
        <span
          className="text-3xl font-display font-black tabular-nums"
          style={{ color: GOLD }}
        >
          {String(value).padStart(2, "0")}
        </span>
      </div>
      <span
        className="text-[10px] font-bold tracking-widest uppercase"
        style={{ color: "oklch(0.5 0.005 260)" }}
      >
        {label}
      </span>
    </div>
  );
}

function StatusBadge({ status }: { status: Tournament["status"] }) {
  if (status === "Completed") {
    return (
      <span
        className="px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-widest uppercase"
        style={{
          background: GOLD_15,
          color: GOLD,
          border: `1px solid ${GOLD_30}`,
        }}
      >
        COMPLETED
      </span>
    );
  }
  if (status === "InProgress") {
    return (
      <span
        className="px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-widest uppercase"
        style={{
          background: "oklch(55% 0.18 150 / 0.15)",
          color: "oklch(70% 0.18 145)",
          border: "1px solid oklch(70% 0.18 145 / 0.3)",
        }}
      >
        IN PROGRESS
      </span>
    );
  }
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-widest uppercase"
      style={{
        background: "oklch(0.22 0.01 260)",
        color: "oklch(0.62 0.005 260)",
        border: "1px solid oklch(0.3 0.01 260)",
      }}
    >
      UPCOMING
    </span>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div
      className="w-full h-2 rounded-full overflow-hidden"
      style={{ background: "oklch(0.2 0.01 260)" }}
    >
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{
          background: `linear-gradient(90deg, ${GOLD}, oklch(75% 0.18 75))`,
        }}
      />
    </div>
  );
}

interface CreateForm {
  name: string;
  location: string;
  date: string;
  drawSize: string;
  targetRanking: string;
}

const _DEFAULT_CHECKLIST: Omit<ChecklistItem, "id">[] = [
  { text: "Book accommodation", completed: false },
  { text: "Confirm tournament entry", completed: false },
  { text: "Pack rackets & strings", completed: false },
  { text: "Review draw bracket", completed: false },
  { text: "Warm-up plan ready", completed: false },
];

function CreateTournamentModal({ onClose }: { onClose: () => void }) {
  const createMutation = useCreateTournament();
  const [form, setForm] = useState<CreateForm>({
    name: "",
    location: "",
    date: "",
    drawSize: "32",
    targetRanking: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.location || !form.date) return;
    const ms = BigInt(new Date(form.date).getTime());
    await createMutation.mutateAsync({
      name: form.name,
      location: form.location,
      tournamentDate: ms,
      drawSize: Number.parseInt(form.drawSize),
      targetRanking: Number.parseInt(form.targetRanking) || 0,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "oklch(0 0 0 / 0.7)" }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full rounded-t-3xl p-6 pb-10"
        style={{
          background: "oklch(0.14 0.01 260)",
          border: "1px solid oklch(0.22 0.01 260)",
          maxWidth: 480,
        }}
        data-ocid="create_tournament.dialog"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-display font-bold text-foreground">
            New Tournament
          </h2>
          <button
            type="button"
            onClick={onClose}
            data-ocid="create_tournament.close_button"
          >
            <X size={20} style={{ color: "oklch(0.55 0.005 260)" }} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="tournament-name"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Tournament Name
            </label>
            <input
              id="tournament-name"
              className="w-full px-4 py-3 rounded-xl text-sm font-body text-foreground outline-none"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              placeholder="e.g. Junior ITF Grade 5 — London"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              data-ocid="create_tournament.name_input"
              required
            />
          </div>
          <div>
            <label
              htmlFor="tournament-location"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Location
            </label>
            <input
              id="tournament-location"
              className="w-full px-4 py-3 rounded-xl text-sm font-body text-foreground outline-none"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              placeholder="City, Country"
              value={form.location}
              onChange={(e) =>
                setForm((f) => ({ ...f, location: e.target.value }))
              }
              data-ocid="create_tournament.location_input"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="tournament-date"
                className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
                style={{ color: "oklch(0.55 0.005 260)" }}
              >
                Date
              </label>
              <input
                id="tournament-date"
                type="date"
                className="w-full px-4 py-3 rounded-xl text-sm font-body text-foreground outline-none"
                style={{
                  background: "oklch(0.18 0.01 260)",
                  border: "1px solid oklch(0.26 0.01 260)",
                  colorScheme: "dark",
                }}
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                data-ocid="create_tournament.date_input"
                required
              />
            </div>
            <div>
              <label
                htmlFor="tournament-draw-size"
                className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
                style={{ color: "oklch(0.55 0.005 260)" }}
              >
                Draw Size
              </label>
              <select
                id="tournament-draw-size"
                className="w-full px-4 py-3 rounded-xl text-sm font-body text-foreground outline-none"
                style={{
                  background: "oklch(0.18 0.01 260)",
                  border: "1px solid oklch(0.26 0.01 260)",
                  colorScheme: "dark",
                }}
                value={form.drawSize}
                onChange={(e) =>
                  setForm((f) => ({ ...f, drawSize: e.target.value }))
                }
                data-ocid="create_tournament.draw_size_select"
              >
                {[8, 16, 32, 64, 128].map((n) => (
                  <option key={n} value={String(n)}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label
              htmlFor="tournament-target-ranking"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Target Ranking
            </label>
            <input
              id="tournament-target-ranking"
              type="number"
              className="w-full px-4 py-3 rounded-xl text-sm font-body text-foreground outline-none"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              placeholder="e.g. 50"
              value={form.targetRanking}
              onChange={(e) =>
                setForm((f) => ({ ...f, targetRanking: e.target.value }))
              }
              data-ocid="create_tournament.target_ranking_input"
            />
          </div>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wide mt-1 transition-smooth"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
              color: "oklch(0.12 0 0)",
            }}
            data-ocid="create_tournament.submit_button"
          >
            {createMutation.isPending ? "Creating…" : "CREATE TOURNAMENT"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function ResultModal({
  tournament,
  onClose,
}: {
  tournament: Tournament;
  onClose: () => void;
}) {
  const updateMutation = useUpdateTournament();
  const [form, setForm] = useState<TournamentResult>({
    opponentName: "",
    score: "",
    performanceRating: 8,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateMutation.mutateAsync({
      id: tournament.id,
      status: "Completed",
      result: form,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: "oklch(0 0 0 / 0.7)" }}
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="w-full rounded-t-3xl p-6 pb-10"
        style={{
          background: "oklch(0.14 0.01 260)",
          border: "1px solid oklch(0.22 0.01 260)",
          maxWidth: 480,
        }}
        data-ocid="result.dialog"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-display font-bold text-foreground">
            Tournament Result
          </h2>
          <button
            type="button"
            onClick={onClose}
            data-ocid="result.close_button"
          >
            <X size={20} style={{ color: "oklch(0.55 0.005 260)" }} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="result-opponent"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Final Opponent
            </label>
            <input
              id="result-opponent"
              className="w-full px-4 py-3 rounded-xl text-sm text-foreground outline-none"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              placeholder="Opponent Name"
              value={form.opponentName}
              onChange={(e) =>
                setForm((f) => ({ ...f, opponentName: e.target.value }))
              }
              data-ocid="result.opponent_input"
              required
            />
          </div>
          <div>
            <label
              htmlFor="result-score"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Score
            </label>
            <input
              id="result-score"
              className="w-full px-4 py-3 rounded-xl text-sm text-foreground outline-none"
              style={{
                background: "oklch(0.18 0.01 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              placeholder="e.g. 6-4, 7-5"
              value={form.score}
              onChange={(e) =>
                setForm((f) => ({ ...f, score: e.target.value }))
              }
              data-ocid="result.score_input"
              required
            />
          </div>
          <div>
            <label
              htmlFor="result-rating"
              className="text-xs font-bold tracking-wide uppercase mb-1.5 block"
              style={{ color: "oklch(0.55 0.005 260)" }}
            >
              Performance Rating: {form.performanceRating}/10
            </label>
            <input
              id="result-rating"
              type="range"
              min={1}
              max={10}
              value={form.performanceRating}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  performanceRating: Number.parseInt(e.target.value),
                }))
              }
              className="w-full accent-primary"
              data-ocid="result.rating_input"
            />
            <div
              className="flex justify-between text-[10px] mt-1"
              style={{ color: "oklch(0.45 0.005 260)" }}
            >
              <span>1 — Poor</span>
              <span>10 — Elite</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="w-full py-3.5 rounded-xl font-display font-bold text-sm tracking-wide mt-1 transition-smooth"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
              color: "oklch(0.12 0 0)",
            }}
            data-ocid="result.submit_button"
          >
            {updateMutation.isPending ? "Saving…" : "MARK COMPLETE"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function ChecklistSection({ tournament }: { tournament: Tournament }) {
  const updateItem = useUpdateChecklistItem();
  const updateTournament = useUpdateTournament();
  const [newItemText, setNewItemText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const items = tournament.checklistItems;
  const completed = items.filter((i) => i.completed).length;
  const pct =
    items.length > 0 ? Math.round((completed / items.length) * 100) : 0;

  const handleToggle = (item: ChecklistItem) => {
    updateItem.mutate({
      tournamentId: tournament.id,
      itemId: item.id,
      completed: !item.completed,
    });
  };

  const handleAddItem = () => {
    if (!newItemText.trim()) return;
    const newItem: ChecklistItem = {
      id: `item-${Date.now()}`,
      text: newItemText.trim(),
      completed: false,
    };
    updateTournament.mutate({
      id: tournament.id,
      checklistItems: [...items, newItem],
    });
    setNewItemText("");
  };

  return (
    <div
      className="rounded-2xl p-4 mt-3"
      style={{
        background: "oklch(0.16 0.01 260)",
        border: "1px solid oklch(0.22 0.01 260)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: GOLD }}
        >
          Pre-Match Checklist
        </span>
        <span
          className="text-xs font-bold"
          style={{ color: "oklch(0.55 0.005 260)" }}
        >
          {completed}/{items.length}
        </span>
      </div>
      <ProgressBar value={pct} />
      <p
        className="text-[11px] mt-1 mb-3"
        style={{ color: "oklch(0.5 0.005 260)" }}
      >
        {pct}% ready
      </p>
      <div className="flex flex-col gap-2">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleToggle(item)}
            className="flex items-center gap-3 text-left w-full transition-smooth"
            data-ocid={`checklist.item.${idx + 1}`}
          >
            {item.completed ? (
              <CheckCircle2 size={18} style={{ color: GOLD, flexShrink: 0 }} />
            ) : (
              <Circle
                size={18}
                style={{ color: "oklch(0.38 0.005 260)", flexShrink: 0 }}
              />
            )}
            <span
              className="text-sm"
              style={{
                color: item.completed
                  ? "oklch(0.5 0.005 260)"
                  : "oklch(0.82 0.005 260)",
                textDecoration: item.completed ? "line-through" : "none",
              }}
            >
              {item.text}
            </span>
          </button>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <input
          ref={inputRef}
          className="flex-1 px-3 py-2.5 rounded-xl text-sm text-foreground outline-none"
          style={{
            background: "oklch(0.19 0.01 260)",
            border: "1px solid oklch(0.28 0.01 260)",
          }}
          placeholder="Add checklist item…"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
          data-ocid="checklist.new_item_input"
        />
        <button
          type="button"
          onClick={handleAddItem}
          className="px-3 rounded-xl flex items-center justify-center transition-smooth"
          style={{ background: GOLD_15, border: `1px solid ${GOLD_30}` }}
          data-ocid="checklist.add_button"
        >
          <Plus size={16} style={{ color: GOLD }} />
        </button>
      </div>
    </div>
  );
}

function TournamentCard({
  tournament,
  index,
}: { tournament: Tournament; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const dateMs = Number(tournament.tournamentDate);
  const countdown = useCountdown(dateMs);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08, duration: 0.35 }}
        className="rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.15 0.01 260)",
          border:
            tournament.status === "Completed"
              ? `1px solid ${GOLD_30}`
              : "1px solid oklch(0.22 0.01 260)",
        }}
        data-ocid={`tournament.item.${index + 1}`}
      >
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <StatusBadge status={tournament.status} />
              <h3 className="font-display font-bold text-sm text-foreground mt-2 leading-tight truncate">
                {tournament.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <MapPin
                  size={11}
                  style={{ color: "oklch(0.5 0.005 260)", flexShrink: 0 }}
                />
                <span
                  className="text-xs truncate"
                  style={{ color: "oklch(0.5 0.005 260)" }}
                >
                  {tournament.location}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="flex items-center gap-1">
                <Users size={11} style={{ color: "oklch(0.5 0.005 260)" }} />
                <span
                  className="text-[11px]"
                  style={{ color: "oklch(0.55 0.005 260)" }}
                >
                  Draw {tournament.drawSize}
                </span>
              </div>
              {tournament.targetRanking > 0 && (
                <div className="flex items-center gap-1">
                  <Target size={11} style={{ color: "oklch(0.5 0.005 260)" }} />
                  <span
                    className="text-[11px]"
                    style={{ color: "oklch(0.55 0.005 260)" }}
                  >
                    Rank #{tournament.targetRanking}
                  </span>
                </div>
              )}
            </div>
          </div>

          {tournament.status === "Completed" && tournament.result ? (
            <div
              className="rounded-xl px-3 py-2.5 flex items-center justify-between"
              style={{ background: GOLD_15, border: `1px solid ${GOLD_30}` }}
            >
              <div>
                <p className="text-[11px] font-bold" style={{ color: GOLD }}>
                  vs {tournament.result.opponentName}
                </p>
                <p className="text-sm font-display font-bold text-foreground">
                  {tournament.result.score}
                </p>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({
                  length: tournament.result.performanceRating,
                }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static display
                  <Star key={i} size={10} fill={GOLD} style={{ color: GOLD }} />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Clock size={12} style={{ color: "oklch(0.5 0.005 260)" }} />
              <span
                className="text-xs"
                style={{ color: "oklch(0.5 0.005 260)" }}
              >
                {countdown.isPast
                  ? "Tournament day!"
                  : `${countdown.days}d ${countdown.hours}h ${countdown.minutes}m`}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 mt-3">
            {tournament.status !== "Completed" && (
              <button
                type="button"
                onClick={() => setShowResult(true)}
                className="flex-1 py-2 rounded-xl text-xs font-bold tracking-wide transition-smooth"
                style={{
                  background: GOLD_15,
                  color: GOLD,
                  border: `1px solid ${GOLD_30}`,
                }}
                data-ocid={`tournament.mark_complete_button.${index + 1}`}
              >
                Mark Complete
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="px-3 py-2 rounded-xl flex items-center gap-1 text-xs font-bold transition-smooth"
              style={{
                background: "oklch(0.2 0.01 260)",
                color: "oklch(0.6 0.005 260)",
                border: "1px solid oklch(0.26 0.01 260)",
              }}
              data-ocid={`tournament.expand_button.${index + 1}`}
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              Checklist
            </button>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden px-4 pb-4"
            >
              <ChecklistSection tournament={tournament} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {showResult && (
          <ResultModal
            tournament={tournament}
            onClose={() => setShowResult(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function NextTournamentHero({
  tournament,
}: { tournament: Tournament | undefined }) {
  const dateMs = tournament
    ? Number(tournament.tournamentDate)
    : Date.now() + 86400000 * 7;
  const countdown = useCountdown(dateMs);

  if (!tournament) {
    return (
      <div
        className="rounded-3xl p-6 flex flex-col items-center justify-center gap-3 text-center"
        style={{
          background: "oklch(0.16 0.015 260)",
          border: `1px solid ${GOLD_30}`,
          boxShadow: `0 0 40px ${GOLD_15}`,
          minHeight: 180,
        }}
        data-ocid="tournament.hero_empty_state"
      >
        <Trophy size={36} style={{ color: GOLD }} />
        <p className="font-display font-bold text-foreground text-base">
          No upcoming tournament
        </p>
        <p className="text-sm" style={{ color: "oklch(0.55 0.005 260)" }}>
          Create your first tournament to start the countdown.
        </p>
      </div>
    );
  }

  return (
    <div
      className="rounded-3xl p-5"
      style={{
        background:
          "linear-gradient(145deg, oklch(0.17 0.025 70), oklch(0.14 0.01 260))",
        border: `1px solid ${GOLD_30}`,
        boxShadow: `0 0 50px ${GOLD_15}`,
      }}
      data-ocid="tournament.hero_card"
    >
      <div className="flex items-center gap-2 mb-1">
        <Trophy size={14} style={{ color: GOLD }} />
        <span
          className="text-[11px] font-black tracking-widest uppercase"
          style={{ color: GOLD }}
        >
          Next Tournament
        </span>
      </div>
      <h2 className="font-display font-black text-lg text-foreground leading-tight mb-0.5">
        {tournament.name}
      </h2>
      <div className="flex items-center gap-1.5 mb-4">
        <MapPin size={12} style={{ color: "oklch(0.55 0.005 260)" }} />
        <span className="text-xs" style={{ color: "oklch(0.6 0.005 260)" }}>
          {tournament.location}
        </span>
        <span
          className="text-xs mx-1"
          style={{ color: "oklch(0.35 0.005 260)" }}
        >
          ·
        </span>
        <CalendarDays size={12} style={{ color: "oklch(0.55 0.005 260)" }} />
        <span className="text-xs" style={{ color: "oklch(0.6 0.005 260)" }}>
          {new Date(Number(tournament.tournamentDate)).toLocaleDateString(
            "en-GB",
            { day: "numeric", month: "short", year: "numeric" },
          )}
        </span>
      </div>
      <div className="flex items-center gap-3 justify-center">
        <CountdownUnit value={countdown.days} label="days" />
        <span
          className="text-2xl font-black"
          style={{ color: GOLD_50, marginTop: -20 }}
        >
          :
        </span>
        <CountdownUnit value={countdown.hours} label="hrs" />
        <span
          className="text-2xl font-black"
          style={{ color: GOLD_50, marginTop: -20 }}
        >
          :
        </span>
        <CountdownUnit value={countdown.minutes} label="min" />
        <span
          className="text-2xl font-black"
          style={{ color: GOLD_50, marginTop: -20 }}
        >
          :
        </span>
        <CountdownUnit value={countdown.seconds} label="sec" />
      </div>
    </div>
  );
}

export default function TournamentCenterPage() {
  const { data: tournaments = [], isLoading } = useListMyTournaments();
  const [showCreate, setShowCreate] = useState(false);

  const nextTournament = tournaments
    .filter((t) => t.status === "Upcoming" || t.status === "InProgress")
    .sort((a, b) => Number(a.tournamentDate) - Number(b.tournamentDate))[0];

  return (
    <Layout>
      <div className="px-4 pt-5 pb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="font-display font-black text-xl text-foreground">
              Tournament
            </h1>
            <p
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              Command Center
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black tracking-wide transition-smooth"
            style={{
              background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
              color: "oklch(0.12 0 0)",
            }}
            data-ocid="tournament.create_button"
          >
            <Plus size={14} />
            NEW
          </button>
        </div>

        {/* Hero Countdown */}
        <NextTournamentHero tournament={nextTournament} />

        {/* Tournaments List */}
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-sm font-display font-bold text-foreground">
              My Tournaments
            </h2>
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-bold"
              style={{ background: GOLD_15, color: GOLD }}
            >
              {tournaments.length}
            </span>
          </div>

          {isLoading ? (
            <div
              className="flex flex-col gap-3"
              data-ocid="tournament.loading_state"
            >
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-36 rounded-2xl animate-pulse"
                  style={{ background: "oklch(0.16 0.01 260)" }}
                />
              ))}
            </div>
          ) : tournaments.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center gap-3 py-12 text-center"
              data-ocid="tournament.empty_state"
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: GOLD_15, border: `1px solid ${GOLD_30}` }}
              >
                <Trophy size={28} style={{ color: GOLD }} />
              </div>
              <p className="font-display font-bold text-foreground">
                No tournaments yet
              </p>
              <p className="text-sm" style={{ color: "oklch(0.5 0.005 260)" }}>
                Add your first upcoming tournament to start tracking.
              </p>
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="px-5 py-2.5 rounded-xl text-sm font-black tracking-wide mt-1 transition-smooth"
                style={{
                  background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
                  color: "oklch(0.12 0 0)",
                }}
                data-ocid="tournament.empty_create_button"
              >
                Create Tournament
              </button>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-3">
              {tournaments.map((t, idx) => (
                <TournamentCard key={t.id} tournament={t} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showCreate && (
          <CreateTournamentModal onClose={() => setShowCreate(false)} />
        )}
      </AnimatePresence>
    </Layout>
  );
}

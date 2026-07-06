import type {
  OpponentProfile as BackendOpponentProfile,
  OpponentReport,
  StrokeHint,
  TacticRec,
} from "@/backend";
import { StrokeHint as StrokeHintEnum } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useDeleteOpponentProfile,
  useGenerateScoutingReport,
  useListMyOpponents,
  useSaveOpponentProfile,
} from "@/hooks/useBackend";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  ChevronDown,
  ChevronUp,
  Clock,
  Shield,
  Target,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

// ── Constants ────────────────────────────────────────────────────────
const STROKE_HINTS: { key: StrokeHint; label: string; emoji: string }[] = [
  { key: StrokeHintEnum.forehand, label: "Forehand", emoji: "✊" },
  { key: StrokeHintEnum.backhand, label: "Backhand", emoji: "🤜" },
  { key: StrokeHintEnum.serve, label: "Serve", emoji: "🎾" },
  { key: StrokeHintEnum.volley, label: "Volley", emoji: "🏃" },
  { key: StrokeHintEnum.overhead, label: "Overhead", emoji: "☝️" },
];

const GOLD = "oklch(68% 0.15 70)";
const GOLD_BG = "oklch(68% 0.15 70 / 0.12)";
const GOLD_BORDER = "oklch(68% 0.15 70 / 0.3)";
const RED = "oklch(62% 0.2 25)";
const RED_BG = "oklch(62% 0.2 25 / 0.1)";
const RED_BORDER = "oklch(62% 0.2 25 / 0.3)";
const AMBER = "oklch(78% 0.17 85)";
const AMBER_BG = "oklch(78% 0.17 85 / 0.1)";
const AMBER_BORDER = "oklch(78% 0.17 85 / 0.3)";
const CARD_BG = "oklch(0.15 0.01 260)";
const CARD_BORDER = "oklch(0.22 0.01 260)";
const SURFACE_BG = "oklch(0.12 0.01 260)";

function formatDate(ts: bigint): string {
  return new Date(Number(ts)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// ── Analysing Loader ─────────────────────────────────────────────────
function AnalyzingLoader() {
  const steps = [
    "Scanning movement patterns…",
    "Mapping court positioning…",
    "Detecting tactical tendencies…",
    "Generating scouting report…",
  ];
  const [step] = useState(0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-2xl p-8 text-center space-y-5 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, oklch(16% 0.04 260), oklch(13% 0.02 260))",
        border: `1px solid ${GOLD_BORDER}`,
      }}
      data-ocid="opponent-scouting.loading_state"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% -20%, oklch(68% 0.15 70 / 0.15), transparent 65%)",
        }}
      />
      <div className="relative z-10 space-y-4">
        <div className="flex justify-center">
          <div className="relative w-16 h-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
              className="absolute inset-0 rounded-full"
              style={{
                border: `2px solid ${GOLD}`,
                borderTopColor: "transparent",
              }}
            />
            <div
              className="absolute inset-2 rounded-full flex items-center justify-center"
              style={{ background: GOLD_BG }}
            >
              <Brain size={20} style={{ color: GOLD }} />
            </div>
          </div>
        </div>
        <div>
          <p
            className="font-display font-black text-lg"
            style={{ color: GOLD }}
          >
            AI Analyzing…
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {steps[step % steps.length]}
          </p>
        </div>
        <div className="space-y-2">
          {steps.map((s, i) => (
            <motion.div
              key={s}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: i <= step ? 1 : 0.3, x: 0 }}
              transition={{ delay: i * 0.6, duration: 0.4 }}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: i <= step ? GOLD : CARD_BORDER }}
              />
              {s}
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ── Scout Report Card ────────────────────────────────────────────────
function ScoutReportCard({
  report,
  opponentName,
  onSave,
  isSaving,
}: {
  report: OpponentReport;
  opponentName: string;
  onSave: () => void;
  isSaving: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-4"
      data-ocid="opponent-scouting.report_card"
    >
      {/* Header */}
      <div
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, oklch(16% 0.05 80), oklch(13% 0.02 260))",
          border: `1px solid ${GOLD_BORDER}`,
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 0% 50%, oklch(68% 0.15 70 / 0.12), transparent 60%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ background: GOLD_BG, border: `1px solid ${GOLD_BORDER}` }}
          >
            🕵️
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider">
              AI Scouting Report
            </p>
            <h3 className="font-display font-black text-lg text-foreground truncate">
              {opponentName}
            </h3>
            {report.scoutingSummary && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {report.scoutingSummary}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Detected Weaknesses */}
      {report.detectedWeaknesses.length > 0 && (
        <div
          className="rounded-2xl p-5"
          style={{ background: RED_BG, border: `1px solid ${RED_BORDER}` }}
          data-ocid="opponent-scouting.weaknesses_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} style={{ color: RED }} />
            <p
              className="font-display font-bold text-sm"
              style={{ color: RED }}
            >
              Detected Weaknesses
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {report.detectedWeaknesses.map((w) => (
              <Badge
                key={w}
                className="text-xs font-semibold px-2.5 py-1"
                style={{
                  background: RED_BG,
                  color: RED,
                  border: `1px solid ${RED_BORDER}`,
                }}
              >
                {w}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Movement Tendencies */}
      {report.movementTendencies.length > 0 && (
        <div
          className="rounded-2xl p-5"
          style={{ background: AMBER_BG, border: `1px solid ${AMBER_BORDER}` }}
          data-ocid="opponent-scouting.tendencies_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={14} style={{ color: AMBER }} />
            <p
              className="font-display font-bold text-sm"
              style={{ color: AMBER }}
            >
              Movement Tendencies
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {report.movementTendencies.map((t) => (
              <Badge
                key={t}
                className="text-xs font-semibold px-2.5 py-1"
                style={{
                  background: AMBER_BG,
                  color: AMBER,
                  border: `1px solid ${AMBER_BORDER}`,
                }}
              >
                {t}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Tactical Recommendations */}
      {report.tacticalRecommendations.length > 0 && (
        <div
          className="rounded-2xl p-5 space-y-3"
          style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
          data-ocid="opponent-scouting.tactics_section"
        >
          <div className="flex items-center gap-2 mb-1">
            <Target size={14} style={{ color: GOLD }} />
            <p
              className="font-display font-bold text-sm"
              style={{ color: GOLD }}
            >
              Tactical Recommendations
            </p>
          </div>
          <div className="space-y-3">
            {[...report.tacticalRecommendations]
              .sort(
                (a, b) =>
                  Number(b.effectivenessScore) - Number(a.effectivenessScore),
              )
              .map((rec, i) => (
                <TacticCard key={rec.text} rec={rec} rank={i + 1} />
              ))}
          </div>
        </div>
      )}

      {/* Save Button */}
      <Button
        onClick={onSave}
        disabled={isSaving}
        className="w-full font-display font-bold rounded-xl h-12 text-sm"
        style={{
          background: `linear-gradient(135deg, ${GOLD}, oklch(72% 0.18 75))`,
          color: "oklch(12% 0 0)",
        }}
        data-ocid="opponent-scouting.save_button"
      >
        {isSaving ? (
          <span className="flex items-center gap-2">
            <Clock size={14} className="animate-spin" /> Saving Profile…
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Shield size={14} /> Save to Opponent Library
          </span>
        )}
      </Button>
    </motion.div>
  );
}

function TacticCard({ rec, rank }: { rec: TacticRec; rank: number }) {
  const score = Number(rec.effectivenessScore);
  const color =
    score >= 85 ? GOLD : score >= 70 ? AMBER : "oklch(70% 0.18 145)";
  const colorBg =
    score >= 85
      ? GOLD_BG
      : score >= 70
        ? AMBER_BG
        : "oklch(70% 0.18 145 / 0.1)";
  const colorBorder =
    score >= 85
      ? GOLD_BORDER
      : score >= 70
        ? AMBER_BORDER
        : "oklch(70% 0.18 145 / 0.3)";

  return (
    <div
      className="rounded-xl p-4 flex items-center gap-3"
      style={{ background: colorBg, border: `1px solid ${colorBorder}` }}
      data-ocid={`opponent-scouting.tactic.${rank}`}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 font-display font-black text-sm"
        style={{
          background: colorBg,
          color,
          border: `1px solid ${colorBorder}`,
        }}
      >
        #{rank}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground leading-tight">
          {rec.text}
        </p>
      </div>
      <div className="flex-shrink-0 text-right">
        <p
          className="font-display font-black text-lg leading-none"
          style={{ color }}
        >
          {score}%
        </p>
        <p className="text-[10px] text-muted-foreground">effective</p>
      </div>
    </div>
  );
}

// ── Library Card ─────────────────────────────────────────────────────
function OpponentLibraryCard({
  opponent,
  onDelete,
  isDeleting,
}: {
  opponent: BackendOpponentProfile;
  onDelete: (id: bigint) => void;
  isDeleting: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: CARD_BG, border: `1px solid ${CARD_BORDER}` }}
    >
      <div className="p-4 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
          style={{ background: GOLD_BG, border: `1px solid ${GOLD_BORDER}` }}
        >
          🎯
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-sm text-foreground truncate">
            {opponent.name}
          </p>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1">
            <Clock size={10} />
            {formatDate(opponent.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: GOLD_BG, border: `1px solid ${GOLD_BORDER}` }}
            data-ocid="opponent-scouting.library_expand_button"
          >
            {expanded ? (
              <ChevronUp size={14} style={{ color: GOLD }} />
            ) : (
              <ChevronDown size={14} style={{ color: GOLD }} />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDelete(opponent.id)}
            disabled={isDeleting}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ background: RED_BG, border: `1px solid ${RED_BORDER}` }}
            data-ocid="opponent-scouting.library_delete_button"
          >
            <Trash2 size={13} style={{ color: RED }} />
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
            className="overflow-hidden"
          >
            <div
              className="px-4 pb-4 space-y-3"
              style={{ borderTop: `1px solid ${CARD_BORDER}` }}
            >
              {opponent.detectedWeaknesses.length > 0 && (
                <div className="pt-3">
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: RED }}
                  >
                    Weaknesses
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {opponent.detectedWeaknesses.map((w) => (
                      <Badge
                        key={w}
                        className="text-[10px] px-2 py-0.5"
                        style={{
                          background: RED_BG,
                          color: RED,
                          border: `1px solid ${RED_BORDER}`,
                        }}
                      >
                        {w}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {opponent.movementTendencies.length > 0 && (
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: AMBER }}
                  >
                    Tendencies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {opponent.movementTendencies.map((t) => (
                      <Badge
                        key={t}
                        className="text-[10px] px-2 py-0.5"
                        style={{
                          background: AMBER_BG,
                          color: AMBER,
                          border: `1px solid ${AMBER_BORDER}`,
                        }}
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {opponent.tacticalRecommendations.length > 0 && (
                <div>
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider mb-2"
                    style={{ color: GOLD }}
                  >
                    Top Tactic
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {
                      opponent.tacticalRecommendations.sort(
                        (a, b) =>
                          Number(b.effectivenessScore) -
                          Number(a.effectivenessScore),
                      )[0]?.text
                    }
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────
export default function OpponentScoutingPage() {
  const [opponentName, setOpponentName] = useState("");
  const [selectedHints, setSelectedHints] = useState<StrokeHint[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [report, setReport] = useState<OpponentReport | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateReport = useGenerateScoutingReport();
  const saveProfile = useSaveOpponentProfile();
  const { data: opponents = [] } = useListMyOpponents();
  const deleteOpponent = useDeleteOpponentProfile();

  function toggleHint(hint: StrokeHint) {
    setSelectedHints((prev) =>
      prev.includes(hint) ? prev.filter((h) => h !== hint) : [...prev, hint],
    );
  }

  async function handleAnalyze() {
    if (!opponentName.trim()) return;
    const hints =
      selectedHints.length > 0
        ? selectedHints
        : (Object.values(StrokeHintEnum) as StrokeHint[]);
    const result = await generateReport.mutateAsync({
      opponentName: opponentName.trim(),
      videoContext: hints,
    });
    setReport(result);
    setSavedSuccess(false);
  }

  async function handleSave() {
    if (!report) return;
    await saveProfile.mutateAsync({
      name: opponentName.trim(),
      videoUrl: undefined,
      tacticalRecommendations: report.tacticalRecommendations,
      detectedWeaknesses: report.detectedWeaknesses,
      movementTendencies: report.movementTendencies,
    });
    setSavedSuccess(true);
    setReport(null);
    setOpponentName("");
    setSelectedHints([]);
    setVideoFile(null);
  }

  const canAnalyze =
    opponentName.trim().length >= 2 && !generateReport.isPending;

  return (
    <Layout>
      <div className="px-4 py-5 max-w-lg mx-auto space-y-6 pb-10">
        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-2xl p-6 relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, oklch(18% 0.04 260), oklch(13% 0.02 260))",
            border: `1px solid ${GOLD_BORDER}`,
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% -20%, oklch(68% 0.15 70 / 0.18), transparent 65%)",
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{
                  background: GOLD_BG,
                  border: `1px solid ${GOLD_BORDER}`,
                }}
              >
                🕵️
              </div>
              <div>
                <h1 className="font-display font-black text-xl text-foreground">
                  Opponent Intelligence
                </h1>
                <p className="text-xs text-muted-foreground">
                  Upload their video, reveal their weaknesses
                </p>
              </div>
            </div>
            <div
              className="rounded-xl p-3 flex items-center gap-2"
              style={{
                background: GOLD_BG,
                border: `1px solid ${GOLD_BORDER}`,
              }}
            >
              <Brain size={14} style={{ color: GOLD }} />
              <p className="text-xs" style={{ color: GOLD }}>
                AI scans movement, shot patterns & tactical tendencies
              </p>
            </div>
          </div>
        </motion.div>

        {/* Success Banner */}
        <AnimatePresence>
          {savedSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-xl px-4 py-3 flex items-center justify-between"
              style={{
                background: "oklch(70% 0.18 145 / 0.1)",
                border: "1px solid oklch(70% 0.18 145 / 0.35)",
              }}
              data-ocid="opponent-scouting.success_state"
            >
              <p
                className="text-sm font-semibold"
                style={{ color: "oklch(70% 0.18 145)" }}
              >
                ✓ Opponent saved to library
              </p>
              <button
                type="button"
                onClick={() => setSavedSuccess(false)}
                className="text-muted-foreground"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Form */}
        <AnimatePresence mode="wait">
          {!generateReport.isPending && !report && (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Opponent Name */}
              <div data-ocid="opponent-scouting.name_section">
                <label
                  htmlFor="opponent-name"
                  className="block text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-2"
                >
                  Opponent Name
                </label>
                <input
                  id="opponent-name"
                  type="text"
                  value={opponentName}
                  onChange={(e) => setOpponentName(e.target.value)}
                  placeholder="e.g. Rafael Nadal, Player #5…"
                  className="w-full rounded-xl px-4 py-3.5 text-sm font-semibold bg-transparent outline-none placeholder:text-muted-foreground/50 transition-colors"
                  style={{
                    background: CARD_BG,
                    border:
                      opponentName.trim().length >= 2
                        ? `1.5px solid ${GOLD}`
                        : `1px solid ${CARD_BORDER}`,
                    color: "oklch(0.9 0.005 260)",
                  }}
                  data-ocid="opponent-scouting.name_input"
                />
              </div>

              {/* Stroke Hints */}
              <div data-ocid="opponent-scouting.hints_section">
                <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  Stroke Focus{" "}
                  <span className="font-normal normal-case">
                    (optional — select what to analyse)
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {STROKE_HINTS.map((hint) => {
                    const active = selectedHints.includes(hint.key);
                    return (
                      <button
                        key={hint.key}
                        type="button"
                        onClick={() => toggleHint(hint.key)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-display font-bold transition-all active:scale-95"
                        style={{
                          background: active ? GOLD_BG : CARD_BG,
                          border: active
                            ? `1.5px solid ${GOLD}`
                            : `1px solid ${CARD_BORDER}`,
                          color: active ? GOLD : "oklch(0.6 0.005 260)",
                        }}
                        data-ocid={`opponent-scouting.hint_${hint.key}`}
                      >
                        <span>{hint.emoji}</span>
                        {hint.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Video Upload */}
              <div data-ocid="opponent-scouting.upload_section">
                <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider mb-2">
                  Upload Video{" "}
                  <span className="font-normal normal-case">(optional)</span>
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
                  data-ocid="opponent-scouting.video_file_input"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl p-6 flex flex-col items-center gap-2 transition-all active:scale-98"
                  style={{
                    background: videoFile ? GOLD_BG : CARD_BG,
                    border: videoFile
                      ? `1.5px solid ${GOLD}`
                      : `1px dashed ${CARD_BORDER}`,
                  }}
                  data-ocid="opponent-scouting.upload_button"
                >
                  {videoFile ? (
                    <>
                      <span className="text-2xl">🎬</span>
                      <p
                        className="font-display font-bold text-sm"
                        style={{ color: GOLD }}
                      >
                        {videoFile.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(videoFile.size / (1024 * 1024)).toFixed(1)} MB
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload size={22} className="text-muted-foreground" />
                      <p className="font-display font-bold text-sm text-muted-foreground">
                        Tap to upload opponent video
                      </p>
                      <p className="text-xs text-muted-foreground">
                        MP4, MOV — AI will analyse movement patterns
                      </p>
                    </>
                  )}
                </button>
              </div>

              {/* Analyse Button */}
              <Button
                onClick={handleAnalyze}
                disabled={!canAnalyze}
                className="w-full font-display font-bold rounded-xl h-14 text-base"
                style={{
                  background: canAnalyze
                    ? `linear-gradient(135deg, ${GOLD}, oklch(72% 0.18 75))`
                    : CARD_BG,
                  color: canAnalyze ? "oklch(12% 0 0)" : "oklch(0.4 0.005 260)",
                  border: canAnalyze ? "none" : `1px solid ${CARD_BORDER}`,
                }}
                data-ocid="opponent-scouting.analyze_button"
              >
                <span className="flex items-center gap-2">
                  <Brain size={16} />
                  Analyse Opponent
                  <ArrowRight size={14} />
                </span>
              </Button>
            </motion.div>
          )}

          {generateReport.isPending && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AnalyzingLoader />
            </motion.div>
          )}

          {report && !generateReport.isPending && (
            <motion.div
              key="report"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider">
                  Analysis Complete
                </p>
                <button
                  type="button"
                  onClick={() => setReport(null)}
                  className="text-muted-foreground"
                  data-ocid="opponent-scouting.clear_report_button"
                >
                  <X size={16} />
                </button>
              </div>
              <ScoutReportCard
                report={report}
                opponentName={opponentName}
                onSave={handleSave}
                isSaving={saveProfile.isPending}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Opponent Library */}
        <section data-ocid="opponent-scouting.library_section">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider">
              Opponent Library
            </p>
            {opponents.length > 0 && (
              <Badge
                className="text-[10px] font-bold px-2 py-0.5"
                style={{
                  background: GOLD_BG,
                  color: GOLD,
                  border: `1px solid ${GOLD_BORDER}`,
                }}
              >
                {opponents.length} saved
              </Badge>
            )}
          </div>

          {opponents.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center"
              style={{
                background: SURFACE_BG,
                border: `1px dashed ${CARD_BORDER}`,
              }}
              data-ocid="opponent-scouting.library_empty_state"
            >
              <p className="text-3xl mb-3">🎯</p>
              <p className="font-display font-bold text-sm text-foreground">
                No opponents scouted yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Analyse an opponent above to build your intelligence library
              </p>
            </div>
          ) : (
            <div
              className="space-y-3"
              data-ocid="opponent-scouting.library_list"
            >
              {opponents.map((opp, i) => (
                <motion.div
                  key={String(opp.id)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  data-ocid={`opponent-scouting.library_item.${i + 1}`}
                >
                  <OpponentLibraryCard
                    opponent={opp}
                    onDelete={(id) => deleteOpponent.mutate(id)}
                    isDeleting={deleteOpponent.isPending}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}

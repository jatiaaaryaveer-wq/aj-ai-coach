import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  useDeleteHighlightClip,
  useListMyHighlightClips,
  useReplayVaultStats,
  useSaveHighlightClip,
  useToggleFavoriteClip,
} from "@/hooks/useBackend";
import type { HighlightClip } from "@/types";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const GOLD = "oklch(68% 0.15 70)";
const AMBER = "oklch(65% 0.18 60)";
const RED = "oklch(48% 0.2 20)";

type FilterTab = "all" | "serve" | "forehand" | "backhand" | "favorites";

const STROKE_METRICS = [
  { label: "Footwork", value: 84 },
  { label: "Balance", value: 91 },
  { label: "Contact Point", value: 78 },
  { label: "Rotation", value: 88 },
  { label: "Follow-Through", value: 95 },
];

function scoreColor(score: number) {
  if (score >= 80) return GOLD;
  if (score >= 50) return AMBER;
  return RED;
}

const SKELETON_JOINTS = [
  { id: "head", cx: 102, cy: 48 },
  { id: "neck", cx: 102, cy: 80 },
  { id: "left-shoulder", cx: 82, cy: 108 },
  { id: "right-shoulder", cx: 122, cy: 108 },
  { id: "hip-center", cx: 100, cy: 155 },
  { id: "left-hip", cx: 92, cy: 160 },
  { id: "right-hip", cx: 112, cy: 160 },
  { id: "left-elbow", cx: 60, cy: 138 },
  { id: "right-elbow", cx: 148, cy: 130 },
  { id: "left-wrist", cx: 42, cy: 162 },
  { id: "right-wrist", cx: 162, cy: 115 },
  { id: "left-knee", cx: 78, cy: 215 },
  { id: "right-knee", cx: 128, cy: 210 },
  { id: "left-ankle", cx: 64, cy: 270 },
  { id: "right-ankle", cx: 142, cy: 265 },
];

// ─── SVG Skeleton Overlay ─────────────────────────────────────────────────────
function SkeletonOverlay() {
  const jointStyle = {
    fill: "var(--color-skeleton-joint, oklch(0.78 0.2 70))",
    filter: "drop-shadow(0 0 6px oklch(0.78 0.2 70))",
  };
  const limbStyle = {
    stroke: "var(--color-skeleton-limb, oklch(0.92 0.01 260))",
    strokeWidth: 2.5,
    strokeLinecap: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 200 320"
      className="w-full h-full"
      style={{ maxHeight: 300 }}
      role="img"
      aria-label="Tennis player skeleton overlay"
    >
      {/* Court ground line */}
      <line
        x1="0"
        y1="295"
        x2="200"
        y2="295"
        stroke="oklch(0.3 0.01 260)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* ── Limbs (lines first so joints render on top) ── */}
      {/* Spine */}
      <line x1="102" y1="80" x2="100" y2="155" style={limbStyle} />
      {/* Neck to head */}
      <line x1="102" y1="75" x2="102" y2="55" style={limbStyle} />
      {/* Left shoulder to elbow */}
      <line x1="82" y1="108" x2="60" y2="138" style={limbStyle} />
      {/* Left elbow to wrist (racket arm) */}
      <line x1="60" y1="138" x2="42" y2="162" style={limbStyle} />
      {/* Right shoulder to elbow */}
      <line x1="122" y1="108" x2="148" y2="130" style={limbStyle} />
      {/* Right elbow to wrist */}
      <line x1="148" y1="130" x2="162" y2="115" style={limbStyle} />
      {/* Hip to left knee */}
      <line x1="92" y1="160" x2="78" y2="215" style={limbStyle} />
      {/* Hip to right knee */}
      <line x1="112" y1="160" x2="128" y2="210" style={limbStyle} />
      {/* Left knee to ankle */}
      <line x1="78" y1="215" x2="64" y2="270" style={limbStyle} />
      {/* Right knee to ankle */}
      <line x1="128" y1="210" x2="142" y2="265" style={limbStyle} />
      {/* Left ankle to foot */}
      <line x1="64" y1="270" x2="48" y2="285" style={limbStyle} />
      {/* Right ankle to foot */}
      <line x1="142" y1="265" x2="158" y2="282" style={limbStyle} />
      {/* Racket frame */}
      <ellipse
        cx="28"
        cy="175"
        rx="14"
        ry="18"
        fill="none"
        stroke="oklch(0.68 0.15 70)"
        strokeWidth="2.5"
      />
      <line x1="28" y1="157" x2="42" y2="162" style={limbStyle} />

      {/* ── Joints (animated gold dots) ── */}
      {SKELETON_JOINTS.map((joint, i) => (
        <motion.circle
          key={joint.id}
          cx={joint.cx}
          cy={joint.cy}
          r={5.5}
          style={jointStyle}
          animate={{ r: [5.5, 7, 5.5], opacity: [1, 0.7, 1] }}
          transition={{
            duration: 2.2,
            repeat: Number.POSITIVE_INFINITY,
            delay: i * 0.12,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Ball */}
      <motion.circle
        cx={22}
        cy={180}
        r={5}
        fill="oklch(0.88 0.18 100)"
        animate={{ cx: [22, 18, 22], cy: [180, 178, 180] }}
        transition={{
          duration: 1.8,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      />
    </svg>
  );
}

// ─── Clip Card ────────────────────────────────────────────────────────────────
interface ClipCardProps {
  clip: HighlightClip;
  index: number;
  onToggleFav: (id: string) => void;
  onDelete: (id: string) => void;
}

function ClipCard({ clip, index, onToggleFav, onDelete }: ClipCardProps) {
  const score = clip.detectedScore;
  const sColor = scoreColor(score);

  return (
    <motion.div
      data-ocid={`replay.item.${index + 1}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.32, delay: index * 0.07 }}
      className="rounded-xl p-4 relative overflow-hidden"
      style={{
        background: "oklch(0.15 0.01 260)",
        borderLeft: `3px solid ${GOLD}`,
        border: "1px solid oklch(0.22 0.01 260)",
        borderLeftWidth: 3,
        borderLeftColor: GOLD,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display font-bold text-sm text-foreground truncate">
              {clip.title}
            </span>
            {clip.strokeType && (
              <span
                className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  background: `${GOLD}20`,
                  color: GOLD,
                  border: `1px solid ${GOLD}40`,
                }}
              >
                {clip.strokeType}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-xs text-muted-foreground">
              {(clip.durationMs / 1000).toFixed(1)}s clip
            </span>
            <span className="text-xs text-muted-foreground">
              {clip.startFrame}–{clip.endFrame} frames
            </span>
          </div>
        </div>

        {/* Score badge */}
        <div
          className="flex-shrink-0 w-12 h-12 rounded-lg flex flex-col items-center justify-center"
          style={{ background: `${sColor}15`, border: `1px solid ${sColor}40` }}
        >
          <span
            className="text-base font-display font-black leading-none"
            style={{ color: sColor }}
          >
            {score}
          </span>
          <span
            className="text-[8px] font-bold"
            style={{ color: `${sColor}80` }}
          >
            / 100
          </span>
        </div>
      </div>

      {/* Stats overlay row */}
      {(clip.statsOverlay.overallScore != null ||
        clip.statsOverlay.speed != null) && (
        <div
          className="flex items-center gap-3 mt-3 pt-3"
          style={{ borderTop: "1px solid oklch(0.22 0.01 260)" }}
        >
          {clip.statsOverlay.overallScore != null && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground">Overall</span>
              <span className="text-xs font-bold" style={{ color: GOLD }}>
                {clip.statsOverlay.overallScore}
              </span>
            </div>
          )}
          {clip.statsOverlay.speed != null && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground">Speed</span>
              <span className="text-xs font-bold text-foreground">
                {clip.statsOverlay.speed} km/h
              </span>
            </div>
          )}
          {clip.statsOverlay.technique && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-muted-foreground">Tech</span>
              <span className="text-[10px] font-bold text-foreground truncate max-w-20">
                {clip.statsOverlay.technique}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Decorative pills + actions */}
      <div className="flex items-center justify-between mt-3">
        <div className="flex gap-1.5">
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.22 0.01 260)",
              color: "oklch(0.55 0.005 260)",
            }}
          >
            SLOW-MO
          </span>
          <span
            className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.22 0.01 260)",
              color: "oklch(0.55 0.005 260)",
            }}
          >
            EXPORT
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-ocid={`replay.favorite_button.${index + 1}`}
            onClick={() => onToggleFav(clip.id)}
            className="text-lg transition-smooth hover:scale-110"
            aria-label={
              clip.isFavorite ? "Remove from favorites" : "Add to favorites"
            }
          >
            {clip.isFavorite ? "★" : "☆"}
          </button>
          <button
            type="button"
            data-ocid={`replay.delete_button.${index + 1}`}
            onClick={() => onDelete(clip.id)}
            className="text-sm text-muted-foreground hover:text-destructive transition-smooth"
            aria-label="Delete clip"
          >
            🗑
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Add Clip Form ────────────────────────────────────────────────────────────
interface AddClipFormProps {
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    strokeType: string;
    startFrame: number;
    endFrame: number;
    durationMs: number;
    detectedScore: number;
  }) => void;
  isPending: boolean;
}

function AddClipForm({ onClose, onSubmit, isPending }: AddClipFormProps) {
  const [title, setTitle] = useState("");
  const [strokeType, setStrokeType] = useState("serve");
  const [startFrame, setStartFrame] = useState(0);
  const [endFrame, setEndFrame] = useState(60);
  const [detectedScore, setDetectedScore] = useState([75]);

  const durationMs = Math.round(((endFrame - startFrame) / 30) * 1000);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="rounded-xl p-5 mt-4"
      style={{
        background: "oklch(0.16 0.015 70 / 0.3)",
        border: `1px solid ${GOLD}35`,
      }}
    >
      <h3
        className="font-display font-bold text-sm mb-4"
        style={{ color: GOLD }}
      >
        + ADD HIGHLIGHT CLIP
      </h3>
      <div className="space-y-3">
        <div>
          <label
            className="text-xs text-muted-foreground block mb-1"
            htmlFor="clip-title"
          >
            CLIP TITLE
          </label>
          <input
            id="clip-title"
            data-ocid="replay.title_input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Pro Forehand Winner"
            className="w-full rounded-lg px-3 py-2 text-sm bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
            style={{ border: "1px solid oklch(0.28 0.01 260)" }}
          />
        </div>

        <div>
          <label
            className="text-xs text-muted-foreground block mb-1"
            htmlFor="clip-stroke"
          >
            STROKE TYPE
          </label>
          <select
            id="clip-stroke"
            data-ocid="replay.stroke_select"
            value={strokeType}
            onChange={(e) => setStrokeType(e.target.value)}
            className="w-full rounded-lg px-3 py-2 text-sm text-foreground outline-none"
            style={{
              background: "oklch(0.18 0.01 260)",
              border: "1px solid oklch(0.28 0.01 260)",
            }}
          >
            <option value="serve">Serve</option>
            <option value="forehand">Forehand</option>
            <option value="backhand">Backhand</option>
            <option value="volley">Volley</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              className="text-xs text-muted-foreground block mb-1"
              htmlFor="start-frame"
            >
              START FRAME
            </label>
            <input
              id="start-frame"
              data-ocid="replay.start_frame_input"
              type="number"
              min={0}
              value={startFrame}
              onChange={(e) => setStartFrame(Number(e.target.value))}
              className="w-full rounded-lg px-3 py-2 text-sm bg-transparent text-foreground outline-none"
              style={{ border: "1px solid oklch(0.28 0.01 260)" }}
            />
          </div>
          <div>
            <label
              className="text-xs text-muted-foreground block mb-1"
              htmlFor="end-frame"
            >
              END FRAME
            </label>
            <input
              id="end-frame"
              data-ocid="replay.end_frame_input"
              type="number"
              min={0}
              value={endFrame}
              onChange={(e) => setEndFrame(Number(e.target.value))}
              className="w-full rounded-lg px-3 py-2 text-sm bg-transparent text-foreground outline-none"
              style={{ border: "1px solid oklch(0.28 0.01 260)" }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs text-muted-foreground">
              DETECTED SCORE
            </span>
            <span
              className="text-xs font-bold"
              style={{ color: scoreColor(detectedScore[0]) }}
            >
              {detectedScore[0]} / 100
            </span>
          </div>
          <Slider
            data-ocid="replay.score_slider"
            min={0}
            max={100}
            step={1}
            value={detectedScore}
            onValueChange={setDetectedScore}
          />
        </div>

        <div
          className="text-xs text-center py-1.5 rounded-lg"
          style={{
            background: "oklch(0.18 0.01 260)",
            color: "oklch(0.55 0.005 260)",
          }}
        >
          Duration:{" "}
          <span className="font-bold text-foreground">
            {(durationMs / 1000).toFixed(2)}s
          </span>{" "}
          ({durationMs}ms)
        </div>

        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            data-ocid="replay.cancel_button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            data-ocid="replay.submit_button"
            size="sm"
            className="flex-1 font-bold"
            style={{ background: GOLD, color: "oklch(0.12 0 0)" }}
            disabled={!title.trim() || isPending}
            onClick={() =>
              onSubmit({
                title: title.trim(),
                strokeType,
                startFrame,
                endFrame,
                durationMs,
                detectedScore: detectedScore[0],
              })
            }
          >
            {isPending ? "Saving…" : "Save Clip"}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ReplayVaultPage() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: clips = [], isLoading } = useListMyHighlightClips();
  const { data: stats } = useReplayVaultStats();
  const saveClip = useSaveHighlightClip();
  const toggleFav = useToggleFavoriteClip();
  const deleteClip = useDeleteHighlightClip();

  const filtered = clips.filter((c) => {
    if (activeFilter === "favorites") return c.isFavorite;
    if (activeFilter === "all") return true;
    return c.strokeType?.toLowerCase() === activeFilter;
  });

  const totalClips = stats ? Number(stats.totalClips) : clips.length;
  const favCount = stats
    ? Number(stats.favoritesCount)
    : clips.filter((c) => c.isFavorite).length;
  const avgScore = stats
    ? Number(stats.avgDetectedScore)
    : clips.length > 0
      ? Math.round(
          clips.reduce((s, c) => s + c.detectedScore, 0) / clips.length,
        )
      : 0;

  function handleSave(data: {
    title: string;
    strokeType: string;
    startFrame: number;
    endFrame: number;
    durationMs: number;
    detectedScore: number;
  }) {
    saveClip.mutate(
      {
        id: `clip-${Date.now()}`,
        playerId: "" as unknown as ReturnType<typeof Object.create>,
        title: data.title,
        strokeType: data.strokeType,
        startFrame: data.startFrame,
        endFrame: data.endFrame,
        durationMs: data.durationMs,
        isFavorite: false,
        thumbnailTag: "auto",
        detectedScore: data.detectedScore,
        statsOverlay: {},
        createdAt: BigInt(Date.now() * 1_000_000),
      },
      {
        onSuccess: () => setShowAddForm(false),
      },
    );
  }

  const FILTERS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "serve", label: "Serves" },
    { key: "forehand", label: "Forehands" },
    { key: "backhand", label: "Backhands" },
    { key: "favorites", label: "★ Faves" },
  ];

  return (
    <Layout>
      <div className="px-4 pt-5 pb-6 space-y-5">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <motion.div
          data-ocid="replay.page"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🎬</span>
            <h1
              className="font-display font-black text-2xl uppercase tracking-wider"
              style={{ color: GOLD }}
            >
              REPLAY VAULT
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            AI-detected highlights from your sessions
          </p>
        </motion.div>

        {/* ── Stats Bar ──────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="grid grid-cols-3 gap-3"
          data-ocid="replay.stats_bar"
        >
          {[
            { label: "TOTAL CLIPS", value: totalClips, unit: "" },
            { label: "FAVORITES", value: favCount, unit: "" },
            { label: "AVG SCORE", value: avgScore, unit: "/100" },
          ].map(({ label, value, unit }) => (
            <div
              key={label}
              className="rounded-xl p-3 flex flex-col items-center"
              style={{
                background: "oklch(0.15 0.01 260)",
                border: "1px solid oklch(0.22 0.01 260)",
              }}
            >
              <span
                className="font-display font-black text-xl"
                style={{ color: GOLD }}
              >
                {value}
                {unit}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground mt-0.5">
                {label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* ── Skeleton Overlay Demo ──────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-2xl overflow-hidden"
          style={{
            background: "oklch(0.13 0.005 260)",
            border: `1px solid ${GOLD}30`,
          }}
          data-ocid="replay.skeleton_section"
        >
          <div className="px-4 pt-4 pb-2 flex items-center justify-between">
            <motion.div
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 2.2, repeat: Number.POSITIVE_INFINITY }}
              className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest"
              style={{
                background: `${GOLD}15`,
                border: `1px solid ${GOLD}50`,
                color: GOLD,
              }}
            >
              ⬡ BIOMECHANICS OVERLAY ACTIVE
            </motion.div>
            <Badge
              variant="outline"
              className="text-[9px] border-border text-muted-foreground"
            >
              LIVE AI
            </Badge>
          </div>

          <div className="flex justify-center px-6 py-2">
            <SkeletonOverlay />
          </div>

          {/* Metric bars */}
          <div className="px-4 pb-4 space-y-2">
            {STROKE_METRICS.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07 }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {m.label}
                  </span>
                  <span
                    className="text-[10px] font-black"
                    style={{ color: GOLD }}
                  >
                    {m.value}
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: "oklch(0.22 0.01 260)" }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${GOLD}80, ${GOLD})`,
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${m.value}%` }}
                    transition={{
                      duration: 0.7,
                      delay: 0.3 + i * 0.07,
                      ease: "easeOut",
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* ── Filter Bar ─────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
          data-ocid="replay.filter_bar"
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              data-ocid={`replay.filter.${f.key}`}
              onClick={() => setActiveFilter(f.key)}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition-smooth"
              style={
                activeFilter === f.key
                  ? { background: GOLD, color: "oklch(0.12 0 0)" }
                  : {
                      background: "transparent",
                      color: GOLD,
                      border: `1px solid ${GOLD}50`,
                    }
              }
            >
              {f.label}
            </button>
          ))}
        </motion.div>

        {/* ── Clips List ─────────────────────────────────────────────── */}
        <div className="space-y-3" data-ocid="replay.list">
          {isLoading ? (
            <div data-ocid="replay.loading_state" className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-xl animate-pulse"
                  style={{ background: "oklch(0.16 0.01 260)" }}
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              data-ocid="replay.empty_state"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-14 text-center gap-4"
            >
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
                style={{
                  background: `${GOLD}12`,
                  border: `1px dashed ${GOLD}40`,
                }}
              >
                🎬
              </div>
              <div>
                <p className="font-display font-bold text-base text-foreground">
                  {activeFilter === "favorites"
                    ? "No favorites yet"
                    : "No highlights yet"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {activeFilter === "favorites"
                    ? "Star a clip to save it here"
                    : "Upload videos to auto-generate highlights"}
                </p>
              </div>
              {activeFilter !== "favorites" && (
                <Link to="/upload">
                  <Button
                    type="button"
                    data-ocid="replay.upload_cta_button"
                    className="font-bold uppercase tracking-wide"
                    style={{ background: GOLD, color: "oklch(0.12 0 0)" }}
                  >
                    Upload Video
                  </Button>
                </Link>
              )}
            </motion.div>
          ) : (
            <AnimatePresence>
              {filtered.map((clip, i) => (
                <ClipCard
                  key={clip.id}
                  clip={clip}
                  index={i}
                  onToggleFav={(id) => toggleFav.mutate(id)}
                  onDelete={(id) => deleteClip.mutate(id)}
                />
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* ── Add Clip Form ───────────────────────────────────────────── */}
        <AnimatePresence>
          {showAddForm && (
            <AddClipForm
              onClose={() => setShowAddForm(false)}
              onSubmit={handleSave}
              isPending={saveClip.isPending}
            />
          )}
        </AnimatePresence>

        {/* ── Floating Add Button ─────────────────────────────────────── */}
        {!showAddForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35 }}
            className="sticky bottom-24 flex justify-center pt-2"
          >
            <button
              type="button"
              data-ocid="replay.add_clip_button"
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-full font-display font-black text-sm uppercase tracking-wider shadow-lg transition-smooth hover:scale-105 active:scale-95"
              style={{
                background: `linear-gradient(135deg, ${GOLD}, oklch(75% 0.18 75))`,
                color: "oklch(0.12 0 0)",
                boxShadow: `0 4px 24px ${GOLD}50`,
              }}
            >
              + Add Highlight Clip
            </button>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}

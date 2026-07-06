import { createActor } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  useListMyServeSpeedResults,
  useSubmitServeSpeedAnalysis,
} from "@/hooks/useBackend";
import type { ServeSpeedResult } from "@/hooks/useBackend";
import { useActor } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Gauge,
  TrendingUp,
  Upload,
  Wind,
  Zap,
} from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Constants ──────────────────────────────────────────────────────────────

const GOLD = "oklch(68% 0.15 70)";
const GOLD_10 = "oklch(68% 0.15 70 / 0.10)";
const GOLD_15 = "oklch(68% 0.15 70 / 0.15)";
const GOLD_25 = "oklch(68% 0.15 70 / 0.25)";
const GOLD_40 = "oklch(68% 0.15 70 / 0.40)";

interface SpeedTier {
  label: string;
  minMph: number;
  maxMph: number;
  color: string;
  description: string;
}

const SPEED_TIERS: SpeedTier[] = [
  {
    label: "Recreational",
    minMph: 0,
    maxMph: 99,
    color: "oklch(65% 0.18 40)",
    description: "Building fundamentals",
  },
  {
    label: "Club",
    minMph: 100,
    maxMph: 115,
    color: "oklch(78% 0.17 85)",
    description: "Consistent mechanics",
  },
  {
    label: "Advanced",
    minMph: 115,
    maxMph: 130,
    color: "oklch(70% 0.18 145)",
    description: "Competition-ready",
  },
  {
    label: "Pro",
    minMph: 130,
    maxMph: 999,
    color: GOLD,
    description: "Elite power output",
  },
];

const PRO_SERVE_SPEEDS: { name: string; speedMph: number; flag: string }[] = [
  { name: "Ivo Karlovic", speedMph: 156, flag: "🇭🇷" },
  { name: "John Isner", speedMph: 149, flag: "🇺🇸" },
  { name: "Nick Kyrgios", speedMph: 147, flag: "🇦🇺" },
  { name: "Andy Roddick", speedMph: 155, flag: "🇺🇸" },
  { name: "Roger Federer", speedMph: 143, flag: "🇨🇭" },
  { name: "Serena Williams", speedMph: 128, flag: "🇺🇸" },
  { name: "Novak Djokovic", speedMph: 137, flag: "🇷🇸" },
  { name: "Carlos Alcaraz", speedMph: 136, flag: "🇪🇸" },
  { name: "Jannik Sinner", speedMph: 134, flag: "🇮🇹" },
  { name: "Rafael Nadal", speedMph: 135, flag: "🇪🇸" },
];

function getSpeedTier(mph: number): SpeedTier {
  for (const tier of SPEED_TIERS) {
    if (mph >= tier.minMph && mph <= tier.maxMph) return tier;
  }
  return SPEED_TIERS[SPEED_TIERS.length - 1];
}

function getClosestPro(mph: number) {
  let closest = PRO_SERVE_SPEEDS[0];
  let minDiff = Math.abs(mph - closest.speedMph);
  for (const pro of PRO_SERVE_SPEEDS) {
    const diff = Math.abs(mph - pro.speedMph);
    if (diff < minDiff) {
      minDiff = diff;
      closest = pro;
    }
  }
  return closest;
}

function mphToKph(mph: number) {
  return Math.round(mph * 1.60934);
}

function formatDate(ts: bigint) {
  return new Date(Number(ts)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Speedometer SVG ─────────────────────────────────────────────────────────────

function Speedometer({
  mph,
  animate: shouldAnimate,
}: { mph: number; animate: boolean }) {
  const MIN_MPH = 50;
  const MAX_MPH = 165;
  const SWEEP = 240;

  const rawAngle =
    210 -
    ((Math.min(Math.max(mph, MIN_MPH), MAX_MPH) - MIN_MPH) /
      (MAX_MPH - MIN_MPH)) *
      SWEEP;
  const motionAngle = useMotionValue(210);
  const springAngle = useSpring(motionAngle, { stiffness: 60, damping: 18 });
  const [displayAngle, setDisplayAngle] = useState(210);

  useEffect(() => {
    if (shouldAnimate) motionAngle.set(rawAngle);
  }, [shouldAnimate, rawAngle, motionAngle]);

  useEffect(() => {
    const unsub = springAngle.on("change", (v) => setDisplayAngle(v));
    return unsub;
  }, [springAngle]);

  const cx = 100;
  const cy = 100;
  const r = 72;

  function polarToXY(deg: number, radius: number) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function arcPath(startDeg: number, endDeg: number, radius: number) {
    const s = polarToXY(startDeg, radius);
    const e = polarToXY(endDeg, radius);
    const large = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  const activeDegSpan =
    ((Math.min(Math.max(mph, MIN_MPH), MAX_MPH) - MIN_MPH) /
      (MAX_MPH - MIN_MPH)) *
    SWEEP;

  const needleAngleDeg = displayAngle - 90;
  const needleRad = (needleAngleDeg * Math.PI) / 180;
  const needleTip = {
    x: cx + 58 * Math.cos(needleRad),
    y: cy + 58 * Math.sin(needleRad),
  };
  const needleBase1 = {
    x: cx + 7 * Math.cos(needleRad + Math.PI / 2),
    y: cy + 7 * Math.sin(needleRad + Math.PI / 2),
  };
  const needleBase2 = {
    x: cx + 7 * Math.cos(needleRad - Math.PI / 2),
    y: cy + 7 * Math.sin(needleRad - Math.PI / 2),
  };

  const tier = getSpeedTier(mph);
  const ticks = [50, 80, 100, 120, 140, 160];

  return (
    <svg
      viewBox="0 0 200 185"
      className="w-full max-w-[280px] mx-auto select-none"
      aria-labelledby="speedometer-title"
    >
      <title id="speedometer-title">Serve speed gauge</title>
      <defs>
        <radialGradient id="sd-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(22% 0.03 260)" />
          <stop offset="100%" stopColor="oklch(12% 0.01 260)" />
        </radialGradient>
        <filter id="sd-glow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="sd-needle-glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle
        cx={cx}
        cy={cy}
        r={r + 16}
        fill="url(#sd-bg)"
        stroke="oklch(28% 0.02 260)"
        strokeWidth="1"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r + 6}
        fill="none"
        stroke="oklch(25% 0.015 260)"
        strokeWidth="0.5"
      />

      {/* Track */}
      <path
        d={arcPath(-120, 60, r)}
        fill="none"
        stroke="oklch(28% 0.02 260)"
        strokeWidth="8"
        strokeLinecap="round"
      />

      {/* Active arc */}
      {activeDegSpan > 0 && (
        <path
          d={arcPath(-120, -120 + activeDegSpan, r)}
          fill="none"
          stroke={tier.color}
          strokeWidth="8"
          strokeLinecap="round"
          filter="url(#sd-glow)"
          opacity="0.92"
        />
      )}

      {/* Ticks */}
      {ticks.map((tickMph) => {
        const tickAngle =
          -120 + ((tickMph - MIN_MPH) / (MAX_MPH - MIN_MPH)) * SWEEP;
        const inner = polarToXY(tickAngle + 90, r - 10);
        const outer = polarToXY(tickAngle + 90, r - 4);
        const label = polarToXY(tickAngle + 90, r - 18);
        return (
          <g key={tickMph}>
            <line
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="oklch(40% 0.01 260)"
              strokeWidth="1"
            />
            <text
              x={label.x}
              y={label.y + 1.5}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="6"
              fill="oklch(38% 0.01 260)"
              fontFamily="var(--font-mono)"
            >
              {tickMph}
            </text>
          </g>
        );
      })}

      {/* Needle */}
      <polygon
        points={`${needleTip.x},${needleTip.y} ${needleBase1.x},${needleBase1.y} ${needleBase2.x},${needleBase2.y}`}
        fill={tier.color}
        filter="url(#sd-needle-glow)"
        opacity="0.95"
      />
      <circle
        cx={cx}
        cy={cy}
        r={6}
        fill="oklch(18% 0.02 260)"
        stroke={tier.color}
        strokeWidth="2"
      />
      <circle cx={cx} cy={cy} r={3} fill={tier.color} />

      {/* Speed readout */}
      <text
        x={cx}
        y={cy + 30}
        textAnchor="middle"
        fontSize="24"
        fontWeight="900"
        fontFamily="var(--font-display)"
        fill={tier.color}
        filter="url(#sd-needle-glow)"
      >
        {mph > 0 ? mph : "--"}
      </text>
      <text
        x={cx}
        y={cy + 42}
        textAnchor="middle"
        fontSize="7"
        fontFamily="var(--font-mono)"
        fill="oklch(50% 0.005 260)"
      >
        MPH
      </text>
    </svg>
  );
}

// ─── Pro Comparison Bar ─────────────────────────────────────────────────────

function ProComparisonBar({
  playerMph,
  proName,
  proMph,
  proFlag,
}: { playerMph: number; proName: string; proMph: number; proFlag: string }) {
  const maxMph = Math.max(playerMph, proMph) * 1.1;
  const playerPct = (playerMph / maxMph) * 100;
  const proPct = (proMph / maxMph) * 100;
  const diff = playerMph - proMph;
  const diffLabel = diff >= 0 ? `+${diff} mph` : `${diff} mph`;
  const isAhead = diff >= 0;

  return (
    <div
      className="space-y-3 p-4 rounded-xl"
      style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
    >
      <div className="flex items-center justify-between">
        <p className="font-display font-bold text-sm text-foreground">
          Pro Comparison
        </p>
        <Badge
          className="text-[10px] font-mono"
          style={{
            background: isAhead ? "oklch(70% 0.18 145 / 0.15)" : GOLD_15,
            color: isAhead ? "oklch(70% 0.18 145)" : GOLD,
            border: `1px solid ${isAhead ? "oklch(70% 0.18 145 / 0.35)" : GOLD_40}`,
          }}
        >
          {diffLabel}
        </Badge>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono">
          <span className="text-muted-foreground">You</span>
          <span style={{ color: GOLD }}>{playerMph} mph</span>
        </div>
        <div className="h-3 rounded-full bg-border overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: GOLD }}
            initial={{ width: "0%" }}
            animate={{ width: `${playerPct}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </div>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono">
          <span className="text-muted-foreground">
            {proFlag} {proName}
          </span>
          <span className="text-muted-foreground">{proMph} mph</span>
        </div>
        <div className="h-3 rounded-full bg-border overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "oklch(45% 0.005 260)" }}
            initial={{ width: "0%" }}
            animate={{ width: `${proPct}%` }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 }}
          />
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground leading-relaxed">
        {isAhead
          ? `You’re hitting harder than ${proName}. Elite-level power output.`
          : `${Math.abs(diff)} mph gap to ${proName}’s peak. Train arm speed and leg drive.`}
      </p>
    </div>
  );
}

// ─── Result Panel ─────────────────────────────────────────────────────────────

function ResultPanel({ result }: { result: ServeSpeedResult }) {
  const mph = Number(result.estimatedSpeedMph);
  const kph = Number(result.estimatedSpeedKph);
  const tier = getSpeedTier(mph);
  const closestPro = getClosestPro(mph);
  const spinRpm = result.spinRpm ? Number(result.spinRpm) : null;
  const confidence = Number(result.confidence);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
      data-ocid="serve-speed.result_panel"
    >
      {/* Gauge */}
      <div
        className="rounded-2xl p-5 relative overflow-hidden"
        style={{
          background: "oklch(14% 0.02 260)",
          border: `1px solid ${GOLD_25}`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at 50% 100%, ${tier.color}28, transparent 65%)`,
          }}
        />
        <p className="text-center text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">
          Serve Velocity
        </p>
        <Speedometer mph={mph} animate />
        <div className="text-center mt-2 space-y-1.5">
          <p className="text-sm font-mono text-muted-foreground">{kph} km/h</p>
          <Badge
            className="text-xs font-display font-bold px-3 py-1"
            style={{
              background: `${tier.color}22`,
              color: tier.color,
              border: `1px solid ${tier.color}55`,
            }}
          >
            {tier.label} Level
          </Badge>
          <p className="text-[11px] text-muted-foreground">
            {tier.description}
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div
          className="rounded-xl p-3 text-center"
          style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
          data-ocid="serve-speed.serve_type"
        >
          <Wind size={14} style={{ color: GOLD }} className="mx-auto mb-1" />
          <p className="font-display font-bold text-xs text-foreground capitalize">
            {result.serveType}
          </p>
          <p className="text-[10px] text-muted-foreground">Serve Type</p>
        </div>
        <div
          className="rounded-xl p-3 text-center"
          style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
          data-ocid="serve-speed.placement_zone"
        >
          <Zap size={14} style={{ color: GOLD }} className="mx-auto mb-1" />
          <p className="font-display font-bold text-xs text-foreground">
            {result.placementZone}
          </p>
          <p className="text-[10px] text-muted-foreground">Placement</p>
        </div>
        <div
          className="rounded-xl p-3 text-center"
          style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
          data-ocid="serve-speed.confidence"
        >
          <TrendingUp
            size={14}
            style={{ color: GOLD }}
            className="mx-auto mb-1"
          />
          <p className="font-display font-bold text-xs text-foreground">
            {confidence}%
          </p>
          <p className="text-[10px] text-muted-foreground">Confidence</p>
        </div>
      </div>

      {/* Spin RPM */}
      {spinRpm !== null && spinRpm > 0 && (
        <div
          className="rounded-xl p-3 flex items-center justify-between"
          style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
          data-ocid="serve-speed.spin_rpm"
        >
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: GOLD_15 }}
            >
              <span className="text-sm">🌀</span>
            </div>
            <div>
              <p className="text-xs font-display font-bold text-foreground">
                Spin Rate
              </p>
              <p className="text-[10px] text-muted-foreground">
                Topspin / Kick estimated
              </p>
            </div>
          </div>
          <p className="font-mono font-bold text-sm" style={{ color: GOLD }}>
            {spinRpm.toLocaleString()} RPM
          </p>
        </div>
      )}

      <ProComparisonBar
        playerMph={mph}
        proName={closestPro.name}
        proMph={closestPro.speedMph}
        proFlag={closestPro.flag}
      />
    </motion.div>
  );
}

// ─── Upload Zone ─────────────────────────────────────────────────────────────

function UploadZone({
  onFile,
  isPending,
}: { onFile: (file: File) => void; isPending: boolean }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file?.type.startsWith("video/")) onFile(file);
    },
    [onFile],
  );

  return (
    <div>
      <button
        type="button"
        onClick={() => !isPending && fileRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className="w-full rounded-2xl border-2 border-dashed p-8 flex flex-col items-center gap-3 transition-all duration-300"
        style={{
          borderColor: isDragging ? GOLD : isPending ? GOLD_40 : GOLD_25,
          background: isDragging
            ? GOLD_15
            : isPending
              ? GOLD_10
              : "oklch(14% 0.01 260)",
        }}
        disabled={isPending}
        data-ocid="serve-speed.upload_button"
        aria-label="Upload serve video"
      >
        {isPending ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            >
              <Gauge size={36} style={{ color: GOLD }} />
            </motion.div>
            <div className="text-center">
              <p
                className="font-display font-bold text-base"
                style={{ color: GOLD }}
              >
                Analyzing Serve…
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                AI measuring frame-by-frame velocity
              </p>
            </div>
            <div className="flex gap-1">
              {[0, 0.15, 0.3].map((delay) => (
                <motion.div
                  key={delay}
                  className="w-2 h-2 rounded-full"
                  style={{ background: GOLD }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1,
                    repeat: Number.POSITIVE_INFINITY,
                    delay,
                  }}
                />
              ))}
            </div>
          </>
        ) : (
          <>
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: GOLD_15, border: `1px solid ${GOLD_25}` }}
            >
              <Upload size={28} style={{ color: GOLD }} />
            </div>
            <div className="text-center">
              <p className="font-display font-bold text-base text-foreground">
                Drop video or tap to browse
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                MP4, MOV, AVI · Max 50MB
              </p>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <span style={{ color: GOLD }}>✓</span> Serves only
              </div>
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <span style={{ color: GOLD }}>✓</span> Side angle preferred
              </div>
            </div>
          </>
        )}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
        data-ocid="serve-speed.file_input"
      />
    </div>
  );
}

// ─── History Item ────────────────────────────────────────────────────────────

function HistoryItem({
  result,
  index,
}: { result: ServeSpeedResult; index: number }) {
  const mph = Number(result.estimatedSpeedMph);
  const tier = getSpeedTier(mph);

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <Card
        className="flex items-center justify-between p-3 gap-3"
        style={{
          background: "oklch(0.15 0.01 260)",
          border: "1px solid oklch(0.22 0.01 260)",
        }}
        data-ocid={`serve-speed.history_item.${index + 1}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: `${tier.color}18`,
              border: `1px solid ${tier.color}40`,
            }}
          >
            <Zap size={14} style={{ color: tier.color }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-display font-bold text-sm text-foreground">
                {mph} mph
              </p>
              <span className="text-[10px] font-mono text-muted-foreground">
                {mphToKph(mph)} km/h
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {result.serveType} · {result.placementZone}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <Badge
            className="text-[10px] px-2"
            style={{
              background: `${tier.color}18`,
              color: tier.color,
              border: `1px solid ${tier.color}40`,
            }}
          >
            {tier.label}
          </Badge>
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock size={9} />
            <span>{formatDate(result.timestamp)}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────

export default function ServeSpeedDetectionPage() {
  const submit = useSubmitServeSpeedAnalysis();
  const { data: results = [] } = useListMyServeSpeedResults();
  // useActor kept for actor availability check — suppress unused warning via void
  const { actor: _actor } = useActor(createActor);
  void _actor;

  const handleFile = async (file: File) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { ExternalBlob } = await import("@/backend");
    submit.mutate({
      videoBlob: ExternalBlob.fromBytes(bytes),
    });
  };

  const latestResult: ServeSpeedResult | null =
    submit.isSuccess && submit.data ? (submit.data as ServeSpeedResult) : null;

  const showResult = latestResult !== null;

  return (
    <Layout>
      <div className="px-4 py-6 space-y-6 max-w-lg mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <Link to="/profile">
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 rounded-xl"
              data-ocid="serve-speed.back_button"
            >
              <ArrowLeft size={18} />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-black text-xl text-foreground tracking-tight">
              Serve Speed
            </h1>
            <p className="text-xs text-muted-foreground">
              Frame-by-frame AI velocity detection
            </p>
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: GOLD_15, border: `1px solid ${GOLD_25}` }}
          >
            <span className="text-lg">🎯</span>
          </div>
        </motion.div>

        {/* Upload zone */}
        {!showResult && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <UploadZone onFile={handleFile} isPending={submit.isPending} />
          </motion.div>
        )}

        {/* Result */}
        {showResult && latestResult && (
          <>
            <ResultPanel result={latestResult} />
            <Button
              variant="outline"
              className="w-full"
              onClick={() => submit.reset()}
              data-ocid="serve-speed.analyze_another_button"
            >
              Analyze Another Serve
            </Button>
          </>
        )}

        {/* Speed tiers (pre-analysis) */}
        {!showResult && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-3"
            data-ocid="serve-speed.speed_tiers_section"
          >
            <h3 className="font-display font-bold text-xs text-muted-foreground uppercase tracking-wider">
              Speed Tiers
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {SPEED_TIERS.map((tier, i) => (
                <motion.div
                  key={tier.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                >
                  <Card
                    className="p-3 space-y-1"
                    style={{
                      background: "oklch(0.15 0.01 260)",
                      border: "1px solid oklch(0.22 0.01 260)",
                    }}
                    data-ocid={`serve-speed.tier.${i + 1}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: tier.color }}
                      />
                      <p className="font-display font-bold text-xs text-foreground">
                        {tier.label}
                      </p>
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground">
                      {tier.minMph === 0
                        ? `< ${tier.maxMph + 1}`
                        : tier.maxMph === 999
                          ? `${tier.minMph}+`
                          : `${tier.minMph}–${tier.maxMph}`}{" "}
                      mph
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {tier.description}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Pro speeds reference */}
        {!showResult && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
            data-ocid="serve-speed.pro_speeds_section"
          >
            <h3 className="font-display font-bold text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ChevronRight size={12} style={{ color: GOLD }} /> Pro Serve
              Records
            </h3>
            <div className="space-y-1.5">
              {PRO_SERVE_SPEEDS.slice(0, 5).map((pro, i) => (
                <motion.div
                  key={pro.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.05 }}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl"
                  style={{
                    background: "oklch(15% 0.01 260)",
                    border: "1px solid oklch(22% 0.01 260)",
                  }}
                  data-ocid={`serve-speed.pro.${i + 1}`}
                >
                  <span className="text-sm">{pro.flag}</span>
                  <p className="flex-1 text-xs font-display font-semibold text-foreground">
                    {pro.name}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        width: `${Math.round((pro.speedMph / 160) * 64)}px`,
                        background: GOLD,
                        opacity: 0.7,
                      }}
                    />
                    <p
                      className="font-mono text-xs font-bold"
                      style={{ color: GOLD }}
                    >
                      {pro.speedMph} mph
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* History */}
        {results.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-3"
            data-ocid="serve-speed.history_section"
          >
            <h3 className="font-display font-bold text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp size={12} style={{ color: GOLD }} /> Previous Results
            </h3>
            <div className="space-y-2">
              {results.slice(0, 8).map((r, i) => (
                <HistoryItem key={String(r.id)} result={r} index={i} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Empty state */}
        {results.length === 0 && !submit.isPending && !showResult && (
          <div
            className="rounded-2xl p-6 text-center space-y-2"
            style={{ background: GOLD_10, border: `1px solid ${GOLD_25}` }}
            data-ocid="serve-speed.empty_state"
          >
            <p className="text-3xl">⚡</p>
            <p className="font-display font-bold text-sm text-foreground">
              No results yet
            </p>
            <p className="text-xs text-muted-foreground">
              Upload a serve video to measure your velocity
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}

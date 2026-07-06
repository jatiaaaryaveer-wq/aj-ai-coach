import { BodyZone, RiskLevel, createActor } from "@/backend";
import type { InjuryRiskRecord } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, AlertTriangle, Plus, Shield, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

// ─── Types ───────────────────────────────────────────────────────────

const ZONES_ORDER: BodyZone[] = [
  BodyZone.shoulder,
  BodyZone.elbow,
  BodyZone.wrist,
  BodyZone.knee,
  BodyZone.ankle,
];

type RecommendedAction = { label: string; icon: string };

const RISK_ACTIONS: Record<RiskLevel, RecommendedAction[]> = {
  [RiskLevel.low]: [],
  [RiskLevel.medium]: [
    { label: "10 min mobility drill", icon: "🔄" },
    { label: "Dynamic warm-up", icon: "🔥" },
  ],
  [RiskLevel.high]: [
    { label: "Foam roll & stretch", icon: "🧘" },
    { label: "Rest day recommended", icon: "😴" },
    { label: "Reduce session volume", icon: "📉" },
  ],
  [RiskLevel.critical]: [
    { label: "See physio ASAP", icon: "🏥" },
    { label: "Full rest — no play", icon: "🚫" },
    { label: "Ice therapy 3x daily", icon: "🧊" },
  ],
};

const RISK_COLORS: Record<RiskLevel, string> = {
  [RiskLevel.low]: "oklch(var(--risk-low))",
  [RiskLevel.medium]: "oklch(var(--risk-medium))",
  [RiskLevel.high]: "oklch(0.58 0.2 30)",
  [RiskLevel.critical]: "oklch(var(--risk-critical))",
};

const RISK_BG: Record<RiskLevel, string> = {
  [RiskLevel.low]: "oklch(var(--risk-low) / 0.12)",
  [RiskLevel.medium]: "oklch(var(--risk-medium) / 0.12)",
  [RiskLevel.high]: "oklch(0.58 0.2 30 / 0.12)",
  [RiskLevel.critical]: "oklch(var(--risk-critical) / 0.15)",
};

// Body hotspot positions (cx, cy) on a 120x280 SVG viewBox
const BODY_HOTSPOTS: Record<BodyZone, { cx: number; cy: number }> = {
  shoulder: { cx: 60, cy: 72 },
  elbow: { cx: 60, cy: 110 },
  wrist: { cx: 60, cy: 148 },
  knee: { cx: 60, cy: 200 },
  ankle: { cx: 60, cy: 248 },
};

// Offset left/right for bilateral display
const SIDE_OFFSET = 22;

const ZONE_DISPLAY: Record<BodyZone, string> = {
  shoulder: "Shoulder",
  elbow: "Elbow",
  wrist: "Wrist",
  knee: "Knee",
  ankle: "Ankle",
};

// ─── Hooks ───────────────────────────────────────────────────────────

function useGetInjuryRisks() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<InjuryRiskRecord[]>({
    queryKey: ["injuryRisks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getInjuryRisks();
    },
    enabled: !!actor && !isFetching,
  });
}

function useUpdateInjuryRisk() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      zone,
      currentLoad,
    }: { zone: BodyZone; currentLoad: bigint }) => {
      if (!actor) throw new Error("actor not ready");
      return actor.updateInjuryRisk(zone, currentLoad);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["injuryRisks"] });
    },
  });
}

// ─── Sub-components ──────────────────────────────────────────────────

function RiskBadge({ level }: { level: RiskLevel }) {
  const labels: Record<RiskLevel, string> = {
    low: "LOW",
    medium: "MEDIUM",
    high: "HIGH",
    critical: "CRITICAL",
  };
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-widest"
      style={{
        background: RISK_BG[level],
        color: RISK_COLORS[level],
        border: `1px solid ${RISK_COLORS[level]}40`,
      }}
    >
      {labels[level]}
    </span>
  );
}

interface HotspotProps {
  zone: BodyZone;
  risk: RiskLevel;
  x: number;
  y: number;
}

function BodyHotspot({ zone, risk, x, y }: HotspotProps) {
  const isPulsing = risk === "critical" || risk === "high";
  const color = RISK_COLORS[risk];
  const r = risk === "critical" ? 9 : risk === "high" ? 8 : 7;

  return (
    <motion.g data-ocid={`injury.hotspot.${zone}`}>
      {isPulsing && (
        <motion.circle
          cx={x}
          cy={y}
          r={r + 6}
          fill={color}
          fillOpacity={0}
          animate={{ r: [r + 4, r + 12, r + 4], fillOpacity: [0.35, 0, 0.35] }}
          transition={{
            duration: 1.8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
        />
      )}
      <motion.circle
        cx={x}
        cy={y}
        r={r}
        fill={color}
        fillOpacity={0.85}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        style={{ filter: `drop-shadow(0 0 6px ${color})` }}
      />
    </motion.g>
  );
}

function BodySilhouette({ records }: { records: InjuryRiskRecord[] }) {
  const riskMap = new Map(records.map((r) => [r.zone, r.riskLevel]));

  return (
    <svg
      viewBox="0 0 120 280"
      className="w-full h-full"
      aria-label="Body injury risk map"
      role="img"
    >
      {/* --- Body silhouette paths --- */}
      <g
        fill="oklch(0.22 0.01 260)"
        stroke="oklch(0.32 0.01 260)"
        strokeWidth="1"
      >
        {/* Head */}
        <ellipse cx="60" cy="22" rx="14" ry="17" />
        {/* Neck */}
        <rect x="54" y="37" width="12" height="10" rx="3" />
        {/* Torso */}
        <path d="M34 47 Q60 44 86 47 L90 130 Q60 133 30 130 Z" />
        {/* Left arm upper */}
        <path d="M34 50 Q20 60 18 90 Q22 95 28 90 Q28 65 38 55 Z" />
        {/* Left arm lower */}
        <path d="M18 90 Q14 120 15 150 Q20 153 25 150 Q26 122 28 92 Z" />
        {/* Right arm upper */}
        <path d="M86 50 Q100 60 102 90 Q98 95 92 90 Q92 65 82 55 Z" />
        {/* Right arm lower */}
        <path d="M102 90 Q106 120 105 150 Q100 153 95 150 Q94 122 92 92 Z" />
        {/* Left leg upper */}
        <path d="M38 130 Q32 165 33 195 Q40 197 46 195 Q47 165 46 130 Z" />
        {/* Left leg lower */}
        <path d="M33 195 Q30 230 32 258 Q38 260 44 258 Q46 232 46 195 Z" />
        {/* Right leg upper */}
        <path d="M82 130 Q88 165 87 195 Q80 197 74 195 Q73 165 74 130 Z" />
        {/* Right leg lower */}
        <path d="M87 195 Q90 230 88 258 Q82 260 76 258 Q74 232 74 195 Z" />
      </g>

      {/* Hotspots */}
      {ZONES_ORDER.map((zone) => {
        const risk = riskMap.get(zone) ?? RiskLevel.low;
        const base = BODY_HOTSPOTS[zone];
        return (
          <g key={zone}>
            <BodyHotspot
              zone={zone}
              risk={risk}
              x={base.cx - SIDE_OFFSET}
              y={base.cy}
            />
            <BodyHotspot
              zone={zone}
              risk={risk}
              x={base.cx + SIDE_OFFSET}
              y={base.cy}
            />
          </g>
        );
      })}
    </svg>
  );
}

function RiskZoneCard({
  record,
  index,
}: { record: InjuryRiskRecord; index: number }) {
  const loadDelta = Number(record.loadCount) - Number(record.baselineLoad);
  const loadPct =
    record.baselineLoad > 0n
      ? Math.round(
          (Number(record.loadCount) / Number(record.baselineLoad)) * 100,
        )
      : 100;
  const isPulsing =
    record.riskLevel === "critical" || record.riskLevel === "high";

  return (
    <motion.div
      data-ocid={`injury.zone_card.${index}`}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
    >
      <div
        className="rounded-xl p-4 flex items-start gap-3"
        style={{
          background: "oklch(0.16 0.01 260)",
          border: `1px solid ${isPulsing ? `${RISK_COLORS[record.riskLevel]}50` : "oklch(0.24 0.01 260)"}`,
          boxShadow: isPulsing
            ? `0 0 12px ${RISK_COLORS[record.riskLevel]}20`
            : "none",
        }}
      >
        {/* Zone icon */}
        <div
          className="mt-0.5 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: RISK_BG[record.riskLevel] }}
        >
          {record.riskLevel === "critical" ? (
            <AlertTriangle
              size={16}
              style={{ color: RISK_COLORS[record.riskLevel] }}
            />
          ) : record.riskLevel === "high" ? (
            <Zap size={16} style={{ color: RISK_COLORS[record.riskLevel] }} />
          ) : (
            <Activity
              size={16}
              style={{ color: RISK_COLORS[record.riskLevel] }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-display font-bold text-foreground text-sm">
              {ZONE_DISPLAY[record.zone]}
            </span>
            <RiskBadge level={record.riskLevel} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[9px] text-label mb-0.5">Load vs Baseline</p>
              <p
                className="text-sm font-bold"
                style={{
                  color:
                    loadDelta > 0
                      ? RISK_COLORS[record.riskLevel]
                      : "oklch(var(--risk-low))",
                }}
              >
                {loadPct}%
                <span className="text-[10px] font-normal text-muted-foreground ml-1">
                  ({loadDelta >= 0 ? "+" : ""}
                  {loadDelta} strokes)
                </span>
              </p>
            </div>
            <div>
              <p className="text-[9px] text-label mb-0.5">Asymmetry</p>
              <p
                className="text-sm font-bold"
                style={{
                  color:
                    record.asymmetryPercent > 15
                      ? RISK_COLORS.high
                      : "oklch(0.75 0.005 260)",
                }}
              >
                {record.asymmetryPercent.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function RecommendedActionsPanel({ records }: { records: InjuryRiskRecord[] }) {
  const actioned = records.filter(
    (r) =>
      r.riskLevel === "medium" ||
      r.riskLevel === "high" ||
      r.riskLevel === "critical",
  );
  if (actioned.length === 0) return null;

  // Gather all actions, deduplicated
  const actionSet = new Set<string>();
  const allActions: RecommendedAction[] = [];
  for (const rec of actioned) {
    for (const action of RISK_ACTIONS[rec.riskLevel]) {
      if (!actionSet.has(action.label)) {
        actionSet.add(action.label);
        allActions.push(action);
      }
    }
  }

  return (
    <motion.div
      data-ocid="injury.recommended_actions"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-xl p-4"
      style={{
        background: "oklch(0.16 0.01 260)",
        border: "1px solid oklch(0.28 0.01 260)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Shield size={15} style={{ color: "oklch(68% 0.15 70)" }} />
        <span className="font-display font-bold text-foreground text-sm tracking-wide">
          Recommended Actions
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {allActions.map((action, i) => (
          <div
            key={action.label}
            data-ocid={`injury.action.${i + 1}`}
            className="flex items-center gap-3 p-2.5 rounded-lg"
            style={{ background: "oklch(0.19 0.01 260)" }}
          >
            <span className="text-base leading-none">{action.icon}</span>
            <span className="text-sm text-foreground font-medium">
              {action.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────

const ZONES_CYCLE: BodyZone[] = [
  BodyZone.shoulder,
  BodyZone.knee,
  BodyZone.elbow,
  BodyZone.ankle,
  BodyZone.wrist,
];

export default function InjuryRiskAlertsPage() {
  const { data: risks, isLoading } = useGetInjuryRisks();
  const updateRisk = useUpdateInjuryRisk();

  // Cycle through zones for the demo load button
  const handleAddLoad = () => {
    const records = risks ?? [];
    // Pick zone with highest load or cycle index
    const cycleIdx = records.length % ZONES_CYCLE.length;
    const zone = ZONES_CYCLE[cycleIdx];
    const existing = records.find((r) => r.zone === zone);
    const currentLoad = existing ? existing.loadCount + 15n : 25n;
    updateRisk.mutate({ zone, currentLoad });
  };

  const sortedRisks = [...(risks ?? [])].sort((a, b) => {
    const order: Record<RiskLevel, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    return order[a.riskLevel] - order[b.riskLevel];
  });

  const criticalCount = sortedRisks.filter(
    (r) => r.riskLevel === "critical",
  ).length;
  const highCount = sortedRisks.filter((r) => r.riskLevel === "high").length;

  return (
    <Layout>
      <div className="px-4 py-5">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1
                className="font-display font-bold text-xl text-foreground tracking-tight"
                data-ocid="injury.page_title"
              >
                Injury Risk Alerts
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                Biomechanics load monitoring & prevention
              </p>
            </div>
            {(criticalCount > 0 || highCount > 0) && (
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg"
                style={{
                  background: "oklch(var(--risk-critical) / 0.15)",
                  border: "1px solid oklch(var(--risk-critical) / 0.4)",
                }}
              >
                <AlertTriangle
                  size={12}
                  style={{ color: "oklch(var(--risk-critical))" }}
                />
                <span
                  className="text-[10px] font-bold"
                  style={{ color: "oklch(var(--risk-critical))" }}
                >
                  {criticalCount + highCount} ALERT
                  {criticalCount + highCount !== 1 ? "S" : ""}
                </span>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Body Diagram + Summary */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl p-4 mb-4 flex gap-4"
          style={{
            background: "oklch(0.15 0.01 260)",
            border: "1px solid oklch(0.24 0.01 260)",
          }}
          data-ocid="injury.body_diagram"
        >
          {/* SVG diagram */}
          <div className="flex-shrink-0" style={{ width: 110, height: 250 }}>
            {isLoading ? (
              <Skeleton className="w-full h-full rounded-xl" />
            ) : (
              <BodySilhouette records={sortedRisks} />
            )}
          </div>

          {/* Legend */}
          <div className="flex-1 flex flex-col justify-center gap-3">
            <p className="text-[10px] font-bold tracking-widest text-muted-foreground mb-1">
              RISK LEGEND
            </p>
            {(["critical", "high", "medium", "low"] as RiskLevel[]).map(
              (level) => (
                <div key={level} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{
                      background: RISK_COLORS[level],
                      boxShadow: `0 0 4px ${RISK_COLORS[level]}80`,
                    }}
                  />
                  <span className="text-xs text-foreground capitalize">
                    {level}
                  </span>
                  <span
                    className="ml-auto text-xs font-bold"
                    style={{ color: RISK_COLORS[level] }}
                  >
                    {sortedRisks.filter((r) => r.riskLevel === level).length}
                  </span>
                </div>
              ),
            )}

            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-[9px] text-label mb-1">SESSION LOAD</p>
              <Button
                type="button"
                size="sm"
                onClick={handleAddLoad}
                disabled={updateRisk.isPending}
                className="w-full h-8 text-xs font-bold"
                style={{
                  background: "oklch(68% 0.15 70)",
                  color: "oklch(0.12 0 0)",
                }}
                data-ocid="injury.add_load_button"
              >
                <Plus size={13} className="mr-1" />
                {updateRisk.isPending ? "Logging..." : "Log Stroke Session"}
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Risk Zone Cards */}
        <div className="mb-4">
          <p className="text-label mb-2.5">Risk Zones</p>
          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : sortedRisks.length === 0 ? (
            <motion.div
              data-ocid="injury.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-3 py-10"
            >
              <Shield size={36} style={{ color: "oklch(var(--risk-low))" }} />
              <div className="text-center">
                <p className="font-display font-bold text-foreground text-sm">
                  All Clear
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  No risk zones detected. Log a session to start tracking.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddLoad}
                data-ocid="injury.add_load_empty_button"
              >
                <Plus size={13} className="mr-1" />
                Log First Session
              </Button>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-2">
              <AnimatePresence>
                {sortedRisks.map((record, i) => (
                  <RiskZoneCard key={record.zone} record={record} index={i} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Recommended Actions */}
        <RecommendedActionsPanel records={sortedRisks} />

        {/* Mutation feedback */}
        <AnimatePresence>
          {updateRisk.isSuccess && (
            <motion.div
              data-ocid="injury.success_state"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3 }}
              className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-bold z-50"
              style={{
                background: "oklch(0.22 0.01 260)",
                border: "1px solid oklch(var(--risk-low) / 0.5)",
                color: "oklch(var(--risk-low))",
                maxWidth: 280,
                whiteSpace: "nowrap",
              }}
            >
              ✓ Session logged — risks updated
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

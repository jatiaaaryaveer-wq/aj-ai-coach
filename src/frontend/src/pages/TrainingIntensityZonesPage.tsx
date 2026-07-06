import { createActor } from "@/backend";
import type { IntensityZone, ZoneRecord } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Activity, AlertTriangle, TrendingUp, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

// ─── Zone config ─────────────────────────────────────────────────────────────

const GOLD = "oklch(68% 0.15 70)";

const ZONE_CONFIG: Record<
  IntensityZone,
  { label: string; color: string; cssVar: string; cue: string; icon: string }
> = {
  low: {
    label: "Recovery",
    color: "oklch(60% 0.12 240)",
    cssVar: "--zone-recovery",
    cue: "Light movement drills. Focus on footwork patterns and shadow swings to build muscle memory.",
    icon: "💧",
  },
  medium: {
    label: "Aerobic",
    color: "oklch(50% 0.18 150)",
    cssVar: "--zone-aerobic",
    cue: "Sustained rally work. Maintain consistent ball striking cadence — prioritise clean contact over power.",
    icon: "🌿",
  },
  high: {
    label: "Threshold",
    color: GOLD,
    cssVar: "--zone-threshold",
    cue: "Push intensity intervals. After each high-effort stroke, reset stance quickly — footwork recovery is critical here.",
    icon: "⚡",
  },
  peak: {
    label: "Peak",
    color: "oklch(50% 0.22 20)",
    cssVar: "--zone-max",
    cue: "Maximum exertion. Short bursts only. Ensure proper cool-down between peak efforts to prevent fatigue accumulation.",
    icon: "🔥",
  },
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

function useGetIntensityZones() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ZoneRecord[]>({
    queryKey: ["intensityZones"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getIntensityZones();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  const d = new Date(ms);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function computeZoneDistribution(records: ZoneRecord[]) {
  const counts: Record<string, number> = {
    low: 0,
    medium: 0,
    high: 0,
    peak: 0,
  };
  for (const r of records) counts[r.zone]++;
  return (Object.keys(ZONE_CONFIG) as IntensityZone[]).map((zone) => ({
    zone,
    count: counts[zone],
    pct: records.length ? Math.round((counts[zone] / records.length) * 100) : 0,
  }));
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ZoneBadge({ zone }: { zone: IntensityZone }) {
  const cfg = ZONE_CONFIG[zone];
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase"
      style={{
        background: `${cfg.color}20`,
        color: cfg.color,
        border: `1px solid ${cfg.color}40`,
      }}
    >
      {cfg.icon} {cfg.label}
    </span>
  );
}

function ZoneCoachingPanel({
  distribution,
}: { distribution: ReturnType<typeof computeZoneDistribution> }) {
  return (
    <div className="space-y-3">
      {(Object.keys(ZONE_CONFIG) as IntensityZone[]).map((zone, i) => {
        const cfg = ZONE_CONFIG[zone];
        const dist = distribution.find((d) => d.zone === zone);
        return (
          <motion.div
            key={zone}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.35 }}
            className="p-3.5 rounded-xl"
            style={{
              background: `${cfg.color}10`,
              border: `1px solid ${cfg.color}25`,
            }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-lg">{cfg.icon}</span>
                <span
                  className="text-sm font-bold"
                  style={{ color: cfg.color }}
                >
                  {cfg.label} Zone
                </span>
              </div>
              {dist && (
                <span
                  className="text-xs font-bold font-display"
                  style={{ color: cfg.color }}
                >
                  {dist.pct}%
                </span>
              )}
            </div>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "oklch(0.65 0.005 260)" }}
            >
              {cfg.cue}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

const SAMPLE_RECORDS: ZoneRecord[] = [
  {
    strokeId: "srv-001",
    zone: "peak" as IntensityZone,
    effortScore: 94n,
    timestamp: BigInt(Date.now() - 1_000_000) * 1_000_000n,
  },
  {
    strokeId: "fh-042",
    zone: "high" as IntensityZone,
    effortScore: 82n,
    timestamp: BigInt(Date.now() - 5_000_000) * 1_000_000n,
  },
  {
    strokeId: "bh-017",
    zone: "medium" as IntensityZone,
    effortScore: 61n,
    timestamp: BigInt(Date.now() - 12_000_000) * 1_000_000n,
  },
  {
    strokeId: "srv-002",
    zone: "peak" as IntensityZone,
    effortScore: 96n,
    timestamp: BigInt(Date.now() - 18_000_000) * 1_000_000n,
  },
  {
    strokeId: "fh-043",
    zone: "high" as IntensityZone,
    effortScore: 78n,
    timestamp: BigInt(Date.now() - 22_000_000) * 1_000_000n,
  },
  {
    strokeId: "vol-008",
    zone: "low" as IntensityZone,
    effortScore: 35n,
    timestamp: BigInt(Date.now() - 30_000_000) * 1_000_000n,
  },
  {
    strokeId: "bh-018",
    zone: "medium" as IntensityZone,
    effortScore: 57n,
    timestamp: BigInt(Date.now() - 40_000_000) * 1_000_000n,
  },
  {
    strokeId: "srv-003",
    zone: "peak" as IntensityZone,
    effortScore: 91n,
    timestamp: BigInt(Date.now() - 55_000_000) * 1_000_000n,
  },
];

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function TrainingIntensityZonesPage() {
  const { data: rawRecords, isLoading } = useGetIntensityZones();
  const records: ZoneRecord[] =
    rawRecords && rawRecords.length > 0 ? rawRecords : SAMPLE_RECORDS;
  const distribution = useMemo(
    () => computeZoneDistribution(records),
    [records],
  );

  const peakPct = useMemo(() => {
    const peakCount = records.filter((r) => r.zone === "peak").length;
    return records.length ? Math.round((peakCount / records.length) * 100) : 0;
  }, [records]);

  const pieData = distribution
    .filter((d) => d.count > 0)
    .map((d) => ({
      name: ZONE_CONFIG[d.zone].label,
      value: d.pct,
      color: ZONE_CONFIG[d.zone].color,
      zone: d.zone,
    }));

  return (
    <Layout>
      <div className="px-4 py-5 space-y-5" data-ocid="intensity_zones.page">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: `${GOLD}20`, border: `1px solid ${GOLD}40` }}
            >
              <Activity size={16} style={{ color: GOLD }} />
            </div>
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              Training Analytics
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground leading-tight">
            Intensity Zones
          </h1>
          <p
            className="text-sm mt-1"
            style={{ color: "oklch(0.55 0.005 260)" }}
          >
            Effort distribution across your recent stroke sessions
          </p>
        </motion.div>

        {/* Peak Alert Banner */}
        {peakPct > 30 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{
              background: "oklch(50% 0.22 20 / 0.12)",
              border: "1px solid oklch(50% 0.22 20 / 0.35)",
            }}
            data-ocid="intensity_zones.peak_alert"
          >
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0"
              style={{ color: "oklch(50% 0.22 20)" }}
            />
            <div>
              <p
                className="text-sm font-bold"
                style={{ color: "oklch(50% 0.22 20)" }}
              >
                High Peak Load Detected
              </p>
              <p
                className="text-xs mt-0.5"
                style={{ color: "oklch(0.65 0.005 260)" }}
              >
                {peakPct}% of recent strokes are in the Peak zone. Consider
                adding more recovery sessions to reduce injury risk.
              </p>
            </div>
          </motion.div>
        )}

        {/* Zone Distribution Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.45 }}
          className="card-premium"
          data-ocid="intensity_zones.pie_chart"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap size={15} style={{ color: GOLD }} />
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              Zone Distribution
            </span>
          </div>

          {isLoading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={900}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.zone}
                      fill={entry.color}
                      stroke="oklch(0.12 0 0)"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value}%`, "Share"]}
                  contentStyle={{
                    background: "oklch(0.15 0.01 260)",
                    border: "1px solid oklch(0.28 0.01 260)",
                    borderRadius: 10,
                    fontSize: 12,
                    color: "oklch(0.92 0.01 260)",
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span
                      style={{ fontSize: 11, color: "oklch(0.65 0.005 260)" }}
                    >
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}

          {/* Zone stat pills */}
          <div className="grid grid-cols-4 gap-2 mt-2">
            {distribution.map((d) => {
              const cfg = ZONE_CONFIG[d.zone];
              return (
                <div
                  key={d.zone}
                  className="flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg"
                  style={{
                    background: `${cfg.color}12`,
                    border: `1px solid ${cfg.color}25`,
                  }}
                >
                  <span className="text-base">{cfg.icon}</span>
                  <span
                    className="font-display font-bold text-sm"
                    style={{ color: cfg.color }}
                  >
                    {d.pct}%
                  </span>
                  <span
                    className="text-[9px] text-center"
                    style={{ color: "oklch(0.5 0.005 260)" }}
                  >
                    {cfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Coaching Cues Panel */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          data-ocid="intensity_zones.coaching_panel"
        >
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={15} style={{ color: GOLD }} />
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              Zone Coaching Cues
            </span>
          </div>
          <ZoneCoachingPanel distribution={distribution} />
        </motion.div>

        {/* Recent Zone Records */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.45 }}
          data-ocid="intensity_zones.records_list"
        >
          <div className="flex items-center gap-2 mb-3">
            <Activity size={15} style={{ color: GOLD }} />
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color: GOLD }}
            >
              Recent Zone Records
            </span>
            <Badge
              variant="outline"
              className="ml-auto text-[10px] px-1.5 py-0"
              style={{
                borderColor: `${GOLD}40`,
                color: GOLD,
                background: `${GOLD}10`,
              }}
            >
              {records.length} strokes
            </Badge>
          </div>

          {isLoading ? (
            <div
              className="space-y-2"
              data-ocid="intensity_zones.loading_state"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 py-12 text-center"
              data-ocid="intensity_zones.empty_state"
            >
              <span className="text-4xl">📊</span>
              <div>
                <p className="font-bold text-foreground">No zone data yet</p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "oklch(0.55 0.005 260)" }}
                >
                  Analyse a stroke session to see your intensity zones here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {records.slice(0, 10).map((record, idx) => {
                const cfg = ZONE_CONFIG[record.zone];
                const effort = Number(record.effortScore);
                return (
                  <motion.div
                    key={`${record.strokeId}-${idx}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + idx * 0.05, duration: 0.3 }}
                    className="flex items-center gap-3 p-3 rounded-xl transition-smooth"
                    style={{
                      background: "oklch(0.15 0.01 260)",
                      border: "1px solid oklch(0.22 0.01 260)",
                    }}
                    data-ocid={`intensity_zones.item.${idx + 1}`}
                  >
                    {/* Effort indicator */}
                    <div
                      className="flex-shrink-0 w-10 h-10 rounded-xl flex flex-col items-center justify-center"
                      style={{
                        background: `${cfg.color}18`,
                        border: `1px solid ${cfg.color}35`,
                      }}
                    >
                      <span className="text-sm leading-none">{cfg.icon}</span>
                      <span
                        className="text-[10px] font-bold font-display leading-tight mt-0.5"
                        style={{ color: cfg.color }}
                      >
                        {effort}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-foreground font-display truncate">
                          {record.strokeId}
                        </span>
                        <ZoneBadge zone={record.zone} />
                      </div>
                      <p
                        className="text-[11px] mt-0.5"
                        style={{ color: "oklch(0.50 0.005 260)" }}
                      >
                        {formatTime(record.timestamp)}
                      </p>
                    </div>

                    {/* Effort bar */}
                    <div className="flex-shrink-0 flex flex-col items-end gap-1">
                      <span
                        className="text-xs font-bold font-display"
                        style={{ color: cfg.color }}
                      >
                        {effort}/100
                      </span>
                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{
                          width: 48,
                          background: "oklch(0.22 0.01 260)",
                        }}
                      >
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: cfg.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${effort}%` }}
                          transition={{
                            delay: 0.4 + idx * 0.05,
                            duration: 0.5,
                            ease: "easeOut",
                          }}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Bottom spacer */}
        <div className="h-4" />
      </div>
    </Layout>
  );
}

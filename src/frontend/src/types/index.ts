// ─── Match Session & Serve Speed Types ─────────────────────────────────────

export type LiveMatchStatus = "active" | "completed";
export type MatchPointWinner = "player" | "opponent";
export type MatchPointType =
  | "ace"
  | "winner"
  | "unforced_error"
  | "forced_error"
  | "double_fault"
  | "fault";
export type MatchStrokeTypeKey =
  | "serve"
  | "forehand"
  | "backhand"
  | "volley"
  | "overhead";
export type ServeTypeKey = "flat" | "kick" | "slice";
export type PlacementZoneKey = "T" | "body" | "wide";

export interface CurrentScore {
  playerPoints: bigint;
  opponentPoints: bigint;
  playerGames: bigint;
  opponentGames: bigint;
  currentSet: bigint;
}

export interface MatchSet {
  playerGames: bigint;
  opponentGames: bigint;
  winner: MatchPointWinner;
  tiebreak?: boolean;
}

export interface MatchPoint {
  stroke: MatchStrokeTypeKey;
  pointType: MatchPointType;
  winner: MatchPointWinner;
  timestamp: bigint;
}

export interface MatchSession {
  id: bigint;
  playerId: string;
  status: LiveMatchStatus;
  startTime: bigint;
  endTime?: bigint;
  sets: MatchSet[];
  currentScore: CurrentScore;
  rallyCount: bigint;
  averageRallyDuration?: bigint;
  matchNotes?: string;
  winner?: MatchPointWinner;
}

export interface ProSpeedComparison {
  proName: string;
  speedMph: bigint;
}

export interface ServeSpeedResult {
  id: bigint;
  playerId: string;
  videoBlob: unknown;
  estimatedSpeedKph: bigint;
  estimatedSpeedMph: bigint;
  serveType: ServeTypeKey;
  placementZone: PlacementZoneKey;
  spinRpm?: bigint;
  confidence: bigint;
  proComparison: ProSpeedComparison;
  timestamp: bigint;
}

// ─── Opponent Scouting Types ───────────────────────────────────────────────

export interface TacticRec {
  text: string;
  effectivenessScore: number;
}

export interface OpponentReport {
  detectedWeaknesses: string[];
  movementTendencies: string[];
  tacticalRecommendations: TacticRec[];
}

export interface OpponentProfile {
  id: bigint;
  name: string;
  videoUrl?: string;
  detectedWeaknesses: string[];
  movementTendencies: string[];
  tacticalRecommendations: TacticRec[];
  createdAt: bigint;
}

// Core domain types for AJ AI Coach

export type StrokeType =
  | "serve"
  | "forehand"
  | "backhand"
  | "volley"
  | "overhead";

export type AnalysisStatus = "pending" | "processing" | "complete" | "failed";
export type SkillTier =
  | "Professional"
  | "Advanced"
  | "Intermediate"
  | "Beginner";

export interface SkillTierInfo {
  tier: SkillTier;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}

export function getSkillTier(score: number): SkillTierInfo {
  if (score >= 88) {
    return {
      tier: "Professional",
      color: "oklch(68% 0.15 70)",
      bgColor: "oklch(68% 0.15 70 / 0.15)",
      borderColor: "oklch(68% 0.15 70 / 0.4)",
      description:
        "Elite technique detected. Your mechanics are at professional tournament level.",
    };
  }
  if (score >= 72) {
    return {
      tier: "Advanced",
      color: "oklch(70% 0.18 145)",
      bgColor: "oklch(70% 0.18 145 / 0.12)",
      borderColor: "oklch(70% 0.18 145 / 0.35)",
      description:
        "Strong technique. Your fundamentals are well above recreational level.",
    };
  }
  if (score >= 55) {
    return {
      tier: "Intermediate",
      color: "oklch(78% 0.17 85)",
      bgColor: "oklch(78% 0.17 85 / 0.12)",
      borderColor: "oklch(78% 0.17 85 / 0.35)",
      description:
        "Developing technique. Solid foundation with clear areas to refine.",
    };
  }
  return {
    tier: "Beginner",
    color: "oklch(65% 0.18 40)",
    bgColor: "oklch(65% 0.18 40 / 0.12)",
    borderColor: "oklch(65% 0.18 40 / 0.35)",
    description:
      "Early stage mechanics. Focus on the fundamentals to build consistency.",
  };
}

export interface MetricScores {
  footwork: number;
  balance: number;
  contactPoint: number;
  rotation: number;
  followThrough: number;
  timing: number;
  weightTransfer: number;
}

export interface ProComparisonPhase {
  name: string;
  playerScore: number;
  proScore: number;
  similarity: number;
}

export interface ProComparison {
  proName: string;
  proImageEmoji: string;
  proStrokeSpecialty: string;
  proSignatureStyle: string;
  overallSimilarity: number;
  phases: ProComparisonPhase[];
  // legacy stub fields kept for compatibility
  similarity: number;
  phase: string;
}

export interface ProProfile {
  name: string;
  emoji: string;
  specialty: StrokeType[];
  signatureStyle: string;
  metricScores: Record<StrokeType, Partial<MetricScores>>;
}

export const PRO_PROFILES: ProProfile[] = [
  {
    name: "Carlos Alcaraz",
    emoji: "🇪🇸",
    specialty: ["forehand", "backhand"],
    signatureStyle:
      "Explosive topspin with elite hip rotation and devastating footwork — the complete modern baseline package.",
    metricScores: {
      forehand: {
        footwork: 96,
        balance: 95,
        contactPoint: 97,
        rotation: 98,
        followThrough: 96,
        timing: 97,
        weightTransfer: 95,
      },
      backhand: {
        footwork: 94,
        balance: 95,
        contactPoint: 93,
        rotation: 94,
        followThrough: 92,
        timing: 95,
        weightTransfer: 94,
      },
      serve: {
        footwork: 88,
        balance: 87,
        contactPoint: 89,
        rotation: 90,
        followThrough: 89,
        timing: 88,
        weightTransfer: 88,
      },
      volley: {
        footwork: 87,
        balance: 88,
        contactPoint: 86,
        rotation: 84,
        followThrough: 85,
        timing: 88,
        weightTransfer: 84,
      },
      overhead: {
        footwork: 88,
        balance: 88,
        contactPoint: 89,
        rotation: 89,
        followThrough: 88,
        timing: 89,
        weightTransfer: 87,
      },
    },
  },
  {
    name: "Roger Federer",
    emoji: "🇨🇭",
    specialty: ["forehand", "volley"],
    signatureStyle:
      "Effortless precision — clean contact point, minimal wasted motion, and textbook follow-through on every shot.",
    metricScores: {
      forehand: {
        footwork: 97,
        balance: 98,
        contactPoint: 99,
        rotation: 95,
        followThrough: 99,
        timing: 99,
        weightTransfer: 96,
      },
      backhand: {
        footwork: 95,
        balance: 97,
        contactPoint: 96,
        rotation: 93,
        followThrough: 97,
        timing: 97,
        weightTransfer: 94,
      },
      serve: {
        footwork: 96,
        balance: 97,
        contactPoint: 98,
        rotation: 96,
        followThrough: 97,
        timing: 99,
        weightTransfer: 96,
      },
      volley: {
        footwork: 97,
        balance: 98,
        contactPoint: 99,
        rotation: 92,
        followThrough: 98,
        timing: 99,
        weightTransfer: 93,
      },
      overhead: {
        footwork: 95,
        balance: 96,
        contactPoint: 97,
        rotation: 94,
        followThrough: 96,
        timing: 97,
        weightTransfer: 93,
      },
    },
  },
  {
    name: "Nick Kyrgios",
    emoji: "🇦🇺",
    specialty: ["serve", "overhead"],
    signatureStyle:
      "Explosive serve with unconventional wrist snap — disguised ball toss and elite arm speed generate unreturnable kicks.",
    metricScores: {
      serve: {
        footwork: 88,
        balance: 85,
        contactPoint: 97,
        rotation: 92,
        followThrough: 96,
        timing: 98,
        weightTransfer: 89,
      },
      overhead: {
        footwork: 87,
        balance: 84,
        contactPoint: 96,
        rotation: 91,
        followThrough: 95,
        timing: 97,
        weightTransfer: 88,
      },
      forehand: {
        footwork: 84,
        balance: 82,
        contactPoint: 88,
        rotation: 86,
        followThrough: 85,
        timing: 90,
        weightTransfer: 83,
      },
      backhand: {
        footwork: 83,
        balance: 83,
        contactPoint: 87,
        rotation: 85,
        followThrough: 86,
        timing: 88,
        weightTransfer: 82,
      },
      volley: {
        footwork: 85,
        balance: 84,
        contactPoint: 90,
        rotation: 83,
        followThrough: 88,
        timing: 91,
        weightTransfer: 82,
      },
    },
  },
  {
    name: "Novak Djokovic",
    emoji: "🇷🇸",
    specialty: ["backhand", "forehand"],
    signatureStyle:
      "Machine-like consistency — unmatched balance through contact, supreme flexibility, and elite return positioning.",
    metricScores: {
      backhand: {
        footwork: 98,
        balance: 99,
        contactPoint: 97,
        rotation: 96,
        followThrough: 98,
        timing: 99,
        weightTransfer: 98,
      },
      forehand: {
        footwork: 97,
        balance: 98,
        contactPoint: 96,
        rotation: 96,
        followThrough: 97,
        timing: 98,
        weightTransfer: 97,
      },
      serve: {
        footwork: 94,
        balance: 95,
        contactPoint: 94,
        rotation: 93,
        followThrough: 93,
        timing: 96,
        weightTransfer: 94,
      },
      volley: {
        footwork: 92,
        balance: 94,
        contactPoint: 93,
        rotation: 88,
        followThrough: 90,
        timing: 94,
        weightTransfer: 90,
      },
      overhead: {
        footwork: 93,
        balance: 94,
        contactPoint: 92,
        rotation: 91,
        followThrough: 91,
        timing: 94,
        weightTransfer: 91,
      },
    },
  },
  {
    name: "Rafael Nadal",
    emoji: "🇪🇸",
    specialty: ["forehand", "backhand"],
    signatureStyle:
      "Ferocious topspin engine — extreme low-to-high swing path, legendary follow-through, and relentless weight transfer.",
    metricScores: {
      forehand: {
        footwork: 98,
        balance: 96,
        contactPoint: 95,
        rotation: 99,
        followThrough: 99,
        timing: 96,
        weightTransfer: 99,
      },
      backhand: {
        footwork: 96,
        balance: 95,
        contactPoint: 94,
        rotation: 97,
        followThrough: 97,
        timing: 95,
        weightTransfer: 97,
      },
      serve: {
        footwork: 93,
        balance: 93,
        contactPoint: 92,
        rotation: 94,
        followThrough: 93,
        timing: 92,
        weightTransfer: 93,
      },
      volley: {
        footwork: 91,
        balance: 90,
        contactPoint: 89,
        rotation: 88,
        followThrough: 89,
        timing: 90,
        weightTransfer: 88,
      },
      overhead: {
        footwork: 92,
        balance: 91,
        contactPoint: 91,
        rotation: 93,
        followThrough: 92,
        timing: 91,
        weightTransfer: 92,
      },
    },
  },
  {
    name: "Serena Williams",
    emoji: "🇺🇸",
    specialty: ["serve", "forehand"],
    signatureStyle:
      "Power-first mechanics — coiled loading phase, full-body drive, and aggressive weight transfer create pure dominant force.",
    metricScores: {
      serve: {
        footwork: 95,
        balance: 94,
        contactPoint: 96,
        rotation: 97,
        followThrough: 96,
        timing: 97,
        weightTransfer: 97,
      },
      forehand: {
        footwork: 93,
        balance: 92,
        contactPoint: 94,
        rotation: 96,
        followThrough: 95,
        timing: 94,
        weightTransfer: 96,
      },
      backhand: {
        footwork: 91,
        balance: 92,
        contactPoint: 91,
        rotation: 92,
        followThrough: 91,
        timing: 92,
        weightTransfer: 91,
      },
      volley: {
        footwork: 88,
        balance: 88,
        contactPoint: 89,
        rotation: 86,
        followThrough: 87,
        timing: 88,
        weightTransfer: 86,
      },
      overhead: {
        footwork: 90,
        balance: 90,
        contactPoint: 91,
        rotation: 92,
        followThrough: 91,
        timing: 91,
        weightTransfer: 91,
      },
    },
  },
  {
    name: "Jannik Sinner",
    emoji: "🇮🇹",
    specialty: ["backhand", "serve"],
    signatureStyle:
      "Compact swing, elite contact point precision — devastating two-handed backhand with perfectly timed weight transfer.",
    metricScores: {
      backhand: {
        footwork: 95,
        balance: 96,
        contactPoint: 97,
        rotation: 94,
        followThrough: 95,
        timing: 97,
        weightTransfer: 96,
      },
      serve: {
        footwork: 93,
        balance: 93,
        contactPoint: 95,
        rotation: 92,
        followThrough: 93,
        timing: 95,
        weightTransfer: 93,
      },
      forehand: {
        footwork: 94,
        balance: 94,
        contactPoint: 95,
        rotation: 93,
        followThrough: 93,
        timing: 95,
        weightTransfer: 93,
      },
      volley: {
        footwork: 90,
        balance: 91,
        contactPoint: 92,
        rotation: 87,
        followThrough: 89,
        timing: 91,
        weightTransfer: 88,
      },
      overhead: {
        footwork: 91,
        balance: 91,
        contactPoint: 92,
        rotation: 90,
        followThrough: 90,
        timing: 92,
        weightTransfer: 90,
      },
    },
  },
];

const PHASE_NAMES: { key: keyof MetricScores; label: string }[] = [
  { key: "footwork", label: "Footwork" },
  { key: "balance", label: "Loading Phase" },
  { key: "contactPoint", label: "Contact Point" },
  { key: "rotation", label: "Body Rotation" },
  { key: "followThrough", label: "Follow-Through" },
];

export function matchProComparison(
  strokeType: StrokeType,
  playerScores: MetricScores,
): ProComparison {
  let bestPro = PRO_PROFILES[0];
  let bestScore = -1;

  for (const pro of PRO_PROFILES) {
    const proMetrics = pro.metricScores[strokeType];
    if (!proMetrics) continue;
    // Weighted dot-product similarity
    let score = 0;
    let weight = 0;
    for (const { key } of PHASE_NAMES) {
      const pv = proMetrics[key];
      if (pv === undefined) continue;
      const diff = Math.abs(playerScores[key] - pv);
      // higher weight for specialty pros
      const w = pro.specialty.includes(strokeType) ? 1.4 : 1.0;
      score += w * (100 - diff);
      weight += w * 100;
    }
    const norm = weight > 0 ? score / weight : 0;
    if (norm > bestScore) {
      bestScore = norm;
      bestPro = pro;
    }
  }

  const proMetrics = bestPro.metricScores[strokeType] ?? {};
  const phases: ProComparisonPhase[] = PHASE_NAMES.map(({ key, label }) => {
    const proScore = proMetrics[key] ?? 85;
    const playerScore = playerScores[key];
    const diff = Math.abs(playerScore - proScore);
    const phaseSimilarity = Math.max(0, Math.round(100 - diff * 1.2));
    return { name: label, playerScore, proScore, similarity: phaseSimilarity };
  });

  const overallSimilarity = Math.round(
    phases.reduce((sum, p) => sum + p.similarity, 0) / phases.length,
  );

  return {
    proName: bestPro.name,
    proImageEmoji: bestPro.emoji,
    proStrokeSpecialty: bestPro.specialty.join(" / "),
    proSignatureStyle: bestPro.signatureStyle,
    overallSimilarity,
    phases,
    // legacy
    similarity: overallSimilarity,
    phase: phases[0]?.name ?? "",
  };
}

export interface StrokeAnalysis {
  id: string;
  userId: string;
  strokeType: StrokeType;
  status: AnalysisStatus;
  videoUrl: string;
  thumbnailUrl: string;
  overallScore: number;
  metrics: MetricScores;
  tips: string[];
  proComparison: ProComparison | null;
  createdAt: number;
}

export interface PlayerStats {
  totalSessions: number;
  currentStreak: number;
  longestStreak: number;
  xp: number;
  level: number;
  rank: number;
  averageScore: number;
  improvementPercent: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: number | null;
}

export interface PlayerProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  ageGroup: string;
  stats: PlayerStats;
  badges: Badge[];
  recentAnalyses: StrokeAnalysis[];
}

export interface ProgressDataPoint {
  date: string;
  score: number;
  strokeType: StrokeType;
}

export interface DrillRecommendation {
  id: string;
  title: string;
  description: string;
  targetMetric: keyof MetricScores;
  duration: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string;
  xp: number;
  level: number;
  ageGroup: string;
}

export interface Notification {
  id: string;
  type: "analysis" | "achievement" | "rank" | "challenge" | "streak";
  message: string;
  read: boolean;
  createdAt: number;
}

// ─── Tournament Types ─────────────────────────────────────────────────────────

export type TournamentStatus = "Upcoming" | "InProgress" | "Completed";

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TournamentResult {
  opponentName: string;
  score: string;
  performanceRating: number;
}

export interface Tournament {
  id: string;
  name: string;
  location: string;
  tournamentDate: bigint;
  drawSize: number;
  targetRanking: number;
  status: TournamentStatus;
  checklistItems: ChecklistItem[];
  result?: TournamentResult;
}

// ─── Mental Performance Types ──────────────────────────────────────────────

export type BreathingExercise =
  | "FourSevenEight"
  | "BoxBreathing"
  | "BellyBreathing";

export interface MentalSession {
  id: string;
  date: bigint;
  confidenceScore: number;
  breathingExercise: BreathingExercise;
  notes?: string;
  durationSeconds: number;
}

export interface SaveMentalSessionInput {
  confidenceScore: number;
  breathingExercise: BreathingExercise;
  notes?: string;
  durationSeconds: number;
}

// ─── Swing Tempo Analyzer Types ───────────────────────────────────────────────

export type TempoZone =
  | { optimal: null }
  | { acceptable: null }
  | { needs_work: null };

export interface TempoSnapshot {
  id: string;
  strokeType: string;
  sessionDate: bigint;
  bpm: number;
  consistencyScore: number;
  tempoZone: TempoZone;
  coachingCue: string;
  createdAt: bigint;
}

export interface TempoStats {
  currentStreakDays: bigint;
  avgConsistencyScore: bigint;
  bestBpm: bigint;
  totalSessions: bigint;
}

// ─── Bracket Tracker Types ────────────────────────────────────────────────────

export type MatchStatus =
  | { upcoming: null }
  | { in_progress: null }
  | { won: null }
  | { lost: null };

export interface BracketEntry {
  id: string;
  tournamentName: string;
  round: string;
  opponentName: string;
  opponentScore: number;
  myCurrentFormScore: number;
  predictedWinProbability: number;
  matchStatus: MatchStatus;
  notes?: string;
  createdAt: bigint;
}

export interface BracketStats {
  tournamentsEntered: bigint;
  matchesWon: bigint;
  matchesLost: bigint;
  avgPredictedWinProb: bigint;
}

// ─── Replay Vault Types ────────────────────────────────────────────────────────

export interface StatsOverlay {
  overallScore?: number;
  speed?: number;
  technique?: string;
}

export interface HighlightClip {
  id: string;
  playerId: string;
  analysisId?: string;
  title: string;
  strokeType?: string;
  startFrame: number;
  endFrame: number;
  durationMs: number;
  isFavorite: boolean;
  thumbnailTag: string;
  detectedScore: number;
  statsOverlay: StatsOverlay;
  createdAt: bigint;
}

export interface ReplayVaultStats {
  totalClips: bigint;
  favoritesCount: bigint;
  avgDetectedScore: bigint;
}

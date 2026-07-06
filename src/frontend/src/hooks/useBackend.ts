import { createActor } from "@/backend";
import type {
  AddMatchPointRequest,
  AgeGroup,
  CreateMatchSessionRequest,
  GenerateScoutingReportRequest,
  MatchPointWinner,
  MatchSession,
  MatchSessionId,
  OpponentProfile,
  PlayerProfile,
  PlayerStats,
  SaveOpponentProfileRequest,
  ServeSpeedResult,
  SkillLevel,
  StrokeAnalysis,
  StrokeType,
  SubmitAnalysisRequest,
  SubmitServeSpeedRequest,
} from "@/backend";
import {
  type BracketEntry,
  type BracketStats,
  type HighlightClip,
  MatchStatus,
  type ReplayVaultStats,
  type TempoSnapshot,
  type TempoStats,
} from "@/types";
import type {
  BreathingExercise,
  ChecklistItem,
  MentalSession,
  SaveMentalSessionInput,
  Tournament,
  TournamentResult,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type {
  AgeGroup,
  MatchSession,
  MatchSessionId,
  PlayerProfile,
  ServeSpeedResult,
  SkillLevel,
};
// ─── Swing Tempo Hooks ───────────────────────────────────────────────────────

export function useListMyTempoSnapshots() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<TempoSnapshot[]>({
    queryKey: ["myTempoSnapshots"],
    queryFn: async () => {
      if (!actor) return [];
      return [] as TempoSnapshot[];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecordTempoSnapshot() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (snapshot: TempoSnapshot): Promise<string> => {
      if (!actor) throw new Error("actor not ready");
      return snapshot.id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myTempoSnapshots"] });
      queryClient.invalidateQueries({ queryKey: ["tempoStats"] });
    },
  });
}

export function useTempoStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<TempoStats>({
    queryKey: ["tempoStats"],
    queryFn: async (): Promise<TempoStats> => {
      if (!actor)
        return {
          currentStreakDays: 0n,
          avgConsistencyScore: 0n,
          bestBpm: 0n,
          totalSessions: 0n,
        };
      return {
        currentStreakDays: 0n,
        avgConsistencyScore: 0n,
        bestBpm: 0n,
        totalSessions: 0n,
      };
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Match Session Hooks ────────────────────────────────────────────

export function useListMyMatchSessions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<MatchSession[]>({
    queryKey: ["myMatchSessions"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyMatchSessions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateMatchSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: CreateMatchSessionRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.createMatchSession(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMatchSessions"] });
    },
  });
}

export function useAddMatchPoint() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: AddMatchPointRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.addMatchPoint(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMatchSessions"] });
    },
  });
}

export function useEndMatchSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      winner,
    }: {
      id: MatchSessionId;
      winner: MatchPointWinner | null;
    }) => {
      if (!actor) throw new Error("actor not ready");
      return actor.endMatchSession(id, winner);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMatchSessions"] });
    },
  });
}

// ─── Serve Speed Hooks ───────────────────────────────────────────────

export function useListMyServeSpeedResults() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ServeSpeedResult[]>({
    queryKey: ["myServeSpeedResults"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyServeSpeedResults();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitServeSpeedAnalysis() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: SubmitServeSpeedRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.submitServeSpeedAnalysis(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myServeSpeedResults"] });
    },
  });
}

// ─── Stroke Analysis Hooks ───────────────────────────────────────────

export function useSubmitStrokeAnalysis() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: SubmitAnalysisRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.submitStrokeAnalysis(request);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myAnalyses"] });
      queryClient.invalidateQueries({ queryKey: ["myPlayerStats"] });
    },
  });
}

export function useListMyAnalyses(strokeTypeFilter: StrokeType | null = null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<StrokeAnalysis[]>({
    queryKey: ["myAnalyses", strokeTypeFilter],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyAnalyses(strokeTypeFilter);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyPlayerStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PlayerStats>({
    queryKey: ["myPlayerStats"],
    queryFn: async () => {
      if (!actor) throw new Error("actor not ready");
      return actor.getMyPlayerStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerPlayerProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["callerPlayerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerPlayerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Opponent Scouting Hooks ───────────────────────────────────────────────

export function useGenerateScoutingReport() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (req: GenerateScoutingReportRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.generateScoutingReport(req);
    },
  });
}

export function useSaveOpponentProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: SaveOpponentProfileRequest) => {
      if (!actor) throw new Error("actor not ready");
      return actor.saveOpponentProfile(req);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myOpponents"] });
    },
  });
}

export function useListMyOpponents() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<OpponentProfile[]>({
    queryKey: ["myOpponents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMyOpponents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetOpponentProfile(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<OpponentProfile | null>({
    queryKey: ["opponentProfile", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getOpponentProfile(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useDeleteOpponentProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("actor not ready");
      return actor.deleteOpponentProfile(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myOpponents"] });
    },
  });
}

export function useSaveCallerPlayerProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: PlayerProfile) => {
      if (!actor) throw new Error("actor not ready");
      return actor.saveCallerPlayerProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerPlayerProfile"] });
    },
  });
}

// ─── Tournament Hooks ────────────────────────────────────────────────────────

export function useListMyTournaments() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<Tournament[]>({
    queryKey: ["myTournaments"],
    queryFn: async () => {
      if (!actor) return [];
      const result = await (
        actor as unknown as { listMyTournaments: () => Promise<Tournament[]> }
      ).listMyTournaments();
      return result;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateTournament() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      name: string;
      location: string;
      tournamentDate: bigint;
      drawSize: number;
      targetRanking: number;
    }) => {
      if (!actor) throw new Error("actor not ready");
      const result = await (
        actor as unknown as {
          createTournament: (i: typeof input) => Promise<Tournament>;
        }
      ).createTournament(input);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myTournaments"] });
    },
  });
}

export function useUpdateTournament() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      status?: string;
      result?: TournamentResult;
      checklistItems?: ChecklistItem[];
    }) => {
      if (!actor) throw new Error("actor not ready");
      const result = await (
        actor as unknown as {
          updateTournament: (i: typeof input) => Promise<Tournament | null>;
        }
      ).updateTournament(input);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myTournaments"] });
    },
  });
}

export function useUpdateChecklistItem() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      tournamentId: string;
      itemId: string;
      completed: boolean;
    }) => {
      if (!actor) throw new Error("actor not ready");
      const result = await (
        actor as unknown as {
          updateChecklistItem: (i: typeof input) => Promise<Tournament | null>;
        }
      ).updateChecklistItem(input);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myTournaments"] });
    },
  });
}

// ─── Mental Performance Hooks ─────────────────────────────────────────────

// ─── Replay Vault Hooks ──────────────────────────────────────────────────────

export function useListMyHighlightClips() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<HighlightClip[]>({
    queryKey: ["myHighlightClips"],
    queryFn: async () => {
      if (!actor) return [];
      // When backend is wired: return actor.listMyHighlightClips();
      return [] as HighlightClip[];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveHighlightClip() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      clip: HighlightClip,
    ): Promise<{ ok?: string; err?: string }> => {
      if (!actor) throw new Error("actor not ready");
      // When backend is wired: return actor.saveHighlightClip(clip);
      return { ok: clip.id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myHighlightClips"] });
      queryClient.invalidateQueries({ queryKey: ["replayVaultStats"] });
    },
  });
}

export function useToggleFavoriteClip() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      _id: string,
    ): Promise<{ ok?: boolean; err?: string }> => {
      if (!actor) throw new Error("actor not ready");
      // When backend is wired: return actor.toggleFavoriteClip(id);
      return { ok: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myHighlightClips"] });
      queryClient.invalidateQueries({ queryKey: ["replayVaultStats"] });
    },
  });
}

export function useDeleteHighlightClip() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_id: string): Promise<{ ok?: null; err?: string }> => {
      if (!actor) throw new Error("actor not ready");
      // When backend is wired: return actor.deleteHighlightClip(id);
      return { ok: null };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myHighlightClips"] });
      queryClient.invalidateQueries({ queryKey: ["replayVaultStats"] });
    },
  });
}

export function useReplayVaultStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ReplayVaultStats>({
    queryKey: ["replayVaultStats"],
    queryFn: async () => {
      if (!actor)
        return { totalClips: 0n, favoritesCount: 0n, avgDetectedScore: 0n };
      // When backend is wired: return actor.getReplayVaultStats();
      return { totalClips: 0n, favoritesCount: 0n, avgDetectedScore: 0n };
    },
    enabled: !!actor && !isFetching,
  });
}

export type { MentalSession, BreathingExercise };

export function useListMyMentalSessions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<MentalSession[]>({
    queryKey: ["myMentalSessions"],
    queryFn: async () => {
      if (!actor) return [];
      // When backend is wired, call: return actor.listMyMentalSessions();
      return [] as MentalSession[];
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyLatestMentalScore() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<number | null>({
    queryKey: ["myLatestMentalScore"],
    queryFn: async () => {
      if (!actor) return null;
      // When backend is wired, call: return actor.getMyLatestMentalScore();
      return null;
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Bracket Tracker Hooks ────────────────────────────────────────────────────

export function useListMyBracketEntries() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<BracketEntry[]>({
    queryKey: ["myBracketEntries"],
    queryFn: async () => {
      if (!actor) return [];
      const result = await (
        actor as unknown as {
          listMyBracketEntries: () => Promise<BracketEntry[]>;
        }
      ).listMyBracketEntries();
      return result;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveBracketEntry() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: Omit<BracketEntry, "id" | "createdAt">) => {
      if (!actor) throw new Error("actor not ready");
      return (
        actor as unknown as {
          saveBracketEntry: (
            e: typeof entry,
          ) => Promise<{ ok: string } | { err: string }>;
        }
      ).saveBracketEntry(entry);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBracketEntries"] });
      queryClient.invalidateQueries({ queryKey: ["bracketStats"] });
    },
  });
}

export function useUpdateBracketEntryStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      if (!actor) throw new Error("actor not ready");
      return (
        actor as unknown as {
          updateBracketEntryStatus: (
            id: string,
            status: string,
          ) => Promise<{ ok: null } | { err: string }>;
        }
      ).updateBracketEntryStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBracketEntries"] });
      queryClient.invalidateQueries({ queryKey: ["bracketStats"] });
    },
  });
}

export function useDeleteBracketEntry() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("actor not ready");
      return (
        actor as unknown as {
          deleteBracketEntry: (
            id: string,
          ) => Promise<{ ok: null } | { err: string }>;
        }
      ).deleteBracketEntry(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myBracketEntries"] });
      queryClient.invalidateQueries({ queryKey: ["bracketStats"] });
    },
  });
}

export function useBracketStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<BracketStats>({
    queryKey: ["bracketStats"],
    queryFn: async () => {
      if (!actor) throw new Error("actor not ready");
      return (
        actor as unknown as { getBracketStats: () => Promise<BracketStats> }
      ).getBracketStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveMentalSession() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      input: SaveMentalSessionInput,
    ): Promise<MentalSession> => {
      if (!actor) throw new Error("actor not ready");
      // When backend is wired, call: return actor.saveMentalSession(input);
      // Simulate locally for now
      const session: MentalSession = {
        id: `local-${Date.now()}`,
        date: BigInt(Date.now() * 1_000_000),
        confidenceScore: input.confidenceScore,
        breathingExercise: input.breathingExercise as BreathingExercise,
        notes: input.notes,
        durationSeconds: input.durationSeconds,
      };
      return session;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myMentalSessions"] });
      queryClient.invalidateQueries({ queryKey: ["myLatestMentalScore"] });
    },
  });
}

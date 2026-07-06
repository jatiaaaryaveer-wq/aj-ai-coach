import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface ShotPatternRecord {
    underPressure: boolean;
    strokeType: string;
    position: CourtPosition;
    wasWinner: boolean;
}
export interface CourtPosition {
    x: number;
    y: number;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type MatchSessionId = bigint;
export interface UpdateTournamentRequest {
    id: bigint;
    status?: TournamentStatus;
    result?: TournamentResult;
    targetRanking?: bigint;
    tournamentDate?: bigint;
    name?: string;
    drawSize?: bigint;
    checklistItems?: Array<ChecklistItem>;
    location?: string;
}
export interface PlayerProfile {
    joinDate: bigint;
    name: string;
    skillLevel: SkillLevel;
    ageGroup: AgeGroup;
}
export interface StatsOverlay {
    overallScore?: bigint;
    technique?: string;
    speed?: bigint;
}
export interface InjuryRiskRecord {
    baselineLoad: bigint;
    zone: BodyZone;
    asymmetryPercent: number;
    loadCount: bigint;
    riskLevel: RiskLevel;
}
export interface BracketEntry {
    id: string;
    tournamentName: string;
    opponentScore: bigint;
    playerId: Principal;
    createdAt: bigint;
    predictedWinProbability: bigint;
    opponentName: string;
    matchStatus: MatchStatus__1;
    notes?: string;
    myCurrentFormScore: bigint;
    round: string;
    scheduledAt?: bigint;
}
export interface ZoneRecord {
    effortScore: bigint;
    strokeId: string;
    zone: IntensityZone;
    timestamp: Timestamp;
}
export interface SubmitServeSpeedRequest {
    videoBlob: ExternalBlob;
}
export interface BracketStats {
    matchesLost: bigint;
    tournamentsEntered: bigint;
    matchesWon: bigint;
    avgPredictedWinProb: bigint;
}
export interface AddMatchPointRequest {
    sessionId: MatchSessionId;
    point: MatchPoint;
}
export interface ProSpeedComparison {
    speedMph: bigint;
    proName: string;
}
export interface CreateTournamentRequest {
    targetRanking: bigint;
    tournamentDate: bigint;
    name: string;
    drawSize: bigint;
    checklistItems: Array<ChecklistItem>;
    location: string;
}
export interface FormSnapshot {
    avgTechniqueScore: bigint;
    timestamp: Timestamp;
    sessionId: string;
}
export interface Tournament {
    id: bigint;
    status: TournamentStatus;
    result?: TournamentResult;
    targetRanking: bigint;
    tournamentDate: bigint;
    userId: Principal;
    name: string;
    drawSize: bigint;
    checklistItems: Array<ChecklistItem>;
    location: string;
}
export interface TournamentResult {
    performanceRating: bigint;
    opponentName: string;
    score: string;
}
export interface CreateMatchSessionRequest {
    matchNotes?: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type ServeSpeedId = bigint;
export type UserId = Principal;
export interface ReplayVaultStats {
    avgDetectedScore: bigint;
    totalClips: bigint;
    favoritesCount: bigint;
}
export interface OpponentReport {
    tacticalRecommendations: Array<TacticRec>;
    detectedWeaknesses: Array<string>;
    movementTendencies: Array<string>;
    opponentName: string;
    scoutingSummary: string;
}
export interface SaveOpponentProfileRequest {
    id?: bigint;
    tacticalRecommendations: Array<TacticRec>;
    detectedWeaknesses: Array<string>;
    name: string;
    movementTendencies: Array<string>;
    videoUrl?: string;
}
export interface GenerateScoutingReportRequest {
    videoContext: Array<StrokeHint>;
    opponentName: string;
}
export type AnalysisId = bigint;
export interface PlayerStats {
    currentStreakDays: bigint;
    totalAnalysesCount: bigint;
    bestScorePerStrokeType: Array<{
        bestScore: bigint;
        strokeType: StrokeType;
    }>;
}
export interface UpdateChecklistItemRequest {
    itemId: bigint;
    completed: boolean;
    tournamentId: bigint;
}
export type Timestamp = bigint;
export interface TempoSnapshot {
    id: string;
    bpm: bigint;
    sessionDate: bigint;
    playerId: Principal;
    createdAt: bigint;
    strokeType: string;
    coachingCue: string;
    tempoZone: TempoZone;
    consistencyScore: bigint;
}
export interface TempoStats {
    avgConsistencyScore: bigint;
    currentStreakDays: bigint;
    totalSessions: bigint;
    bestBpm: bigint;
}
export interface FormMomentum {
    trend: FormTrend;
    lastFiveSnapshots: Array<FormSnapshot>;
    streakCount: bigint;
    confidencePrediction: bigint;
}
export interface StrokeAnalysis {
    id: bigint;
    status: AnalysisStatus;
    overallScore?: bigint;
    scores?: MetricScores;
    improvementTips: Array<string>;
    playerId: Principal;
    createdAt: bigint;
    videoBlob: ExternalBlob;
    strokeType: StrokeType;
}
export interface ServeSpeedResult {
    id: ServeSpeedId;
    spinRpm?: bigint;
    playerId: UserId;
    estimatedSpeedKph: bigint;
    estimatedSpeedMph: bigint;
    serveType: ServeType;
    videoBlob: ExternalBlob;
    placementZone: PlacementZone;
    timestamp: Timestamp;
    proComparison: ProSpeedComparison;
    confidence: bigint;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface MetricScores {
    rotation: bigint;
    timing: bigint;
    balance: bigint;
    weightTransfer: bigint;
    footwork: bigint;
    followThrough: bigint;
    contactPoint: bigint;
}
export interface UpdateMatchSessionRequest {
    id: MatchSessionId;
    averageRallyDuration?: bigint;
    sets?: Array<Set_>;
    rallyCount?: bigint;
    matchNotes?: string;
    currentScore?: CurrentScore;
}
export interface MatchPoint {
    stroke: MatchStrokeType;
    pointType: MatchPointType;
    winner: MatchPointWinner;
    timestamp: Timestamp;
}
export interface Set_ {
    tiebreak?: boolean;
    winner: MatchPointWinner;
    opponentGames: bigint;
    playerGames: bigint;
}
export interface SubmitAnalysisRequest {
    videoBlob: ExternalBlob;
    strokeType: StrokeType;
}
export interface MatchSession {
    id: MatchSessionId;
    startTime: Timestamp;
    status: MatchStatus;
    endTime?: Timestamp;
    playerId: UserId;
    averageRallyDuration?: bigint;
    sets: Array<Set_>;
    winner?: MatchPointWinner;
    rallyCount: bigint;
    matchNotes?: string;
    currentScore: CurrentScore;
}
export interface CurrentScore {
    opponentPoints: bigint;
    opponentGames: bigint;
    playerGames: bigint;
    currentSet: bigint;
    playerPoints: bigint;
}
export interface ChecklistItem {
    id: bigint;
    text: string;
    completed: boolean;
}
export interface OpponentProfile {
    id: bigint;
    tacticalRecommendations: Array<TacticRec>;
    detectedWeaknesses: Array<string>;
    userId: Principal;
    name: string;
    createdAt: bigint;
    movementTendencies: Array<string>;
    updatedAt: bigint;
    videoUrl?: string;
}
export interface MentalSession {
    id: bigint;
    breathingExercise: BreathingExercise;
    userId: Principal;
    date: bigint;
    confidenceScore: bigint;
    durationSeconds: bigint;
    notes?: string;
}
export interface HighlightClip {
    id: string;
    endFrame: bigint;
    title: string;
    thumbnailTag: string;
    startFrame: bigint;
    playerId: Principal;
    createdAt: bigint;
    detectedScore: bigint;
    isFavorite: boolean;
    statsOverlay: StatsOverlay;
    analysisId?: string;
    strokeType?: string;
    durationMs: bigint;
}
export interface TacticRec {
    text: string;
    effectivenessScore: bigint;
}
export enum AgeGroup {
    u10 = "u10",
    u12 = "u12",
    u14 = "u14",
    u16 = "u16",
    u18 = "u18",
    adult = "adult"
}
export enum AnalysisStatus {
    pending = "pending",
    complete = "complete",
    failed = "failed"
}
export enum BodyZone {
    ankle = "ankle",
    knee = "knee",
    elbow = "elbow",
    shoulder = "shoulder",
    wrist = "wrist"
}
export enum BreathingExercise {
    BoxBreathing = "BoxBreathing",
    FourSevenEight = "FourSevenEight",
    BellyBreathing = "BellyBreathing"
}
export enum FormTrend {
    steady = "steady",
    rising = "rising",
    declining = "declining"
}
export enum IntensityZone {
    low = "low",
    high = "high",
    peak = "peak",
    medium = "medium"
}
export enum MatchPointType {
    ace = "ace",
    winner = "winner",
    unforced_error = "unforced_error",
    forced_error = "forced_error",
    double_fault = "double_fault",
    fault = "fault"
}
export enum MatchPointWinner {
    player = "player",
    opponent = "opponent"
}
export enum MatchStatus {
    active = "active",
    completed = "completed"
}
export enum MatchStatus__1 {
    won = "won",
    upcoming = "upcoming",
    lost = "lost",
    in_progress = "in_progress"
}
export enum PlacementZone {
    T = "T",
    body = "body",
    wide = "wide"
}
export enum RiskLevel {
    low = "low",
    high = "high",
    critical = "critical",
    medium = "medium"
}
export enum ServeType {
    flat = "flat",
    kick = "kick",
    slice = "slice"
}
export enum SkillLevel {
    intermediate = "intermediate",
    beginner = "beginner",
    advanced = "advanced",
    professional = "professional"
}
export enum StrokeHint {
    backhand = "backhand",
    overhead = "overhead",
    volley = "volley",
    serve = "serve",
    forehand = "forehand"
}
export enum StrokeType {
    backhand = "backhand",
    volley = "volley",
    serve = "serve",
    forehand = "forehand"
}
export enum TempoZone {
    needs_work = "needs_work",
    acceptable = "acceptable",
    optimal = "optimal"
}
export enum TournamentStatus {
    InProgress = "InProgress",
    Completed = "Completed",
    Upcoming = "Upcoming"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMatchPoint(req: AddMatchPointRequest): Promise<MatchSession | null>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createMatchSession(req: CreateMatchSessionRequest): Promise<MatchSession>;
    createTournament(req: CreateTournamentRequest): Promise<Tournament>;
    deleteBracketEntry(id: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteHighlightClip(id: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteOpponentProfile(id: bigint): Promise<void>;
    deleteTournament(id: bigint): Promise<void>;
    endMatchSession(id: MatchSessionId, winner: MatchPointWinner | null): Promise<MatchSession | null>;
    generateScoutingReport(req: GenerateScoutingReportRequest): Promise<OpponentReport>;
    getBracketStats(): Promise<BracketStats>;
    getCallerPlayerProfile(): Promise<PlayerProfile | null>;
    getCallerUserProfile(): Promise<PlayerProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFormMomentum(): Promise<FormMomentum>;
    getInjuryRisks(): Promise<Array<InjuryRiskRecord>>;
    getIntensityZones(): Promise<Array<ZoneRecord>>;
    getMatchSession(id: MatchSessionId): Promise<MatchSession | null>;
    getMyLatestMentalScore(): Promise<bigint | null>;
    getMyPlayerStats(): Promise<PlayerStats>;
    getOpponentProfile(id: bigint): Promise<OpponentProfile | null>;
    getReplayVaultStats(): Promise<ReplayVaultStats>;
    getServeSpeedResult(id: ServeSpeedId): Promise<ServeSpeedResult | null>;
    getShotPatterns(): Promise<Array<ShotPatternRecord>>;
    getStrokeAnalysis(id: AnalysisId): Promise<StrokeAnalysis | null>;
    getTempoStats(): Promise<TempoStats>;
    isCallerAdmin(): Promise<boolean>;
    listMyAnalyses(strokeTypeFilter: StrokeType | null): Promise<Array<StrokeAnalysis>>;
    listMyBracketEntries(): Promise<Array<BracketEntry>>;
    listMyHighlightClips(): Promise<Array<HighlightClip>>;
    listMyMatchSessions(): Promise<Array<MatchSession>>;
    listMyMentalSessions(): Promise<Array<MentalSession>>;
    listMyOpponents(): Promise<Array<OpponentProfile>>;
    listMyServeSpeedResults(): Promise<Array<ServeSpeedResult>>;
    listMyTempoSnapshots(): Promise<Array<TempoSnapshot>>;
    listMyTournaments(): Promise<Array<Tournament>>;
    recordFormSnapshot(sessionId: string, avgTechniqueScore: bigint): Promise<void>;
    recordTempoSnapshot(snapshot: TempoSnapshot): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    saveBracketEntry(entry: BracketEntry): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    saveCallerPlayerProfile(profile: PlayerProfile): Promise<void>;
    saveCallerUserProfile(profile: PlayerProfile): Promise<void>;
    saveHighlightClip(clip: HighlightClip): Promise<{
        __kind__: "ok";
        ok: string;
    } | {
        __kind__: "err";
        err: string;
    }>;
    saveMentalSession(confidenceScore: bigint, breathingExercise: BreathingExercise, notes: string | null, durationSeconds: bigint): Promise<MentalSession>;
    saveOpponentProfile(req: SaveOpponentProfileRequest): Promise<OpponentProfile>;
    storeIntensityZone(strokeId: string, zone: IntensityZone, effortScore: bigint): Promise<void>;
    storeShotPattern(record: ShotPatternRecord): Promise<void>;
    submitServeSpeedAnalysis(req: SubmitServeSpeedRequest): Promise<ServeSpeedResult>;
    submitStrokeAnalysis(request: SubmitAnalysisRequest): Promise<bigint>;
    toggleFavoriteClip(id: string): Promise<{
        __kind__: "ok";
        ok: boolean;
    } | {
        __kind__: "err";
        err: string;
    }>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateBracketEntryStatus(id: string, status: string): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    updateChecklistItem(req: UpdateChecklistItemRequest): Promise<Tournament>;
    updateInjuryRisk(zone: BodyZone, currentLoad: bigint): Promise<void>;
    updateMatchSession(req: UpdateMatchSessionRequest): Promise<MatchSession | null>;
    updateTournament(req: UpdateTournamentRequest): Promise<Tournament>;
}

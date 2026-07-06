import AIVoiceCoachPage from "@/pages/AIVoiceCoachPage";
import AnalysisPage from "@/pages/AnalysisPage";
import BracketTrackerPage from "@/pages/BracketTrackerPage";
import CameraRecordPage from "@/pages/CameraRecordPage";
import ChallengesPage from "@/pages/ChallengesPage";
import FormMomentumPage from "@/pages/FormMomentumPage";
import HeatmapPage from "@/pages/HeatmapPage";
import HomePage from "@/pages/HomePage";
import InjuryRiskAlertsPage from "@/pages/InjuryRiskAlertsPage";
import LeaderboardPage from "@/pages/LeaderboardPage";
import LiveMatchAnalysisPage from "@/pages/LiveMatchAnalysisPage";
import MatchDayPage from "@/pages/MatchDayPage";
import MentalPerformancePage from "@/pages/MentalPerformancePage";
import OpponentScoutingPage from "@/pages/OpponentScoutingPage";
import ProfilePage from "@/pages/ProfilePage";
import ProgressPage from "@/pages/ProgressPage";
import ReplayVaultPage from "@/pages/ReplayVaultPage";
import ServeSpeedDetectionPage from "@/pages/ServeSpeedDetectionPage";
import ShotPatternTendenciesPage from "@/pages/ShotPatternTendenciesPage";
import ShotStatsDashboardPage from "@/pages/ShotStatsDashboardPage";
import TempoAnalyzerPage from "@/pages/TempoAnalyzerPage";
import TournamentCenterPage from "@/pages/TournamentCenterPage";
import TrainingIntensityZonesPage from "@/pages/TrainingIntensityZonesPage";
import TrainingPlanPage from "@/pages/TrainingPlanPage";
import UploadPage from "@/pages/UploadPage";
import WeeklyReportPage from "@/pages/WeeklyReportPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 5, retry: 1 },
  },
});

const rootRoute = createRootRoute({ component: Outlet });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});
const uploadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/upload",
  component: UploadPage,
});
const analysisRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/analysis/$id",
  component: AnalysisPage,
});
const progressRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/progress",
  component: ProgressPage,
});
const leaderboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/leaderboard",
  component: LeaderboardPage,
});
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});
const liveMatchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/live-match",
  component: LiveMatchAnalysisPage,
});
const serveSpeedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/serve-speed",
  component: ServeSpeedDetectionPage,
});
const voiceCoachRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/voice-coach",
  component: AIVoiceCoachPage,
});
const cameraRecordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/camera-record",
  component: CameraRecordPage,
});

const weeklyReportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/weekly-report",
  component: WeeklyReportPage,
});
const challengesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/challenges",
  component: ChallengesPage,
});
const heatmapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/heatmap",
  component: HeatmapPage,
});
const opponentScoutingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/opponent-scouting",
  component: OpponentScoutingPage,
});
const trainingPlanRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/training-plan",
  component: TrainingPlanPage,
});
const mentalPerformanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/mental-performance",
  component: MentalPerformancePage,
});
const tournamentCenterRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tournament-center",
  component: TournamentCenterPage,
});
const matchDayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/match-day",
  component: MatchDayPage,
});
const shotStatsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shot-stats",
  component: ShotStatsDashboardPage,
});
const shotPatternsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/shot-patterns",
  component: ShotPatternTendenciesPage,
});
const intensityZonesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/intensity-zones",
  component: TrainingIntensityZonesPage,
});

const injuryRiskRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/injury-risk",
  component: InjuryRiskAlertsPage,
});

const formMomentumRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/form-momentum",
  component: FormMomentumPage,
});

const replayVaultRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/replay-vault",
  component: ReplayVaultPage,
});
const bracketTrackerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/bracket-tracker",
  component: BracketTrackerPage,
});

const tempoAnalyzerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/tempo-analyzer",
  component: TempoAnalyzerPage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  uploadRoute,
  analysisRoute,
  progressRoute,
  leaderboardRoute,
  profileRoute,
  liveMatchRoute,
  serveSpeedRoute,
  voiceCoachRoute,
  cameraRecordRoute,
  weeklyReportRoute,
  challengesRoute,
  heatmapRoute,
  trainingPlanRoute,
  opponentScoutingRoute,
  mentalPerformanceRoute,
  tournamentCenterRoute,
  matchDayRoute,
  shotStatsRoute,
  injuryRiskRoute,
  intensityZonesRoute,
  shotPatternsRoute,
  formMomentumRoute,
  replayVaultRoute,
  bracketTrackerRoute,
  tempoAnalyzerRoute,
]);

const router = createRouter({ routeTree });

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

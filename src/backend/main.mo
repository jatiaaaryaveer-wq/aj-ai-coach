import Map "mo:core/Map";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import CommonTypes "types/common";
import PlayerTypes "types/player";
import AnalysisTypes "types/analysis";
import PlayerApiMixin "mixins/player-api";
import AnalysisApiMixin "mixins/analysis-api";
import MatchAnalysisTypes "types/match-analysis";
import MatchLib "lib/match-analysis";
import MatchAnalysisApiMixin "mixins/match-analysis-api";
import MentalTypes "types/mental";
import TournamentTypes "types/tournament";
import ScoutingTypes "types/scouting";
import MentalApiMixin "mixins/mental-api";
import TournamentApiMixin "mixins/tournament-api";
import ScoutingApiMixin "mixins/scouting-api";
import IntensityTypes "types/intensity-patterns-momentum-injury";
import IntensityApiMixin "mixins/intensity-patterns-momentum-injury-api";
import ReplayVaultTypes "types/replay-vault";
import BracketTypes "types/bracket";
import TempoTypes "types/swing-tempo";
import ReplayVaultApiMixin "mixins/replay-vault-api";
import BracketApiMixin "mixins/bracket-api";
import SwingTempoApiMixin "mixins/swing-tempo-api";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinObjectStorage();

  let playerProfiles = Map.empty<CommonTypes.UserId, PlayerTypes.PlayerProfile>();
  let analyses = List.empty<AnalysisTypes.StrokeAnalysis>();
  let state = { var nextAnalysisId = 0 };

  include PlayerApiMixin(accessControlState, playerProfiles);
  include AnalysisApiMixin(accessControlState, analyses, state);

  let matchSessions = Map.empty<MatchAnalysisTypes.MatchSessionId, MatchAnalysisTypes.MatchSession>();
  let serveSpeeds = List.empty<MatchAnalysisTypes.ServeSpeedResult>();
  let matchState = { var nextMatchSessionId = 0; var nextServeSpeedId = 0 };

  include MatchAnalysisApiMixin(accessControlState, matchSessions, serveSpeeds, matchState);

  let mentalSessions = Map.empty<Principal, List.List<MentalTypes.MentalSession>>();
  let mentalState = { var nextMentalSessionId = 0 };
  include MentalApiMixin(accessControlState, mentalSessions, mentalState);

  let tournaments = Map.empty<Principal, List.List<TournamentTypes.Tournament>>();
  let tournamentState = { var nextTournamentId = 0 };
  include TournamentApiMixin(accessControlState, tournaments, tournamentState);

  let opponents = Map.empty<Principal, List.List<ScoutingTypes.OpponentProfile>>();
  let scoutingState = { var nextOpponentId = 0 };
  include ScoutingApiMixin(accessControlState, opponents, scoutingState);

  let intensityStore = Map.empty<CommonTypes.UserId, IntensityTypes.PlayerIntensityState>();
  let shotPatternStore = Map.empty<CommonTypes.UserId, IntensityTypes.PlayerShotPatternState>();
  let formStore = Map.empty<CommonTypes.UserId, IntensityTypes.PlayerFormState>();
  let injuryStore = Map.empty<CommonTypes.UserId, IntensityTypes.PlayerInjuryState>();
  include IntensityApiMixin(accessControlState, intensityStore, shotPatternStore, formStore, injuryStore);

  let highlightClips = List.empty<ReplayVaultTypes.HighlightClip>();
  include ReplayVaultApiMixin(accessControlState, highlightClips);

  let bracketEntries = List.empty<BracketTypes.BracketEntry>();
  include BracketApiMixin(accessControlState, bracketEntries);

  let tempoSnapshots = List.empty<TempoTypes.TempoSnapshot>();
  include SwingTempoApiMixin(accessControlState, tempoSnapshots);
};

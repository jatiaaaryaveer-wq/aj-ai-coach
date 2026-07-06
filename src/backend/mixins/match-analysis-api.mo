import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import MatchTypes "../types/match-analysis";
import MatchLib "../lib/match-analysis";

mixin (
  accessControlState : AccessControl.AccessControlState,
  matchSessions : MatchLib.MatchSessionMap,
  serveSpeeds : MatchLib.ServeSpeedList,
  matchState : MatchLib.State,
) {
  func requireAuth(caller : Principal) {
    if (caller.isAnonymous()) {
      Runtime.trap("Authentication required");
    };
  };

  // --- Match Session API ---

  public shared ({ caller }) func createMatchSession(
    req : MatchTypes.CreateMatchSessionRequest
  ) : async MatchTypes.MatchSession {
    requireAuth(caller);
    MatchLib.createMatchSession(matchSessions, matchState, caller, req, Time.now());
  };

  public query ({ caller }) func getMatchSession(
    id : MatchTypes.MatchSessionId
  ) : async ?MatchTypes.MatchSession {
    MatchLib.getMatchSession(matchSessions, id);
  };

  public query ({ caller }) func listMyMatchSessions() : async [MatchTypes.MatchSession] {
    MatchLib.listMatchSessionsByPlayer(matchSessions, caller);
  };

  public shared ({ caller }) func updateMatchSession(
    req : MatchTypes.UpdateMatchSessionRequest
  ) : async ?MatchTypes.MatchSession {
    requireAuth(caller);
    MatchLib.updateMatchSession(matchSessions, caller, req);
  };

  public shared ({ caller }) func endMatchSession(
    id : MatchTypes.MatchSessionId,
    winner : ?MatchTypes.MatchPointWinner,
  ) : async ?MatchTypes.MatchSession {
    requireAuth(caller);
    MatchLib.endMatchSession(matchSessions, caller, id, winner, Time.now());
  };

  public shared ({ caller }) func addMatchPoint(
    req : MatchTypes.AddMatchPointRequest
  ) : async ?MatchTypes.MatchSession {
    requireAuth(caller);
    MatchLib.addMatchPoint(matchSessions, caller, req);
  };

  // --- Serve Speed API ---

  public shared ({ caller }) func submitServeSpeedAnalysis(
    req : MatchTypes.SubmitServeSpeedRequest
  ) : async MatchTypes.ServeSpeedResult {
    requireAuth(caller);
    MatchLib.submitServeSpeedAnalysis(serveSpeeds, matchState, caller, req, Time.now());
  };

  public query ({ caller }) func getServeSpeedResult(
    id : MatchTypes.ServeSpeedId
  ) : async ?MatchTypes.ServeSpeedResult {
    MatchLib.getServeSpeedResult(serveSpeeds, id);
  };

  public query ({ caller }) func listMyServeSpeedResults() : async [MatchTypes.ServeSpeedResult] {
    MatchLib.listServeSpeedsByPlayer(serveSpeeds, caller);
  };
};

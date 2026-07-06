import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import ScoutingLib "../lib/scouting";
import Types "../types/scouting";

mixin (
  accessControlState : AccessControl.AccessControlState,
  opponents : Map.Map<Principal, List.List<Types.OpponentProfile>>,
  scoutingState : { var nextOpponentId : Nat }
) {
  public shared ({ caller }) func saveOpponentProfile(
    req : Types.SaveOpponentProfileRequest
  ) : async Types.OpponentProfile {
    ScoutingLib.saveOpponentProfile(opponents, scoutingState, caller, req);
  };

  public shared query ({ caller }) func listMyOpponents() : async [Types.OpponentProfile] {
    ScoutingLib.listMyOpponents(opponents, caller);
  };

  public shared query ({ caller }) func getOpponentProfile(id : Nat) : async ?Types.OpponentProfile {
    ScoutingLib.getOpponentProfile(opponents, caller, id);
  };

  public shared ({ caller }) func deleteOpponentProfile(id : Nat) : async () {
    ScoutingLib.deleteOpponentProfile(opponents, caller, id);
  };

  public shared query ({ caller }) func generateScoutingReport(
    req : Types.GenerateScoutingReportRequest
  ) : async Types.OpponentReport {
    ScoutingLib.generateScoutingReport(req.opponentName, req.videoContext);
  };
};

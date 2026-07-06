import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import AnalysisLib "../lib/analysis";
import CommonTypes "../types/common";
import AnalysisTypes "../types/analysis";

mixin (
  accessControlState : AccessControl.AccessControlState,
  analyses : List.List<AnalysisTypes.StrokeAnalysis>,
  state : { var nextAnalysisId : Nat },
) {
  // Required transform function for IC HTTP outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    { status = input.response.status; body = input.response.body; headers = [] };
  };

  public shared ({ caller }) func submitStrokeAnalysis(request : AnalysisTypes.SubmitAnalysisRequest) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    let nextId = state.nextAnalysisId;
    let innerState = { var nextId };
    let id = AnalysisLib.submitAnalysis(analyses, innerState, caller, request);
    state.nextAnalysisId := innerState.nextId;
    id;
  };

  public query ({ caller }) func getStrokeAnalysis(id : CommonTypes.AnalysisId) : async ?AnalysisTypes.StrokeAnalysis {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (AnalysisLib.getAnalysis(analyses, id)) {
      case (?a) if (Principal.equal(a.playerId, caller)) ?a else null;
      case null null;
    };
  };

  public query ({ caller }) func listMyAnalyses(strokeTypeFilter : ?AnalysisTypes.StrokeType) : async [AnalysisTypes.StrokeAnalysis] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AnalysisLib.listAnalysesByPlayer(analyses, caller, strokeTypeFilter);
  };

  public query ({ caller }) func getMyPlayerStats() : async AnalysisTypes.PlayerStats {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AnalysisLib.getPlayerStats(analyses, caller);
  };
};

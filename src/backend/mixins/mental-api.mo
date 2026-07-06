import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MentalLib "../lib/mental";
import Types "../types/mental";

mixin (
  accessControlState : AccessControl.AccessControlState,
  mentalSessions : Map.Map<Principal, List.List<Types.MentalSession>>,
  mentalState : { var nextMentalSessionId : Nat }
) {
  public shared ({ caller }) func saveMentalSession(
    confidenceScore : Int,
    breathingExercise : Types.BreathingExercise,
    notes : ?Text,
    durationSeconds : Int
  ) : async Types.MentalSession {
    MentalLib.saveMentalSession(
      mentalSessions,
      mentalState,
      caller,
      confidenceScore,
      breathingExercise,
      notes,
      durationSeconds
    );
  };

  public shared query ({ caller }) func listMyMentalSessions() : async [Types.MentalSession] {
    MentalLib.listMyMentalSessions(mentalSessions, caller);
  };

  public shared query ({ caller }) func getMyLatestMentalScore() : async ?Int {
    MentalLib.getMyLatestMentalScore(mentalSessions, caller);
  };
};

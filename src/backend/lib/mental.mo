import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Types "../types/mental";
import CommonTypes "../types/common";
import Int "mo:core/Int";

module {
  public func saveMentalSession(
    sessions : Map.Map<Principal, List.List<Types.MentalSession>>,
    state : { var nextMentalSessionId : Nat },
    caller : Principal,
    confidenceScore : Int,
    breathingExercise : Types.BreathingExercise,
    notes : ?Text,
    durationSeconds : Int
  ) : Types.MentalSession {
    let id = state.nextMentalSessionId;
    state.nextMentalSessionId += 1;
    let session : Types.MentalSession = {
      id;
      userId = caller;
      date = Time.now();
      confidenceScore;
      breathingExercise;
      notes;
      durationSeconds;
    };
    switch (sessions.get(caller)) {
      case (?userSessions) {
        userSessions.add(session);
      };
      case null {
        let userSessions = List.empty<Types.MentalSession>();
        userSessions.add(session);
        sessions.add(caller, userSessions);
      };
    };
    session;
  };

  public func listMyMentalSessions(
    sessions : Map.Map<Principal, List.List<Types.MentalSession>>,
    caller : Principal
  ) : [Types.MentalSession] {
    switch (sessions.get(caller)) {
      case (?userSessions) {
        let sorted = userSessions.sort(func(a, b) = Int.compare(a.date, b.date));
        sorted.toArray();
      };
      case null { [] };
    };
  };

  public func getMyLatestMentalScore(
    sessions : Map.Map<Principal, List.List<Types.MentalSession>>,
    caller : Principal
  ) : ?Int {
    switch (sessions.get(caller)) {
      case (?userSessions) {
        switch (userSessions.last()) {
          case (?s) ?s.confidenceScore;
          case null null;
        };
      };
      case null null;
    };
  };
};

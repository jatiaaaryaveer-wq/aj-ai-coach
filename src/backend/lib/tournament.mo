import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Types "../types/tournament";

module {
  public func createTournament(
    tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
    state : { var nextTournamentId : Nat },
    caller : Principal,
    req : Types.CreateTournamentRequest
  ) : Types.Tournament {
    let id = state.nextTournamentId;
    state.nextTournamentId += 1;
    let t : Types.Tournament = {
      id;
      userId = caller;
      name = req.name;
      location = req.location;
      tournamentDate = req.tournamentDate;
      drawSize = req.drawSize;
      targetRanking = req.targetRanking;
      status = #Upcoming;
      result = null;
      checklistItems = req.checklistItems;
    };
    switch (tournaments.get(caller)) {
      case (?list) { list.add(t) };
      case null {
        let list = List.empty<Types.Tournament>();
        list.add(t);
        tournaments.add(caller, list);
      };
    };
    t;
  };

  public func updateTournament(
    tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
    caller : Principal,
    req : Types.UpdateTournamentRequest
  ) : Types.Tournament {
    switch (tournaments.get(caller)) {
      case (?list) {
        switch (list.findIndex(func(t : Types.Tournament) : Bool { t.id == req.id })) {
          case (?idx) {
            let old = list.at(idx);
            let updated : Types.Tournament = {
              old with
              name = switch (req.name) { case (?v) v; case null old.name };
              location = switch (req.location) { case (?v) v; case null old.location };
              tournamentDate = switch (req.tournamentDate) { case (?v) v; case null old.tournamentDate };
              drawSize = switch (req.drawSize) { case (?v) v; case null old.drawSize };
              targetRanking = switch (req.targetRanking) { case (?v) v; case null old.targetRanking };
              status = switch (req.status) { case (?v) v; case null old.status };
              result = switch (req.result) { case (?v) ?v; case null old.result };
              checklistItems = switch (req.checklistItems) { case (?v) v; case null old.checklistItems };
            };
            list.put(idx, updated);
            updated;
          };
          case null { Runtime.trap("Tournament not found") };
        };
      };
      case null { Runtime.trap("No tournaments for user") };
    };
  };

  public func deleteTournament(
    tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
    caller : Principal,
    id : Nat
  ) {
    switch (tournaments.get(caller)) {
      case (?list) {
        let filtered = list.filter(func(t : Types.Tournament) : Bool { t.id != id });
        tournaments.add(caller, filtered);
      };
      case null {};
    };
  };

  public func listMyTournaments(
    tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
    caller : Principal
  ) : [Types.Tournament] {
    switch (tournaments.get(caller)) {
      case (?list) { list.toArray() };
      case null { [] };
    };
  };

  public func updateChecklistItem(
    tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
    caller : Principal,
    req : Types.UpdateChecklistItemRequest
  ) : Types.Tournament {
    switch (tournaments.get(caller)) {
      case (?list) {
        switch (list.findIndex(func(t : Types.Tournament) : Bool { t.id == req.tournamentId })) {
          case (?idx) {
            let old = list.at(idx);
            let newItems = old.checklistItems.map(
              func(item) {
                if (item.id == req.itemId) { { item with completed = req.completed } }
                else { item };
              }
            );
            let updated : Types.Tournament = { old with checklistItems = newItems };
            list.put(idx, updated);
            updated;
          };
          case null { Runtime.trap("Tournament not found") };
        };
      };
      case null { Runtime.trap("No tournaments for user") };
    };
  };
};

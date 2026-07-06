import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import TournamentLib "../lib/tournament";
import Types "../types/tournament";

mixin (
  accessControlState : AccessControl.AccessControlState,
  tournaments : Map.Map<Principal, List.List<Types.Tournament>>,
  tournamentState : { var nextTournamentId : Nat }
) {
  public shared ({ caller }) func createTournament(
    req : Types.CreateTournamentRequest
  ) : async Types.Tournament {
    TournamentLib.createTournament(tournaments, tournamentState, caller, req);
  };

  public shared ({ caller }) func updateTournament(
    req : Types.UpdateTournamentRequest
  ) : async Types.Tournament {
    TournamentLib.updateTournament(tournaments, caller, req);
  };

  public shared ({ caller }) func deleteTournament(id : Nat) : async () {
    TournamentLib.deleteTournament(tournaments, caller, id);
  };

  public shared query ({ caller }) func listMyTournaments() : async [Types.Tournament] {
    TournamentLib.listMyTournaments(tournaments, caller);
  };

  public shared ({ caller }) func updateChecklistItem(
    req : Types.UpdateChecklistItemRequest
  ) : async Types.Tournament {
    TournamentLib.updateChecklistItem(tournaments, caller, req);
  };
};

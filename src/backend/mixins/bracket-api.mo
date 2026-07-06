import Debug "mo:core/Debug";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import BracketTypes "../types/bracket";

mixin (
  accessControlState : AccessControl.AccessControlState,
  entries : List.List<BracketTypes.BracketEntry>
) {
  public shared ({ caller }) func saveBracketEntry(
    entry : BracketTypes.BracketEntry
  ) : async { #ok : Text; #err : Text } {
    ignore (accessControlState, entries, caller, entry);
    Debug.todo();
  };

  public shared query ({ caller }) func listMyBracketEntries() : async [BracketTypes.BracketEntry] {
    ignore (accessControlState, entries, caller);
    Debug.todo();
  };

  public shared ({ caller }) func updateBracketEntryStatus(
    id : Text,
    status : Text
  ) : async { #ok; #err : Text } {
    ignore (accessControlState, entries, caller, id, status);
    Debug.todo();
  };

  public shared ({ caller }) func deleteBracketEntry(
    id : Text
  ) : async { #ok; #err : Text } {
    ignore (accessControlState, entries, caller, id);
    Debug.todo();
  };

  public shared query ({ caller }) func getBracketStats() : async BracketTypes.BracketStats {
    ignore (accessControlState, entries, caller);
    Debug.todo();
  };
};

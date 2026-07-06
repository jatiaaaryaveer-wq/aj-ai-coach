import Debug "mo:core/Debug";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import TempoTypes "../types/swing-tempo";

mixin (
  accessControlState : AccessControl.AccessControlState,
  snapshots : List.List<TempoTypes.TempoSnapshot>
) {
  public shared ({ caller }) func recordTempoSnapshot(
    snapshot : TempoTypes.TempoSnapshot
  ) : async { #ok : Text; #err : Text } {
    ignore (accessControlState, snapshots, caller, snapshot);
    Debug.todo();
  };

  public shared query ({ caller }) func listMyTempoSnapshots() : async [TempoTypes.TempoSnapshot] {
    ignore (accessControlState, snapshots, caller);
    Debug.todo();
  };

  public shared query ({ caller }) func getTempoStats() : async TempoTypes.TempoStats {
    ignore (accessControlState, snapshots, caller);
    Debug.todo();
  };
};

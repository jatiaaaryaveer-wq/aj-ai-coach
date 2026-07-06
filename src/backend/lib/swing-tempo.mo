import Debug "mo:core/Debug";
import List "mo:core/List";
import Types "../types/swing-tempo";

module {
  public func recordSnapshot(
    snapshots : List.List<Types.TempoSnapshot>,
    snapshot : Types.TempoSnapshot,
    caller : Principal
  ) : Text {
    ignore (snapshots, snapshot, caller);
    Debug.todo();
  };

  public func listSnapshots(
    snapshots : List.List<Types.TempoSnapshot>,
    caller : Principal
  ) : [Types.TempoSnapshot] {
    ignore (snapshots, caller);
    Debug.todo();
  };

  public func getStats(
    snapshots : List.List<Types.TempoSnapshot>,
    caller : Principal
  ) : Types.TempoStats {
    ignore (snapshots, caller);
    Debug.todo();
  };
};

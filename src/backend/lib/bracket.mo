import Debug "mo:core/Debug";
import List "mo:core/List";
import Types "../types/bracket";

module {
  public func saveEntry(
    entries : List.List<Types.BracketEntry>,
    entry : Types.BracketEntry,
    caller : Principal
  ) : Text {
    ignore (entries, entry, caller);
    Debug.todo();
  };

  public func listEntries(
    entries : List.List<Types.BracketEntry>,
    caller : Principal
  ) : [Types.BracketEntry] {
    ignore (entries, caller);
    Debug.todo();
  };

  public func updateEntryStatus(
    entries : List.List<Types.BracketEntry>,
    id : Text,
    status : Text,
    caller : Principal
  ) : () {
    ignore (entries, id, status, caller);
    Debug.todo();
  };

  public func deleteEntry(
    entries : List.List<Types.BracketEntry>,
    id : Text,
    caller : Principal
  ) : () {
    ignore (entries, id, caller);
    Debug.todo();
  };

  public func getStats(
    entries : List.List<Types.BracketEntry>,
    caller : Principal
  ) : Types.BracketStats {
    ignore (entries, caller);
    Debug.todo();
  };
};

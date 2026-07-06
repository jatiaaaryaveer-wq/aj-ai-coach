import Debug "mo:core/Debug";
import List "mo:core/List";
import Types "../types/replay-vault";
import CommonTypes "../types/common";

module {
  public func saveClip(
    clips : List.List<Types.HighlightClip>,
    clip : Types.HighlightClip,
    caller : Principal
  ) : Text {
    ignore (clips, clip, caller);
    Debug.todo();
  };

  public func listClips(
    clips : List.List<Types.HighlightClip>,
    caller : Principal
  ) : [Types.HighlightClip] {
    ignore (clips, caller);
    Debug.todo();
  };

  public func toggleFavorite(
    clips : List.List<Types.HighlightClip>,
    id : Text,
    caller : Principal
  ) : Bool {
    ignore (clips, id, caller);
    Debug.todo();
  };

  public func deleteClip(
    clips : List.List<Types.HighlightClip>,
    id : Text,
    caller : Principal
  ) : () {
    ignore (clips, id, caller);
    Debug.todo();
  };

  public func getStats(
    clips : List.List<Types.HighlightClip>,
    caller : Principal
  ) : Types.ReplayVaultStats {
    ignore (clips, caller);
    Debug.todo();
  };
};

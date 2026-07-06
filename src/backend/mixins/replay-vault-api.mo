import Debug "mo:core/Debug";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import ReplayVaultTypes "../types/replay-vault";

mixin (
  accessControlState : AccessControl.AccessControlState,
  clips : List.List<ReplayVaultTypes.HighlightClip>
) {
  public shared ({ caller }) func saveHighlightClip(
    clip : ReplayVaultTypes.HighlightClip
  ) : async { #ok : Text; #err : Text } {
    ignore (accessControlState, clips, caller, clip);
    Debug.todo();
  };

  public shared query ({ caller }) func listMyHighlightClips() : async [ReplayVaultTypes.HighlightClip] {
    ignore (accessControlState, clips, caller);
    Debug.todo();
  };

  public shared ({ caller }) func toggleFavoriteClip(
    id : Text
  ) : async { #ok : Bool; #err : Text } {
    ignore (accessControlState, clips, caller, id);
    Debug.todo();
  };

  public shared ({ caller }) func deleteHighlightClip(
    id : Text
  ) : async { #ok; #err : Text } {
    ignore (accessControlState, clips, caller, id);
    Debug.todo();
  };

  public shared query ({ caller }) func getReplayVaultStats() : async ReplayVaultTypes.ReplayVaultStats {
    ignore (accessControlState, clips, caller);
    Debug.todo();
  };
};

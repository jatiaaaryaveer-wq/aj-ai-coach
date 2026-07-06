import Map "mo:core/Map";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import PlayerTypes "../types/player";

module {
  public func getProfile(
    profiles : Map.Map<CommonTypes.UserId, PlayerTypes.PlayerProfile>,
    caller : Principal,
  ) : ?PlayerTypes.PlayerProfile {
    profiles.get(caller);
  };

  public func saveProfile(
    profiles : Map.Map<CommonTypes.UserId, PlayerTypes.PlayerProfile>,
    caller : Principal,
    profile : PlayerTypes.PlayerProfile,
  ) : () {
    profiles.add(caller, profile);
  };
};

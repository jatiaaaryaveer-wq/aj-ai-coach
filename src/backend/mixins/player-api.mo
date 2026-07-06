import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import PlayerLib "../lib/player";
import CommonTypes "../types/common";
import PlayerTypes "../types/player";

mixin (
  accessControlState : AccessControl.AccessControlState,
  playerProfiles : Map.Map<CommonTypes.UserId, PlayerTypes.PlayerProfile>,
) {
  public query ({ caller }) func getCallerPlayerProfile() : async ?PlayerTypes.PlayerProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PlayerLib.getProfile(playerProfiles, caller);
  };

  public shared ({ caller }) func saveCallerPlayerProfile(profile : PlayerTypes.PlayerProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PlayerLib.saveProfile(playerProfiles, caller, profile);
  };

  // Authorization extension expects getCallerUserProfile / saveCallerUserProfile aliases
  public query ({ caller }) func getCallerUserProfile() : async ?PlayerTypes.PlayerProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PlayerLib.getProfile(playerProfiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : PlayerTypes.PlayerProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    PlayerLib.saveProfile(playerProfiles, caller, profile);
  };
};

import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import CommonTypes "../types/common";
import T "../types/intensity-patterns-momentum-injury";
import Lib "../lib/intensity-patterns-momentum-injury";

mixin (
  accessControlState : AccessControl.AccessControlState,
  intensityStore : Map.Map<CommonTypes.UserId, T.PlayerIntensityState>,
  shotPatternStore : Map.Map<CommonTypes.UserId, T.PlayerShotPatternState>,
  formStore : Map.Map<CommonTypes.UserId, T.PlayerFormState>,
  injuryStore : Map.Map<CommonTypes.UserId, T.PlayerInjuryState>,
) {

  public shared ({ caller }) func storeIntensityZone(
    strokeId : Text,
    zone : T.IntensityZone,
    effortScore : Nat,
  ) : async () {
    Lib.storeIntensityZone(intensityStore, caller, strokeId, zone, effortScore);
  };

  public query ({ caller }) func getIntensityZones() : async [T.ZoneRecord] {
    Lib.getIntensityZones(intensityStore, caller);
  };

  public shared ({ caller }) func storeShotPattern(
    record : T.ShotPatternRecord,
  ) : async () {
    Lib.storeShotPattern(shotPatternStore, caller, record);
  };

  public query ({ caller }) func getShotPatterns() : async [T.ShotPatternRecord] {
    Lib.getShotPatterns(shotPatternStore, caller);
  };

  public shared ({ caller }) func recordFormSnapshot(
    sessionId : Text,
    avgTechniqueScore : Nat,
  ) : async () {
    Lib.recordFormSnapshot(formStore, caller, sessionId, avgTechniqueScore);
  };

  public query ({ caller }) func getFormMomentum() : async T.FormMomentum {
    Lib.getFormMomentum(formStore, caller);
  };

  public shared ({ caller }) func updateInjuryRisk(
    zone : T.BodyZone,
    currentLoad : Nat,
  ) : async () {
    Lib.updateInjuryRisk(injuryStore, caller, zone, currentLoad);
  };

  public query ({ caller }) func getInjuryRisks() : async [T.InjuryRiskRecord] {
    Lib.getInjuryRisks(injuryStore, caller);
  };
};

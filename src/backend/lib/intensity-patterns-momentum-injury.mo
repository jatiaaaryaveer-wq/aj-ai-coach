import T "../types/intensity-patterns-momentum-injury";
import CommonTypes "../types/common";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Array "mo:core/Array";

module {

  // ── Intensity Zones ──────────────────────────────────────────────

  public func storeIntensityZone(
    store : Map.Map<CommonTypes.UserId, T.PlayerIntensityState>,
    userId : CommonTypes.UserId,
    strokeId : Text,
    zone : T.IntensityZone,
    effortScore : Nat,
  ) {
    let record : T.ZoneRecord = {
      strokeId;
      zone;
      timestamp = Time.now();
      effortScore;
    };
    switch (store.get(userId)) {
      case (?state) {
        state.zones := state.zones.concat([record]);
      };
      case null {
        store.add(userId, { var zones = [record] });
      };
    };
  };

  public func getIntensityZones(
    store : Map.Map<CommonTypes.UserId, T.PlayerIntensityState>,
    userId : CommonTypes.UserId,
  ) : [T.ZoneRecord] {
    switch (store.get(userId)) {
      case (?state) { state.zones };
      case null { [] };
    };
  };

  // ── Shot Patterns ────────────────────────────────────────────────

  public func storeShotPattern(
    store : Map.Map<CommonTypes.UserId, T.PlayerShotPatternState>,
    userId : CommonTypes.UserId,
    record : T.ShotPatternRecord,
  ) {
    switch (store.get(userId)) {
      case (?state) {
        state.patterns := state.patterns.concat([record]);
      };
      case null {
        store.add(userId, { var patterns = [record] });
      };
    };
  };

  public func getShotPatterns(
    store : Map.Map<CommonTypes.UserId, T.PlayerShotPatternState>,
    userId : CommonTypes.UserId,
  ) : [T.ShotPatternRecord] {
    switch (store.get(userId)) {
      case (?state) { state.patterns };
      case null { [] };
    };
  };

  // ── Form Momentum ────────────────────────────────────────────────

  func calcTrend(snaps : [T.FormSnapshot]) : T.FormTrend {
    let n = snaps.size();
    if (n < 2) { return #steady };
    let last = snaps[n - 1].avgTechniqueScore;
    let prev = snaps[n - 2].avgTechniqueScore;
    if (last > prev + 2) { #rising }
    else if (last + 2 < prev) { #declining }
    else { #steady };
  };

  func calcStreak(snaps : [T.FormSnapshot], trend : T.FormTrend) : Nat {
    let n = snaps.size();
    if (n < 2) { return 0 };
    var streak = 1;
    var i : Int = (n : Int) - 1;
    label streakLoop while (i > 0) {
      let cur = snaps[i.toNat()].avgTechniqueScore;
      let prv = snaps[(i - 1).toNat()].avgTechniqueScore;
      let localTrend : T.FormTrend =
        if (cur > prv + 2) { #rising }
        else if (cur + 2 < prv) { #declining }
        else { #steady };
      if (localTrend == trend) {
        streak += 1;
        i -= 1;
      } else {
        break streakLoop;
      };
    };
    streak;
  };

  func calcConfidence(snaps : [T.FormSnapshot], trend : T.FormTrend) : Nat {
    let n = snaps.size();
    if (n == 0) { return 50 };
    let last = snaps[n - 1].avgTechniqueScore;
    let base : Int = switch trend {
      case (#rising) { last.toInt() + 10 };
      case (#declining) { last.toInt() - 10 };
      case (#steady) { last.toInt() };
    };
    let clamped = if (base < 0) 0 else if (base > 100) 100 else base.toNat();
    clamped;
  };

  public func recordFormSnapshot(
    store : Map.Map<CommonTypes.UserId, T.PlayerFormState>,
    userId : CommonTypes.UserId,
    sessionId : Text,
    avgTechniqueScore : Nat,
  ) {
    let snap : T.FormSnapshot = {
      sessionId;
      avgTechniqueScore;
      timestamp = Time.now();
    };
    switch (store.get(userId)) {
      case (?state) {
        state.snapshots := state.snapshots.concat([snap]);
      };
      case null {
        store.add(userId, { var snapshots = [snap] });
      };
    };
  };

  public func getFormMomentum(
    store : Map.Map<CommonTypes.UserId, T.PlayerFormState>,
    userId : CommonTypes.UserId,
  ) : T.FormMomentum {
    let snaps = switch (store.get(userId)) {
      case (?state) { state.snapshots };
      case null { [] };
    };
    let n = snaps.size();
    let last5 : [T.FormSnapshot] =
      if (n <= 5) { snaps }
      else { Array.tabulate<T.FormSnapshot>(5, func i = snaps[n - 5 + i]) };
    let trend = calcTrend(snaps);
    {
      trend;
      streakCount = calcStreak(snaps, trend);
      confidencePrediction = calcConfidence(snaps, trend);
      lastFiveSnapshots = last5;
    };
  };

  // ── Injury Risk ──────────────────────────────────────────────────

  func calcRiskLevel(asymmetry : Float, load : Nat, baseline : Nat) : T.RiskLevel {
    if (asymmetry > 40.0 or load > baseline * 3) { #critical }
    else if (asymmetry > 25.0 or load > baseline * 2) { #high }
    else if (asymmetry > 15.0 or load > baseline + baseline / 2) { #medium }
    else { #low };
  };

  public func updateInjuryRisk(
    store : Map.Map<CommonTypes.UserId, T.PlayerInjuryState>,
    userId : CommonTypes.UserId,
    zone : T.BodyZone,
    currentLoad : Nat,
  ) {
    let baselineLoad : Nat = 50;
    let asymmetry : Float =
      if (baselineLoad == 0) { 0.0 }
      else {
        let diff : Int = currentLoad.toInt() - baselineLoad.toInt();
        let diffAbs : Nat = if (diff < 0) ((-diff).toNat()) else diff.toNat();
        diffAbs.toFloat() / baselineLoad.toFloat() * 100.0;
      };
    switch (store.get(userId)) {
      case (?state) {
        // update existing zone record if present, else append
        let existing = state.risks.find(func r = r.zone == zone);
        switch (existing) {
          case (?prev) {
            let newLoad = prev.loadCount + currentLoad;
            let newAsymmetry = (prev.asymmetryPercent + asymmetry) / 2.0;
            let updated : T.InjuryRiskRecord = {
              zone;
              riskLevel = calcRiskLevel(newAsymmetry, newLoad, baselineLoad);
              loadCount = newLoad;
              baselineLoad;
              asymmetryPercent = newAsymmetry;
            };
            state.risks := state.risks.map<T.InjuryRiskRecord, T.InjuryRiskRecord>(
              func r = if (r.zone == zone) { updated } else { r },
            );
          };
          case null {
            let record : T.InjuryRiskRecord = {
              zone;
              riskLevel = calcRiskLevel(asymmetry, currentLoad, baselineLoad);
              loadCount = currentLoad;
              baselineLoad;
              asymmetryPercent = asymmetry;
            };
            state.risks := state.risks.concat([record]);
          };
        };
      };
      case null {
        let record : T.InjuryRiskRecord = {
          zone;
          riskLevel = calcRiskLevel(asymmetry, currentLoad, baselineLoad);
          loadCount = currentLoad;
          baselineLoad;
          asymmetryPercent = asymmetry;
        };
        store.add(userId, { var risks = [record] });
      };
    };
  };

  public func getInjuryRisks(
    store : Map.Map<CommonTypes.UserId, T.PlayerInjuryState>,
    userId : CommonTypes.UserId,
  ) : [T.InjuryRiskRecord] {
    switch (store.get(userId)) {
      case (?state) { state.risks };
      case null { [] };
    };
  };
};

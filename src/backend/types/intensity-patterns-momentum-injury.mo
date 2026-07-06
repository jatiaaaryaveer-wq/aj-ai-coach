import CommonTypes "common";

module {
  // Intensity zone types
  public type IntensityZone = { #low; #medium; #high; #peak };

  public type ZoneRecord = {
    strokeId : Text;
    zone : IntensityZone;
    timestamp : CommonTypes.Timestamp;
    effortScore : Nat; // 0-100
  };

  // Shot pattern types
  public type CourtPosition = {
    x : Float; // 0-1 normalized
    y : Float; // 0-1 normalized
  };

  public type ShotPatternRecord = {
    strokeType : Text;
    position : CourtPosition;
    wasWinner : Bool;
    underPressure : Bool;
  };

  // Form momentum types
  public type FormSnapshot = {
    sessionId : Text;
    avgTechniqueScore : Nat; // 0-100
    timestamp : CommonTypes.Timestamp;
  };

  public type FormTrend = { #rising; #steady; #declining };

  public type FormMomentum = {
    trend : FormTrend;
    streakCount : Nat;
    confidencePrediction : Nat; // 0-100
    lastFiveSnapshots : [FormSnapshot];
  };

  // Injury risk types
  public type BodyZone = { #shoulder; #elbow; #knee; #ankle; #wrist };

  public type RiskLevel = { #low; #medium; #high; #critical };

  public type InjuryRiskRecord = {
    zone : BodyZone;
    riskLevel : RiskLevel;
    loadCount : Nat;
    baselineLoad : Nat;
    asymmetryPercent : Float;
  };

  // Per-player state containers
  public type PlayerIntensityState = {
    var zones : [ZoneRecord];
  };

  public type PlayerShotPatternState = {
    var patterns : [ShotPatternRecord];
  };

  public type PlayerFormState = {
    var snapshots : [FormSnapshot];
  };

  public type PlayerInjuryState = {
    var risks : [InjuryRiskRecord];
  };
};

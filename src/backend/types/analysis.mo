import Storage "mo:caffeineai-object-storage/Storage";

module {
  public type StrokeType = {
    #serve;
    #forehand;
    #backhand;
    #volley;
  };

  public type AnalysisStatus = {
    #pending;
    #complete;
    #failed;
  };

  public type MetricScores = {
    footwork : Nat;
    balance : Nat;
    contactPoint : Nat;
    rotation : Nat;
    followThrough : Nat;
    timing : Nat;
    weightTransfer : Nat;
  };

  public type StrokeAnalysis = {
    id : Nat;
    playerId : Principal;
    strokeType : StrokeType;
    videoBlob : Storage.ExternalBlob;
    scores : ?MetricScores;
    overallScore : ?Nat;
    improvementTips : [Text];
    createdAt : Int;
    status : AnalysisStatus;
  };

  public type SubmitAnalysisRequest = {
    strokeType : StrokeType;
    videoBlob : Storage.ExternalBlob;
  };

  public type PlayerStats = {
    currentStreakDays : Nat;
    totalAnalysesCount : Nat;
    bestScorePerStrokeType : [
      { strokeType : StrokeType; bestScore : Nat }
    ];
  };
};

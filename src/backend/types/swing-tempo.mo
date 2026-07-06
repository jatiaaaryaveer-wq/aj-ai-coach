module {
  public type TempoZone = {
    #optimal;
    #acceptable;
    #needs_work;
  };

  public type TempoSnapshot = {
    id : Text;
    playerId : Principal;
    strokeType : Text;
    sessionDate : Int;
    bpm : Nat;
    consistencyScore : Nat;
    tempoZone : TempoZone;
    coachingCue : Text;
    createdAt : Int;
  };

  public type TempoStats = {
    currentStreakDays : Nat;
    avgConsistencyScore : Nat;
    bestBpm : Nat;
    totalSessions : Nat;
  };
};

module {
  public type MatchStatus = {
    #upcoming;
    #in_progress;
    #won;
    #lost;
  };

  public type BracketEntry = {
    id : Text;
    playerId : Principal;
    tournamentName : Text;
    round : Text;
    opponentName : Text;
    opponentScore : Nat;
    myCurrentFormScore : Nat;
    predictedWinProbability : Nat;
    matchStatus : MatchStatus;
    scheduledAt : ?Int;
    notes : ?Text;
    createdAt : Int;
  };

  public type BracketStats = {
    tournamentsEntered : Nat;
    matchesWon : Nat;
    matchesLost : Nat;
    avgPredictedWinProb : Nat;
  };
};

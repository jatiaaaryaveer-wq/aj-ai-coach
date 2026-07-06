import CommonTypes "common";
import Storage "mo:caffeineai-object-storage/Storage";

module {
  // --- Match Session Types ---

  public type MatchSessionId = Nat;

  public type MatchStatus = {
    #active;
    #completed;
  };

  public type MatchPointType = {
    #ace;
    #winner;
    #forced_error;
    #unforced_error;
    #fault;
    #double_fault;
  };

  public type MatchPointWinner = {
    #player;
    #opponent;
  };

  public type MatchStrokeType = {
    #serve;
    #forehand;
    #backhand;
    #volley;
    #overhead;
  };

  public type MatchPoint = {
    timestamp : CommonTypes.Timestamp;
    pointType : MatchPointType;
    stroke : MatchStrokeType;
    winner : MatchPointWinner;
  };

  public type Set = {
    playerGames : Nat;
    opponentGames : Nat;
    tiebreak : ?Bool;
    winner : MatchPointWinner;
  };

  public type CurrentScore = {
    playerPoints : Nat;
    opponentPoints : Nat;
    playerGames : Nat;
    opponentGames : Nat;
    currentSet : Nat;
  };

  public type MatchSession = {
    id : MatchSessionId;
    playerId : CommonTypes.UserId;
    startTime : CommonTypes.Timestamp;
    endTime : ?CommonTypes.Timestamp;
    status : MatchStatus;
    sets : [Set];
    currentScore : CurrentScore;
    rallyCount : Nat;
    winner : ?MatchPointWinner;
    averageRallyDuration : ?Nat;
    matchNotes : ?Text;
  };

  public type CreateMatchSessionRequest = {
    matchNotes : ?Text;
  };

  public type UpdateMatchSessionRequest = {
    id : MatchSessionId;
    sets : ?[Set];
    currentScore : ?CurrentScore;
    rallyCount : ?Nat;
    averageRallyDuration : ?Nat;
    matchNotes : ?Text;
  };

  public type AddMatchPointRequest = {
    sessionId : MatchSessionId;
    point : MatchPoint;
  };

  // --- Serve Speed Types ---

  public type ServeSpeedId = Nat;

  public type ServeType = {
    #flat;
    #slice;
    #kick;
  };

  public type PlacementZone = {
    #wide;
    #body;
    #T;
  };

  public type ProSpeedComparison = {
    proName : Text;
    speedMph : Nat;
  };

  public type ServeSpeedResult = {
    id : ServeSpeedId;
    playerId : CommonTypes.UserId;
    timestamp : CommonTypes.Timestamp;
    videoBlob : Storage.ExternalBlob;
    estimatedSpeedMph : Nat;
    estimatedSpeedKph : Nat;
    confidence : Nat;
    serveType : ServeType;
    spinRpm : ?Nat;
    placementZone : PlacementZone;
    proComparison : ProSpeedComparison;
  };

  public type SubmitServeSpeedRequest = {
    videoBlob : Storage.ExternalBlob;
  };
};

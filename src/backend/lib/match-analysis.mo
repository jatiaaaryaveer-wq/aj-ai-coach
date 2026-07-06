import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import CommonTypes "../types/common";
import MatchTypes "../types/match-analysis";
import Int "mo:core/Int";

module {
  public type MatchSessionMap = Map.Map<MatchTypes.MatchSessionId, MatchTypes.MatchSession>;
  public type ServeSpeedList = List.List<MatchTypes.ServeSpeedResult>;

  public type State = {
    var nextMatchSessionId : Nat;
    var nextServeSpeedId : Nat;
  };

  // --- Tennis Scoring Helpers ---

  // Advance tennis point score: returns (newPlayerPoints, newOpponentPoints, playerWonGame, opponentWonGame)
  // Points: 0,1,2,3 = 0,15,30,40; 4+ = deuce/advantage logic
  func advancePoint(
    pp : Nat,
    op : Nat,
    winner : MatchTypes.MatchPointWinner,
  ) : (Nat, Nat, Bool, Bool) {
    let (newPP, newOP) = switch winner {
      case (#player) (pp + 1, op);
      case (#opponent) (pp, op + 1);
    };
    // Deuce is when both are at 3 (40-40). Need 2-point lead from deuce.
    if (newPP >= 3 and newOP >= 3) {
      // Both at deuce or beyond
      let diff : Int = newPP.toInt() - newOP.toInt();
      if (diff >= 2) { return (0, 0, true, false) };
      if (diff <= -2) { return (0, 0, false, true) };
      // Advantage or back to deuce — continue
      return (newPP, newOP, false, false);
    };
    if (newPP >= 4) { return (0, 0, true, false) };
    if (newOP >= 4) { return (0, 0, false, true) };
    (newPP, newOP, false, false);
  };

  func advanceGame(
    pg : Nat,
    og : Nat,
    winner : MatchTypes.MatchPointWinner,
  ) : (Nat, Nat, Bool, Bool) {
    let (newPG, newOG) = switch winner {
      case (#player) (pg + 1, og);
      case (#opponent) (pg, og + 1);
    };
    // Standard set: first to 6, leading by 2, or 7 in tiebreak
    if (newPG >= 6 and newPG >= newOG + 2) { return (0, 0, true, false) };
    if (newOG >= 6 and newOG >= newPG + 2) { return (0, 0, false, true) };
    if (newPG == 7) { return (0, 0, true, false) };
    if (newOG == 7) { return (0, 0, false, true) };
    (newPG, newOG, false, false);
  };

  // --- Match Session Logic ---

  public func createMatchSession(
    sessions : MatchSessionMap,
    state : State,
    playerId : CommonTypes.UserId,
    req : MatchTypes.CreateMatchSessionRequest,
    now : CommonTypes.Timestamp,
  ) : MatchTypes.MatchSession {
    let id = state.nextMatchSessionId;
    state.nextMatchSessionId += 1;
    let session : MatchTypes.MatchSession = {
      id;
      playerId;
      startTime = now;
      endTime = null;
      status = #active;
      sets = [];
      currentScore = {
        playerPoints = 0;
        opponentPoints = 0;
        playerGames = 0;
        opponentGames = 0;
        currentSet = 1;
      };
      rallyCount = 0;
      winner = null;
      averageRallyDuration = null;
      matchNotes = req.matchNotes;
    };
    sessions.add(id, session);
    session;
  };

  public func getMatchSession(
    sessions : MatchSessionMap,
    id : MatchTypes.MatchSessionId,
  ) : ?MatchTypes.MatchSession {
    sessions.get(id);
  };

  public func listMatchSessionsByPlayer(
    sessions : MatchSessionMap,
    playerId : CommonTypes.UserId,
  ) : [MatchTypes.MatchSession] {
    sessions.values()
      .filter(func(s) { Principal.equal(s.playerId, playerId) })
      .toArray();
  };

  public func updateMatchSession(
    sessions : MatchSessionMap,
    playerId : CommonTypes.UserId,
    req : MatchTypes.UpdateMatchSessionRequest,
  ) : ?MatchTypes.MatchSession {
    switch (sessions.get(req.id)) {
      case null null;
      case (?existing) {
        if (not Principal.equal(existing.playerId, playerId)) { return null };
        let updated : MatchTypes.MatchSession = {
          existing with
          sets = switch (req.sets) { case (?v) v; case null existing.sets };
          currentScore = switch (req.currentScore) { case (?v) v; case null existing.currentScore };
          rallyCount = switch (req.rallyCount) { case (?v) v; case null existing.rallyCount };
          averageRallyDuration = switch (req.averageRallyDuration) { case (?v) ?v; case null existing.averageRallyDuration };
          matchNotes = switch (req.matchNotes) { case (?v) ?v; case null existing.matchNotes };
        };
        sessions.add(req.id, updated);
        ?updated;
      };
    };
  };

  public func endMatchSession(
    sessions : MatchSessionMap,
    playerId : CommonTypes.UserId,
    id : MatchTypes.MatchSessionId,
    winner : ?MatchTypes.MatchPointWinner,
    now : CommonTypes.Timestamp,
  ) : ?MatchTypes.MatchSession {
    switch (sessions.get(id)) {
      case null null;
      case (?existing) {
        if (not Principal.equal(existing.playerId, playerId)) { return null };
        let updated : MatchTypes.MatchSession = {
          existing with
          status = #completed;
          endTime = ?now;
          winner;
        };
        sessions.add(id, updated);
        ?updated;
      };
    };
  };

  public func addMatchPoint(
    sessions : MatchSessionMap,
    playerId : CommonTypes.UserId,
    req : MatchTypes.AddMatchPointRequest,
  ) : ?MatchTypes.MatchSession {
    switch (sessions.get(req.sessionId)) {
      case null null;
      case (?existing) {
        if (not Principal.equal(existing.playerId, playerId)) { return null };
        if (existing.status == #completed) { return null };

        let score = existing.currentScore;
        let (newPP, newOP, playerWonGame, opponentWonGame) =
          advancePoint(score.playerPoints, score.opponentPoints, req.point.winner);

        let (newPG, newOG, playerWonSet, opponentWonSet) =
          if (playerWonGame or opponentWonGame) {
            let setWinner : MatchTypes.MatchPointWinner = if (playerWonGame) #player else #opponent;
            advanceGame(score.playerGames, score.opponentGames, setWinner);
          } else {
            (score.playerGames, score.opponentGames, false, false);
          };

        let newSets : [MatchTypes.Set] = if (playerWonSet or opponentWonSet) {
          let setWinner : MatchTypes.MatchPointWinner = if (playerWonSet) #player else #opponent;
          let completedSet : MatchTypes.Set = {
            playerGames = if (playerWonGame) score.playerGames + 1 else score.playerGames;
            opponentGames = if (opponentWonGame) score.opponentGames + 1 else score.opponentGames;
            tiebreak = null;
            winner = setWinner;
          };
          existing.sets.concat([completedSet]);
        } else {
          existing.sets;
        };

        let newScore : MatchTypes.CurrentScore = {
          playerPoints = newPP;
          opponentPoints = newOP;
          playerGames = newPG;
          opponentGames = newOG;
          currentSet = score.currentSet + (if (playerWonSet or opponentWonSet) 1 else 0);
        };

        let updated : MatchTypes.MatchSession = {
          existing with
          sets = newSets;
          currentScore = newScore;
          rallyCount = existing.rallyCount + 1;
        };
        sessions.add(req.sessionId, updated);
        ?updated;
      };
    };
  };

  // --- Serve Speed Logic ---

  public func submitServeSpeedAnalysis(
    speeds : ServeSpeedList,
    state : State,
    playerId : CommonTypes.UserId,
    req : MatchTypes.SubmitServeSpeedRequest,
    now : CommonTypes.Timestamp,
  ) : MatchTypes.ServeSpeedResult {
    let id = state.nextServeSpeedId;
    state.nextServeSpeedId += 1;

    let seed = if (now >= 0) { Int.abs(now) % 1_000 } else { 0 };

    // Speed range: 80–140 mph (seed 0-999 → 80 + seed % 61)
    let speedMph = 80 + (seed % 61);
    let speedKph = (speedMph * 161) / 100; // ~1.609 km/mile

    // Confidence: 70–95 based on seed
    let confidence = 70 + (seed % 26);

    // Serve type: 3 types
    let serveType : MatchTypes.ServeType = switch (seed % 3) {
      case 0 #flat;
      case 1 #slice;
      case _ #kick;
    };

    // Placement: 3 zones
    let placementZone : MatchTypes.PlacementZone = switch ((seed / 3) % 3) {
      case 0 #wide;
      case 1 #body;
      case _ #T;
    };

    // Spin RPM: only for kick and slice serves
    let spinRpm : ?Nat = switch serveType {
      case (#flat) null;
      case (#kick) ?(1800 + (seed % 600));
      case (#slice) ?(1200 + (seed % 500));
    };

    // Pro comparison — pick based on speed range
    // Karlovic: 156, Isner: 157, Kyrgios: 144, Zverev: 137, Alcaraz: 128
    let proComparison : MatchTypes.ProSpeedComparison = if (speedMph >= 145) {
      { proName = "Ivo Karlovic"; speedMph = 156 };
    } else if (speedMph >= 138) {
      { proName = "John Isner"; speedMph = 157 };
    } else if (speedMph >= 130) {
      { proName = "Nick Kyrgios"; speedMph = 144 };
    } else if (speedMph >= 120) {
      { proName = "Alexander Zverev"; speedMph = 137 };
    } else {
      { proName = "Carlos Alcaraz"; speedMph = 128 };
    };

    let result : MatchTypes.ServeSpeedResult = {
      id;
      playerId;
      timestamp = now;
      videoBlob = req.videoBlob;
      estimatedSpeedMph = speedMph;
      estimatedSpeedKph = speedKph;
      confidence;
      serveType;
      spinRpm;
      placementZone;
      proComparison;
    };
    speeds.add(result);
    result;
  };

  public func getServeSpeedResult(
    speeds : ServeSpeedList,
    id : MatchTypes.ServeSpeedId,
  ) : ?MatchTypes.ServeSpeedResult {
    speeds.find(func(r) { r.id == id });
  };

  public func listServeSpeedsByPlayer(
    speeds : ServeSpeedList,
    playerId : CommonTypes.UserId,
  ) : [MatchTypes.ServeSpeedResult] {
    speeds.filter(func(r) { Principal.equal(r.playerId, playerId) }).toArray();
  };
};

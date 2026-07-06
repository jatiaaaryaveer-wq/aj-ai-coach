module {
  public type TacticRec = {
    text : Text;
    effectivenessScore : Nat;
  };

  public type OpponentProfile = {
    id : Nat;
    userId : Principal;
    name : Text;
    videoUrl : ?Text;
    detectedWeaknesses : [Text];
    movementTendencies : [Text];
    tacticalRecommendations : [TacticRec];
    createdAt : Int;
    updatedAt : Int;
  };

  public type SaveOpponentProfileRequest = {
    id : ?Nat;
    name : Text;
    videoUrl : ?Text;
    detectedWeaknesses : [Text];
    movementTendencies : [Text];
    tacticalRecommendations : [TacticRec];
  };

  public type StrokeHint = {
    #serve;
    #forehand;
    #backhand;
    #volley;
    #overhead;
  };

  public type GenerateScoutingReportRequest = {
    opponentName : Text;
    videoContext : [StrokeHint];
  };

  public type OpponentReport = {
    opponentName : Text;
    detectedWeaknesses : [Text];
    movementTendencies : [Text];
    tacticalRecommendations : [TacticRec];
    scoutingSummary : Text;
  };
};

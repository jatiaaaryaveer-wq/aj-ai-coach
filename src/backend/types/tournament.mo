module {
  public type TournamentStatus = {
    #Upcoming;
    #InProgress;
    #Completed;
  };

  public type TournamentResult = {
    opponentName : Text;
    score : Text;
    performanceRating : Int;
  };

  public type ChecklistItem = {
    id : Nat;
    text : Text;
    completed : Bool;
  };

  public type Tournament = {
    id : Nat;
    userId : Principal;
    name : Text;
    location : Text;
    tournamentDate : Int;
    drawSize : Int;
    targetRanking : Int;
    status : TournamentStatus;
    result : ?TournamentResult;
    checklistItems : [ChecklistItem];
  };

  public type CreateTournamentRequest = {
    name : Text;
    location : Text;
    tournamentDate : Int;
    drawSize : Int;
    targetRanking : Int;
    checklistItems : [ChecklistItem];
  };

  public type UpdateTournamentRequest = {
    id : Nat;
    name : ?Text;
    location : ?Text;
    tournamentDate : ?Int;
    drawSize : ?Int;
    targetRanking : ?Int;
    status : ?TournamentStatus;
    result : ?TournamentResult;
    checklistItems : ?[ChecklistItem];
  };

  public type UpdateChecklistItemRequest = {
    tournamentId : Nat;
    itemId : Nat;
    completed : Bool;
  };
};

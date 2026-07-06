module {
  public type StatsOverlay = {
    overallScore : ?Nat;
    speed : ?Nat;
    technique : ?Text;
  };

  public type HighlightClip = {
    id : Text;
    playerId : Principal;
    analysisId : ?Text;
    title : Text;
    strokeType : ?Text;
    startFrame : Nat;
    endFrame : Nat;
    durationMs : Nat;
    isFavorite : Bool;
    thumbnailTag : Text;
    detectedScore : Nat;
    statsOverlay : StatsOverlay;
    createdAt : Int;
  };

  public type ReplayVaultStats = {
    totalClips : Nat;
    favoritesCount : Nat;
    avgDetectedScore : Nat;
  };
};

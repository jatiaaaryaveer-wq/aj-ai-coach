module {
  public type BreathingExercise = {
    #FourSevenEight;
    #BoxBreathing;
    #BellyBreathing;
  };

  public type MentalSession = {
    id : Nat;
    userId : Principal;
    date : Int;
    confidenceScore : Int;
    breathingExercise : BreathingExercise;
    notes : ?Text;
    durationSeconds : Int;
  };
};

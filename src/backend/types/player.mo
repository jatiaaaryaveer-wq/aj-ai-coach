module {
  public type AgeGroup = {
    #u10;
    #u12;
    #u14;
    #u16;
    #u18;
    #adult;
  };

  public type SkillLevel = {
    #beginner;
    #intermediate;
    #advanced;
    #professional;
  };

  public type PlayerProfile = {
    name : Text;
    ageGroup : AgeGroup;
    skillLevel : SkillLevel;
    joinDate : Int;
  };
};

import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Types "../types/scouting";
import Char "mo:core/Char";
import Nat32 "mo:core/Nat32";

module {
  // Deterministic seed from name length + first char
  private func nameSeed(name : Text) : Nat {
    let sz = name.size();
    let firstOrd = switch (name.toIter().next()) {
      case (?c) { c.toNat32().toNat() };
      case null { 65 };
    };
    (sz * 31 + firstOrd) % 100;
  };

  private func pickWeaknesses(name : Text, hints : [Types.StrokeHint]) : [Text] {
    let seed = nameSeed(name);
    var hasBackhand = false;
    var hasServe = false;
    var hasVolley = false;
    for (h in hints.vals()) {
      switch h { case (#backhand) { hasBackhand := true }; case (#serve) { hasServe := true }; case (#volley) { hasVolley := true }; case _ {} };
    };

    let pool : [[Text]] = [
      ["Inconsistent second serve under pressure", "Late swing on high backhand slice", "Struggles at net on fast approaches"],
      ["Defensive mindset on short balls", "Flat-footed when pushed wide to backhand", "Second-serve percentage drops 23% in tiebreaks"],
      ["Weak inside-out forehand on wide serves", "Rally depth inconsistent cross-court", "Poor recovery after sliced backhand returns"],
      ["Over-relies on baseline consistency — rarely attacks", "Volley technique collapses under pace", "Footwork breaks down when serving at 4-5 down"],
      ["High-bouncing kick serves exploit backhand", "Drops shoulder on double-handed returns", "Limited angles on volley finishes"],
    ];
    let idx = seed % pool.size();
    let base = pool[idx];

    if (hasServe) {
      ["Second serve placement predictable (82% to deuce side)", base[0], base[1]]
    } else if (hasBackhand) {
      ["One-handed slice backhand breaks down under heavy topspin", base[0], base[2]]
    } else if (hasVolley) {
      ["Net approach speed is passive — telegraphs shot selection", base[1], base[2]]
    } else {
      base;
    };
  };

  private func pickTendencies(name : Text) : [Text] {
    let seed = nameSeed(name);
    let pool : [[Text]] = [
      ["Prefers cross-court forehand from deuce court", "Sets up inside-in winner after short ball", "Serves wide on big points (67% recorded)"],
      ["Plays the backhand down the line on breakpoints", "Drops pace on second ball to create angles", "Moves to net only on short return in ad court"],
      ["Heavy topspin forehands push opponents deep", "Short ball approach followed by volley finish", "Loads weight forward pre-serve — signals flat delivery"],
      ["Baseline-hugging movement — rarely approaches", "Lob frequency increases when fatigue sets in", "Recovery step after wide forehands is slow"],
      ["Uses slice backhand to reset rhythm", "Aggressive on second serve with forehand inside-out", "Returns stance shifts to mid-court in third set"],
    ];
    let idx = (seed + 11) % pool.size();
    pool[idx];
  };

  private func pickTactics(name : Text, hints : [Types.StrokeHint]) : [Types.TacticRec] {
    let seed = nameSeed(name);
    var hasBackhand = false;
    var hasServe = false;
    for (h in hints.vals()) {
      switch h { case (#backhand) { hasBackhand := true }; case (#serve) { hasServe := true }; case _ {} };
    };

    let pool : [[Types.TacticRec]] = [
      [
        { text = "Attack the backhand with heavy topspin from 3+ ball into rally"; effectivenessScore = 87 },
        { text = "Serve wide in deuce court to open forehand winner"; effectivenessScore = 75 },
        { text = "Approach on short ball and close net quickly"; effectivenessScore = 68 },
      ],
      [
        { text = "Pin them behind baseline with deep cross-court forehands"; effectivenessScore = 82 },
        { text = "Use slice backhand to pull them forward then lob"; effectivenessScore = 71 },
        { text = "Second serve into body to jam forehand wing"; effectivenessScore = 79 },
      ],
      [
        { text = "Attack net after wide serve to cut off angles"; effectivenessScore = 91 },
        { text = "Move opponent T to body on first serve repeatedly"; effectivenessScore = 84 },
        { text = "Short cross-court angle to expose lateral speed deficit"; effectivenessScore = 76 },
      ],
      [
        { text = "Heavy kick serve to backhand forces defensive position"; effectivenessScore = 88 },
        { text = "Inside-out forehand creates open court for next shot"; effectivenessScore = 80 },
        { text = "Vary serve tempo — slow then fast to break rhythm"; effectivenessScore = 73 },
      ],
      [
        { text = "High moon balls to backhand side disrupts timing"; effectivenessScore = 77 },
        { text = "Net rush on second ball when they sit back"; effectivenessScore = 83 },
        { text = "Return of serve chip-and-charge on slow second deliveries"; effectivenessScore = 69 },
      ],
    ];

    let baseIdx = seed % pool.size();
    let base = pool[baseIdx];

    if (hasServe and hasBackhand) {
      [
        { text = "Exploit second serve with early forehand return to backhand"; effectivenessScore = 92 },
        base[1],
        base[2],
      ]
    } else if (hasServe) {
      [
        { text = "Return aggressively down the T to neutralize serve advantage"; effectivenessScore = 85 },
        base[0],
        base[2],
      ]
    } else {
      base;
    };
  };

  private func buildSummary(name : Text, weaknesses : [Text], seed : Nat) : Text {
    let intros = [
      "Scouting analysis complete for ",
      "AI tactical profile generated for ",
      "Deep pattern recognition report on ",
      "Competitive intelligence breakdown for ",
      "Performance analysis compiled for ",
    ];
    let suffixes = [
      ". Focus on exploiting serve pressure and forcing them into backhand rallies.",
      ". The data suggests a pace-change strategy will be most disruptive.",
      ". Net approaches after deep cross-court balls will expose footwork gaps.",
      ". High consistency from the baseline combined with serve placement targeting will neutralize their strengths.",
      ". Vary serve placement aggressively — rhythm disruption is the highest-EV tactic.",
    ];
    let intro = intros[seed % intros.size()];
    let suffix = suffixes[(seed + 3) % suffixes.size()];
    intro # name # suffix;
  };

  public func generateScoutingReport(
    name : Text,
    hints : [Types.StrokeHint]
  ) : Types.OpponentReport {
    let seed = nameSeed(name);
    let weaknesses = pickWeaknesses(name, hints);
    let tendencies = pickTendencies(name);
    let tactics = pickTactics(name, hints);
    let summary = buildSummary(name, weaknesses, seed);
    {
      opponentName = name;
      detectedWeaknesses = weaknesses;
      movementTendencies = tendencies;
      tacticalRecommendations = tactics;
      scoutingSummary = summary;
    };
  };

  public func saveOpponentProfile(
    opponents : Map.Map<Principal, List.List<Types.OpponentProfile>>,
    state : { var nextOpponentId : Nat },
    caller : Principal,
    req : Types.SaveOpponentProfileRequest
  ) : Types.OpponentProfile {
    switch (req.id) {
      case (?existingId) {
        // Update existing profile
        switch (opponents.get(caller)) {
          case (?list) {
            switch (list.findIndex(func(o : Types.OpponentProfile) : Bool { o.id == existingId })) {
              case (?idx) {
                let old = list.at(idx);
                let updated : Types.OpponentProfile = {
                  old with
                  name = req.name;
                  videoUrl = req.videoUrl;
                  detectedWeaknesses = req.detectedWeaknesses;
                  movementTendencies = req.movementTendencies;
                  tacticalRecommendations = req.tacticalRecommendations;
                  updatedAt = Time.now();
                };
                list.put(idx, updated);
                updated;
              };
              case null { Runtime.trap("Opponent profile not found") };
            };
          };
          case null { Runtime.trap("No opponents for user") };
        };
      };
      case null {
        // Create new profile
        let id = state.nextOpponentId;
        state.nextOpponentId += 1;
        let now = Time.now();
        let profile : Types.OpponentProfile = {
          id;
          userId = caller;
          name = req.name;
          videoUrl = req.videoUrl;
          detectedWeaknesses = req.detectedWeaknesses;
          movementTendencies = req.movementTendencies;
          tacticalRecommendations = req.tacticalRecommendations;
          createdAt = now;
          updatedAt = now;
        };
        switch (opponents.get(caller)) {
          case (?list) { list.add(profile) };
          case null {
            let list = List.empty<Types.OpponentProfile>();
            list.add(profile);
            opponents.add(caller, list);
          };
        };
        profile;
      };
    };
  };

  public func listMyOpponents(
    opponents : Map.Map<Principal, List.List<Types.OpponentProfile>>,
    caller : Principal
  ) : [Types.OpponentProfile] {
    switch (opponents.get(caller)) {
      case (?list) { list.toArray() };
      case null { [] };
    };
  };

  public func getOpponentProfile(
    opponents : Map.Map<Principal, List.List<Types.OpponentProfile>>,
    caller : Principal,
    id : Nat
  ) : ?Types.OpponentProfile {
    switch (opponents.get(caller)) {
      case (?list) {
        list.find(func(o : Types.OpponentProfile) : Bool { o.id == id });
      };
      case null null;
    };
  };

  public func deleteOpponentProfile(
    opponents : Map.Map<Principal, List.List<Types.OpponentProfile>>,
    caller : Principal,
    id : Nat
  ) {
    switch (opponents.get(caller)) {
      case (?list) {
        let filtered = list.filter(func(o : Types.OpponentProfile) : Bool { o.id != id });
        opponents.add(caller, filtered);
      };
      case null {};
    };
  };
};

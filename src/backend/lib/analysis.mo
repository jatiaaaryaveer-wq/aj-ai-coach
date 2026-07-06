import Array "mo:core/Array";
import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Set "mo:core/Set";
import Time "mo:core/Time";
import CommonTypes "../types/common";
import AnalysisTypes "../types/analysis";

module {

  // Deterministic AI analysis simulation using a simple LCG seeded by timestamp+strokeType
  public func simulateAiAnalysis(
    strokeType : AnalysisTypes.StrokeType,
    seed : Int,
  ) : (AnalysisTypes.MetricScores, Nat, [Text]) {

    // ── LCG helpers ──────────────────────────────────────────────────────────
    let lcg = func(n : Nat) : Nat {
      (n * 1664525 + 1013904223) % 1_000_000
    };

    let s0 : Nat = Int.abs(seed) % 1_000_000;
    let s1 = lcg(s0);
    let s2 = lcg(s1);
    let s3 = lcg(s2);
    let s4 = lcg(s3);
    let s5 = lcg(s4);
    let s6 = lcg(s5);
    let s7 = lcg(s6);
    // extra seeds for tip selection
    let s8  = lcg(s7);
    let s9  = lcg(s8);
    let s10 = lcg(s9);
    let s11 = lcg(s10);

    // ── Skill level from seed mod 10 ──────────────────────────────────────────
    //   0-2 = beginner | 3-5 = intermediate | 6-8 = advanced | 9 = professional
    let skillBand = s0 % 10;

    // (baseMin, bandWidth) — metric = baseMin + (rng % bandWidth)
    let (baseMin, bandWidth) : (Nat, Nat) = if (skillBand <= 2) {
      (35, 26)   // beginner  35-60
    } else if (skillBand <= 5) {
      (55, 21)   // intermediate 55-75
    } else if (skillBand <= 8) {
      (72, 17)   // advanced  72-88
    } else {
      (88, 11)   // professional 88-98
    };

    // Helper: map a sub-seed into the skill band
    let inBand = func(r : Nat) : Nat {
      let raw = baseMin + (r % (bandWidth + 1));
      Nat.min(98, raw)
    };
    let cap = func(v : Nat) : Nat { Nat.min(98, v) };

    // ── 7 independent metric scores ───────────────────────────────────────────
    let fw  = inBand(s1);
    let bal = inBand(s2);
    let cp  = inBand(s3);
    let rot = inBand(s4);
    let ft  = inBand(s5);
    let tim = inBand(s6);
    let wt  = inBand(s7);

    // ── Stroke-type emphasis: boost primary metrics slightly ──────────────────
    //   serve     → timing+rotation primary
    //   forehand  → followThrough+contactPoint primary
    //   backhand  → balance+rotation primary
    //   volley    → timing+footwork primary
    let boost : Nat = if (skillBand <= 2) 3 else if (skillBand <= 5) 4 else 5;

    let (fw2, bal2, cp2, rot2, ft2, tim2, wt2) = switch strokeType {
      case (#serve)    { (fw,         bal,             cp,             cap(rot+boost), ft,              cap(tim+boost), wt) };
      case (#forehand) { (fw,         bal,             cap(cp+boost),  rot,            cap(ft+boost),   tim,            cap(wt+2)) };
      case (#backhand) { (fw,         cap(bal+boost),  cp,             cap(rot+boost), ft,              tim,            wt) };
      case (#volley)   { (cap(fw+boost), bal,          cap(cp+2),      rot,            ft,              cap(tim+boost), wt) };
    };

    let scores : AnalysisTypes.MetricScores = {
      footwork      = fw2;
      balance       = bal2;
      contactPoint  = cp2;
      rotation      = rot2;
      followThrough = ft2;
      timing        = tim2;
      weightTransfer = wt2;
    };

    // ── Weighted overall score (timing + footwork at 1.2x) ────────────────────
    // Multiply all by 10 to keep integer arithmetic, weight 10 = 1.0x, 12 = 1.2x
    let weightedSum = fw2 * 10 + bal2 * 10 + cp2 * 10 + rot2 * 10 + ft2 * 10 + tim2 * 12 + wt2 * 10;
    let totalWeight = 10 + 10 + 10 + 10 + 10 + 12 + 10; // 72
    let overall = Nat.min(100, weightedSum / totalWeight);

    // ── Tips library ──────────────────────────────────────────────────────────
    // Structure: [beginner, intermediate, advanced, professional] arrays
    // Each has 8 stroke-type-specific tips.
    // We pick 4 from the correct skill-level array using derived seeds.

    let tipsServe : [[Text]] = [
      // beginner
      [
        "Keep your toss arm fully extended — drop it too early and you lose height.",
        "Start with your feet shoulder-width apart and sideways to the baseline.",
        "Bend your knees during the trophy pose to load power before driving up.",
        "Keep your elbow high on the backswing — this is your launch pad.",
        "Toss the ball slightly in front of you, not directly overhead.",
        "Make sure your strings face upward at contact, not sideways.",
        "Follow through diagonally across your body after contact.",
        "Practice the toss alone until it lands in the same spot every time.",
      ],
      // intermediate
      [
        "Load your hip rotation earlier during the coil phase to drive more power.",
        "Try to contact the ball at maximum arm extension — don't crunch early.",
        "Pronate your forearm through contact to generate kick and spin.",
        "Your trophy pose should feel like a loaded spring — hold it a beat longer.",
        "Use leg drive to push through the ball, not just arm swing.",
        "Aim for a relaxed grip before contact — tension reduces racket head speed.",
        "Experiment with toss placement: further left adds slice, further right adds kick.",
        "Practice the serve in sections: stance, coil, trophy, drive — then chain them.",
      ],
      // advanced
    [
        "Your leg drive is solid — focus on hip-shoulder separation to add 10-15% more racket speed.",
        "Consider varying your toss by 3-4 inches to disguise slice vs. kick serves.",
        "Add more wrist snap through contact to increase RPM and push the opponent back.",
        "Film your trophy pose — small asymmetries here compound into inconsistency under pressure.",
        "Your elbow height at trophy is good — now focus on staying loose until the last millisecond.",
        "Use your non-toss shoulder as a target pointer — it controls your upper-body rotation axis.",
        "Work on serve+1 patterns: your mechanics are strong enough to predict return zones.",
        "Try to land your follow-through foot near the baseline — it improves court recovery.",
      ],
      // professional
      [
        "Your kinetic chain is textbook — use this under match pressure by developing a pre-serve ritual.",
        "Your contact point is elite. The next level is disguise: same trophy pose for flat, kick, and slice.",
        "Focus on body-weight distribution in the stance — a 60/40 rear split loads the drive more efficiently.",
        "Your wrist snap is strong — channel it into second-serve kick by brushing more aggressively at 7 o'clock.",
        "Your serve mechanics are at tour level — refine placement targeting to the T, body, and wide systematically.",
        "Consider studying opponent return positioning to select optimal serve patterns, not just execute mechanics.",
        "Small efficiency gains: reduce unnecessary motion in your wind-up to preserve energy over long matches.",
        "Your overall serving motion is elite — maintain this biomechanical consistency on second serves too.",
      ],
    ];

    let tipsForehand : [[Text]] = [
      // beginner
      [
        "Make sure your feet are shoulder-width apart as you hit — a wider base means better balance.",
        "Keep your non-dominant arm up during the swing — it balances your body rotation.",
        "Contact the ball in front of your hip, not beside your body.",
        "Finish the swing high above your shoulder — don't stop it at waist level.",
        "Step into the ball with your front foot before swinging.",
        "Keep your elbow up during the backswing so the racket head drops naturally.",
        "Watch the ball all the way onto the strings, not where you want it to go.",
        "Relax your grip between points — tension builds up and slows the swing.",
      ],
      // intermediate
      [
        "Focus on loading your hips earlier in the kinetic chain for more racket head speed.",
        "Try to contact the ball 1-2 inches in front of your lead hip for better extension.",
        "Work on brushing up the back of the ball more steeply to add reliable topspin.",
        "Your backswing loop should feel circular — avoid a flat takeback which limits acceleration.",
        "Practice open-stance forehands on wide balls — it recovers court position faster.",
        "Snap your wrist through the contact zone to generate extra spin without over-swinging.",
        "Use a semi-western grip for more natural topspin on higher-bouncing balls.",
        "Drive through the ball before spinning — contact first, topspin second.",
      ],
      // advanced
      [
        "Your hip rotation is strong — add more shoulder rotation lag to snap the racket head faster.",
        "Consider brushing the ball more steeply on high-bouncing courts to push opponents deeper.",
        "Work on the inside-out forehand to attack the opponent's backhand from the center.",
        "Your contact point is consistent — now vary height and depth to wrong-foot opponents.",
        "Increase your coil on the backswing to build more elastic energy before uncoiling.",
        "Drive your knees upward into the ball for additional leg-driven power.",
        "Vary your swing speed — a slower approach ball doesn't always need a full coil.",
        "Practice the crosscourt/down-the-line decision from the same swing shape.",
      ],
      // professional
      [
        "Your swing path and contact point are elite — maintain this consistency under match pressure.",
        "Your kinetic chain loading is textbook — study the opponent's court position to select direction.",
        "Your topspin generation is high — apply it tactically: heavy cross to set up DTL winners.",
        "At this level, small adjustments in grip pressure through the contact phase can vary spin depth.",
        "Your follow-through is elite — use it as a reset anchor when returning from defensive positions.",
        "Work on blending power and control: your maximum power is accessible, now refine the 75% effort stroke.",
        "Your mechanics are tour-calibre — the next gain comes from tactical pattern development.",
        "Maintain this elite consistency by building a pre-point ritual that resets your biomechanical focus.",
      ],
    ];

    let tipsBackhand : [[Text]] = [
      // beginner
      [
        "Lock your wrist firmly at contact — a floppy wrist leads to most mishits.",
        "Step across with your front foot so your body faces the side fence at contact.",
        "Keep your head still and watch the ball all the way to the strings.",
        "Drive through the ball with both hands — don't let the top hand go passive.",
        "Follow through high above your lead shoulder for more topspin.",
        "Start your backswing early — prepare when the opponent hits, not when the ball reaches you.",
        "Bend your knees to get down to low balls instead of dropping your wrist.",
        "Keep the racket head above your wrist throughout the swing.",
      ],
      // intermediate
      [
        "Use your hips as the engine — rotate them through the swing before your arms.",
        "On two-handed backhand, your top hand should dominate the swing direction.",
        "Work on disguising the down-the-line — same backswing, different hip angle.",
        "Improve your high-ball backhand by stepping in and driving forward, not sideways.",
        "Try to contact 1 inch in front of your lead hip for maximum extension.",
        "Use the slice backhand as a reset — develop it alongside your topspin.",
        "Load your shoulder on the coil — this is where backhand power comes from.",
        "Practice returning wide balls by stepping out with the right foot and using open stance.",
      ],
      // advanced
      [
        "Your shoulder rotation is good — increase coil depth to generate more racket speed.",
        "Work on the backhand down-the-line under pressure — it's your highest-value tactical shot.",
        "Vary spin: heavy topspin vs. flat drive from the same swing shape confuses opponents.",
        "Your two-hander is strong — build the one-handed slice for approach shots and neutralising.",
        "Improve your backhand return: shorten the backswing on fast serves, drive through with legs.",
        "Use your backhand as an offensive weapon from the center — step around to attack.",
        "Practice the crosscourt reset vs. the inside-out drive — both from the same stance.",
        "Your contact point is solid — now load more elastic energy by increasing hip-shoulder separation.",
      ],
      // professional
      [
        "Your backhand mechanics are at tour level — focus on building patterns rather than technique.",
        "Your contact point and follow-through are elite — maintain them on the stretch.",
        "Use your backhand cross as a setup shot to open the inside-out forehand winner.",
        "Your rotation and loading are textbook — study opponent positioning to apply it tactically.",
        "Small wrist adjustments at contact can vary spin depth — experiment in practice sets.",
        "Your elite mechanics transfer well to big-point situations — build a pre-point routine to reinforce this.",
        "Your backhand is tour-ready — the next edge is serving patterns that set up backhand attacks.",
        "Consider using the backhand slice more often as a change-of-pace to disrupt opponent rhythm.",
      ],
    ];

    let tipsVolley : [[Text]] = [
      // beginner
      [
        "Keep your backswing short — punch through the ball, don't swing like a groundstroke.",
        "Split-step just before your opponent contacts the ball.",
        "Move your feet to get in line with the ball rather than reaching for it.",
        "Keep the racket face slightly open at contact for better depth and direction.",
        "Firm up your grip at impact — a loose grip loses direction control.",
        "Keep your elbow in front of your body — don't let it drift behind.",
        "Watch the ball onto the strings — don't look at your target before contact.",
        "Step forward into the volley — don't let the ball come to you.",
      ],
      // intermediate
      [
        "Work on the continental grip — it handles high and low volleys with one grip.",
        "Use a shoulder-turn instead of a backswing to prepare for pace volleys.",
        "Develop the swing volley as a transition weapon on shorter balls.",
        "On low volleys, bend your knees deeply — don't drop your racket head.",
        "Angle your volleys into open court — depth is less important than direction at the net.",
        "Practice the reflex volley: arms up, compact swing, immediate recovery step.",
        "Improve your net approach with a split-step timed to your opponent's contact.",
        "Use the volley to wrong-foot opponents — aim at the body when they are moving.",
      ],
      // advanced
      [
        "Your punch technique is strong — work on disguising angle vs. depth from the same swing.",
        "Develop the drop volley on short high balls — it's a high-value surprise shot.",
        "Use your volley aggressively: step forward and redirect rather than blocking.",
        "Your footwork to the net is solid — work on the split-step micro-timing.",
        "Practice the poach in doubles — your reflex volley is good enough to attack.",
        "Work on the overhead: it's the volley's complement for high balls.",
        "Develop a consistent serve-and-volley pattern on fast surfaces.",
        "Your hand speed is good — use it to volley cross-court winners on wide balls.",
      ],
      // professional
      [
        "Your volley mechanics are elite — use your net position to apply time pressure on opponents.",
        "Your reflex volley is tour-level — consider moving further inside the service box.",
        "At this level, winning volleys come from positioning and anticipation, not just technique.",
        "Study opponent ball-toss direction on passing shots — you can read and poach early.",
        "Your punch and angle technique are elite — vary depth to keep opponents off balance.",
        "Small grip adjustments between low and high volleys add a layer of control at this level.",
        "Your net game is tour-calibre — build serve patterns that feed your strongest volley positions.",
        "Focus on the unit-step timing on wide volleys — your hands are fast enough to redirect anything.",
      ],
    ];

    // ── Select tips for the detected skill level ──────────────────────────────
    let levelIdx : Nat = if (skillBand <= 2) 0 else if (skillBand <= 5) 1 else if (skillBand <= 8) 2 else 3;

    let allTips : [Text] = switch strokeType {
      case (#serve)    { tipsServe[levelIdx] };
      case (#forehand) { tipsForehand[levelIdx] };
      case (#backhand) { tipsBackhand[levelIdx] };
      case (#volley)   { tipsVolley[levelIdx] };
    };

    // Pick 4 tips using derived seeds — each seed picks a different tip, no repeats
    // poolSize is always 8 (4 levels * 8 tips each); use literals to avoid M0155 Nat underflow warnings
    let poolSize : Nat = 8;
    let i0 = s8  % poolSize;
    let i1 = (s9  % 7 + i0 + 1) % poolSize;
    let i2 = (s10 % 6 + i1 + 1) % poolSize;
    let i3 = (s11 % 5 + i2 + 1) % poolSize;

    let selectedTips : [Text] = [allTips[i0], allTips[i1], allTips[i2], allTips[i3]];

    (scores, overall, selectedTips);
  };

  public func submitAnalysis(
    analyses : List.List<AnalysisTypes.StrokeAnalysis>,
    state : { var nextId : Nat },
    caller : Principal,
    request : AnalysisTypes.SubmitAnalysisRequest,
  ) : Nat {
    let id = state.nextId;
    state.nextId += 1;
    let now = Time.now();
    let (scores, overall, tips) = simulateAiAnalysis(request.strokeType, now);
    let entry : AnalysisTypes.StrokeAnalysis = {
      id;
      playerId     = caller;
      strokeType   = request.strokeType;
      videoBlob    = request.videoBlob;
      scores       = ?scores;
      overallScore = ?overall;
      improvementTips = tips;
      createdAt    = now;
      status       = #complete;
    };
    analyses.add(entry);
    id;
  };

  public func getAnalysis(
    analyses : List.List<AnalysisTypes.StrokeAnalysis>,
    id : CommonTypes.AnalysisId,
  ) : ?AnalysisTypes.StrokeAnalysis {
    analyses.find(func(a) { a.id == id });
  };

  public func listAnalysesByPlayer(
    analyses : List.List<AnalysisTypes.StrokeAnalysis>,
    caller : Principal,
    strokeTypeFilter : ?AnalysisTypes.StrokeType,
  ) : [AnalysisTypes.StrokeAnalysis] {
    let filtered = analyses.filter(func(a) {
      Principal.equal(a.playerId, caller) and
      (switch strokeTypeFilter {
        case null true;
        case (?st) (a.strokeType == st);
      })
    });
    // Reverse so newest analyses appear first
    filtered.reverse().toArray();
  };

  public func updateAnalysisResult(
    analyses : List.List<AnalysisTypes.StrokeAnalysis>,
    id : CommonTypes.AnalysisId,
    scores : AnalysisTypes.MetricScores,
    overallScore : Nat,
    tips : [Text],
    status : AnalysisTypes.AnalysisStatus,
  ) : () {
    analyses.mapInPlace(func(a) {
      if (a.id == id) {
        { a with scores = ?scores; overallScore = ?overallScore; improvementTips = tips; status }
      } else { a };
    });
  };

  public func getPlayerStats(
    analyses : List.List<AnalysisTypes.StrokeAnalysis>,
    caller : Principal,
  ) : AnalysisTypes.PlayerStats {
    let myAnalyses = analyses.filter(func(a) { Principal.equal(a.playerId, caller) });
    let total = myAnalyses.size();

    // Build set of unique calendar days (nanoseconds / 86_400_000_000_000)
    let nanosPerDay : Int = 86_400_000_000_000;
    let daySet = Set.empty<Int>();
    myAnalyses.forEach(func(a) {
      let day = a.createdAt / nanosPerDay;
      daySet.add(day);
    });

    // Walk backwards from today counting consecutive days
    let today = Time.now() / nanosPerDay;
    var streak = 0;
    var d = today;
    label streakLoop loop {
      if (daySet.contains(d)) {
        streak += 1;
        d -= 1;
      } else {
        break streakLoop;
      };
    };

    // Best overall score per stroke type
    let strokeTypes : [AnalysisTypes.StrokeType] = [#serve, #forehand, #backhand, #volley];
    let bestScorePerStrokeType = strokeTypes.filterMap(func(st) {
      let best = myAnalyses.foldLeft(
        0,
        func(acc, a) {
          if (a.strokeType == st) {
            switch (a.overallScore) {
              case (?s) if (s > acc) s else acc;
              case null acc;
            };
          } else { acc };
        },
      );
      if (best > 0) { ?{ strokeType = st; bestScore = best } } else { null };
    });

    { currentStreakDays = streak; totalAnalysesCount = total; bestScorePerStrokeType };
  };
};

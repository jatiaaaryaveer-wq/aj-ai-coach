import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Coaching Tips Pool ──────────────────────────────────────────────────────

const TIPS: Record<string, string[]> = {
  "Pre-Match Warmup": [
    "Start your dynamic warmup with high knees and lateral shuffles — prime your fast-twitch fibers before a single ball is hit.",
    "Shadow swing your serve three times at full speed. Your nervous system needs to rehearse the pattern before match conditions.",
    "Check your grip pressure — aim for a 4 out of 10. Death-gripping the racket kills feel and speed on every shot.",
    "Visualize your first three service games. See the ball toss, feel the trophy position, hear the contact. Commit to that image.",
    "Establish your pre-point routine right now — bounce, breathe, toss. Ritual creates calm under pressure.",
    "Warm your wrist with slow figure-eight racket swirls. Your contact point precision depends on wrist mobility.",
    "Activate your glutes with 10 lateral band walks. Every explosive first step comes from your posterior chain.",
    "Review your opponent in your mind — where do they stand to return? Plan your first serve targets now, not mid-game.",
    "Breathe in for 4, hold for 4, out for 6. Activate your parasympathetic system so adrenaline sharpens you instead of tightening you.",
    "Work through your split step timing. Land just as the opponent contacts the ball — half a beat early kills your reaction.",
    "Simulate a long rally in your shadow swings — alternate forehand and backhand, recover to center after each.",
    "Check your string tension against the weather. Humid conditions add 5–7% more control; adjust your swing speed accordingly.",
    "Roll your ankles and rotate your hips — your movement quality in game 1 predicts your movement in the final set.",
    "Set your tactical game plan: identify two patterns you'll use on crucial points and rehearse them right now.",
    "Mentally rehearse your most reliable second serve. Own that delivery — it's your foundation on pressure points.",
    "Lock in your ready position — racket centered, weight on balls of feet, knees soft. This is your reset after every single point.",
    "Deep lunge your split to prime your adductors. Wide sliding steps in clay require fully activated groin muscles.",
    "Rehearse your toss placement three times without hitting. A consistent toss is the single biggest lever on serve reliability.",
    "Think about your two weakest shots. Decide right now how you'll protect them tactically in the first set.",
    "Shake out your shoulders — tension there bleeds into every overhead and first serve. You play relaxed or you don't play your best.",
    "Your hydration window is now. Sip 300ml of water in the next 10 minutes. Dehydration at 2% impairs decision-making by 20%.",
  ],
  "Between Points": [
    "Reset your racket strings. This 3-second act forces a micro-pause and signals your brain that the last point is finished.",
    "Walk to the baseline with purpose, not emotion. How you carry your body is how you carry your confidence.",
    "Take one slow exhale through your mouth. Drop your shoulders. Release the last point completely before the next begins.",
    "Check your court position — are you standing inside the baseline? Step back one meter on second serve returns.",
    "Your opponent is reading your body language. Stand tall, roll your shoulders back, and let them see composure.",
    "On the next point, commit early to your first shot selection. Hesitation mid-rally costs you momentum.",
    "You have 20 seconds. Use 10 for recovery, 10 for planning. Don't think about the score — think about the next ball.",
    "Identify where the last unforced error came from. Was it grip, footwork, or contact point? Correct one thing, not everything.",
    "Trust your first instinct on the next shot. Over-thinking in a rally delays your swing path and costs you pace.",
    "If you're ahead, stay aggressive. If you're behind, increase your first-ball depth — push them further back.",
    "Bounce on your toes twice. Remind your legs they're active. Static legs create late footwork on the next point.",
    "Target the next serve to their weaker wing. You've seen enough points — use that information now.",
    "If the last point was a double fault, shorten your swing on the next second serve — prioritize placement over power.",
    "On the next return, watch the ball leave the opponent's toss hand. Your eyes and feet need to start before the ball does.",
    "Control the pace of play. If you're in flow, serve quickly. If you need reset, bounce the ball slowly — you own this rhythm.",
    "Check the wind direction right now. Adjust your serve toss forward 4 inches if the wind is behind you.",
    "Your shot selection on break points is too conservative. Play your normal game — not a safer, slower version of it.",
    "The net is your friend on big points. Close in after a deep cross-court and volley at 70% — placement beats power.",
    "Notice where your opponent is standing to receive. If they're cheating to the forehand, slide the next serve out wide.",
    "Stay low between serves. Upright posture while waiting signals passive tennis — athletic stance signals intent.",
    "One tactical thought only. Too many adjustments at once fragment your focus. Pick one key and execute it fully.",
    "This next point could be a turning point. Serve with full confidence and full commitment — hold nothing back.",
  ],
  "Post-Match Review": [
    "Your first-serve percentage today was the foundation of your consistency. Track it match by match — you'll see a direct correlation to your win rate.",
    "Review the three key turning points in the match. What happened tactically at each? Identifying these patterns accelerates your improvement.",
    "Your unforced error count reflects your decision-making under pressure. Were they caused by over-hitting, poor footwork, or late racket prep?",
    "Break down your winners by shot type. Your best weapon in today's match needs to become a weapon in every match.",
    "Recovery nutrition window is now — carbohydrates and protein within 45 minutes. Your muscle repair starts now, not at dinner.",
    "Replay the point you're most proud of in your mind. Understand exactly what you did technically and tactically — reproduce that.",
    "Your movement in the third set compared to the first tells you about your aerobic base. Build your conditioning around that gap.",
    "Write down one tactical adjustment you discovered today. Not a resolution — a specific micro-correction you'll use next time.",
    "Assess your second serve under pressure. Was it a weapon or a liability? In elite tennis, the second serve wins matches.",
    "Consider your emotional baseline through the match. When did tension enter your game? That threshold is your next mental training target.",
    "Your return of serve position relative to your wins in return games tells the full tactical story of this match.",
    "The volleys you missed today — were you approaching at the right pace? Slow approach shots give opponents time to pass you.",
    "Think about your net cord luck today, both ways. Remove variance from your analysis and look only at controlled execution.",
    "Your crosscourt forehand depth consistency determines how many short balls you create. Every short ball is a break point risk.",
    "Review your tiebreak performance specifically. Tiebreaks have their own psychological rhythm — your first serve in tiebreaks is critical.",
    "How was your split-step timing late in the match? Fatigue shows first in your feet, not your arm.",
    "Your ability to change tactics mid-match is a skill. Did you recognize when your game plan wasn't working and adapt?",
    "Shoulder and elbow flexibility after long matches deteriorates. Do your post-match stretching for 15 minutes — non-negotiable.",
    "Evaluate your ball toss consistency through the match. Serve variation in toss height costs you 10–15% of your power ceiling.",
    "Great performance or tough loss — both are data. Your job is to extract the information and bring it to your next practice.",
    "Sleep tonight is when your tactical memory consolidates. Review three key patterns in your mind before you sleep.",
  ],
};

const MODES = [
  "Pre-Match Warmup",
  "Between Points",
  "Post-Match Review",
] as const;
type Mode = (typeof MODES)[number];

const MODE_META: Record<
  Mode,
  { icon: string; color: string; interval: number; description: string }
> = {
  "Pre-Match Warmup": {
    icon: "🔥",
    color: "oklch(68% 0.15 70)",
    interval: 30,
    description: "Mental & physical prep cues before your match",
  },
  "Between Points": {
    icon: "⚡",
    color: "oklch(78% 0.17 150)",
    interval: 25,
    description: "Tactical adjustments delivered every 25 seconds",
  },
  "Post-Match Review": {
    icon: "🎯",
    color: "oklch(72% 0.16 260)",
    interval: 20,
    description: "Deep analysis and improvement insights",
  },
};

// ─── Waveform Component ───────────────────────────────────────────────────────

function VoiceWaveform({ active, color }: { active: boolean; color: string }) {
  const bars = [
    3, 5, 8, 12, 16, 20, 16, 12, 8, 5, 3, 5, 8, 14, 20, 14, 8, 5, 3,
  ];
  return (
    <div className="flex items-center gap-[3px] h-12">
      {bars.map((baseH, i) => (
        <motion.div
          key={`bar-${i}-${baseH}`}
          className="w-[3px] rounded-full"
          style={{ background: color, opacity: active ? 1 : 0.25 }}
          animate={
            active
              ? {
                  height: [
                    `${baseH}px`,
                    `${Math.min(baseH * 2.8, 48)}px`,
                    `${baseH * 0.6}px`,
                    `${Math.min(baseH * 2.2, 40)}px`,
                    `${baseH}px`,
                  ],
                }
              : { height: `${baseH * 0.5}px` }
          }
          transition={{
            duration: active ? 1.2 + (i % 5) * 0.15 : 0.4,
            repeat: active ? Number.POSITIVE_INFINITY : 0,
            ease: "easeInOut",
            delay: i * 0.06,
          }}
        />
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AIVoiceCoachPage() {
  const [mode, setMode] = useState<Mode>("Between Points");
  const [speaking, setSpeaking] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [sessionLog, setSessionLog] = useState<
    { tip: string; mode: Mode; timestamp: string }[]
  >([]);
  const [showSettings, setShowSettings] = useState(false);
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [supported, setSupported] = useState(true);
  const [tipShown, setTipShown] = useState(false);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check browser support
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
        const preferred = voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            (v.name.includes("Google") ||
              v.name.includes("Premium") ||
              v.name.includes("Enhanced")),
        );
        setSelectedVoice(preferred?.name ?? voices[0]?.name ?? "");
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (utteranceRef.current) window.speechSynthesis?.cancel();
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, []);

  const tips = TIPS[mode];
  const currentTip = tips[currentTipIndex % tips.length];
  const meta = MODE_META[mode];

  const speakTip = useCallback(
    (tip: string) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(tip);
      utterance.rate = rate;
      utterance.pitch = pitch;
      if (selectedVoice) {
        const voice = availableVoices.find((v) => v.name === selectedVoice);
        if (voice) utterance.voice = voice;
      }
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setTipShown(true);
      setSessionLog((prev) => [
        {
          tip,
          mode,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev.slice(0, 19),
      ]);
    },
    [supported, rate, pitch, selectedVoice, availableVoices, mode],
  );

  const playNext = useCallback(() => {
    const nextIndex = (currentTipIndex + 1) % tips.length;
    setCurrentTipIndex(nextIndex);
    speakTip(tips[nextIndex]);
  }, [currentTipIndex, tips, speakTip]);

  const playCurrent = useCallback(() => {
    speakTip(currentTip);
  }, [currentTip, speakTip]);

  const pauseSpeech = useCallback(() => {
    if (!supported) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [supported]);

  // Auto-advance timer
  useEffect(() => {
    if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    if (autoAdvance) {
      autoTimerRef.current = setInterval(() => {
        setCurrentTipIndex((prev) => {
          const next = (prev + 1) % tips.length;
          speakTip(tips[next]);
          return next;
        });
      }, meta.interval * 1000);
    }
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [autoAdvance, meta.interval, tips, speakTip]);

  const handleModeChange = (newMode: Mode) => {
    pauseSpeech();
    setAutoAdvance(false);
    setMode(newMode);
    setCurrentTipIndex(0);
    setTipShown(false);
  };

  const resetSession = () => {
    pauseSpeech();
    setAutoAdvance(false);
    setCurrentTipIndex(0);
    setTipShown(false);
    setSessionLog([]);
  };

  return (
    <Layout>
      <div className="px-5 py-6 space-y-6 pb-16">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link to="/profile">
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 rounded-xl"
              data-ocid="voice-coach.back_button"
            >
              <ArrowLeft size={18} />
            </Button>
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground tracking-tight">
              AI Voice Coach
            </h1>
            <p className="text-xs text-muted-foreground">
              Audio cues between points
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!supported && (
              <Badge
                className="text-[10px] font-bold"
                style={{
                  background: "oklch(65% 0.2 25 / 0.15)",
                  color: "oklch(65% 0.2 25)",
                  border: "1px solid oklch(65% 0.2 25 / 0.3)",
                }}
              >
                TEXT ONLY
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 rounded-xl"
              onClick={() => setShowSettings((s) => !s)}
              data-ocid="voice-coach.settings_button"
            >
              <Settings2 size={16} />
            </Button>
          </div>
        </div>

        {/* Mode Selector */}
        <div
          className="grid grid-cols-3 gap-2"
          data-ocid="voice-coach.mode_selector"
        >
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => handleModeChange(m)}
              data-ocid="voice-coach.mode.tab"
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-200 border"
              style={{
                background:
                  mode === m
                    ? `${MODE_META[m].color.replace(")", " / 0.12)")}`
                    : "oklch(0.15 0.01 260)",
                borderColor:
                  mode === m
                    ? `${MODE_META[m].color.replace(")", " / 0.5)")}`
                    : "oklch(0.22 0.01 260)",
              }}
            >
              <span className="text-lg">{MODE_META[m].icon}</span>
              <span
                className="text-[10px] font-display font-bold leading-tight text-center"
                style={{
                  color:
                    mode === m ? MODE_META[m].color : "oklch(0.55 0.005 260)",
                }}
              >
                {m.split(" ").map((w) => (
                  <span key={w} className="block">
                    {w}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
            >
              <Card
                className="p-4 space-y-4 overflow-hidden"
                style={{
                  background: "oklch(0.16 0.01 260)",
                  border: "1px solid oklch(0.24 0.01 260)",
                }}
                data-ocid="voice-coach.settings_panel"
              >
                <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-wider">
                  Voice Settings
                </p>

                {/* Speed */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-foreground">Speed</span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: meta.color }}
                    >
                      {rate.toFixed(1)}x
                    </span>
                  </div>
                  <Slider
                    min={0.8}
                    max={1.2}
                    step={0.1}
                    value={[rate]}
                    onValueChange={([v]) => setRate(v)}
                    data-ocid="voice-coach.speed_slider"
                  />
                </div>

                {/* Pitch */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs text-foreground">Pitch</span>
                    <span
                      className="text-xs font-mono"
                      style={{ color: meta.color }}
                    >
                      {pitch.toFixed(1)}
                    </span>
                  </div>
                  <Slider
                    min={0.8}
                    max={1.2}
                    step={0.1}
                    value={[pitch]}
                    onValueChange={([v]) => setPitch(v)}
                    data-ocid="voice-coach.pitch_slider"
                  />
                </div>

                {/* Voice selector */}
                {availableVoices.length > 1 && (
                  <div className="space-y-2">
                    <span className="text-xs text-foreground">Voice</span>
                    <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto">
                      {availableVoices
                        .filter((v) => v.lang.startsWith("en"))
                        .slice(0, 8)
                        .map((v) => (
                          <button
                            key={v.name}
                            type="button"
                            onClick={() => setSelectedVoice(v.name)}
                            data-ocid="voice-coach.voice_option"
                            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all"
                            style={{
                              background:
                                selectedVoice === v.name
                                  ? `${meta.color.replace(")", " / 0.12)")}`
                                  : "oklch(0.18 0.01 260)",
                              color:
                                selectedVoice === v.name
                                  ? meta.color
                                  : "oklch(0.7 0.005 260)",
                              border:
                                selectedVoice === v.name
                                  ? `1px solid ${meta.color.replace(")", " / 0.4)")}`
                                  : "1px solid transparent",
                            }}
                          >
                            <span>
                              {v.name.split(" ").slice(0, 3).join(" ")}
                            </span>
                            {selectedVoice === v.name && (
                              <CheckCircle2 size={12} />
                            )}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Stage */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-2xl p-6 space-y-5"
          style={{
            background:
              "linear-gradient(135deg, oklch(18% 0.04 260), oklch(14% 0.02 260))",
            border: `1px solid ${meta.color.replace(")", " / 0.25)")}`,
            minHeight: "280px",
          }}
          data-ocid="voice-coach.stage"
        >
          {/* Glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `radial-gradient(ellipse at 50% 0%, ${meta.color.replace(")", " / 0.1)")}, transparent 65%)`,
            }}
          />

          <div className="relative z-10 space-y-5">
            {/* Mode label */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">{meta.icon}</span>
                <span
                  className="text-xs font-display font-bold uppercase tracking-wider"
                  style={{ color: meta.color }}
                >
                  {mode}
                </span>
              </div>
              {speaking && (
                <div className="flex items-center gap-1.5">
                  <motion.div
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{
                      duration: 1.2,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: meta.color }}
                  />
                  <span
                    className="text-[10px] font-display font-bold"
                    style={{ color: meta.color }}
                  >
                    SPEAKING
                  </span>
                </div>
              )}
            </div>

            {/* Waveform */}
            <div className="flex justify-center py-2">
              <VoiceWaveform active={speaking} color={meta.color} />
            </div>

            {/* Current tip */}
            <AnimatePresence mode="wait">
              {tipShown ? (
                <motion.div
                  key={currentTipIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <p
                    className="text-foreground text-sm leading-relaxed font-body text-center"
                    style={{ textShadow: "0 1px 8px oklch(0 0 0 / 0.5)" }}
                  >
                    &ldquo;{currentTip}&rdquo;
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-2"
                >
                  <p className="text-muted-foreground text-sm">
                    Press play to hear your first coaching cue
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 pt-2">
              {/* Reset */}
              <Button
                variant="ghost"
                size="icon"
                className="w-9 h-9 rounded-xl"
                onClick={resetSession}
                data-ocid="voice-coach.reset_button"
              >
                <RotateCcw size={15} />
              </Button>

              {/* Play / Pause */}
              {speaking ? (
                <button
                  type="button"
                  onClick={pauseSpeech}
                  data-ocid="voice-coach.pause_button"
                  className="w-14 h-14 rounded-full flex items-center justify-center transition-transform active:scale-95"
                  style={{
                    background: meta.color,
                    boxShadow: `0 0 24px ${meta.color.replace(")", " / 0.4)")}, 0 4px 12px oklch(0 0 0 / 0.4)`,
                  }}
                >
                  <Pause size={22} style={{ color: "oklch(0.12 0 0)" }} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={playCurrent}
                  data-ocid="voice-coach.play_button"
                  className="w-14 h-14 rounded-full flex items-center justify-center transition-transform active:scale-95"
                  style={{
                    background: meta.color,
                    boxShadow: `0 0 24px ${meta.color.replace(")", " / 0.4)")}, 0 4px 12px oklch(0 0 0 / 0.4)`,
                  }}
                >
                  {supported ? (
                    <Play size={22} style={{ color: "oklch(0.12 0 0)" }} />
                  ) : (
                    <VolumeX size={22} style={{ color: "oklch(0.12 0 0)" }} />
                  )}
                </button>
              )}

              {/* Skip */}
              <Button
                variant="ghost"
                size="icon"
                className="w-9 h-9 rounded-xl"
                onClick={playNext}
                data-ocid="voice-coach.skip_button"
              >
                <SkipForward size={15} />
              </Button>
            </div>

            {/* Auto-advance toggle */}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setAutoAdvance((a) => !a)}
                data-ocid="voice-coach.auto_advance_toggle"
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-display font-bold transition-all duration-200 border"
                style={{
                  background: autoAdvance
                    ? `${meta.color.replace(")", " / 0.15)")}`
                    : "transparent",
                  borderColor: autoAdvance
                    ? `${meta.color.replace(")", " / 0.5)")}`
                    : "oklch(0.28 0.01 260)",
                  color: autoAdvance ? meta.color : "oklch(0.5 0.005 260)",
                }}
              >
                {autoAdvance ? <Volume2 size={12} /> : <MicOff size={12} />}
                AUTO every {meta.interval}s
              </button>
            </div>
          </div>
        </motion.div>

        {/* Tip counter */}
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">
            Tip {(currentTipIndex % tips.length) + 1} of {tips.length}
          </span>
          <div className="flex gap-1">
            {tips.slice(0, Math.min(tips.length, 8)).map((tip, i) => (
              <button
                key={`tip-dot-${tip.substring(0, 12)}-${i}`}
                type="button"
                onClick={() => {
                  setCurrentTipIndex(i);
                  setTipShown(true);
                }}
                data-ocid={`voice-coach.tip_dot.${i + 1}`}
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{
                  background:
                    currentTipIndex % tips.length === i
                      ? meta.color
                      : "oklch(0.3 0.01 260)",
                }}
              />
            ))}
            {tips.length > 8 && (
              <span className="text-[10px] text-muted-foreground ml-1">
                +{tips.length - 8}
              </span>
            )}
          </div>
        </div>

        {/* Session Log */}
        {sessionLog.length > 0 && (
          <section className="space-y-3" data-ocid="voice-coach.session_log">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">
                Session Log
              </h3>
              <Badge
                className="text-[10px] font-bold"
                style={{
                  background: "oklch(68% 0.15 70 / 0.1)",
                  color: "oklch(68% 0.15 70)",
                  border: "1px solid oklch(68% 0.15 70 / 0.25)",
                }}
              >
                {sessionLog.length} delivered
              </Badge>
            </div>
            <div className="space-y-2">
              {sessionLog.map((entry, i) => (
                <motion.div
                  key={`${entry.timestamp}-${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i === 0 ? 0 : 0 }}
                  data-ocid={`voice-coach.log_item.${i + 1}`}
                >
                  <Card
                    className="p-3 space-y-1"
                    style={{
                      background: "oklch(0.15 0.01 260)",
                      border: "1px solid oklch(0.22 0.01 260)",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] font-display font-bold"
                        style={{ color: MODE_META[entry.mode].color }}
                      >
                        {MODE_META[entry.mode].icon} {entry.mode}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-foreground leading-relaxed line-clamp-2">
                      {entry.tip}
                    </p>
                    <div className="flex items-center gap-1">
                      <CheckCircle2
                        size={10}
                        className="text-muted-foreground"
                      />
                      <span className="text-[10px] text-muted-foreground">
                        Delivered
                      </span>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Empty session log */}
        {sessionLog.length === 0 && (
          <div
            className="flex flex-col items-center gap-2 py-6 text-center"
            data-ocid="voice-coach.empty_state"
          >
            <Mic size={24} className="text-muted-foreground opacity-40" />
            <p className="text-xs text-muted-foreground">
              Your session cues will appear here
            </p>
          </div>
        )}

        {/* Tips Preview — visible tips from current mode */}
        <section className="space-y-3" data-ocid="voice-coach.upcoming_tips">
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">
              Up Next
            </h3>
            <ChevronRight size={12} className="text-muted-foreground" />
          </div>
          <div className="space-y-2">
            {tips
              .slice(
                (currentTipIndex + 1) % tips.length,
                ((currentTipIndex + 1) % tips.length) + 3,
              )
              .map((tip, i) => (
                <Card
                  key={`upcoming-tip-${tip.substring(0, 12)}-${i}`}
                  className="p-3 flex items-start gap-3"
                  style={{
                    background: "oklch(0.14 0.01 260)",
                    border: "1px solid oklch(0.20 0.01 260)",
                    opacity: 0.6 - i * 0.15,
                  }}
                  data-ocid={`voice-coach.upcoming.${i + 1}`}
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black flex-shrink-0 mt-0.5"
                    style={{
                      background: `${meta.color.replace(")", " / 0.12)")}`,
                      color: meta.color,
                    }}
                  >
                    {i + 2}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {tip}
                  </p>
                </Card>
              ))}
          </div>
        </section>

        {/* No support fallback message */}
        {!supported && (
          <Card
            className="p-4 flex items-start gap-3"
            style={{
              background: "oklch(65% 0.2 25 / 0.08)",
              border: "1px solid oklch(65% 0.2 25 / 0.25)",
            }}
            data-ocid="voice-coach.no_support_notice"
          >
            <VolumeX
              size={16}
              style={{ color: "oklch(65% 0.2 25)" }}
              className="flex-shrink-0 mt-0.5"
            />
            <div>
              <p
                className="text-xs font-bold"
                style={{ color: "oklch(65% 0.2 25)" }}
              >
                Voice not available in this browser
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Coaching tips are displayed as text. Try Chrome or Safari for
                full audio coaching.
              </p>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}

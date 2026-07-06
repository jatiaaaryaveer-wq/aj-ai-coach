import { AgeGroup, SkillLevel } from "@/backend";
import { Layout } from "@/components/Layout";
import { GoldButton } from "@/components/shared/GoldButton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCallerPlayerProfile,
  useMyPlayerStats,
  useSaveCallerPlayerProfile,
} from "@/hooks/useBackend";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronRight,
  Flame,
  Lock,
  LogOut,
  Save,
  Sparkles,
  Trophy,
  User,
  Video,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// ── Candid variant helpers ────────────────────────────────────────────────────
const AGE_GROUP_OPTIONS: { label: string; value: AgeGroup }[] = [
  { label: "U10", value: AgeGroup.u10 },
  { label: "U12", value: AgeGroup.u12 },
  { label: "U14", value: AgeGroup.u14 },
  { label: "U16", value: AgeGroup.u16 },
  { label: "U18", value: AgeGroup.u18 },
  { label: "Adult", value: AgeGroup.adult },
];

const SKILL_LEVEL_OPTIONS: { label: string; value: SkillLevel }[] = [
  { label: "Beginner", value: SkillLevel.beginner },
  { label: "Intermediate", value: SkillLevel.intermediate },
  { label: "Advanced", value: SkillLevel.advanced },
  { label: "Professional", value: SkillLevel.professional },
];

// ── Future features ───────────────────────────────────────────────────────────
// ── Feature definitions ──────────────────────────────────────────────────────
const LIVE_FEATURES: {
  icon: string;
  title: string;
  desc: string;
  route: string;
}[] = [
  {
    icon: "📡",
    title: "Live Match Analysis",
    desc: "Real-time AI feedback during your match",
    route: "/live-match",
  },
  {
    icon: "🎯",
    title: "Serve Speed Detection",
    desc: "Measure ball speed from video frame data",
    route: "/serve-speed",
  },
  {
    icon: "🎙️",
    title: "AI Voice Coach",
    desc: "Audio cues between points in real-time",
    route: "/voice-coach",
  },
];

const COMING_SOON_FEATURES = [
  {
    icon: "⌚",
    title: "Smartwatch Integration",
    desc: "Track heart rate & swing metrics on wrist",
  },
  {
    icon: "🥽",
    title: "AR Training Mode",
    desc: "Overlay technique guides through AR lens",
  },
];

// ── Sign-in screen ────────────────────────────────────────────────────────────
function SignInScreen() {
  const { login } = useInternetIdentity();
  return (
    <Layout>
      <div
        className="min-h-[calc(100dvh-80px)] flex flex-col items-center justify-center px-6"
        data-ocid="profile.signin_screen"
      >
        {/* Glow orb */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative mb-8"
        >
          <div
            className="w-28 h-28 rounded-full flex items-center justify-center"
            style={{
              background:
                "radial-gradient(circle at 40% 35%, oklch(68% 0.15 70 / 0.25), oklch(12% 0 0 / 0.8))",
              border: "2px solid oklch(68% 0.15 70 / 0.4)",
              boxShadow: "0 0 40px oklch(68% 0.15 70 / 0.25)",
            }}
          >
            <User size={44} style={{ color: "oklch(68% 0.15 70)" }} />
          </div>
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{
              duration: 2.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute inset-0 rounded-full"
            style={{
              border: "1px solid oklch(68% 0.15 70 / 0.2)",
              pointerEvents: "none",
            }}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="text-center mb-8"
        >
          <h1 className="font-display text-3xl font-black text-foreground mb-2">
            Your Profile
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
            Sign in with Internet Identity to access your profile, track
            progress, and save your training data.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full max-w-xs"
        >
          <GoldButton
            size="md"
            fullWidth
            onClick={() => login()}
            data-ocid="profile.signin_button"
          >
            Sign in with Internet Identity
          </GoldButton>
        </motion.div>

        {/* Cinematic tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="text-xs text-muted-foreground mt-8 tracking-widest uppercase"
        >
          Secure · Decentralised · Yours
        </motion.p>
      </div>
    </Layout>
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────────
function ProfileAvatar({ name }: { name: string }) {
  const initials = name
    ? name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="w-20 h-20 rounded-full flex items-center justify-center font-display font-black text-2xl flex-shrink-0"
      style={{
        background:
          "radial-gradient(circle at 40% 35%, oklch(68% 0.15 70 / 0.35), oklch(12% 0 0 / 0.9))",
        border: "2px solid oklch(68% 0.15 70 / 0.5)",
        boxShadow: "0 0 20px oklch(68% 0.15 70 / 0.2)",
        color: "oklch(68% 0.15 70)",
      }}
      data-ocid="profile.avatar"
    >
      {initials}
    </motion.div>
  );
}

// ── Main profile page ─────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { loginStatus, clear } = useInternetIdentity();
  const isAuthenticated =
    loginStatus !== "initializing" &&
    loginStatus !== "idle" &&
    loginStatus !== "logging-in";

  const { data: profileData, isLoading: profileLoading } =
    useCallerPlayerProfile();
  const { data: stats } = useMyPlayerStats();
  const saveProfile = useSaveCallerPlayerProfile();

  const existingProfile = Array.isArray(profileData)
    ? (profileData[0] ?? null)
    : (profileData ?? null);

  const [name, setName] = useState("");
  const [ageGroupVal, setAgeGroupVal] = useState<AgeGroup>(AgeGroup.adult);
  const [skillLevelVal, setSkillLevelVal] = useState<SkillLevel>(
    SkillLevel.beginner,
  );

  useEffect(() => {
    if (existingProfile) {
      setName(existingProfile.name ?? "");
      setAgeGroupVal(existingProfile.ageGroup);
      setSkillLevelVal(existingProfile.skillLevel);
    }
  }, [existingProfile]);

  if (!isAuthenticated) return <SignInScreen />;

  const handleSave = () => {
    const joinDate =
      existingProfile?.joinDate ?? BigInt(Date.now() * 1_000_000);
    saveProfile.mutate(
      {
        name: name.trim(),
        ageGroup: ageGroupVal,
        skillLevel: skillLevelVal,
        joinDate,
      },
      {
        onSuccess: () =>
          toast.success("Profile saved!", {
            description: "Your training profile is up to date.",
          }),
        onError: () =>
          toast.error("Save failed", {
            description: "Please try again.",
          }),
      },
    );
  };

  const joinDateMs = existingProfile?.joinDate
    ? Number(existingProfile.joinDate / 1_000_000n)
    : null;
  const joinDateStr = joinDateMs
    ? new Date(joinDateMs).toLocaleDateString("en-GB", {
        month: "short",
        year: "numeric",
      })
    : "\u2014";

  return (
    <Layout>
      {/* Academy Branding Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-5"
        style={{
          background:
            "linear-gradient(135deg, oklch(14% 0.03 70 / 0.95) 0%, oklch(12% 0.01 260 / 0.98) 100%)",
          border: "1.5px solid oklch(68% 0.15 70 / 0.45)",
          boxShadow: "0 0 20px oklch(68% 0.15 70 / 0.1)",
        }}
        data-ocid="profile.academy_banner"
      >
        <img
          src="/assets/images/aj-academy-logo.jpg"
          alt="AJ Tennis Academy"
          className="h-12 w-auto object-contain rounded-lg flex-shrink-0"
        />
        <div className="min-w-0">
          <p
            className="font-display font-black text-sm leading-tight tracking-tight"
            style={{ color: "oklch(68% 0.15 70)" }}
          >
            AJ Tennis Academy
          </p>
          <p
            className="text-[10px] font-bold tracking-widest uppercase mt-0.5"
            style={{ color: "oklch(68% 0.15 70 / 0.65)" }}
          >
            LEARN · TRAIN · COMPETE
          </p>
        </div>
      </motion.div>
      <div className="px-5 pt-6 pb-10" data-ocid="profile.page">
        {/* \u2500\u2500 Avatar + name header \u2500\u2500 */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center gap-4 mb-6"
        >
          <ProfileAvatar name={name} />
          <div className="min-w-0">
            <h1 className="font-display text-xl font-black text-foreground truncate">
              {name || "Set your name"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {AGE_GROUP_OPTIONS.find((o) => o.value === ageGroupVal)?.label ??
                "Adult"}{" "}
              \u00b7{" "}
              {SKILL_LEVEL_OPTIONS.find((o) => o.value === skillLevelVal)
                ?.label ?? "Beginner"}
            </p>
            {Number(stats?.currentStreakDays ?? 0) > 0 && (
              <div className="flex items-center gap-1 mt-1">
                <Flame size={12} style={{ color: "oklch(72% 0.18 25)" }} />
                <span
                  className="text-xs font-bold"
                  style={{ color: "oklch(72% 0.18 25)" }}
                >
                  {Number(stats?.currentStreakDays ?? 0)} day streak
                </span>
              </div>
            )}
          </div>
        </motion.div>

        {/* \u2500\u2500 Record CTA \u2500\u2500 */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mb-6"
        >
          <Link to="/camera-record" data-ocid="profile.record_cta_button">
            <div
              className="relative overflow-hidden rounded-2xl p-4 flex items-center gap-4 group transition-all duration-300"
              style={{
                background:
                  "linear-gradient(135deg, oklch(22% 0.04 70 / 0.9) 0%, oklch(15% 0.01 260 / 0.95) 100%)",
                border: "1.5px solid oklch(68% 0.15 70 / 0.55)",
                boxShadow:
                  "0 0 24px oklch(68% 0.15 70 / 0.15), inset 0 1px 0 oklch(68% 0.15 70 / 0.15)",
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.15, 0.3, 0.15] }}
                transition={{
                  duration: 3,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-16 h-16 rounded-full pointer-events-none"
                style={{ background: "oklch(68% 0.15 70 / 0.12)" }}
              />
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 relative"
                style={{
                  background: "oklch(68% 0.15 70 / 0.2)",
                  border: "2px solid oklch(68% 0.15 70 / 0.6)",
                }}
              >
                <Video size={20} style={{ color: "oklch(68% 0.15 70)" }} />
                <span
                  className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background"
                  style={{ background: "oklch(62% 0.22 25)" }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className="font-display font-black text-base leading-tight"
                  style={{ color: "oklch(68% 0.15 70)" }}
                >
                  Record a Stroke
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Capture directly from your camera
                </p>
              </div>
              <ChevronRight
                size={18}
                className="flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                style={{ color: "oklch(68% 0.15 70 / 0.8)" }}
              />
            </div>
          </Link>
        </motion.div>

        {/* \u2500\u2500 Stats row \u2500\u2500 */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.07 }}
          className="grid grid-cols-3 gap-3 mb-6"
          data-ocid="profile.stats_row"
        >
          {[
            {
              label: "Sessions",
              value: stats ? String(stats.totalAnalysesCount) : "\u2014",
              icon: (
                <Trophy size={14} style={{ color: "oklch(68% 0.15 70)" }} />
              ),
            },
            {
              label: "Streak",
              value: stats ? `${stats.currentStreakDays}d` : "\u2014",
              icon: <Flame size={14} style={{ color: "oklch(72% 0.18 25)" }} />,
            },
            {
              label: "Joined",
              value: joinDateStr,
              icon: (
                <CalendarDays
                  size={14}
                  style={{ color: "oklch(68% 0.15 70)" }}
                />
              ),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl p-3 border border-border flex flex-col items-center gap-1"
              style={{ background: "oklch(0.18 0.01 260)" }}
            >
              {stat.icon}
              <span
                className="font-display font-black text-base"
                style={{ color: "oklch(68% 0.15 70)" }}
              >
                {stat.value}
              </span>
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* \u2500\u2500 Profile form \u2500\u2500 */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.13 }}
          className="rounded-2xl p-4 border border-border mb-6 space-y-4"
          style={{ background: "oklch(0.18 0.01 260)" }}
          data-ocid="profile.form_section"
        >
          <div className="flex items-center gap-2 mb-1">
            <Zap size={14} style={{ color: "oklch(68% 0.15 70)" }} />
            <span className="text-[11px] uppercase tracking-widest font-bold text-muted-foreground">
              Your Profile
            </span>
          </div>

          {profileLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label
                  htmlFor="profile-name"
                  className="text-xs text-muted-foreground uppercase tracking-wider"
                >
                  Display Name
                </Label>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Jordan"
                  className="rounded-xl"
                  data-ocid="profile.name_input"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Age Group
                </Label>
                <Select
                  value={ageGroupVal}
                  onValueChange={(v) => setAgeGroupVal(v as AgeGroup)}
                >
                  <SelectTrigger
                    className="rounded-xl"
                    data-ocid="profile.age_group_select"
                  >
                    <SelectValue placeholder="Select age group" />
                  </SelectTrigger>
                  <SelectContent>
                    {AGE_GROUP_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                  Skill Level
                </Label>
                <Select
                  value={skillLevelVal}
                  onValueChange={(v) => setSkillLevelVal(v as SkillLevel)}
                >
                  <SelectTrigger
                    className="rounded-xl"
                    data-ocid="profile.skill_level_select"
                  >
                    <SelectValue placeholder="Select skill level" />
                  </SelectTrigger>
                  <SelectContent>
                    {SKILL_LEVEL_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <motion.div
                whileTap={{ scale: 0.97 }}
                data-ocid="profile.save_button"
              >
                <GoldButton
                  size="md"
                  fullWidth
                  onClick={handleSave}
                  disabled={saveProfile.isPending || !name.trim()}
                >
                  <Save size={15} className="mr-2" />
                  {saveProfile.isPending ? "Saving\u2026" : "Save Profile"}
                </GoldButton>
              </motion.div>
            </>
          )}
        </motion.section>

        {/* \u2500\u2500 Now Live features \u2500\u2500 */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-4"
          data-ocid="profile.live_features_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={12} style={{ color: "oklch(68% 0.15 70)" }} />
            <p
              className="text-[11px] uppercase tracking-widest font-bold"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              Now Live
            </p>
            <Badge
              variant="outline"
              className="text-[9px] px-1.5 py-0 font-bold border-primary/40 text-primary"
            >
              NEW
            </Badge>
          </div>
          <div className="space-y-2">
            {LIVE_FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.22 + i * 0.07 }}
                data-ocid={`profile.live_feature.${i + 1}`}
              >
                <Link to={feat.route}>
                  <div
                    className="flex items-center gap-3 rounded-xl p-3 group transition-all duration-200 hover:brightness-110"
                    style={{
                      background: "oklch(20% 0.03 70 / 0.25)",
                      border: "1.5px solid oklch(68% 0.15 70 / 0.45)",
                      boxShadow: "0 0 10px oklch(68% 0.15 70 / 0.07)",
                    }}
                  >
                    <span className="text-xl">{feat.icon}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-foreground">
                        {feat.title}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {feat.desc}
                      </p>
                    </div>
                    <div
                      className="flex items-center gap-1 flex-shrink-0 rounded-lg px-2.5 py-1.5"
                      style={{
                        background: "oklch(68% 0.15 70 / 0.15)",
                        border: "1px solid oklch(68% 0.15 70 / 0.4)",
                      }}
                      data-ocid={`profile.live_feature_open.${i + 1}`}
                    >
                      <span
                        className="text-[10px] font-black uppercase tracking-wider"
                        style={{ color: "oklch(68% 0.15 70)" }}
                      >
                        Open
                      </span>
                      <ChevronRight
                        size={11}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                        style={{ color: "oklch(68% 0.15 70)" }}
                      />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* \u2500\u2500 Coming soon features \u2500\u2500 */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mb-6"
          data-ocid="profile.coming_soon_section"
        >
          <div className="flex items-center gap-2 mb-3">
            <p className="text-[11px] uppercase tracking-widest font-bold text-muted-foreground">
              Coming Soon
            </p>
          </div>
          <div className="space-y-2">
            {COMING_SOON_FEATURES.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: 0.32 + i * 0.07 }}
                className="flex items-center gap-3 rounded-xl p-3 border border-border"
                style={{ background: "oklch(0.18 0.01 260)", opacity: 0.72 }}
                data-ocid={`profile.coming_soon_feature.${i + 1}`}
              >
                <span className="text-xl grayscale opacity-60">
                  {feat.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-foreground">
                    {feat.title}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {feat.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Lock size={11} className="text-muted-foreground" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                    Soon
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* \u2500\u2500 Sign out \u2500\u2500 */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.38 }}
        >
          <button
            type="button"
            onClick={() => clear()}
            className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 border border-border text-sm font-semibold text-muted-foreground transition-colors duration-200 hover:text-foreground hover:border-border/80 active:opacity-80"
            style={{ background: "oklch(0.18 0.01 260)" }}
            data-ocid="profile.signout_button"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </motion.div>
      </div>
    </Layout>
  );
}

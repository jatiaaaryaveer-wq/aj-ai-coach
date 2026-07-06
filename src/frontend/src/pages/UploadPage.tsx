import { ExternalBlob } from "@/backend";
import { StrokeType } from "@/backend";
import { Layout } from "@/components/Layout";
import { GoldButton } from "@/components/shared/GoldButton";
import { StrokeTypeBadge } from "@/components/shared/StrokeTypeBadge";
import { useSubmitStrokeAnalysis } from "@/hooks/useBackend";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle,
  ChevronRight,
  Loader2,
  Lock,
  Upload,
  Video,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";

const STROKE_TYPES: Array<{ type: StrokeType; emoji: string; label: string }> =
  [
    { type: StrokeType.serve, emoji: "🎯", label: "Serve" },
    { type: StrokeType.forehand, emoji: "⚡", label: "Forehand" },
    { type: StrokeType.backhand, emoji: "🔄", label: "Backhand" },
    { type: StrokeType.volley, emoji: "💥", label: "Volley" },
  ];

const TIPS = [
  "Film from the side for best analysis",
  "Ensure good lighting — natural light preferred",
  "Include 3–5 full stroke reps per video",
  "Keep camera still or use a tripod",
];

const ANALYZING_STEPS = [
  "Uploading video...",
  "Detecting body movement...",
  "Analyzing racket motion...",
  "Scoring technique metrics...",
  "Generating AI feedback...",
];

function LoginGate() {
  const { login } = useInternetIdentity();
  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center"
        data-ocid="upload.login_gate"
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
          style={{
            background:
              "linear-gradient(135deg, oklch(68% 0.15 70 / 0.15), oklch(68% 0.15 70 / 0.05))",
            border: "2px solid oklch(68% 0.15 70 / 0.3)",
          }}
        >
          <Lock size={32} style={{ color: "oklch(68% 0.15 70)" }} />
        </div>
        <h2 className="font-display text-2xl font-black text-foreground mb-2">
          Sign in to analyze
        </h2>
        <p className="text-muted-foreground text-sm mb-8 max-w-xs">
          Sign in with Internet Identity to upload videos and get AI-powered
          stroke analysis from AJ AI Coach.
        </p>
        <GoldButton
          size="lg"
          onClick={() => login()}
          data-ocid="upload.login_button"
        >
          <Zap size={16} />
          Sign In Free
        </GoldButton>
      </motion.div>
    </Layout>
  );
}

export default function UploadPage() {
  const { isAuthenticated } = useInternetIdentity();
  const navigate = useNavigate();
  const [selectedStroke, setSelectedStroke] = useState<StrokeType | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzingStep, setAnalyzingStep] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitMutation = useSubmitStrokeAnalysis();

  if (!isAuthenticated) return <LoginGate />;

  const handleFileSelect = (file: File) => {
    if (file.type.startsWith("video/")) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile || !selectedStroke) return;
    setIsAnalyzing(true);
    setAnalyzingStep(0);

    // Progress through analyzing steps
    const stepInterval = setInterval(() => {
      setAnalyzingStep((prev) => {
        if (prev >= ANALYZING_STEPS.length - 1) {
          clearInterval(stepInterval);
          return prev;
        }
        return prev + 1;
      });
    }, 900);

    try {
      const bytes = new Uint8Array(await selectedFile.arrayBuffer());
      const videoBlob = ExternalBlob.fromBytes(bytes).withUploadProgress(
        (pct) => setUploadProgress(Math.round(pct)),
      );
      const id = await submitMutation.mutateAsync({
        strokeType: selectedStroke,
        videoBlob,
      });
      clearInterval(stepInterval);
      setAnalyzingStep(ANALYZING_STEPS.length - 1);
      setTimeout(() => {
        navigate({ to: "/analysis/$id", params: { id: String(id) } });
      }, 600);
    } catch {
      clearInterval(stepInterval);
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const canSubmit = !!selectedFile && !!selectedStroke && !isAnalyzing;

  return (
    <Layout>
      <div className="px-5 pt-6 pb-4" data-ocid="upload.page">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <p className="text-label mb-1">AI STROKE ANALYSIS</p>
          <h1 className="font-display text-2xl font-black text-foreground mb-1">
            Upload Your Video
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Our AI will analyze your technique in seconds
          </p>
        </motion.div>

        {/* Stroke type selector — 4 cards with gold glow */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-5"
          data-ocid="upload.stroke_type_section"
        >
          <p className="text-label mb-3">SELECT STROKE TYPE</p>
          <div className="grid grid-cols-2 gap-3">
            {STROKE_TYPES.map((stroke, i) => {
              const isSelected = selectedStroke === stroke.type;
              return (
                <motion.button
                  key={stroke.type}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.06 }}
                  onClick={() => setSelectedStroke(stroke.type)}
                  className="relative rounded-2xl p-4 border transition-all duration-200 flex items-center gap-3"
                  style={{
                    background: isSelected
                      ? "oklch(68% 0.15 70 / 0.12)"
                      : "oklch(0.18 0.01 260)",
                    borderColor: isSelected
                      ? "oklch(68% 0.15 70 / 0.7)"
                      : "oklch(0.25 0.01 260)",
                    boxShadow: isSelected
                      ? "0 0 16px oklch(68% 0.15 70 / 0.25), inset 0 0 10px oklch(68% 0.15 70 / 0.05)"
                      : "none",
                  }}
                  data-ocid={`upload.stroke_${stroke.type}`}
                  aria-pressed={isSelected}
                >
                  <span className="text-2xl">{stroke.emoji}</span>
                  <span
                    className="font-display font-bold text-sm"
                    style={{
                      color: isSelected
                        ? "oklch(75% 0.15 70)"
                        : "oklch(0.78 0.01 260)",
                    }}
                  >
                    {stroke.label}
                  </span>
                  {isSelected && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2"
                    >
                      <CheckCircle
                        size={14}
                        style={{ color: "oklch(68% 0.15 70)" }}
                      />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>
          {selectedStroke && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-2 flex items-center gap-2"
            >
              <StrokeTypeBadge strokeType={selectedStroke} size="sm" />
              <span className="text-xs text-muted-foreground">selected</span>
            </motion.div>
          )}
        </motion.section>

        {/* Upload dropzone */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mb-5"
        >
          <p className="text-label mb-3">UPLOAD VIDEO</p>
          <label
            htmlFor="video-upload"
            className="block cursor-pointer"
            data-ocid="upload.dropzone"
          >
            <div
              className="relative rounded-2xl border-2 border-dashed p-8 flex flex-col items-center gap-3 transition-all duration-200"
              style={{
                borderColor: isDragging
                  ? "oklch(68% 0.15 70)"
                  : selectedFile
                    ? "oklch(68% 0.15 70 / 0.6)"
                    : "oklch(0.28 0.01 260)",
                background: isDragging
                  ? "oklch(68% 0.15 70 / 0.08)"
                  : selectedFile
                    ? "oklch(68% 0.15 70 / 0.05)"
                    : "oklch(0.16 0.01 260)",
                boxShadow: isDragging
                  ? "0 0 24px oklch(68% 0.15 70 / 0.2)"
                  : "none",
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files[0];
                if (file) handleFileSelect(file);
              }}
            >
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{
                  background: selectedFile
                    ? "oklch(68% 0.15 70 / 0.2)"
                    : "oklch(0.22 0.01 260)",
                }}
              >
                {selectedFile ? (
                  <Video size={28} style={{ color: "oklch(68% 0.15 70)" }} />
                ) : (
                  <Upload size={28} className="text-muted-foreground" />
                )}
              </div>
              {selectedFile ? (
                <>
                  <p
                    className="font-display font-bold text-center text-sm"
                    style={{ color: "oklch(68% 0.15 70)" }}
                  >
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {(selectedFile.size / 1024 / 1024).toFixed(1)} MB ·{" "}
                    <span style={{ color: "oklch(75% 0.18 150)" }}>
                      Ready to analyze
                    </span>
                  </p>
                  <button
                    type="button"
                    className="text-xs underline text-muted-foreground"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedFile(null);
                      if (inputRef.current) inputRef.current.value = "";
                    }}
                  >
                    Remove
                  </button>
                </>
              ) : (
                <>
                  <p className="font-display font-semibold text-foreground text-center">
                    Drop your video here
                  </p>
                  <p className="text-sm text-muted-foreground text-center">
                    or tap to browse · MP4, MOV up to 500MB
                  </p>
                </>
              )}
            </div>
          </label>
          <input
            ref={inputRef}
            id="video-upload"
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            data-ocid="upload.file_input"
          />
        </motion.div>

        {/* Upload progress bar (visible once uploading) */}
        <AnimatePresence>
          {uploadProgress > 0 && uploadProgress < 100 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Uploading video...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: "oklch(0.22 0.01 260)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(68% 0.15 70), oklch(75% 0.18 75))",
                    boxShadow: "0 0 8px oklch(68% 0.15 70 / 0.5)",
                  }}
                  animate={{ width: `${uploadProgress}%` }}
                  transition={{ ease: "linear" }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filming tips */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="mb-6 rounded-2xl p-4 border border-border"
          style={{ background: "oklch(0.16 0.01 260)" }}
        >
          <p className="text-label mb-3">FILMING TIPS</p>
          <div className="space-y-2">
            {TIPS.map((tip) => (
              <div key={tip} className="flex items-start gap-2">
                <ChevronRight
                  size={14}
                  className="flex-shrink-0 mt-0.5"
                  style={{ color: "oklch(68% 0.15 70)" }}
                />
                <span className="text-sm text-muted-foreground">{tip}</span>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Submit button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
        >
          <GoldButton
            size="lg"
            fullWidth
            disabled={!canSubmit}
            onClick={handleSubmit}
            data-ocid="upload.submit_button"
          >
            Analyze My Stroke →
          </GoldButton>
          {(!selectedFile || !selectedStroke) && !isAnalyzing && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              {!selectedStroke
                ? "Select a stroke type above"
                : "Upload a video to continue"}
            </p>
          )}
        </motion.div>
      </div>

      {/* Cinematic analyzing overlay */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-8"
            style={{ background: "oklch(10% 0 0 / 0.96)" }}
            data-ocid="upload.analyzing_overlay"
          >
            {/* Pulsing ring */}
            <div className="relative mb-8">
              <motion.div
                className="w-24 h-24 rounded-full"
                style={{
                  border: "3px solid oklch(68% 0.15 70 / 0.2)",
                  boxShadow: "0 0 40px oklch(68% 0.15 70 / 0.15)",
                }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute inset-3 rounded-full flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(68% 0.15 70 / 0.15), oklch(68% 0.15 70 / 0.05))",
                  border: "2px solid oklch(68% 0.15 70 / 0.5)",
                }}
              >
                <Loader2
                  size={28}
                  style={{ color: "oklch(68% 0.15 70)" }}
                  className="animate-spin"
                />
              </motion.div>
            </div>

            <h2 className="font-display text-2xl font-black text-foreground mb-2 text-center">
              AI Analyzing...
            </h2>
            <p
              className="font-display font-bold text-sm mb-8 text-center"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              {selectedStroke &&
                selectedStroke.charAt(0).toUpperCase() +
                  selectedStroke.slice(1)}{" "}
              · Your stroke
            </p>

            {/* Step indicators */}
            <div className="w-full max-w-xs space-y-3">
              {ANALYZING_STEPS.map((step, i) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.12 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
                    style={{
                      background:
                        i < analyzingStep
                          ? "oklch(68% 0.15 70)"
                          : i === analyzingStep
                            ? "oklch(68% 0.15 70 / 0.2)"
                            : "oklch(0.22 0.01 260)",
                      color:
                        i < analyzingStep
                          ? "oklch(12% 0 0)"
                          : "oklch(68% 0.15 70)",
                      border:
                        i === analyzingStep
                          ? "1.5px solid oklch(68% 0.15 70 / 0.7)"
                          : "none",
                    }}
                  >
                    {i < analyzingStep ? "✓" : i + 1}
                  </div>
                  <span
                    className="text-sm font-medium"
                    style={{
                      color:
                        i < analyzingStep
                          ? "oklch(68% 0.15 70)"
                          : i === analyzingStep
                            ? "oklch(0.92 0.01 260)"
                            : "oklch(0.4 0.005 260)",
                    }}
                  >
                    {step}
                  </span>
                  {i === analyzingStep && (
                    <Loader2
                      size={12}
                      className="animate-spin ml-auto flex-shrink-0"
                      style={{ color: "oklch(68% 0.15 70)" }}
                    />
                  )}
                </motion.div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mt-10 text-center">
              This usually takes 15–30 seconds
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

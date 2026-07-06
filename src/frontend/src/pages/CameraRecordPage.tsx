import { ExternalBlob } from "@/backend";
import { StrokeType } from "@/backend";
import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSubmitStrokeAnalysis } from "@/hooks/useBackend";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  CircleDot,
  FlipHorizontal2,
  Loader2,
  RotateCcw,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

type RecordState = "idle" | "recording" | "preview" | "uploading" | "done";

const STROKE_OPTIONS: { value: StrokeType; label: string; emoji: string }[] = [
  { value: StrokeType.serve, label: "Serve", emoji: "🎾" },
  { value: StrokeType.forehand, label: "Forehand", emoji: "⚡" },
  { value: StrokeType.backhand, label: "Backhand", emoji: "🔄" },
  { value: StrokeType.volley, label: "Volley", emoji: "🏹" },
];

export default function CameraRecordPage() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const [state, setState] = useState<RecordState>("idle");
  const [selectedStroke, setSelectedStroke] = useState<StrokeType>(
    StrokeType.forehand,
  );
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">(
    "environment",
  );
  const [elapsed, setElapsed] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const submitAnalysis = useSubmitStrokeAnalysis();

  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError("Camera access denied. Please allow camera permissions.");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    return () => {
      for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    };
  }, [startCamera]);

  // Elapsed timer
  useEffect(() => {
    if (state !== "recording") {
      setElapsed(0);
      return;
    }
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [state]);

  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mr = new MediaRecorder(streamRef.current, {
      mimeType: "video/webm;codecs=vp8",
    });
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    mr.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      setRecordedBlob(blob);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setState("preview");
      if (previewRef.current) {
        previewRef.current.src = url;
      }
    };
    mr.start();
    mediaRecorderRef.current = mr;
    setState("recording");
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    for (const t of streamRef.current?.getTracks() ?? []) t.stop();
  };

  const retake = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setRecordedBlob(null);
    setPreviewUrl(null);
    setState("idle");
    startCamera();
  };

  const flipCamera = () => {
    for (const t of streamRef.current?.getTracks() ?? []) t.stop();
    setFacingMode((f) => (f === "user" ? "environment" : "user"));
    setState("idle");
  };

  const submitVideo = async () => {
    if (!recordedBlob) return;
    setState("uploading");
    try {
      const bytes = new Uint8Array(await recordedBlob.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes);
      const result = await submitAnalysis.mutateAsync({
        videoBlob: blob,
        strokeType: selectedStroke,
      });
      setState("done");
      setTimeout(() => navigate({ to: `/analysis/${String(result)}` }), 1200);
    } catch {
      setState("preview");
    }
  };

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <Layout>
      <div className="px-5 py-6 space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link to="/upload">
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9 rounded-xl"
              data-ocid="camera-record.back_button"
            >
              <ArrowLeft size={18} />
            </Button>
          </Link>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground tracking-tight">
              Record & Analyze
            </h1>
            <p className="text-xs text-muted-foreground">
              Film directly in the app
            </p>
          </div>
          {state === "recording" && (
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
              className="ml-auto flex items-center gap-1.5"
            >
              <CircleDot size={14} style={{ color: "oklch(65% 0.2 25)" }} />
              <span
                className="font-mono text-sm font-bold"
                style={{ color: "oklch(65% 0.2 25)" }}
              >
                {formatTime(elapsed)}
              </span>
            </motion.div>
          )}
        </div>

        {/* Stroke selector */}
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          data-ocid="camera-record.stroke_selector"
        >
          {STROKE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSelectedStroke(opt.value)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-display font-bold transition-all"
              style={{
                background:
                  selectedStroke === opt.value
                    ? "oklch(68% 0.15 70 / 0.2)"
                    : "oklch(0.18 0.01 260)",
                color:
                  selectedStroke === opt.value
                    ? "oklch(68% 0.15 70)"
                    : "oklch(0.55 0.005 260)",
                border:
                  selectedStroke === opt.value
                    ? "1px solid oklch(68% 0.15 70 / 0.4)"
                    : "1px solid oklch(0.25 0.01 260)",
              }}
              data-ocid={`camera-record.stroke.${opt.value}`}
            >
              {opt.emoji} {opt.label}
            </button>
          ))}
        </div>

        {/* Camera / preview area */}
        <div
          className="relative rounded-2xl overflow-hidden aspect-[9/16] bg-black"
          style={{ border: "1px solid oklch(0.22 0.01 260)" }}
          data-ocid="camera-record.canvas_target"
        >
          {cameraError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
              <Camera size={36} className="text-muted-foreground" />
              <p className="text-sm text-muted-foreground text-center">
                {cameraError}
              </p>
              <Button
                type="button"
                onClick={startCamera}
                className="rounded-xl"
                style={{
                  background: "oklch(68% 0.15 70 / 0.2)",
                  color: "oklch(68% 0.15 70)",
                }}
              >
                Retry
              </Button>
            </div>
          ) : state === "preview" ||
            state === "uploading" ||
            state === "done" ? (
            <video
              ref={previewRef}
              className="w-full h-full object-cover"
              src={previewUrl ?? undefined}
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
          )}

          {/* Recording overlay */}
          {state === "recording" && (
            <div className="absolute top-3 left-3">
              <Badge
                className="text-[10px] font-bold"
                style={{
                  background: "oklch(65% 0.2 25 / 0.9)",
                  color: "white",
                  border: "none",
                }}
              >
                ● REC
              </Badge>
            </div>
          )}

          {/* Done overlay */}
          {state === "done" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3"
              style={{ background: "oklch(12% 0 0 / 0.7)" }}
            >
              <CheckCircle2 size={48} style={{ color: "oklch(68% 0.15 70)" }} />
              <p className="font-display font-bold text-foreground">
                Uploaded! Analyzing…
              </p>
            </motion.div>
          )}

          {/* Flip button */}
          {(state === "idle" || state === "recording") && !cameraError && (
            <button
              type="button"
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: "oklch(12% 0 0 / 0.6)" }}
              onClick={flipCamera}
              data-ocid="camera-record.flip_button"
            >
              <FlipHorizontal2 size={18} className="text-foreground" />
            </button>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          {(state === "idle" || state === "recording") &&
            (state === "idle" ? (
              <Button
                type="button"
                className="w-16 h-16 rounded-full font-display font-black text-sm flex flex-col items-center gap-0.5"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(68% 0.15 70), oklch(72% 0.18 75))",
                  color: "oklch(12% 0 0)",
                  boxShadow: "0 0 24px oklch(68% 0.15 70 / 0.4)",
                }}
                onClick={startRecording}
                data-ocid="camera-record.record_button"
              >
                <Video size={22} />
                <span className="text-[9px]">REC</span>
              </Button>
            ) : (
              <Button
                type="button"
                className="w-16 h-16 rounded-full font-display font-black"
                style={{
                  background: "oklch(65% 0.2 25)",
                  color: "white",
                  boxShadow: "0 0 24px oklch(65% 0.2 25 / 0.5)",
                }}
                onClick={stopRecording}
                data-ocid="camera-record.stop_button"
              >
                ■
              </Button>
            ))}

          {(state === "preview" || state === "uploading") && (
            <>
              <Button
                type="button"
                variant="outline"
                className="flex items-center gap-2 rounded-xl border-border"
                onClick={retake}
                disabled={state === "uploading"}
                data-ocid="camera-record.retake_button"
              >
                <RotateCcw size={15} /> Retake
              </Button>
              <Button
                type="button"
                className="flex items-center gap-2 rounded-xl px-6 font-display font-bold"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(68% 0.15 70), oklch(72% 0.18 75))",
                  color: "oklch(12% 0 0)",
                }}
                onClick={submitVideo}
                disabled={state === "uploading"}
                data-ocid="camera-record.submit_button"
              >
                {state === "uploading" ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={15} className="animate-spin" /> Uploading…
                  </span>
                ) : (
                  "Analyze Video"
                )}
              </Button>
            </>
          )}
        </div>

        {/* Tips card */}
        {state === "idle" && (
          <Card
            className="p-4 space-y-2"
            style={{
              background: "oklch(0.15 0.01 260)",
              border: "1px solid oklch(68% 0.15 70 / 0.15)",
            }}
          >
            <p
              className="font-display font-bold text-xs"
              style={{ color: "oklch(68% 0.15 70)" }}
            >
              📸 Tips for Best Analysis
            </p>
            <ul className="space-y-1.5">
              {[
                "Film from side-on for best biomechanics detection",
                "Ensure your full body is in frame",
                "Film in good lighting — outdoors is ideal",
                "Record 3–5 reps of the same stroke for better scoring",
              ].map((tip) => (
                <li
                  key={tip}
                  className="text-[11px] text-muted-foreground flex gap-2"
                >
                  <span className="text-foreground opacity-40 flex-shrink-0">
                    ›
                  </span>{" "}
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </Layout>
  );
}

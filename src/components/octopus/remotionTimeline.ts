import { useEffect, useMemo, useState } from "react";

export type DashboardMotionProps = {
  presentationMode?: boolean;
  focusId?: string | null;
  remotionFrame?: number;
  remotionFps?: number;
  motionEnabled?: boolean;
  /**
   * Kept for Remotion callers that already pass it, but the web focus interaction
   * is intentionally local and does not use global camera rotation.
   */
  cameraIntensity?: number;
};

type MotionTimelineOptions = DashboardMotionProps & {
  sequence: string[];
  defaultPresentationMode?: boolean;
  stepDurationMs?: number;
};

export const useDashboardMotion = ({
  sequence,
  presentationMode,
  focusId,
  remotionFrame,
  remotionFps = 30,
  motionEnabled = true,
  defaultPresentationMode = false,
  stepDurationMs = 2800,
}: MotionTimelineOptions) => {
  const [localPresentationMode, setLocalPresentationMode] = useState(defaultPresentationMode);
  const [localFocusId, setLocalFocusId] = useState<string | null>(null);
  const [elapsedStep, setElapsedStep] = useState(0);

  const isPresenting = presentationMode ?? localPresentationMode;

  const remotionStep = useMemo(() => {
    if (typeof remotionFrame !== "number" || !sequence.length) return null;
    const framesPerStep = Math.max(1, Math.round((stepDurationMs / 1000) * remotionFps));
    return Math.floor(remotionFrame / framesPerStep) % sequence.length;
  }, [remotionFps, remotionFrame, sequence.length, stepDurationMs]);

  useEffect(() => {
    if (!motionEnabled || !isPresenting || remotionStep !== null || !sequence.length) return;
    const timer = window.setInterval(() => {
      setElapsedStep((step) => (step + 1) % sequence.length);
    }, stepDurationMs);

    return () => window.clearInterval(timer);
  }, [isPresenting, motionEnabled, remotionStep, sequence.length, stepDurationMs]);

  const activeFocusId = focusId ?? localFocusId ?? (isPresenting ? sequence[remotionStep ?? elapsedStep] : null);
  const activeFocusIndex = activeFocusId ? sequence.indexOf(activeFocusId) : -1;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLocalFocusId(null);
        setLocalPresentationMode(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return {
    activeFocusId,
    activeFocusIndex,
    clearLocalFocus: () => {
      setLocalFocusId(null);
      setLocalPresentationMode(false);
    },
    focusById: (id: string) => {
      setLocalFocusId((current) => (current === id ? null : id));
      setLocalPresentationMode(false);
    },
    isPresenting,
    setLocalPresentationMode,
    motionEnabled,
    timelineProgress:
      typeof remotionFrame === "number"
        ? Math.min(1, (remotionFrame % Math.max(1, remotionFps * 2)) / Math.max(1, remotionFps * 2))
        : undefined,
  };
};

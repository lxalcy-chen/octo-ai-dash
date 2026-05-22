import { CSSProperties, ReactNode, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export const RemotionStage = ({
  children,
  activeFocusId,
  activeFocusIndex = -1,
  isPresenting,
  motionEnabled = true,
}: {
  children: ReactNode;
  activeFocusId?: string | null;
  activeFocusIndex?: number;
  isPresenting?: boolean;
  motionEnabled?: boolean;
}) => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!activeFocusId) return;
    setIsTransitioning(true);
    const timer = window.setTimeout(() => setIsTransitioning(false), 420);
    return () => window.clearTimeout(timer);
  }, [activeFocusId]);

  return (
    <div
      className={cn(
        "remotion-stage relative",
        motionEnabled && "motion-enabled",
        activeFocusId && "has-remotion-focus",
        isPresenting && "is-presenting",
        isTransitioning && "is-focus-transitioning"
      )}
      data-focus-id={activeFocusId ?? undefined}
      data-camera-index={activeFocusIndex >= 0 ? activeFocusIndex : undefined}
    >
      <div className="ambient-field" aria-hidden="true" />
      {children}
    </div>
  );
};

export const MotionSection = ({
  id,
  index = 0,
  activeFocusId,
  onFocusSelect,
  className,
  remotionFrame,
  remotionFps = 30,
  children,
}: {
  id: string;
  index?: number;
  activeFocusId?: string | null;
  onFocusSelect?: (id: string) => void;
  className?: string;
  remotionFrame?: number;
  remotionFps?: number;
  children: ReactNode;
}) => {
  const isFocused = activeFocusId === id;
  const remotionStyle = useMemo<CSSProperties | undefined>(() => {
    if (typeof remotionFrame !== "number") return undefined;

    const start = Math.min(index * 4, 42);
    const duration = Math.round(remotionFps * 0.72);
    const raw = Math.max(0, Math.min(1, (remotionFrame - start) / duration));
    const eased = 1 - Math.pow(1 - raw, 3);

    return {
      opacity: eased,
      transform: `translate3d(0, ${(1 - eased) * 16}px, 0) scale(${0.992 + eased * 0.008})`,
      animation: "none",
      ["--motion-delay" as string]: "0ms",
    };
  }, [index, remotionFps, remotionFrame]);

  return (
    <div
      className={cn("motion-section", isFocused && "is-focused", className)}
      data-remotion-id={id}
      data-focused={isFocused ? "true" : undefined}
      onClick={() => onFocusSelect?.(id)}
      tabIndex={onFocusSelect ? 0 : undefined}
      onKeyDown={(event) => {
        if (!onFocusSelect) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onFocusSelect(id);
        }
      }}
      style={remotionStyle ?? { ["--motion-delay" as string]: `${Math.min(index * 70, 520)}ms` }}
    >
      {children}
    </div>
  );
};

export const CountUpText = ({
  value,
  className,
  duration = 1100,
  active = true,
  remotionFrame,
  startFrame = 150,
  fps = 30,
}: {
  value: string;
  className?: string;
  duration?: number;
  active?: boolean;
  remotionFrame?: number;
  startFrame?: number;
  fps?: number;
}) => {
  const [displayValue, setDisplayValue] = useState(value);

  const formatValue = (progress: number) => {
    const match = value.match(/-?[\d,]+(?:\.\d+)?/);
    if (!match) return value;

    const numericText = match[0];
    const normalized = numericText.replace(/,/g, "");
    const target = Number(normalized);
    if (!Number.isFinite(target)) return value;

    const decimals = normalized.includes(".") ? normalized.split(".")[1].length : 0;
    const prefix = value.slice(0, match.index);
    const suffix = value.slice((match.index ?? 0) + numericText.length);
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    return `${prefix}${formatter.format(target * progress)}${suffix}`;
  };

  useEffect(() => {
    if (typeof remotionFrame === "number") return;

    if (!active) {
      setDisplayValue(value);
      return;
    }

    const match = value.match(/-?[\d,]+(?:\.\d+)?/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const numericText = match[0];
    const normalized = numericText.replace(/,/g, "");
    const target = Number(normalized);
    if (!Number.isFinite(target)) {
      setDisplayValue(value);
      return;
    }

    const decimals = normalized.includes(".") ? normalized.split(".")[1].length : 0;
    const prefix = value.slice(0, match.index);
    const suffix = value.slice((match.index ?? 0) + numericText.length);
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    let frame = 0;
    let raf = 0;
    const totalFrames = Math.max(1, Math.round(duration / 16));
    const springOut = (progress: number) => {
      const decay = Math.exp(-6.2 * progress);
      const wave = Math.cos(10.5 * progress);
      return 1 - decay * wave;
    };

    const tick = () => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = progress === 1 ? 1 : springOut(progress);
      setDisplayValue(`${prefix}${formatter.format(target * eased)}${suffix}`);
      if (progress < 1) raf = window.requestAnimationFrame(tick);
    };

    setDisplayValue(`${prefix}${formatter.format(0)}${suffix}`);
    raf = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(raf);
  }, [active, duration, remotionFrame, value]);

  if (typeof remotionFrame === "number" && active) {
    const totalFrames = Math.max(1, Math.round((duration / 1000) * fps));
    const raw = Math.max(0, Math.min(1, (remotionFrame - startFrame) / totalFrames));
    const eased = 1 - Math.exp(-5.8 * raw) * Math.cos(8 * raw);

    return <span className={className}>{formatValue(raw >= 1 ? 1 : eased)}</span>;
  }

  return <span className={className}>{displayValue}</span>;
};

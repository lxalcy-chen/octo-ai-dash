import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { DashboardShell } from "../components/DashboardShell";
import { LogoIntro } from "../components/LogoIntro";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const OctopusDashboardVideo = () => {
  const frame = useCurrentFrame();
  const restore = interpolate(frame, [492, 552], [0, 1], clamp);

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
        background:
          "radial-gradient(circle at 26% 18%, rgba(34,211,238,0.22), transparent 31%), radial-gradient(circle at 78% 76%, rgba(37,99,235,0.16), transparent 34%), linear-gradient(135deg, #f9fdff 0%, #eef7ff 48%, #f7fbff 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -120,
          opacity: 0.72 - restore * 0.18,
          background:
            "linear-gradient(rgba(37,99,235,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.05) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(circle at 50% 48%, black 0%, transparent 72%)",
          transform: `translate3d(${Math.sin(frame / 55) * 18}px, ${Math.cos(frame / 64) * 14}px, 0)`,
        }}
      />
      {Array.from({ length: 18 }).map((_, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: 120 + (index % 6) * 320 + Math.sin(frame / 42 + index) * 16,
            top: 170 + Math.floor(index / 6) * 260 + Math.cos(frame / 48 + index) * 18,
            width: 4,
            height: 38,
            borderRadius: 999,
            opacity: (0.12 + (index % 4) * 0.03) * (1 - restore * 0.7),
            background: "linear-gradient(180deg, transparent, rgba(37,99,235,0.52), transparent)",
            filter: "blur(0.2px)",
          }}
        />
      ))}
      <DashboardShell />
      <LogoIntro />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(circle at 50% 45%, transparent 0%, transparent 56%, rgba(37,99,235,0.08) 100%)",
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};

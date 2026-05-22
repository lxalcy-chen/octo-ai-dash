import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const BrandMark = ({ size = 58 }: { size?: number }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      display: "grid",
      placeItems: "center",
      background: "linear-gradient(135deg, #ffffff, #e8f5ff)",
      boxShadow: "0 18px 42px -22px rgba(37, 99, 235, 0.72), inset 0 1px 0 rgba(255,255,255,0.95)",
      border: "1px solid rgba(96, 165, 250, 0.28)",
      overflow: "hidden",
    }}
  >
    <Img src={staticFile("octopus-agent-logo.jpg")} style={{ width: size * 0.82, height: size * 0.82, objectFit: "cover", borderRadius: size * 0.2 }} />
  </div>
);

export const LogoIntro = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame,
    fps,
    config: { damping: 9, stiffness: 132, mass: 0.7 },
    durationInFrames: 42,
  });
  const travel = interpolate(frame, [48, 88], [0, 1], clamp);
  const fade = interpolate(frame, [0, 18, 82, 100], [0, 1, 1, 0], clamp);
  const x = interpolate(travel, [0, 1], [0, -724]);
  const y = interpolate(travel, [0, 1], [0, -446]);
  const scale = (0.08 + pop * 0.92) * interpolate(travel, [0, 1], [1, 0.28]);
  const textOpacity = interpolate(frame, [16, 32, 58, 78], [0, 1, 1, 0], clamp);

  const final = interpolate(frame, [505, 556], [0, 1], clamp);
  const finalOut = interpolate(frame, [620, 630], [1, 0], clamp);
  const finalScale = spring({
    frame: frame - 510,
    fps,
    config: { damping: 11, stiffness: 125, mass: 0.8 },
    durationInFrames: 46,
  });

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 540,
          zIndex: 50,
          opacity: fade,
          transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`,
          transformOrigin: "center",
        }}
      >
        <BrandMark size={148} />
        <div
          style={{
            marginTop: 22,
            width: 460,
            marginLeft: -130,
            textAlign: "center",
            color: "#1e64d7",
            fontSize: 34,
            fontWeight: 850,
            letterSpacing: 0,
            opacity: textOpacity,
            textShadow: "0 14px 34px rgba(37, 99, 235, 0.18)",
          }}
        >
          八爪鱼 AI Agent
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 60,
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          opacity: final * finalOut,
          transform: `scale(${0.82 + finalScale * 0.18})`,
        }}
      >
        <div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <BrandMark size={154} />
          </div>
          <div style={{ marginTop: 28, color: "#155bd4", fontSize: 44, fontWeight: 900, letterSpacing: 0 }}>八爪鱼 AI Agent</div>
          <div style={{ marginTop: 14, color: "rgba(21,91,212,0.68)", fontSize: 26, fontWeight: 650, letterSpacing: 0 }}>
            让电商运营数据自己说话
          </div>
        </div>
      </div>
    </>
  );
};

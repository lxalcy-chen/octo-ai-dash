import { Easing, interpolate, useCurrentFrame } from "remotion";
import { DetailModal } from "./DetailModal";
import { MainDashboard } from "./MainDashboard";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const DashboardShell = () => {
  const frame = useCurrentFrame();
  const shell = interpolate(frame, [58, 100], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const side = interpolate(frame, [64, 98], [0, 1], clamp);
  const nav = interpolate(frame, [72, 106], [0, 1], clamp);
  const right = interpolate(frame, [108, 148], [0, 1], clamp);
  const angle = interpolate(frame, [274, 348], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const exitProgress = interpolate(frame, [486, 548], [0, 1], clamp);
  const blur = interpolate(frame, [486, 548], [0, 10], clamp);

  return (
    <div
      style={{
        position: "absolute",
        inset: 70,
        zIndex: 10,
        perspective: 1500,
        opacity: shell * (1 - exitProgress),
        filter: `blur(${(1 - shell) * 16 + blur}px) saturate(${1 + angle * 0.06})`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 38,
          overflow: "hidden",
          display: "flex",
          background: "rgba(245,250,255,0.66)",
          border: "1px solid rgba(112, 167, 232, 0.28)",
          boxShadow: "0 48px 150px -92px rgba(30, 91, 190, 0.74), inset 0 1px 0 rgba(255,255,255,0.9)",
          backdropFilter: "blur(28px)",
          transformStyle: "preserve-3d",
          transform: `
            translate3d(${interpolate(shell, [0, 1], [0, -16]) + exitProgress * -24}px, ${interpolate(shell, [0, 1], [38, 0]) + exitProgress * 28}px, 0)
            scale(${0.94 + shell * 0.06 - angle * 0.035 - exitProgress * 0.05})
            rotateX(${angle * 8}deg)
            rotateY(${-angle * 11}deg)
            rotateZ(${-angle * 1.4}deg)
          `,
          transformOrigin: "50% 52%",
        }}
      >
        <div style={{ transform: `translateX(${(1 - side) * -260}px)`, opacity: side }}>
          <Sidebar />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div style={{ opacity: nav, transform: `translateY(${(1 - nav) * -28}px)` }}>
            <TopNav />
          </div>
          <div style={{ flex: 1, opacity: right, transform: `scale(${0.985 + right * 0.015})` }}>
            <MainDashboard />
          </div>
        </div>
        <DetailModal exitProgress={exitProgress} />
      </div>
    </div>
  );
};

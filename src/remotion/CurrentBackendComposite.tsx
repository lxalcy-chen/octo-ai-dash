import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useDelayRender,
} from "remotion";
import { AbstractDataFlow } from "./components/AbstractDataFlow";
import {
  CameraTarget,
  CameraTransform,
  SourceRect,
  calculateCameraTransform,
  expandRect,
  mapRectToViewport,
} from "./components/BackendVideoCamera";
import { FocusFrame, Rect } from "./components/FocusFrame";
import { SrtSubtitle, useSrtCaptions } from "./components/SrtSubtitle";

const FPS = 30;
const END_SECONDS = 69.866;
export const CURRENT_BACKEND_VIDEO_FRAMES = Math.ceil(END_SECONDS * FPS);

type DemoState =
  | "state-00-dashboard-full"
  | "state-01-main-kpi-hover"
  | "state-02-main-kpi-detail-open"
  | "state-03-main-kpi-detail-scroll-mid"
  | "state-04-main-kpi-detail-scroll-bottom"
  | "state-05-real-profit-hover"
  | "state-06-real-profit-detail-open"
  | "state-07-real-profit-detail-fees"
  | "state-08-real-profit-detail-result"
  | "state-09-fee-trace-detail"
  | "state-10-ai-panel"
  | "state-11-ai-input-question-1"
  | "state-12-ai-input-question-2"
  | "state-13-ai-reply";

type DemoRects = {
  viewport: { width: number; height: number };
  rects: Record<string, Rect | null>;
  stateRects: Record<string, Record<string, Rect | null>>;
};

type CameraShot = {
  start: number;
  end: number;
  state: DemoState;
  focus: string;
  label: string;
  target: CameraTarget;
  minScale: number;
  maxScale: number;
  forcedScale?: number;
  color?: string;
};

const fr = (seconds: number) => seconds * FPS;
const sec = (frame: number) => frame / FPS;
const is = (time: number, start: number, end: number) => time >= start && time < end;
const interp = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const fade = (frame: number, start: number, end: number, edge = 10) =>
  Math.min(interp(frame, [fr(start), fr(start) + edge], [0, 1]), interp(frame, [fr(end) - edge, fr(end)], [1, 0]));
const ease = (value: number) => value * value * (3 - 2 * value);

const cameraViewport = { left: 0, top: 180, width: 1080, height: 1040 };

const fallbackRects: Record<string, SourceRect> = {
  dashboardFull: { x: 0, y: 0, width: 2048, height: 980 },
  mainKpiCard: { x: 332, y: 469, width: 385, height: 255 },
  mainKpiDetailCard: { x: 372, y: 101, width: 1240, height: 843 },
  mainKpiDetailSummary: { x: 397, y: 256, width: 1190, height: 263 },
  mainKpiDetailDataSources: { x: 397, y: 175, width: 1190, height: 394 },
  mainKpiDetailFees: { x: 397, y: 185, width: 1190, height: 226 },
  realProfitCard: { x: 1194, y: 471, width: 313, height: 253 },
  realProfitDetailCard: { x: 372, y: 101, width: 1240, height: 843 },
  accountingAlignmentArea: { x: 397, y: 256, width: 1190, height: 486 },
  platformFeeArea: { x: 397, y: 198, width: 1190, height: 486 },
  recalculateResultArea: { x: 397, y: 41, width: 1190, height: 286 },
  feeTraceArea: { x: 397, y: 42, width: 1190, height: 430 },
  skuTraceArea: { x: 423, y: 392, width: 1138, height: 55 },
  aiPanel: { x: 1609, y: 76, width: 420, height: 892 },
  aiInput: { x: 1675, y: 874, width: 246, height: 36 },
  aiReplyArea: { x: 1609, y: 76, width: 420, height: 892 },
};

const cameraShots: CameraShot[] = [
  {
    start: 11.566,
    end: 12.25,
    state: "state-00-dashboard-full",
    focus: "dashboardFull",
    label: "真实后台全景",
    target: { centerX: 540, centerY: 330, width: 1050, height: 900 },
    minScale: 0.52,
    maxScale: 0.52,
    forcedScale: 0.52,
  },
  {
    start: 12.25,
    end: 13.75,
    state: "state-01-main-kpi-hover",
    focus: "mainKpiCard",
    label: "经营主指标",
    target: { centerX: 540, centerY: 520, width: 860, height: 700 },
    minScale: 1.25,
    maxScale: 1.62,
  },
  {
    start: 13.75,
    end: 15.8,
    state: "state-02-main-kpi-detail-open",
    focus: "mainKpiDetailCard",
    label: "统一经营界面",
    target: { centerX: 540, centerY: 510, width: 1060, height: 900 },
    minScale: 0.82,
    maxScale: 0.9,
  },
  {
    start: 15.8,
    end: 17.65,
    state: "state-03-main-kpi-detail-scroll-mid",
    focus: "mainKpiDetailDataSources",
    label: "订单/退款/佣金",
    target: { centerX: 540, centerY: 500, width: 980, height: 680 },
    minScale: 0.78,
    maxScale: 0.95,
  },
  {
    start: 17.65,
    end: 19.066,
    state: "state-04-main-kpi-detail-scroll-bottom",
    focus: "mainKpiDetailFees",
    label: "一次到位",
    target: { centerX: 540, centerY: 500, width: 980, height: 620 },
    minScale: 0.8,
    maxScale: 1.08,
  },
  {
    start: 19.066,
    end: 21.35,
    state: "state-05-real-profit-hover",
    focus: "realProfitCard",
    label: "真实利润卡片",
    target: { centerX: 540, centerY: 520, width: 820, height: 700 },
    minScale: 1.35,
    maxScale: 1.75,
  },
  {
    start: 21.35,
    end: 30.366,
    state: "state-06-real-profit-detail-open",
    focus: "accountingAlignmentArea",
    label: "统一财务口径",
    target: { centerX: 540, centerY: 515, width: 980, height: 760 },
    minScale: 0.78,
    maxScale: 0.95,
  },
  {
    start: 30.366,
    end: 42.333,
    state: "state-07-real-profit-detail-fees",
    focus: "platformFeeArea",
    label: "平台费用处理",
    target: { centerX: 540, centerY: 515, width: 980, height: 760 },
    minScale: 0.78,
    maxScale: 0.95,
    color: "#FF8A1F",
  },
  {
    start: 42.333,
    end: 49.3,
    state: "state-08-real-profit-detail-result",
    focus: "recalculateResultArea",
    label: "重算结果",
    target: { centerX: 540, centerY: 500, width: 960, height: 620 },
    minScale: 0.82,
    maxScale: 1.08,
  },
  {
    start: 49.3,
    end: 61.433,
    state: "state-09-fee-trace-detail",
    focus: "feeTraceArea",
    label: "费用追溯",
    target: { centerX: 540, centerY: 515, width: 980, height: 760 },
    minScale: 0.78,
    maxScale: 1.0,
    color: "#FF8A1F",
  },
  {
    start: 61.433,
    end: 63.3,
    state: "state-10-ai-panel",
    focus: "aiPanel",
    label: "AI 工作台",
    target: { centerX: 540, centerY: 500, width: 900, height: 900 },
    minScale: 1.16,
    maxScale: 1.16,
    forcedScale: 1.16,
  },
  {
    start: 63.3,
    end: 66.2,
    state: "state-11-ai-input-question-1",
    focus: "aiInputExpanded",
    label: "第一条问数",
    target: { centerX: 540, centerY: 630, width: 900, height: 820 },
    minScale: 1.06,
    maxScale: 1.35,
  },
  {
    start: 66.2,
    end: 68.55,
    state: "state-12-ai-input-question-2",
    focus: "aiInputExpanded",
    label: "第二条问数",
    target: { centerX: 540, centerY: 630, width: 900, height: 820 },
    minScale: 1.06,
    maxScale: 1.35,
  },
  {
    start: 68.55,
    end: 69.866,
    state: "state-13-ai-reply",
    focus: "aiReplyArea",
    label: "AI 返回结果",
    target: { centerX: 540, centerY: 530, width: 900, height: 900 },
    minScale: 1.12,
    maxScale: 1.2,
  },
];

const useDemoRects = () => {
  const [data, setData] = useState<DemoRects | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading captured backend states"));

  const load = useCallback(async () => {
    try {
      const response = await fetch(staticFile("demo-states/rects.json"));
      setData(await response.json());
      continueRender(handle);
    } catch (error) {
      cancelRender(error);
    }
  }, [cancelRender, continueRender, handle]);

  useEffect(() => {
    load();
  }, [load]);

  return data;
};

const getShotAt = (time: number) =>
  cameraShots.find((shot) => time >= shot.start && time < shot.end) ?? cameraShots[cameraShots.length - 1];

const getRect = (shot: CameraShot, rects: DemoRects): SourceRect | null => {
  const stateRects = rects.stateRects[shot.state] ?? {};
  if (shot.focus === "dashboardFull") return fallbackRects.dashboardFull;
  if (shot.focus === "aiInputExpanded") {
    return expandRect((stateRects.aiInput ?? rects.rects.aiInput ?? fallbackRects.aiInput) as SourceRect, {
      top: 620,
      right: 86,
      bottom: 80,
      left: 86,
    });
  }
  return (stateRects[shot.focus] ?? rects.rects[shot.focus] ?? fallbackRects[shot.focus]) as SourceRect;
};

const cameraForShot = (shot: CameraShot, rects: DemoRects): CameraTransform =>
  calculateCameraTransform({
    focusRect: getRect(shot, rects),
    sourceWidth: rects.viewport.width,
    sourceHeight: rects.viewport.height,
    target: shot.target,
    minScale: shot.minScale,
    maxScale: shot.maxScale,
    forcedScale: shot.forcedScale,
    focusName: shot.focus,
  });

const smoothCamera = (frame: number, current: CameraTransform, previous: CameraTransform | null, shot: CameraShot) => {
  if (!previous) return current;
  const progress = interpolate(frame, [fr(shot.start), fr(shot.start) + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const eased = spring({
    frame: progress * 30,
    fps: FPS,
    config: { damping: 24, stiffness: 105, mass: 0.9 },
  });
  return {
    ...current,
    scale: previous.scale + (current.scale - previous.scale) * eased,
    translateX: previous.translateX + (current.translateX - previous.translateX) * eased,
    translateY: previous.translateY + (current.translateY - previous.translateY) * eased,
  };
};

const Background = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#EAF5FF 0%,#F8FBFF 44%,#EDF6FF 100%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(90deg,rgba(22,119,255,.05) 1px,transparent 1px),linear-gradient(180deg,rgba(22,119,255,.04) 1px,transparent 1px)",
        backgroundSize: "48px 48px",
        maskImage: "linear-gradient(to bottom, transparent 0, black 180px, black 1500px, transparent 1800px)",
      }}
    />
  </>
);

const StateCamera: React.FC<{
  state: DemoState;
  camera: CameraTransform;
  sourceWidth: number;
  sourceHeight: number;
  opacity: number;
}> = ({ state, camera, sourceWidth, sourceHeight, opacity }) => (
  <div
    style={{
      position: "absolute",
      left: cameraViewport.left,
      top: cameraViewport.top,
      width: cameraViewport.width,
      height: cameraViewport.height,
      overflow: "hidden",
      borderRadius: 28,
      background: "rgba(235,246,255,.86)",
      border: "1px solid rgba(62,139,255,.34)",
      boxShadow: "0 34px 90px rgba(28,82,160,.20)",
      opacity,
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: sourceWidth,
        height: sourceHeight,
        transform: `translate(${camera.translateX}px, ${camera.translateY}px) scale(${camera.scale})`,
        transformOrigin: "0 0",
        willChange: "transform",
      }}
    >
      <Img
        src={staticFile(`demo-states/${state}.png`)}
        style={{
          width: sourceWidth,
          height: sourceHeight,
          display: "block",
          objectFit: "fill",
        }}
      />
    </div>
  </div>
);

const Cursor: React.FC<{ rects: DemoRects; camera: CameraTransform; time: number }> = ({ rects, camera, time }) => {
  const sourcePoint = useMemo(() => {
    const main = rects.rects.mainKpiCard ?? fallbackRects.mainKpiCard;
    const profit = rects.rects.realProfitCard ?? fallbackRects.realProfitCard;
    const input = rects.rects.aiInput ?? fallbackRects.aiInput;
    const lerpRect = (rect: Rect | SourceRect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    const start = { x: 150, y: 150 };

    if (is(time, 12.0, 14.25)) {
      const p = ease((time - 12.0) / 2.25);
      const end = lerpRect(main);
      return { x: start.x + (end.x - start.x) * p, y: start.y + (end.y - start.y) * p, click: is(time, 13.75, 14.18) };
    }
    if (is(time, 19.25, 21.48)) {
      const p = ease((time - 19.25) / 2.23);
      const end = lerpRect(profit);
      return { x: 1020 + (end.x - 1020) * p, y: 260 + (end.y - 260) * p, click: is(time, 21.05, 21.45) };
    }
    if (is(time, 62.0, 65.0)) {
      const p = ease((time - 62.0) / 3.0);
      const end = lerpRect(input);
      return { x: 1810 + (end.x - 1810) * p, y: 480 + (end.y - 480) * p, click: is(time, 63.15, 63.55) };
    }
    return null;
  }, [rects.rects.aiInput, rects.rects.mainKpiCard, rects.rects.realProfitCard, time]);

  if (!sourcePoint) return null;
  const x = sourcePoint.x * camera.scale + camera.translateX;
  const y = sourcePoint.y * camera.scale + camera.translateY + cameraViewport.top;
  const clickScale = sourcePoint.click ? 2.2 : 0.8;

  return (
    <div style={{ position: "absolute", left: x - 12, top: y - 12, width: 24, height: 24, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 999,
          background: "rgba(255,255,255,.96)",
          border: "3px solid #1677FF",
          boxShadow: "0 8px 20px rgba(22,119,255,.34)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -10,
          borderRadius: 999,
          border: "2px solid rgba(22,119,255,.36)",
          opacity: sourcePoint.click ? 0.7 : 0,
          transform: `scale(${clickScale})`,
        }}
      />
    </div>
  );
};

const TraceLines: React.FC<{ rect: Rect | null; opacity: number }> = ({ rect, opacity }) => {
  if (!rect) return null;
  const x = rect.x;
  const y = rect.y;
  const rows = [0.2, 0.38, 0.56, 0.74];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      {rows.map((row, i) => {
        const yy = y + rect.height * row;
        return (
          <path
            key={row}
            d={`M${x + 92} ${yy} C ${x + 330} ${yy - 54}, ${x + 560} ${yy + 42}, ${x + rect.width - 150} ${yy}`}
            stroke={i < 2 ? "#FF8A1F" : "#1677FF"}
            strokeWidth={3}
            fill="none"
            strokeDasharray="12 9"
            opacity={0.65}
          />
        );
      })}
    </svg>
  );
};

export const CurrentBackendComposite: React.FC<{ debug?: boolean }> = ({ debug = false }) => {
  const frame = useCurrentFrame();
  const time = sec(frame);
  const captions = useSrtCaptions();
  const demoRects = useDemoRects();

  const cameraInfo = useMemo(() => {
    if (!demoRects) return null;
    const shot = getShotAt(time);
    const previousShot = cameraShots[cameraShots.indexOf(shot) - 1] ?? null;
    const raw = cameraForShot(shot, demoRects);
    const previous = previousShot ? cameraForShot(previousShot, demoRects) : null;
    return {
      shot,
      camera: smoothCamera(frame, raw, previous, shot),
      focusRect: getRect(shot, demoRects),
    };
  }, [demoRects, frame, time]);

  if (!captions || !demoRects || !cameraInfo) return null;

  const { shot, camera, focusRect } = cameraInfo;
  const sourceWidth = demoRects.viewport.width;
  const sourceHeight = demoRects.viewport.height;
  const activeRect = shot.focus === "dashboardFull" ? null : mapRectToViewport(focusRect, camera, cameraViewport.top);
  const aiInputRect = mapRectToViewport((demoRects.stateRects[shot.state]?.aiInput ?? demoRects.rects.aiInput) as Rect | null, camera, cameraViewport.top);
  const feeTraceScreen = shot.focus === "feeTraceArea" ? activeRect : null;

  return (
    <AbsoluteFill style={{ fontFamily: "'OPPO Sans','Microsoft YaHei',Arial,sans-serif", overflow: "hidden" }}>
      <Background />
      <AbstractDataFlow />

      {time >= 11.566 ? (
        <StateCamera
          state={shot.state}
          camera={camera}
          sourceWidth={sourceWidth}
          sourceHeight={sourceHeight}
          opacity={1}
        />
      ) : null}

      <FocusFrame
        rect={activeRect}
        opacity={shot.focus === "dashboardFull" ? 0 : fade(frame, shot.start + 0.25, shot.end, 10)}
        label={shot.label}
        color={shot.color ?? "#1677FF"}
      />
      <TraceLines rect={feeTraceScreen} opacity={fade(frame, 51.4, 61.2, 12)} />
      <FocusFrame rect={aiInputRect} opacity={is(time, 63.3, 69.866) ? fade(frame, 63.3, 69.866, 10) : 0} label="真实输入框" />
      <Cursor rects={demoRects} camera={camera} time={time} />

      {debug && (
        <div
          style={{
            position: "absolute",
            left: 24,
            top: 24,
            padding: "14px 16px",
            borderRadius: 16,
            background: "rgba(4,20,43,.78)",
            color: "white",
            fontSize: 18,
            lineHeight: 1.55,
            fontFamily: "Consolas, monospace",
            zIndex: 20,
          }}
        >
          <div>state: {shot.state}</div>
          <div>focus: {shot.focus}</div>
          <div>scale: {camera.scale.toFixed(3)}</div>
          <div>tx: {camera.translateX.toFixed(1)} ty: {camera.translateY.toFixed(1)}</div>
          <div>
            rect:{" "}
            {activeRect
              ? `${activeRect.x.toFixed(1)}, ${activeRect.y.toFixed(1)}, ${activeRect.width.toFixed(1)}x${activeRect.height.toFixed(1)}`
              : "none"}
          </div>
        </div>
      )}

      <SrtSubtitle captions={captions} />
    </AbsoluteFill>
  );
};

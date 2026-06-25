import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FPS = 30;
const W = 1080;
const H = 1920;
const END_SECONDS = 67.466;
export const BACKEND_SRT_DEMO_FRAMES = Math.round(END_SECONDS * FPS);

type Segment = {
  start: number;
  end: number;
  text: string;
};

type Crop = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

const captions: Segment[] = [
  { start: 0, end: 1.6, text: "这套业财融合的" },
  { start: 1.6, end: 2.733, text: "AI电商智能体" },
  { start: 2.733, end: 3.9, text: "帮你用真实利润" },
  { start: 3.9, end: 5.3, text: "代替GMV去做决策" },
  { start: 5.3, end: 7.3, text: "先看全平台数据拉通啊" },
  { start: 7.3, end: 8.1, text: "全平台的" },
  { start: 8.1, end: 9.533, text: "订单退款回款" },
  { start: 9.533, end: 10.5, text: "佣金投流费" },
  { start: 10.5, end: 11.8, text: "全部归集到统一界面" },
  { start: 11.8, end: 13.466, text: "不用再去逐个导出" },
  { start: 13.466, end: 14.5, text: "再拼接计算了" },
  { start: 14.5, end: 16.1, text: "各大平台数据一次到位" },
  { start: 16.1, end: 17.733, text: "再看单品退款率" },
  { start: 17.733, end: 19.133, text: "商品效能模块里面的" },
  { start: 19.133, end: 20.7, text: "每个SKU独立展示" },
  { start: 20.7, end: 22.066, text: "30天的真实退款率" },
  { start: 22.066, end: 23.3, text: "不用再看全店的" },
  { start: 23.3, end: 24.833, text: "平均退款率来糊弄自己了" },
  { start: 24.833, end: 26.433, text: "你的那个GMV排第一的品" },
  { start: 26.433, end: 27.766, text: "退款率可能40%" },
  { start: 27.766, end: 29.433, text: "系统直接标红预警" },
  { start: 29.433, end: 31.4, text: "这个品它不是爆品是亏品" },
  { start: 31.4, end: 33.1, text: "然后再看预估净利润" },
  { start: 33.1, end: 34.566, text: "基于每个SKU的" },
  { start: 34.566, end: 35.366, text: "真实退款率" },
  { start: 35.366, end: 37.233, text: "自动把GMV扣完退款" },
  { start: 37.233, end: 38.633, text: "佣金投流费物流费" },
  { start: 38.633, end: 39.933, text: "算出来每个商品的" },
  { start: 39.933, end: 40.966, text: "真实到手利润" },
  { start: 40.966, end: 42.3, text: "几百个SKU" },
  { start: 42.3, end: 43.566, text: "每个赚多少亏多少" },
  { start: 43.566, end: 44.3, text: "红绿标注" },
  { start: 44.3, end: 45.066, text: "一眼看清" },
  { start: 45.066, end: 47.366, text: "最后再看AI财务综合看板" },
  { start: 47.366, end: 49.233, text: "每一个SKU的真实收入" },
  { start: 49.233, end: 50.766, text: "真实成本真实利润" },
  { start: 50.766, end: 52, text: "全维度呈现" },
  { start: 52, end: 53.9, text: "不是你后台看到的GMV排名" },
  { start: 53.9, end: 55.633, text: "是扣完所有费用之后" },
  { start: 55.633, end: 57.166, text: "真实的净利润排名" },
  { start: 57.166, end: 58.633, text: "还有AI问数功能" },
  { start: 58.633, end: 59.833, text: "你直接问这个月" },
  { start: 59.833, end: 61.333, text: "哪个SKU利润最高" },
  { start: 61.333, end: 63.133, text: "哪些SKU退款最多" },
  { start: 63.133, end: 64.6, text: "GMV排前五的品" },
  { start: 64.6, end: 66.233, text: "实际利润总共多少" },
  { start: 66.233, end: 67.466, text: "秒回你精确数据" },
];

const img = (name: string) => staticFile(`backend-demo/${name}`);

const top = "real-dashboard-top.png";
const sku = "real-dashboard-sku-profit.png";
const aiProfit = "real-dashboard-ai-profit.png";
const aiRefund = "real-dashboard-ai-refund.png";
const aiGmv = "real-dashboard-ai-gmv.png";
const expandedRevenue = "expanded-kpi-revenue.png";
const expandedProfitQuality = "expanded-profit-quality.png";
const expandedSkuProfit = "expanded-sku-profit-ranking.png";
const expandedRefundSku = "expanded-refund-sku.png";

type CardId = "revenue" | "refundSku" | "skuProfit" | "profitQuality" | "reportSkuProfit" | "adSpend";

const cardSpecs = {
  revenue: {
    src: "cards/card-revenue.png",
    w: 1040,
    h: 760,
    displayW: 850,
    boxes: {
      title: { x: 632.625, y: 146, w: 54.234375, h: 15 },
      platformShare: { x: 540, y: 96, w: 455, h: 268 },
      platformList: { x: 772, y: 170, w: 222, h: 250 },
    },
  },
  profitQuality: {
    src: "cards/card-profit-quality.png",
    w: 1160,
    h: 760,
    displayW: 900,
    boxes: {
      title: { x: 85, y: 45, w: 141.984375, h: 32 },
      breakdown: { x: 408, y: 104, w: 688, h: 224 },
      costs: { x: 590, y: 268, w: 505, h: 104 },
      taxProfit: { x: 1012, y: 288, w: 112, h: 70 },
      refundErosion: { x: 932, y: 288, w: 112, h: 70 },
    },
  },
  reportSkuProfit: {
    src: "cards/card-report-sku-profit.png",
    w: 1462,
    h: 980,
    displayW: 940,
    boxes: {
      title: { x: 20, y: 18, w: 330, h: 64 },
      summary: { x: 16, y: 96, w: 1428, h: 134 },
      profitTop: { x: 18, y: 254, w: 700, h: 708 },
      riskTop: { x: 738, y: 254, w: 704, h: 708 },
      netProfit: { x: 216, y: 380, w: 180, h: 92 },
      realRank: { x: 735, y: 365, w: 706, h: 260 },
    },
  },
  skuProfit: {
    src: "cards/card-sku-profit.png",
    w: 1040,
    h: 760,
    displayW: 850,
    boxes: {
      formula: { x: 42, y: 224.5, w: 700, h: 56 },
      top3: { x: 34, y: 330, w: 470, h: 378 },
      bottom3: { x: 535, y: 330, w: 470, h: 378 },
      realProfit: { x: 270, y: 480, w: 160, h: 76 },
      refund30: { x: 205, y: 442, w: 92, h: 34 },
    },
  },
  refundSku: {
    src: "cards/card-refund-sku.png",
    w: 1040,
    h: 760,
    displayW: 870,
    boxes: {
      title: { x: 85, y: 45, w: 176.984375, h: 32 },
      refundRate30: { x: 528, y: 202, w: 132, h: 58 },
      firstRow: { x: 30, y: 278, w: 974, h: 132 },
      forty: { x: 448, y: 288, w: 98, h: 60 },
      gmv: { x: 330, y: 214, w: 64, h: 34 },
      redWarn: { x: 92, y: 292, w: 135, h: 52 },
      charger: { x: 92, y: 292, w: 150, h: 38 },
    },
  },
  adSpend: {
    src: "cards/card-ad-spend.png",
    w: 1040,
    h: 760,
    displayW: 850,
    boxes: {
      title: { x: 46, y: 122, w: 71, h: 16 },
      platformStats: { x: 46, y: 478.5, w: 96.640625, h: 19 },
      adSpend: { x: 52, y: 580, w: 120, h: 48 },
      roi: { x: 40, y: 478, w: 940, h: 220 },
    },
  },
} satisfies Record<CardId, { src: string; w: number; h: number; displayW: number; boxes: Record<string, { x: number; y: number; w: number; h: number }> }>;

const crops = {
  overview: { src: top, x: 245, y: 260, w: 1170, h: 420 },
  platform: { src: sku, x: 258, y: 236, w: 1160, h: 460 },
  skuList: { src: sku, x: 250, y: 735, w: 1165, h: 345 },
  refundList: { src: sku, x: 850, y: 760, w: 570, h: 310 },
  profitBoard: { src: sku, x: 250, y: 246, w: 1175, h: 535 },
  financeRank: { src: sku, x: 250, y: 760, w: 1165, h: 315 },
  aiPanel: { src: top, x: 1450, y: 382, w: 470, h: 690 },
  aiAnswerProfit: { src: aiProfit, x: 1450, y: 382, w: 470, h: 690 },
  aiAnswerRefund: { src: aiRefund, x: 1450, y: 382, w: 470, h: 690 },
  aiAnswerGmv: { src: aiGmv, x: 1450, y: 382, w: 470, h: 690 },
} satisfies Record<string, Crop>;

const sec = (frame: number) => frame / FPS;
const f = (seconds: number) => seconds * FPS;

const clampInterp = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const inRange = (time: number, start: number, end: number) => time >= start && time < end;

const fade = (frame: number, start: number, end: number, edge = 8) => {
  const s = f(start);
  const e = f(end);
  return Math.min(
    clampInterp(frame, [s, s + edge], [0, 1]),
    clampInterp(frame, [e - edge, e], [1, 0]),
  );
};

const BrowserFrame: React.FC<{
  src: string;
  dim?: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  blur?: number;
  scale?: number;
  lift?: number;
}> = ({
  src,
  dim = 0,
  zoom = 1,
  panX = 0,
  panY = 0,
  blur = 0,
  scale = 1,
  lift = 0,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        top: 230 - lift,
        width: 984,
        height: 1050,
        borderRadius: 24,
        background: "rgba(255,255,255,0.72)",
        boxShadow: "0 34px 90px rgba(28,82,160,0.22)",
        border: "1px solid rgba(111,166,232,0.34)",
        overflow: "hidden",
        filter: `blur(${blur}px)`,
        transform: `scale(${scale})`,
        transformOrigin: "50% 20%",
      }}
    >
      <div
        style={{
          height: 48,
          display: "flex",
          alignItems: "center",
          gap: 10,
          paddingLeft: 24,
          borderBottom: "1px solid rgba(148,163,184,0.22)",
          background: "linear-gradient(180deg, rgba(255,255,255,.92), rgba(246,250,255,.78))",
        }}
      >
        {["#fb7185", "#fbbf24", "#34d399"].map((color) => (
          <span key={color} style={{ width: 12, height: 12, borderRadius: 99, background: color }} />
        ))}
        <div
          style={{
            marginLeft: 12,
            height: 24,
            width: 440,
            borderRadius: 99,
            background: "rgba(226,238,253,.9)",
            color: "#315070",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            paddingLeft: 18,
            fontWeight: 700,
          }}
        >
          bazhuayu
        </div>
      </div>
      <div style={{ position: "relative", width: 984, height: 1002, overflow: "hidden", background: "#eaf4ff" }}>
        <div
          style={{
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            transformOrigin: "50% 0%",
            transition: "none",
          }}
        >
          <Img src={img(src)} style={{ width: 984, height: 553.5, display: "block" }} />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(7,24,49,${dim})`,
          }}
        />
      </div>
    </div>
  );
};

const CropClone: React.FC<{
  crop: Crop;
  left: number;
  top: number;
  width: number;
  opacity: number;
  lift?: number;
  scale?: number;
}> = ({ crop, left, top, width, opacity, lift = 0, scale = 1 }) => {
  const height = (crop.h / crop.w) * width;
  const pixelScale = 2;
  const s = width / crop.w;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: top - lift,
        width,
        height,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
        borderRadius: 22,
        overflow: "hidden",
        boxShadow: "0 34px 76px rgba(16,48,94,.28)",
        border: "1px solid rgba(148, 197, 255, .62)",
        background: "white",
      }}
    >
      <Img
        src={img(crop.src)}
        style={{
          position: "absolute",
          left: -crop.x * pixelScale * s,
          top: -crop.y * pixelScale * s,
          width: 3840 * s,
          height: 2160 * s,
        }}
      />
    </div>
  );
};

const CardHighlight: React.FC<{
  show: number;
  x: number;
  y: number;
  w: number;
  h: number;
  red?: boolean;
}> = ({ show, x, y, w, h, red = false }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      opacity: show,
      borderRadius: 16,
      border: `2px solid ${red ? "#ef4444" : "#2f8cff"}`,
      boxShadow: red ? "0 0 24px rgba(239,68,68,.42)" : "0 0 24px rgba(47,140,255,.48)",
      background: red ? "rgba(239,68,68,.07)" : "rgba(47,140,255,.05)",
    }}
  />
);

const Highlight: React.FC<{
  show: number;
  x: number;
  y: number;
  w: number;
  h: number;
  red?: boolean;
}> = () => null;

const CardStage: React.FC<{
  id: CardId;
  show: number;
  activeBoxes: Array<{ key: string; show: number; red?: boolean; pad?: number }>;
}> = ({ id, show, activeBoxes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spec = cardSpecs[id];
  const cardW = spec.displayW;
  const cardH = (spec.h / spec.w) * cardW;
  const left = (W - cardW) / 2;
  const top = 420;
  const s = cardW / spec.w;
  const lift = spring({ frame, fps, config: { damping: 22, stiffness: 70 } });

  return (
    <div
      style={{
        position: "absolute",
        left,
        top: top - 18 * lift,
        width: cardW,
        height: cardH,
        opacity: show,
        transform: `scale(${0.975 + 0.025 * lift})`,
        transformOrigin: "50% 50%",
        borderRadius: 26,
        boxShadow: "0 42px 92px rgba(16,48,94,.26)",
      }}
    >
      <Img
        src={img(spec.src)}
        style={{
          width: cardW,
          height: cardH,
          borderRadius: 26,
          display: "block",
        }}
      />
      {activeBoxes.map(({ key, show: boxShow, red = false, pad = 10 }, index) => {
        const box = spec.boxes[key];
        if (!box) return null;
        return (
          <CardHighlight
            key={`${key}-${index}`}
            show={show * boxShow}
            x={(box.x - pad) * s}
            y={(box.y - pad) * s}
            w={(box.w + pad * 2) * s}
            h={(box.h + pad * 2) * s}
            red={red}
          />
        );
      })}
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; opacity: number; click?: number }> = ({ x, y, opacity, click = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity }}>
    <div
      style={{
        position: "absolute",
        left: -18,
        top: -18,
        width: 36,
        height: 36,
        borderRadius: 99,
        border: "2px solid rgba(47,140,255,.65)",
        transform: `scale(${1 + click * 0.7})`,
        opacity: click,
      }}
    />
    <div
      style={{
        width: 0,
        height: 0,
        borderLeft: "16px solid #0f2f57",
        borderTop: "11px solid transparent",
        borderBottom: "11px solid transparent",
        transform: "rotate(45deg)",
        filter: "drop-shadow(0 4px 7px rgba(15,23,42,.3))",
      }}
    />
  </div>
);

const Label: React.FC<{ show: number; x: number; y: number; text: string; red?: boolean }> = () => null;

const Subtitle = () => {
  const frame = useCurrentFrame();
  const t = sec(frame);
  const current = captions.find((item) => inRange(t, item.start, item.end)) ?? captions[captions.length - 1];
  const local = current ? Math.min(fade(frame, current.start, current.end, 5), 1) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 86,
        top: 1368,
        width: 908,
        height: 104,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: local,
        background: "rgba(255,255,255,.76)",
        border: "1px solid rgba(145,183,226,.35)",
        borderRadius: 24,
        backdropFilter: "blur(18px)",
        boxShadow: "0 18px 55px rgba(30,64,175,.12)",
      }}
    >
      <div
        style={{
          maxWidth: 840,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          fontSize: 50,
          lineHeight: "62px",
          fontWeight: 900,
          color: "#102844",
          letterSpacing: 0,
        }}
      >
        {current?.text}
      </div>
    </div>
  );
};

const FlowHint: React.FC<{ show: number }> = ({ show }) => (
  <div style={{ position: "absolute", left: 156, top: 1110, width: 760, height: 76, opacity: show }}>
    {["订单", "退款", "回款", "佣金", "投流费"].map((item, i) => (
      <React.Fragment key={item}>
        <div
          style={{
            position: "absolute",
            left: i * 136,
            top: 0,
            width: 104,
            height: 48,
            borderRadius: 16,
            background: "rgba(255,255,255,.82)",
            border: "1px solid rgba(59,130,246,.22)",
            color: "#1556a8",
            display: "grid",
            placeItems: "center",
            fontSize: 22,
            fontWeight: 900,
            boxShadow: "0 12px 28px rgba(30,64,175,.12)",
          }}
        >
          {item}
        </div>
        {i < 4 && (
          <div
            style={{
              position: "absolute",
              left: i * 136 + 108,
              top: 23,
              width: 24,
              height: 2,
              background: "linear-gradient(90deg, rgba(47,140,255,.18), rgba(47,140,255,.72))",
            }}
          />
        )}
      </React.Fragment>
    ))}
  </div>
);

const AiTyping: React.FC<{ text: string; show: number; progress: number }> = ({ text, show, progress }) => (
  <div
    style={{
      position: "absolute",
      left: 552,
      top: 1060,
      width: 420,
      height: 58,
      opacity: show,
      borderRadius: 29,
      background: "rgba(255,255,255,.92)",
      border: "1px solid rgba(96,165,250,.35)",
      boxShadow: "0 18px 42px rgba(30,64,175,.16)",
      color: "#14345d",
      fontSize: 24,
      fontWeight: 850,
      display: "flex",
      alignItems: "center",
      padding: "0 24px",
      whiteSpace: "nowrap",
      overflow: "hidden",
    }}
  >
    {text.slice(0, Math.max(0, Math.floor(text.length * progress)))}
    <span style={{ marginLeft: 2, color: "#2f8cff" }}>|</span>
  </div>
);

export const EcommerceBackendSrtDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const baseSrc =
    t >= 63.133
      ? aiGmv
      : t >= 61.333
        ? aiRefund
        : t >= 59.833
          ? aiProfit
          : t >= 16.1 && t < 45.066
            ? sku
            : top;
  const overviewBlur = clampInterp(frame, [0, 20, 42], [5, 1, 0]);
  const overviewLift = spring({ frame, fps, config: { damping: 24, stiffness: 55 } });
  const dim =
    (inRange(t, 5.3, 16.1) || inRange(t, 17.733, 31.4) || inRange(t, 33.1, 45.066) || inRange(t, 47.366, 57.166) || inRange(t, 58.633, 67.466))
      ? 0.18
      : 0;

  const aiShow = fade(frame, 58.633, 67.466);
  const platformShow = 0;
  const skuShow = 0;
  const profitShow = 0;
  const listShow = 0;
  const financeShow = 0;
  const aiFocus = clampInterp(frame, [f(57.166), f(58.633)], [0, 1]) * clampInterp(frame, [f(66.9), f(67.466)], [1, 0.72]);
  const browserZoom = 1 + aiFocus * 0.65;
  const browserPanX = -520 * aiFocus;
  const browserPanY = -54 * aiFocus;

  const cursorX = clampInterp(frame, [0, f(5.3), f(16.1), f(24.833), f(31.4), f(45.066), f(58.633)], [160, 430, 420, 404, 560, 810, 850]);
  const cursorY = clampInterp(frame, [0, f(5.3), f(16.1), f(24.833), f(31.4), f(45.066), f(58.633)], [300, 690, 990, 1040, 660, 940, 1160]);
  const cursorShow = Math.max(
    fade(frame, 5.12, 5.72),
    fade(frame, 17.46, 18.2),
    fade(frame, 24.62, 25.08),
    fade(frame, 32.84, 33.42),
    fade(frame, 46.98, 47.64),
    fade(frame, 58.52, 59.08),
  );

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, #eaf5ff 0%, #f8fbff 42%, #edf6ff 100%)",
        fontFamily: "'OPPO Sans', 'Microsoft YaHei', Arial, sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: W,
          height: H,
          background:
            "linear-gradient(120deg, rgba(47,140,255,.09), transparent 38%, rgba(14,165,233,.08) 82%)",
        }}
      />
      <BrowserFrame
        src={baseSrc}
        dim={dim}
        blur={overviewBlur}
        scale={clampInterp(frame, [0, 110], [0.96, 1])}
        lift={10 * overviewLift}
        zoom={browserZoom}
        panX={browserPanX}
        panY={browserPanY}
      />

      <FlowHint show={fade(frame, 8.1, 14.8) * 0.92} />

      <CardStage
        id="revenue"
        show={fade(frame, 5.3, 16.1)}
        activeBoxes={[
          { key: "platformShare", show: fade(frame, 7.3, 10.5), pad: 18 },
          { key: "platformList", show: fade(frame, 8.1, 16.1), pad: 12 },
        ]}
      />

      <CardStage
        id="refundSku"
        show={fade(frame, 16.1, 31.4)}
        activeBoxes={[
          { key: "title", show: fade(frame, 16.1, 19.133), pad: 14 },
          { key: "refundRate30", show: fade(frame, 20.7, 24.833), pad: 14 },
          { key: "firstRow", show: fade(frame, 24.833, 31.4), red: true, pad: 8 },
          { key: "forty", show: fade(frame, 26.433, 29.433), red: true, pad: 10 },
          { key: "redWarn", show: fade(frame, 27.766, 31.4), red: true, pad: 10 },
        ]}
      />

      <CardStage
        id="skuProfit"
        show={fade(frame, 31.4, 45.066)}
        activeBoxes={[
          { key: "formula", show: fade(frame, 35.366, 40.966), pad: 12 },
          { key: "refund30", show: fade(frame, 34.566, 35.366), pad: 10 },
          { key: "top3", show: fade(frame, 40.966, 43.566), pad: 10 },
          { key: "bottom3", show: fade(frame, 42.3, 45.066), red: true, pad: 10 },
        ]}
      />

      <CardStage
        id="reportSkuProfit"
        show={fade(frame, 45.066, 57.166)}
        activeBoxes={[
          { key: "title", show: fade(frame, 45.066, 49.233), pad: 14 },
          { key: "summary", show: fade(frame, 49.233, 52), pad: 10 },
          { key: "profitTop", show: fade(frame, 52, 53.9), pad: 10 },
          { key: "riskTop", show: fade(frame, 53.9, 55.633), red: true, pad: 10 },
          { key: "profitTop", show: fade(frame, 55.633, 57.166), pad: 10 },
        ]}
      />

      <CropClone crop={crops.platform} left={118} top={560} width={835} opacity={0} lift={22 * platformShow} scale={1 + platformShow * 0.035} />
      <Highlight show={fade(frame, 7.3, 9.533)} x={208} y={610} w={340} h={150} />
      <Highlight show={fade(frame, 9.533, 10.5)} x={520} y={610} w={358} h={150} />
      <Highlight show={fade(frame, 10.5, 11.8)} x={414} y={800} w={500} h={120} />
      <Label show={fade(frame, 14.5, 16.1)} x={348} y={1028} text="各大平台数据一次到位" />

      <CropClone crop={crops.skuList} left={124} top={690} width={840} opacity={0} lift={22 * skuShow} scale={1 + skuShow * 0.04} />
      <Highlight show={fade(frame, 19.133, 20.7)} x={168} y={808} w={310} h={238} />
      <Highlight show={fade(frame, 20.7, 24.833)} x={315} y={875} w={142} h={178} />
      <Label show={fade(frame, 22.066, 24.833)} x={525} y={1020} text="单品级真实退款率" />

      <Highlight show={fade(frame, 24.833, 26.433)} x={205} y={782} w={620} h={78} />
      <Label show={fade(frame, 24.833, 27.2)} x={178} y={720} text="GMV 排名第 1" />
      <Highlight show={fade(frame, 26.433, 29.433)} x={385} y={816} w={144} h={44} red />
      <Label show={fade(frame, 27.766, 31.4)} x={565} y={720} text="高退款风险" red />
      <Label show={fade(frame, 29.433, 31.4)} x={352} y={1032} text="不是爆品 是亏品" red />

      <CropClone crop={crops.profitBoard} left={108} top={540} width={860} opacity={0} lift={24 * profitShow} scale={1 + profitShow * 0.035} />
      <Highlight show={fade(frame, 34.566, 35.366)} x={158} y={914} w={410} h={72} />
      <Highlight show={fade(frame, 35.366, 37.233)} x={152} y={650} w={275} h={160} />
      <Highlight show={fade(frame, 37.233, 38.633)} x={432} y={650} w={440} h={160} />
      <Highlight show={fade(frame, 38.633, 40.966)} x={588} y={875} w={320} h={120} />
      <Label show={fade(frame, 39.2, 40.966)} x={346} y={1020} text="真实到手利润" />

      <CropClone crop={crops.financeRank} left={124} top={710} width={830} opacity={0} lift={18 * (listShow || financeShow)} scale={1 + (listShow || financeShow) * 0.035} />
      <Highlight show={fade(frame, 42.3, 45.066)} x={150} y={832} w={800} h={210} />
      <Label show={fade(frame, 43.566, 45.066)} x={365} y={1034} text="红绿标注 一眼看清" />

      <Highlight show={fade(frame, 49.233, 50.766)} x={192} y={862} w={250} h={120} />
      <Highlight show={fade(frame, 52, 53.9)} x={325} y={850} w={180} h={80} />
      <Highlight show={fade(frame, 53.9, 57.166)} x={625} y={850} w={250} h={122} />
      <Label show={fade(frame, 55.633, 57.166)} x={336} y={1032} text="真正看净利润排名" />

      <Highlight show={fade(frame, 58.633, 59.833)} x={635} y={1138} w={320} h={68} />
      <AiTyping text="哪个SKU利润最高" show={fade(frame, 59.833, 61.333)} progress={clampInterp(frame, [f(59.833), f(60.7)], [0, 1])} />
      <AiTyping text="哪些SKU退款最多" show={fade(frame, 61.333, 63.133)} progress={clampInterp(frame, [f(61.333), f(62.1)], [0, 1])} />
      <AiTyping text="GMV排前五实际利润多少" show={fade(frame, 63.133, 66.233)} progress={clampInterp(frame, [f(63.133), f(64.35)], [0, 1])} />
      <Label show={fade(frame, 66.233, 67.466)} x={618} y={1180} text="秒回精确数据" />

      <Cursor
        x={cursorX}
        y={cursorY}
        opacity={cursorShow}
        click={Math.max(
          fade(frame, 5.28, 5.58),
          fade(frame, 17.7, 18.2),
          fade(frame, 33.1, 33.35),
          fade(frame, 47.28, 47.58),
          fade(frame, 58.633, 59.0),
        )}
      />
      <Subtitle />
    </AbsoluteFill>
  );
};

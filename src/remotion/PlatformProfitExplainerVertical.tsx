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
const WIDTH = 1080;
const HEIGHT = 1920;
export const PLATFORM_PROFIT_EXPLAINER_FRAMES = Math.round(36.5 * FPS);

type Segment = {
  start: number;
  end: number;
  text: string;
};

export const correctedSegments: Segment[] = [
  { start: 0, end: 1.666, text: "淘宝的利润没扣运费险" },
  { start: 1.666, end: 3.2, text: "三个店光是运费险，每个月吃掉8万" },
  { start: 3.2, end: 6.3, text: "抖音的利润没扣达人佣金" },
  { start: 6.3, end: 10.6, text: "精选联盟10%到30%的佣金，是另出结算单的" },
  { start: 10.6, end: 13.533, text: "两个店每个月达人佣金，加起来十几万" },
  { start: 13.533, end: 16.433, text: "拼多多退款是 T+1 实时冲减了" },
  { start: 16.433, end: 20.333, text: "但推广佣金次月才结算，当月利润又虚了一块" },
  { start: 20.333, end: 23.766, text: "京东 POP 商家，仓储物流费按季度结算" },
  { start: 23.766, end: 25.433, text: "当月根本看不到这笔钱" },
  { start: 25.433, end: 29.533, text: "每个后台看起来都在赚钱，但扣的费用不一样" },
  { start: 29.533, end: 31.966, text: "扣的时间不一样，扣的理由也不一样" },
  { start: 31.966, end: 34.8, text: "你把这8个数字加起来，当做你的利润" },
  { start: 34.8, end: 36.5, text: "其实就是刻舟求剑" },
];

type PlatformKey = "taobao" | "douyin" | "pdd" | "jd";

declare const require:
  | {
      context?: (
        directory: string,
        useSubdirectories: boolean,
        regExp: RegExp,
      ) => {
        keys: () => string[];
        (id: string): string | { default?: string };
      };
    }
  | undefined;

const scanPlatformAssets = () => {
  const fallback = [
    { name: "taobao.png", src: staticFile("pingtai/taobao.png") },
    { name: "douyin.png", src: staticFile("pingtai/douyin.png") },
    { name: "pdd.png", src: staticFile("pingtai/pdd.png") },
    { name: "jd.png", src: staticFile("pingtai/jd.png") },
  ];

  if (!require?.context) {
    return fallback;
  }

  try {
    const context = require.context("../../public/pingtai", false, /\.(png|jpe?g|webp|svg)$/i);
    return context.keys().map((key) => {
      const imported = context(key);
      return {
        name: key.replace("./", ""),
        src: typeof imported === "string" ? imported : imported.default ?? staticFile(`pingtai/${key.replace("./", "")}`),
      };
    });
  } catch {
    return fallback;
  }
};

const platformAssets = scanPlatformAssets();

const pickPlatformImage = (key: PlatformKey) => {
  const aliases: Record<PlatformKey, string[]> = {
    taobao: ["taobao", "淘宝"],
    douyin: ["douyin", "抖音"],
    pdd: ["pinduoduo", "pdd", "拼多多"],
    jd: ["jingdong", "jd", "京东"],
  };
  const scored = platformAssets
    .map((asset) => {
      const lower = asset.name.toLowerCase();
      const score = aliases[key].reduce((sum, alias) => sum + (lower.includes(alias.toLowerCase()) ? alias.length : 0), 0);
      return { ...asset, score };
    })
    .sort((a, b) => b.score - a.score);
  return scored[0]?.score > 0
    ? scored[0].src
    : staticFile(`pingtai/${key === "taobao" ? "taobao" : key === "douyin" ? "douyin" : key === "pdd" ? "pdd" : "jd"}.png`);
};

const icons: Record<PlatformKey, string> = {
  taobao: pickPlatformImage("taobao"),
  douyin: pickPlatformImage("douyin"),
  pdd: pickPlatformImage("pdd"),
  jd: pickPlatformImage("jd"),
};

const secToFrame = (seconds: number) => seconds * FPS;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const interp = (frame: number, input: number[], output: number[]) =>
  interpolate(frame, input, output, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const localProgress = (frame: number, start: number, end: number) =>
  clamp((frame - secToFrame(start)) / Math.max(1, secToFrame(end - start)));

const fadeScene = (frame: number, start: number, end: number, edge = 14) =>
  Math.min(
    interp(frame, [secToFrame(start), secToFrame(start) + edge], [0, 1]),
    interp(frame, [secToFrame(end) - edge, secToFrame(end)], [1, 0]),
  );

const smooth = (value: number) => value * value * (3 - 2 * value);

const Background = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 18;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #edf7ff 0%, #fbfdff 46%, #eaf5ff 100%)" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(64,131,198,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(64,131,198,.08) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          transform: `translateY(${drift}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -180,
          top: 180,
          width: 1360,
          height: 900,
          background: "radial-gradient(circle at 50% 40%, rgba(55,151,232,.16), rgba(55,151,232,0) 62%)",
        }}
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 120 + i * 190,
            top: 270 + ((frame * (0.2 + i * 0.03)) % 930),
            width: 120,
            height: 1,
            background: "linear-gradient(90deg, transparent, rgba(34,118,214,.42), transparent)",
            opacity: 0.52,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const GlassCard: React.FC<{
  left: number;
  top: number;
  width: number;
  height: number;
  children: React.ReactNode;
  opacity?: number;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ left, top, width, height, children, opacity = 1, scale = 1, style }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width,
      height,
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: "50% 50%",
      borderRadius: 34,
      background: "linear-gradient(145deg, rgba(255,255,255,.92), rgba(237,247,255,.72))",
      border: "1px solid rgba(95,154,218,.26)",
      boxShadow: "0 34px 88px rgba(31,91,154,.18), inset 0 1px 0 rgba(255,255,255,.9)",
      backdropFilter: "blur(18px)",
      overflow: "hidden",
      ...style,
    }}
  >
    {children}
  </div>
);

const PlatformIcon: React.FC<{ src: string; size: number; left?: number; top?: number }> = ({ src, size, left, top }) => (
  <div
    style={{
      position: left === undefined ? "relative" : "absolute",
      left,
      top,
      width: size,
      height: size,
      borderRadius: size / 2,
      background: "#fff",
      display: "grid",
      placeItems: "center",
      boxShadow: "0 20px 45px rgba(29,78,153,.16)",
      border: "1px solid rgba(138,181,229,.34)",
      overflow: "hidden",
    }}
  >
    <Img src={src} style={{ width: size * 0.84, height: size * 0.84, objectFit: "contain" }} />
  </div>
);

const ProfitBar: React.FC<{ progress: number; deduction?: number; label?: string }> = ({ progress, deduction = 0, label }) => {
  const fill = 640 * progress;
  const cut = 640 * deduction;
  return (
    <div style={{ position: "relative", width: 640, height: 58, borderRadius: 30, background: "#e3effb", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: fill,
          height: 58,
          borderRadius: 30,
          background: "linear-gradient(90deg, #4fa3ff, #1a71dd)",
        }}
      />
      {cut > 0 && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: cut,
            height: 58,
            background: "linear-gradient(90deg, rgba(255,180,82,.2), rgba(255,144,49,.72))",
            borderLeft: "2px solid rgba(255,255,255,.75)",
          }}
        />
      )}
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#12365f", fontSize: 22, fontWeight: 900 }}>
        {label}
      </div>
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode; x?: number; y?: number; color?: string; size?: number; opacity?: number }> = ({
  children,
  x,
  y,
  color = "#1769c9",
  size = 28,
  opacity = 1,
}) => (
  <div
    style={{
      position: x === undefined ? "relative" : "absolute",
      left: x,
      top: y,
      opacity,
      padding: "14px 22px",
      borderRadius: 22,
      background: "rgba(255,255,255,.78)",
      border: "1px solid rgba(107,164,226,.28)",
      boxShadow: "0 16px 36px rgba(29,78,153,.12)",
      color,
      fontSize: size,
      fontWeight: 900,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

const SceneCamera: React.FC<{ children: React.ReactNode; scale: number; x?: number; y?: number; opacity: number }> = ({
  children,
  scale,
  x = 0,
  y = 0,
  opacity,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity,
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      transformOrigin: "50% 46%",
    }}
  >
    {children}
  </div>
);

const TaobaoScene = () => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, 0, 3.2);
  const s = interp(frame, [0, 18], [0, 1]);
  const deduct = smooth(clamp((p - 0.42) / 0.32));
  const zoom = smooth(clamp((p - 0.65) / 0.25)) * 0.028;
  return (
    <SceneCamera opacity={fadeScene(frame, 0, 3.2)} scale={0.99 + s * 0.02 + zoom} x={20 * deduct} y={-10}>
      <GlassCard left={125} top={310} width={830} height={790} scale={0.97 + s * 0.03}>
        <PlatformIcon src={icons.taobao} size={178} left={58} top={46} />
        <div style={{ position: "absolute", left: 266, top: 72, color: "#173f69", fontSize: 42, fontWeight: 950 }}>淘宝利润卡片</div>
        <div style={{ position: "absolute", left: 266, top: 134, color: "#6f88a5", fontSize: 27, fontWeight: 800 }}>后台显示利润</div>
        <div style={{ position: "absolute", left: 88, top: 250, fontSize: 72, fontWeight: 950, color: "#0c2e50" }}>¥320,000</div>
        <div style={{ position: "absolute", left: 88, top: 382 }}>
          <ProfitBar progress={1} deduction={0.25 * deduct} label="利润条被运费险扣走一段" />
        </div>
        <div
          style={{
            position: "absolute",
            left: 430 + 42 * deduct,
            top: 455 - 24 * deduct,
            opacity: deduct,
            fontSize: 82,
            fontWeight: 950,
            color: "#e67825",
            filter: "drop-shadow(0 14px 24px rgba(230,120,37,.16))",
          }}
        >
          -¥80,000
        </div>
        <Chip x={100} y={470} opacity={deduct} color="#c46b1b" size={34}>运费险 / 月</Chip>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 110 + i * 210,
              top: 600,
              width: 150,
              height: 120,
              borderRadius: 28,
              background: "rgba(255,255,255,.75)",
              border: "1px solid rgba(121,174,230,.24)",
              boxShadow: "0 16px 36px rgba(29,78,153,.1)",
              display: "grid",
              placeItems: "center",
              color: "#1a4a78",
              fontSize: 28,
              fontWeight: 900,
              opacity: interp(frame, [18 + i * 5, 32 + i * 5], [0, 1]),
            }}
          >
            店铺 {i + 1}
          </div>
        ))}
      </GlassCard>
      <div
        style={{
          position: "absolute",
          left: 820,
          top: 715,
          width: 320,
          height: 5,
          opacity: smooth(clamp((p - 0.83) / 0.16)),
          background: "linear-gradient(90deg, rgba(37,126,226,.05), rgba(37,126,226,.85), rgba(37,126,226,0))",
          boxShadow: "0 0 24px rgba(37,126,226,.35)",
        }}
      />
    </SceneCamera>
  );
};

const DouyinScene = () => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, 3.2, 13.533);
  const slide = smooth(clamp((p - 0.18) / 0.22));
  const rate = smooth(clamp((p - 0.38) / 0.28));
  const shop = smooth(clamp((p - 0.72) / 0.16));
  const camX = interp(frame, [secToFrame(3.2), secToFrame(7.6), secToFrame(11.2), secToFrame(13.2)], [50, -55, 0, 0]);
  return (
    <SceneCamera opacity={fadeScene(frame, 3.2, 13.533)} scale={1.015 + rate * 0.03} x={camX}>
      <GlassCard left={96} top={320} width={470} height={740}>
        <PlatformIcon src={icons.douyin} size={168} left={151} top={54} />
        <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", color: "#173f69", fontSize: 38, fontWeight: 950 }}>后台利润</div>
        <div style={{ position: "absolute", top: 335, width: "100%", textAlign: "center", color: "#0c2e50", fontSize: 64, fontWeight: 950 }}>¥480,000</div>
        <div style={{ position: "absolute", left: 64, top: 485 }}>
          <ProfitBar progress={0.76 - rate * 0.18} deduction={rate * 0.24} label="未在此卡片扣除" />
        </div>
      </GlassCard>
      <GlassCard left={460 + 210 * (1 - slide)} top={382} width={520} height={646} opacity={0.22 + slide * 0.78} style={{ borderStyle: "solid" }}>
        <div style={{ position: "absolute", left: 54, top: 56, color: "#173f69", fontSize: 38, fontWeight: 950 }}>达人佣金结算单</div>
        <div style={{ position: "absolute", left: 54, top: 136, width: 410, height: 2, background: "linear-gradient(90deg, #4ba0ff, rgba(75,160,255,0))" }} />
        <Chip x={54} y={182} size={30}>精选联盟</Chip>
        <div style={{ position: "absolute", left: 54, top: 292, color: "#0c2e50", fontSize: 84, fontWeight: 950 }}>10% - 30%</div>
        <Chip x={54} y={410} size={30} color="#5b6e86">另行结算</Chip>
        <div style={{ position: "absolute", left: 54, top: 522, width: 410, height: 18, borderRadius: 20, background: "#dfeaf6", overflow: "hidden" }}>
          <div style={{ width: 100 + rate * 220, height: 18, borderRadius: 20, background: "linear-gradient(90deg, #56b6ff, #236fd7)" }} />
        </div>
      </GlassCard>
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 210 + i * 240,
            top: 1100,
            width: 190,
            height: 116,
            borderRadius: 30,
            background: "rgba(255,255,255,.78)",
            border: "1px solid rgba(107,164,226,.28)",
            boxShadow: "0 16px 36px rgba(29,78,153,.1)",
            display: "grid",
            placeItems: "center",
            color: "#1a4a78",
            fontSize: 30,
            fontWeight: 900,
            opacity: shop,
          }}
        >
          店铺 {i + 1}
        </div>
      ))}
      <div style={{ position: "absolute", left: 600, top: 1103, opacity: shop, color: "#0c2e50", fontSize: 70, fontWeight: 950 }}>
        十几万/月
      </div>
      <div style={{ position: "absolute", left: 160, top: 1240, width: 760, height: 3, opacity: smooth(clamp((p - 0.9) / 0.08)), background: "linear-gradient(90deg, transparent, rgba(49,135,231,.72), transparent)" }} />
    </SceneCamera>
  );
};

const PddScene = () => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, 13.533, 20.333);
  const refund = smooth(clamp((p - 0.16) / 0.22));
  const next = smooth(clamp((p - 0.52) / 0.28));
  const labels = ["当日", "T+1", "本月", "次月"];
  return (
    <SceneCamera opacity={fadeScene(frame, 13.533, 20.333)} scale={1.01 + next * 0.035} x={interp(frame, [secToFrame(13.533), secToFrame(17.4), secToFrame(20.333)], [34, -32, 0])}>
      <PlatformIcon src={icons.pdd} size={176} left={108} top={330} />
      <div style={{ position: "absolute", left: 310, top: 365, color: "#173f69", fontSize: 42, fontWeight: 950 }}>拼多多结算时间轴</div>
      <div style={{ position: "absolute", left: 160, top: 610, width: 800, height: 8, borderRadius: 8, background: "linear-gradient(90deg, #2c87e8, #90c8ff)" }} />
      {labels.map((label, i) => (
        <div key={label}>
          <div style={{ position: "absolute", left: 164 + i * 250, top: 580, width: 58, height: 58, borderRadius: 40, background: "#fff", border: "4px solid #4e9dea", boxShadow: "0 12px 28px rgba(41,121,209,.16)" }} />
          <div style={{ position: "absolute", left: 128 + i * 250, top: 665, width: 130, textAlign: "center", color: "#0c2e50", fontSize: label === "T+1" || label === "次月" ? 62 : 42, fontWeight: 950 }}>{label}</div>
        </div>
      ))}
      <Chip x={328} y={765} color="#df7435" size={34} opacity={refund}>退款 实时冲减</Chip>
      <div style={{ position: "absolute", left: 402, top: 720, width: 0, height: 92, borderLeft: "5px solid rgba(226,111,48,.75)", opacity: refund }} />
      <Chip x={720} y={835 - next * 115} color="#627184" size={34} opacity={0.34 + next * 0.66}>推广佣金 次月结算</Chip>
      <div style={{ position: "absolute", left: 806, top: 670, width: 0, height: 208, borderLeft: next < 0.8 ? "4px dashed rgba(96,113,132,.45)" : "5px solid rgba(41,121,209,.72)", opacity: 0.9 }} />
      <GlassCard left={188} top={960} width={704} height={246}>
        <div style={{ position: "absolute", left: 48, top: 40, color: "#173f69", fontSize: 34, fontWeight: 950 }}>当月利润</div>
        <div style={{ position: "absolute", left: 48, top: 96, color: "#0c2e50", fontSize: 66, fontWeight: 950 }}>¥260,000</div>
        <Chip x={406} y={74} color="#d47c21" size={30} opacity={next}>虚高</Chip>
        <div style={{ position: "absolute", left: 380, top: 152, color: "#66788c", fontSize: 27, fontWeight: 900, opacity: next }}>未结算推广佣金</div>
      </GlassCard>
    </SceneCamera>
  );
};

const JdScene = () => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, 20.333, 25.433);
  const quarter = smooth(clamp((p - 0.18) / 0.25));
  const drop = smooth(clamp((p - 0.62) / 0.24));
  return (
    <SceneCamera opacity={fadeScene(frame, 20.333, 25.433)} scale={1.015 + drop * 0.03} x={interp(frame, [secToFrame(20.333), secToFrame(22.8), secToFrame(25.433)], [28, -20, 0])}>
      <GlassCard left={92} top={340} width={390} height={650}>
        <PlatformIcon src={icons.jd} size={172} left={109} top={54} />
        <div style={{ position: "absolute", top: 270, width: "100%", textAlign: "center", color: "#173f69", fontSize: 38, fontWeight: 950 }}>京东 POP 商家</div>
        <div style={{ position: "absolute", left: 58, top: 374, color: "#0c2e50", fontSize: 58, fontWeight: 950 }}>¥210,000</div>
        <Chip x={75} y={496} color="#627184" size={30}>当月未扣除</Chip>
      </GlassCard>
      <GlassCard left={520} top={325} width={468} height={690} opacity={quarter}>
        <div style={{ position: "absolute", left: 44, top: 46, color: "#173f69", fontSize: 40, fontWeight: 950 }}>季度日历</div>
        {["1月", "2月", "3月"].map((m, i) => (
          <div key={m} style={{ position: "absolute", left: 48 + i * 136, top: 138, width: 108, height: 350, borderRadius: 26, background: "rgba(235,245,255,.9)", border: "1px solid rgba(107,164,226,.22)", display: "grid", placeItems: "start center", paddingTop: 26, color: "#173f69", fontSize: 35, fontWeight: 950 }}>
            {m}
          </div>
        ))}
        <Chip x={82} y={520 - drop * 32} color="#315070" size={31} opacity={0.5 + drop * 0.5}>仓储费</Chip>
        <Chip x={238} y={566 - drop * 78} color="#315070" size={31} opacity={0.5 + drop * 0.5}>物流费</Chip>
        <div style={{ position: "absolute", left: 372, top: 280, width: 0, height: 300, borderLeft: "4px dashed rgba(96,113,132,.42)", opacity: 1 - drop * 0.35 }} />
        <div style={{ position: "absolute", left: 68, bottom: 54, width: 330, height: 54, borderRadius: 28, background: "#dceaf8", overflow: "hidden" }}>
          <div style={{ width: 330 - drop * 120, height: 54, background: "linear-gradient(90deg, #4fa3ff, #1a71dd)" }} />
        </div>
      </GlassCard>
    </SceneCamera>
  );
};

const SummaryCard: React.FC<{ icon: string; title: string; note: string; left: number; top: number; opacity: number }> = ({ icon, title, note, left, top, opacity }) => (
  <GlassCard left={left} top={top} width={390} height={260} opacity={opacity} style={{ borderRadius: 28 }}>
    <PlatformIcon src={icon} size={116} left={30} top={32} />
    <div style={{ position: "absolute", left: 166, top: 46, color: "#173f69", fontSize: 34, fontWeight: 950 }}>{title}</div>
    <div style={{ position: "absolute", left: 166, top: 104, width: 184, color: "#516a84", fontSize: 26, fontWeight: 850, lineHeight: "34px" }}>{note}</div>
  </GlassCard>
);

const SummaryScene = () => {
  const frame = useCurrentFrame();
  const p = localProgress(frame, 25.433, 36.5);
  const reveal = smooth(clamp((p - 0.04) / 0.18));
  const diagram = smooth(clamp((p - 0.25) / 0.24));
  const river = smooth(clamp((p - 0.56) / 0.24));
  const title = smooth(clamp((p - 0.79) / 0.08));
  return (
    <SceneCamera opacity={fadeScene(frame, 25.433, 36.5, 10)} scale={1.02 + title * 0.025} y={-12}>
      <div style={{ opacity: reveal }}>
        <SummaryCard icon={icons.taobao} title="淘宝" note="运费险" left={116} top={270} opacity={1} />
        <SummaryCard icon={icons.douyin} title="抖音" note="达人佣金另单" left={574} top={270} opacity={1} />
        <SummaryCard icon={icons.pdd} title="拼多多" note="推广佣金次月" left={116} top={560} opacity={1} />
        <SummaryCard icon={icons.jd} title="京东 POP" note="仓储物流季度" left={574} top={560} opacity={1} />
      </div>
      <GlassCard left={150} top={888} width={780} height={330} opacity={diagram * (1 - title * 0.92)}>
        {["后台利润数字", "费用扣减层", "真实经营判断"].map((text, i) => (
          <div key={text} style={{ position: "absolute", left: 52 + i * 246, top: 72, width: 190, height: 118, borderRadius: 28, background: "rgba(255,255,255,.78)", border: "1px solid rgba(107,164,226,.24)", display: "grid", placeItems: "center", color: "#173f69", fontSize: 27, fontWeight: 950, textAlign: "center", lineHeight: "36px" }}>
            {text}
          </div>
        ))}
        {[0, 1].map((i) => (
          <div key={i} style={{ position: "absolute", left: 247 + i * 246, top: 130, width: 48, height: 4, background: "linear-gradient(90deg, #63a9ef, #1a71dd)" }} />
        ))}
        {["当月", "T+1", "次月", "季度"].map((text, i) => (
          <Chip key={text} x={74 + i * 168} y={230} size={25} opacity={diagram} color={i % 2 ? "#2371c9" : "#627184"}>{text}</Chip>
        ))}
      </GlassCard>
      <div style={{ position: "absolute", left: 110, top: 1205, width: 860, height: 96, opacity: river, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -80 + (frame % 90), top: 38, width: 960, height: 12, borderRadius: 12, background: "linear-gradient(90deg, rgba(53,142,232,0), rgba(53,142,232,.42), rgba(53,142,232,0))" }} />
        <div style={{ position: "absolute", left: 280, top: 14, width: 190, height: 58, borderRadius: 20, background: "rgba(255,255,255,.72)", color: "#173f69", fontSize: 24, fontWeight: 950, display: "grid", placeItems: "center", border: "1px solid rgba(107,164,226,.26)" }}>利润数字标记</div>
        <div style={{ position: "absolute", left: 512, top: 4, width: 4, height: 78, borderRadius: 4, background: "rgba(22,77,135,.45)" }} />
        <div style={{ position: "absolute", left: 532, top: 24, color: "#315070", fontSize: 26, fontWeight: 900 }}>用旧口径量动态利润</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 950,
          width: 900,
          textAlign: "center",
          opacity: title,
          textShadow: "0 18px 45px rgba(255,255,255,.88)",
          color: "#0c2e50",
          fontSize: 70,
          lineHeight: "86px",
          fontWeight: 950,
        }}
      >
        把后台数字直接相加，就是刻舟求剑
      </div>
    </SceneCamera>
  );
};

const SmartSubtitle = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const current =
    correctedSegments.find((segment) => t >= segment.start && t < segment.end) ??
    correctedSegments[correctedSegments.length - 1];
  const opacity = fadeScene(frame, current.start, current.end, 5);
  const long = current.text.length > 22;
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 1362,
        width: 840,
        minHeight: long ? 122 : 104,
        maxHeight: 136,
        borderRadius: 28,
        background: "rgba(255,255,255,.78)",
        border: "1px solid rgba(128,173,224,.32)",
        boxShadow: "0 18px 54px rgba(31,91,154,.15)",
        backdropFilter: "blur(18px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px 42px",
        opacity,
      }}
    >
      <div
        style={{
          color: "#102844",
          fontSize: long ? 46 : 52,
          lineHeight: long ? "58px" : "64px",
          fontWeight: 950,
          textAlign: "center",
          maxWidth: 780,
          letterSpacing: 0,
        }}
      >
        {current.text}
      </div>
    </div>
  );
};

const SafeGuides = () => null;

export const PlatformProfitExplainerVertical: React.FC = () => (
  <AbsoluteFill
    style={{
      width: WIDTH,
      height: HEIGHT,
      overflow: "hidden",
      fontFamily: "'Microsoft YaHei UI', 'Microsoft YaHei', 'PingFang SC', Arial, sans-serif",
    }}
  >
    <Background />
    <TaobaoScene />
    <DouyinScene />
    <PddScene />
    <JdScene />
    <SummaryScene />
    <SmartSubtitle />
    <SafeGuides />
  </AbsoluteFill>
);

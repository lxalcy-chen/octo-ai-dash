import type {CSSProperties} from "react";
import {
	AbsoluteFill,
	Easing,
	interpolate,
	useCurrentFrame,
	useVideoConfig,
} from "remotion";
import {
	BadgeCheck,
	BarChart3,
	Bot,
	Boxes,
	ChartNoAxesCombined,
	CircleDollarSign,
	ClipboardCheck,
	FileSearch,
	FileText,
	Gauge,
	LineChart,
	ReceiptText,
	ScanLine,
	ShieldAlert,
	Sparkles,
	Target,
	TrendingUp,
	WalletCards,
} from "lucide-react";

const clamp = {
	extrapolateLeft: "clamp" as const,
	extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const popEase = Easing.bezier(0.18, 0.95, 0.18, 1);

const p = (
	frame: number,
	fps: number,
	start: number,
	end: number,
	easing = easeOut,
) =>
	interpolate(frame, [start * fps, end * fps], [0, 1], {
		...clamp,
		easing,
	});

const focusAgents = [
	{
		name: "利润预测智能体",
		desc: "基于销售、成本、退款、投流数据预测利润走势",
		tags: ["利润趋势", "成本波动", "未来预估"],
		icon: TrendingUp,
		tone: "#2563eb",
		demo: "profit",
	},
	{
		name: "税务风险扫描智能体",
		desc: "自动识别税务异常、发票缺口与合规风险",
		tags: ["风险等级", "异常项", "整改建议"],
		icon: ShieldAlert,
		tone: "#0ea5e9",
		demo: "tax",
	},
	{
		name: "盈亏平衡测算智能体",
		desc: "测算销售额、成本、毛利率之间的保本临界点",
		tags: ["保本销量", "保本GMV", "安全边际"],
		icon: Target,
		tone: "#1d4ed8",
		demo: "breakeven",
	},
	{
		name: "自动对账智能体",
		desc: "自动匹配订单、回款、平台扣费与退款流水",
		tags: ["订单匹配", "流水核对", "异常差异"],
		icon: ClipboardCheck,
		tone: "#0284c7",
		demo: "reconcile",
	},
	{
		name: "素材优化智能体",
		desc: "分析素材表现，辅助优化投放创意与转化效率",
		tags: ["点击率", "转化率", "素材评分"],
		icon: Sparkles,
		tone: "#3b82f6",
		demo: "creative",
	},
	{
		name: "投流监控智能体",
		desc: "实时监测广告消耗、转化波动与预算异常",
		tags: ["消耗监控", "转化波动", "预算预警"],
		icon: LineChart,
		tone: "#0f73d7",
		demo: "ads",
	},
	{
		name: "ROI保本智能体",
		desc: "根据成本结构动态计算投放保本ROI红线",
		tags: ["保本ROI", "安全区间", "止损提醒"],
		icon: Gauge,
		tone: "#2563eb",
		demo: "roi",
	},
] as const;

const matrixNames = [
	"店铺巡检智能体",
	"商品分析智能体",
	"广告复盘智能体",
	"经营日报智能体",
	"爆品分析智能体",
	"库存预警智能体",
	"客诉分析智能体",
	"数据抓取智能体",
	"竞品分析智能体",
	"售后分析智能体",
	"现金流监控智能体",
	"SKU诊断智能体",
	...focusAgents.map((agent) => agent.name),
];

const matrixIcons = [
	FileSearch,
	BarChart3,
	ChartNoAxesCombined,
	FileText,
	TrendingUp,
	Boxes,
	ReceiptText,
	ScanLine,
	Target,
	BadgeCheck,
	WalletCards,
	Gauge,
	...focusAgents.map((agent) => agent.icon),
];

export const EcommerceAgentMatrixVertical = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const seconds = frame / fps;
	const intro = p(frame, fps, 0.2, 1.5, easeInOut);
	const titleIn = p(frame, fps, 1.1, 2.4, easeOut);
	const focusPhase = p(frame, fps, 4.9, 5.5, easeInOut);
	const close = p(frame, fps, 14, 14.65, easeInOut);
	const finalText = p(frame, fps, 14.18, 14.86, easeOut);
	const focusIndex = Math.min(
		focusAgents.length - 1,
		Math.max(0, Math.floor(((seconds - 5) / 9) * focusAgents.length)),
	);
	const focusStart = 5 + focusIndex * (9 / focusAgents.length);
	const focusEnd = focusStart + 9 / focusAgents.length;
	const agent = focusAgents[focusIndex];

	return (
		<AbsoluteFill style={stageStyle}>
			<Background frame={frame} fps={fps} focus={focusPhase} close={close} />
			<Header titleIn={titleIn} focus={focusPhase} close={close} />
			<AgentMatrix
				frame={frame}
				fps={fps}
				intro={intro}
				focus={focusPhase}
				close={close}
				focusIndex={focusIndex}
			/>
			<FocusAgentCard
				key={agent.name}
				frame={frame}
				fps={fps}
				agent={agent}
				start={focusStart}
				end={focusEnd}
				visible={focusPhase * (1 - close)}
			/>
			<FinalMessage reveal={finalText} close={close} />
			<SoftVignette />
		</AbsoluteFill>
	);
};

const Background = ({
	frame,
	fps,
	focus,
	close,
}: {
	frame: number;
	fps: number;
	focus: number;
	close: number;
}) => {
	const scan = (frame * 1.7) % 1920;
	const orbit = p(frame, fps, 0, 15, Easing.linear);

	return (
		<div style={{position: "absolute", inset: 0, overflow: "hidden"}}>
			<div
				style={{
					position: "absolute",
					inset: 0,
					background:
						"linear-gradient(180deg, #f8fbff 0%, #edf7ff 48%, #ffffff 100%)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					inset: 0,
					backgroundImage:
						"linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.07) 1px, transparent 1px)",
					backgroundSize: "78px 78px",
					opacity: 0.52 - focus * 0.12,
					transform: `translateY(${-frame * 0.11}px)`,
					maskImage:
						"linear-gradient(180deg, transparent 0%, black 14%, black 82%, transparent 100%)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 130,
					right: 130,
					top: 180,
					height: 1080,
					borderRadius: 120,
					background:
						"radial-gradient(circle at 50% 26%, rgba(59,130,246,0.22), transparent 42%), radial-gradient(circle at 50% 76%, rgba(14,165,233,0.14), transparent 54%)",
					filter: "blur(22px)",
					opacity: 0.82,
					transform: `rotate(${orbit * 4}deg) scale(${1 + focus * 0.04 + close * 0.02})`,
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 0,
					right: 0,
					top: scan - 120,
					height: 220,
					background:
						"linear-gradient(180deg, transparent, rgba(125,211,252,0.20), rgba(255,255,255,0.54), transparent)",
					opacity: 0.38 * (1 - close),
					mixBlendMode: "screen",
				}}
			/>
		</div>
	);
};

const Header = ({
	titleIn,
	focus,
	close,
}: {
	titleIn: number;
	focus: number;
	close: number;
}) => (
	<div
		style={{
			position: "absolute",
			left: 84,
			right: 84,
			top: 122 - focus * 34 - close * 16,
			height: 220,
			opacity: titleIn * (1 - close * 0.55),
			transform: `translateY(${(1 - titleIn) * 38}px) scale(${1 - focus * 0.05})`,
			textAlign: "center",
			zIndex: 7,
		}}
	>
		<div style={workbenchPillStyle}>
			<Bot size={26} />
			<span>AI Agent 工作台</span>
		</div>
		<div style={heroTitleStyle}>20+ 实用电商Agent智能体</div>
		<div style={heroSubStyle}>应用中心 · 智能体矩阵 · 业务工作单元</div>
	</div>
);

const AgentMatrix = ({
	frame,
	fps,
	intro,
	focus,
	close,
	focusIndex,
}: {
	frame: number;
	fps: number;
	intro: number;
	focus: number;
	close: number;
	focusIndex: number;
}) => {
	const rows = 5;
	const cols = 4;
	const activeName = focusAgents[focusIndex].name;

	return (
		<div
			style={{
				position: "absolute",
				left: 70,
				right: 70,
				top: 380 - focus * 92 + close * 90,
				height: 1080,
				perspective: 1400,
				opacity: intro,
				transform: `scale(${1 - focus * 0.13 + close * 0.03})`,
				filter: `blur(${focus * 2.3 * (1 - close)}px)`,
				zIndex: 2,
			}}
		>
			<div
				style={{
					position: "absolute",
					inset: 0,
					borderRadius: 64,
					border: "1px solid rgba(147,197,253,0.22)",
					background:
						"linear-gradient(135deg, rgba(255,255,255,0.52), rgba(219,239,255,0.24))",
					boxShadow:
						"0 46px 140px rgba(37,99,235,0.13), inset 0 1px 0 rgba(255,255,255,0.72)",
					backdropFilter: "blur(20px)",
				}}
			/>
			{matrixNames.slice(0, rows * cols).map((name, index) => {
				const row = Math.floor(index / cols);
				const col = index % cols;
				const enter = p(frame, fps, 0.45 + row * 0.12 + col * 0.08, 1.7 + row * 0.12 + col * 0.08, easeOut);
				const Icon = matrixIcons[index % matrixIcons.length];
				const isActive = name === activeName;
				const x = 52 + col * 220;
				const y = 74 + row * 178;
				const depth = (row - 2) * 18;
				const lift = (1 - enter) * 360;
				const sidePull = focus * (col < 2 ? -34 : 34);

				return (
					<MiniAgentCard
						key={`${name}-${index}`}
						name={name}
						Icon={Icon}
						index={index}
						x={x + sidePull}
						y={y + lift + focus * 70 + close * (row - 2) * 18}
						depth={depth}
						enter={enter}
						dim={focus * (isActive ? 0.1 : 0.58)}
						close={close}
					/>
				);
			})}
		</div>
	);
};

const MiniAgentCard = ({
	name,
	Icon,
	index,
	x,
	y,
	depth,
	enter,
	dim,
	close,
}: {
	name: string;
	Icon: typeof Bot;
	index: number;
	x: number;
	y: number;
	depth: number;
	enter: number;
	dim: number;
	close: number;
}) => {
	const rotate = (index % 4) * 1.2 - 1.8;
	const tone = index % 3 === 0 ? "#2563eb" : index % 3 === 1 ? "#0ea5e9" : "#38bdf8";

	return (
		<div
			style={{
				position: "absolute",
				left: 0,
				top: 0,
				width: 196,
				height: 132,
				borderRadius: 26,
				border: `1px solid ${tone}30`,
				background:
					"linear-gradient(135deg, rgba(255,255,255,0.88), rgba(226,241,255,0.62))",
				boxShadow:
					"0 28px 82px rgba(37,99,235,0.13), inset 0 1px 0 rgba(255,255,255,0.82)",
				backdropFilter: "blur(18px)",
				opacity: enter * (1 - dim) * (0.75 + close * 0.25),
				transform: `translate3d(${x}px, ${y}px, ${depth}px) rotateX(${8 - close * 5}deg) rotateZ(${rotate}deg) scale(${0.84 + enter * 0.16 + close * 0.04})`,
				transformOrigin: "50% 50%",
				overflow: "hidden",
			}}
		>
			<div
				style={{
					position: "absolute",
					left: 18,
					top: 18,
					width: 44,
					height: 44,
					borderRadius: 15,
					display: "grid",
					placeItems: "center",
					color: "white",
					background: `linear-gradient(135deg, ${tone}, #7dd3fc)`,
				}}
			>
				<Icon size={23} strokeWidth={1.9} />
			</div>
			<div
				style={{
					position: "absolute",
					left: 18,
					right: 14,
					bottom: 22,
					color: "#164a83",
					fontSize: 22,
					lineHeight: 1.12,
					fontWeight: 920,
				}}
			>
				{name}
			</div>
			<div
				style={{
					position: "absolute",
					right: -20,
					top: -20,
					width: 88,
					height: 88,
					borderRadius: 99,
					background: `${tone}16`,
				}}
			/>
		</div>
	);
};

const FocusAgentCard = ({
	frame,
	fps,
	agent,
	start,
	end,
	visible,
}: {
	frame: number;
	fps: number;
	agent: (typeof focusAgents)[number];
	start: number;
	end: number;
	visible: number;
}) => {
	const local = Math.max(0, Math.min(1, (frame / fps - start) / (end - start)));
	const inP = p(frame, fps, start, start + 0.2, popEase);
	const outP = p(frame, fps, end - 0.14, end, easeInOut);
	const demoP = p(frame, fps, start + 0.16, end - 0.14, Easing.linear);
	const Icon = agent.icon;

	return (
		<div
			style={{
				position: "absolute",
				left: 80,
				right: 80,
				top: 485,
				height: 840,
				zIndex: 8,
				opacity: visible * inP * (1 - outP),
				transform: `translateY(${(1 - inP) * 80 - outP * 40}px) scale(${0.92 + inP * 0.08 - outP * 0.04}) rotateX(${(1 - inP) * 8}deg)`,
				perspective: 1000,
			}}
		>
			<div
				style={{
					position: "absolute",
					inset: 0,
					borderRadius: 54,
					border: "1px solid rgba(147,197,253,0.38)",
					background:
						"linear-gradient(145deg, rgba(255,255,255,0.92), rgba(227,242,255,0.74))",
					boxShadow: `0 52px 160px ${agent.tone}22, inset 0 1px 0 rgba(255,255,255,0.92)`,
					backdropFilter: "blur(24px)",
					overflow: "hidden",
				}}
			>
				<div
					style={{
						position: "absolute",
						left: -80,
						top: -120,
						width: 420,
						height: 420,
						borderRadius: 999,
						background: `${agent.tone}17`,
						filter: "blur(8px)",
					}}
				/>
				<div
					style={{
						position: "absolute",
						right: -120,
						bottom: -100,
						width: 440,
						height: 440,
						borderRadius: 999,
						background: "rgba(125,211,252,0.17)",
						filter: "blur(10px)",
					}}
				/>
				<div style={{position: "absolute", left: 54, right: 54, top: 52}}>
					<div style={{display: "flex", alignItems: "center", gap: 22}}>
						<div
							style={{
								width: 84,
								height: 84,
								borderRadius: 28,
								display: "grid",
								placeItems: "center",
								color: "white",
								background: `linear-gradient(135deg, ${agent.tone}, #7dd3fc)`,
								boxShadow: `0 22px 54px ${agent.tone}38`,
							}}
						>
							<Icon size={42} strokeWidth={1.8} />
						</div>
						<div>
							<div style={focusTitleStyle}>{agent.name}</div>
							<div style={focusDescStyle}>{agent.desc}</div>
						</div>
					</div>
					<div style={tagRowStyle}>
						{agent.tags.map((tag, index) => (
							<span
								key={tag}
								style={{
									...tagStyle,
									opacity: p(frame, fps, start + 0.26 + index * 0.08, start + 0.54 + index * 0.08),
									transform: `translateY(${(1 - p(frame, fps, start + 0.26 + index * 0.08, start + 0.54 + index * 0.08)) * 16}px)`,
								}}
							>
								{tag}
							</span>
						))}
					</div>
				</div>
				<div style={demoShellStyle}>
					<BusinessDemo kind={agent.demo} progress={demoP} local={local} tone={agent.tone} />
				</div>
			</div>
		</div>
	);
};

const BusinessDemo = ({
	kind,
	progress,
	local,
	tone,
}: {
	kind: (typeof focusAgents)[number]["demo"];
	progress: number;
	local: number;
	tone: string;
}) => {
	if (kind === "profit") return <ProfitDemo progress={progress} tone={tone} />;
	if (kind === "tax") return <TaxDemo progress={progress} tone={tone} />;
	if (kind === "breakeven") return <BreakEvenDemo progress={progress} tone={tone} />;
	if (kind === "reconcile") return <ReconcileDemo progress={progress} tone={tone} />;
	if (kind === "creative") return <CreativeDemo progress={progress} tone={tone} />;
	if (kind === "ads") return <AdsDemo progress={progress} local={local} tone={tone} />;
	return <RoiDemo progress={progress} tone={tone} />;
};

const ProfitDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const solid = Math.min(1, progress * 1.35);
	const forecast = Math.max(0, Math.min(1, (progress - 0.45) / 0.55));
	return (
		<svg viewBox="0 0 820 360" style={svgStyle}>
			<DemoGrid />
			<rect x="510" y="42" width="250" height="260" rx="24" fill="rgba(37,99,235,0.06)" />
			<text x="556" y="78" fill="#5c789b" fontSize="24" fontWeight="800">未来预测区</text>
			<path d="M70 246 C150 220, 180 234, 250 184 C328 130, 386 168, 482 112" fill="none" stroke={tone} strokeWidth="9" strokeLinecap="round" strokeDasharray="620" strokeDashoffset={620 - 620 * solid} />
			<path d="M482 112 C548 92, 602 124, 682 72 C720 48, 750 54, 780 42" fill="none" stroke={tone} strokeWidth="8" strokeLinecap="round" strokeDasharray="18 18" strokeDashoffset={360 - 360 * forecast} opacity={forecast} />
			<circle cx={482} cy={112} r={12 + forecast * 5} fill={tone} opacity={solid} />
			<text x="64" y="316" fill="#55769f" fontSize="22" fontWeight="800">历史利润</text>
			<text x="656" y="316" fill={tone} fontSize="22" fontWeight="900">预估上行</text>
		</svg>
	);
};

const TaxDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const scanX = 58 + progress * 700;
	const docs = [
		{x: 90, y: 72, label: "发票"},
		{x: 330, y: 112, label: "流水"},
		{x: 560, y: 72, label: "报表"},
	];
	return (
		<div style={{position: "absolute", inset: 0}}>
			{docs.map((doc, index) => (
				<div key={doc.label} style={{...docCardStyle, left: doc.x, top: doc.y}}>
					<FileText size={38} color={tone} />
					<span>{doc.label}</span>
					<i style={{width: "72%"}} />
					<i style={{width: "48%"}} />
					{progress > 0.32 + index * 0.18 && (
						<b style={riskPointStyle}>异常</b>
					)}
				</div>
			))}
			<div
				style={{
					position: "absolute",
					left: scanX,
					top: 42,
					width: 6,
					height: 280,
					borderRadius: 99,
					background: "linear-gradient(180deg, transparent, #38bdf8, transparent)",
					boxShadow: "0 0 34px rgba(56,189,248,0.8)",
				}}
			/>
			<div style={{...scanLabelStyle, opacity: Math.min(1, progress * 2)}}>合规扫描中</div>
		</div>
	);
};

const BreakEvenDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const draw = Math.min(1, progress * 1.25);
	const dot = Math.max(0, Math.min(1, (progress - 0.45) / 0.35));
	return (
		<svg viewBox="0 0 820 360" style={svgStyle}>
			<DemoGrid />
			<path d="M78 286 L748 68" stroke={tone} strokeWidth="8" strokeLinecap="round" strokeDasharray="720" strokeDashoffset={720 - 720 * draw} />
			<path d="M78 236 L748 150" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" strokeDasharray="720" strokeDashoffset={720 - 720 * draw} />
			<circle cx="430" cy="172" r={18 + dot * 8} fill="white" stroke={tone} strokeWidth="8" opacity={dot} />
			<text x="450" y="164" fill={tone} fontSize="26" fontWeight="900" opacity={dot}>保本点</text>
			<text x="86" y="312" fill="#55769f" fontSize="22" fontWeight="800">销售额</text>
			<text x="632" y="178" fill="#64748b" fontSize="22" fontWeight="800">成本线</text>
		</svg>
	);
};

const ReconcileDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const rows = ["订单", "回款", "扣费", "退款"];
	return (
		<div style={{position: "absolute", inset: 0}}>
			<div style={{...billColumnStyle, left: 64}}>
				{rows.map((row, index) => <BillRow key={row} label={row} index={index} progress={progress} tone={tone} />)}
			</div>
			<div style={{...billColumnStyle, right: 64}}>
				{rows.map((row, index) => <BillRow key={row} label="流水" index={index} progress={progress} tone={tone} right />)}
			</div>
			<svg viewBox="0 0 820 360" style={svgStyle}>
				{rows.map((_, index) => {
					const rowP = Math.max(0, Math.min(1, (progress - index * 0.13) / 0.42));
					const y = 83 + index * 64;
					return (
						<path key={index} d={`M 260 ${y} C 340 ${y - 18}, 482 ${y + 18}, 560 ${y}`} fill="none" stroke={tone} strokeWidth="4" strokeDasharray="260" strokeDashoffset={260 - 260 * rowP} opacity={rowP} />
					);
				})}
			</svg>
		</div>
	);
};

const BillRow = ({
	label,
	index,
	progress,
	tone,
	right,
}: {
	label: string;
	index: number;
	progress: number;
	tone: string;
	right?: boolean;
}) => {
	const done = progress > 0.25 + index * 0.14;
	return (
		<div style={billRowStyle}>
			<span>{label}{index + 1}</span>
			{done && <BadgeCheck size={24} color={right ? "#22c55e" : tone} />}
		</div>
	);
};

const CreativeDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const lift = Math.max(0, Math.min(1, (progress - 0.36) / 0.52));
	return (
		<div style={{position: "absolute", inset: 0}}>
			<div style={{...creativeCardStyle, left: 92, top: 78, opacity: 0.76}}>
				<div style={creativeImageStyle} />
				<div style={creativeBarStyle} />
				<div style={{...scoreStyle, color: "#64748b"}}>评分 68</div>
			</div>
			<div
				style={{
					...creativeCardStyle,
					left: 430,
					top: 52 - lift * 18,
					boxShadow: `0 34px 90px ${tone}24`,
					transform: `scale(${0.92 + lift * 0.08})`,
				}}
			>
				<div style={{...creativeImageStyle, background: `linear-gradient(135deg, ${tone}, #7dd3fc)`}} />
				<div style={{...creativeBarStyle, width: `${45 + lift * 38}%`}} />
				<div style={{...scoreStyle, color: tone}}>评分 {Math.round(72 + lift * 19)}</div>
			</div>
			<div style={{...metricRiseStyle, opacity: lift, transform: `translateY(${(1 - lift) * 22}px)`}}>
				转化效率提升
			</div>
		</div>
	);
};

const AdsDemo = ({progress, local, tone}: {progress: number; local: number; tone: string}) => {
	const pulse = 0.5 + Math.sin(local * Math.PI * 12) * 0.5;
	const draw = Math.min(1, progress * 1.2);
	return (
		<svg viewBox="0 0 820 360" style={svgStyle}>
			<DemoGrid />
			<path d="M70 210 C132 142, 204 246, 276 174 C352 96, 416 230, 494 126 C574 30, 640 182, 756 94" fill="none" stroke={tone} strokeWidth="8" strokeLinecap="round" strokeDasharray="820" strokeDashoffset={820 - 820 * draw} />
			<rect x="552" y="56" width="168" height="104" rx="22" fill="rgba(239,68,68,0.09)" stroke="rgba(239,68,68,0.42)" strokeWidth="3" opacity={progress > 0.48 ? 1 : 0} />
			<circle cx="636" cy="108" r={34 + pulse * 8} fill="none" stroke="#ef4444" strokeWidth="5" opacity={progress > 0.48 ? 0.75 : 0} />
			<text x="584" y="204" fill="#ef4444" fontSize="24" fontWeight="900" opacity={progress > 0.48 ? 1 : 0}>预算异常</text>
			<text x="76" y="306" fill="#55769f" fontSize="22" fontWeight="800">广告消耗实时监控</text>
		</svg>
	);
};

const RoiDemo = ({progress, tone}: {progress: number; tone: string}) => {
	const needle = -112 + Math.min(1, progress * 1.25) * 150;
	return (
		<svg viewBox="0 0 820 360" style={svgStyle}>
			<path d="M190 260 A220 220 0 0 1 630 260" fill="none" stroke="#ef4444" strokeWidth="34" strokeLinecap="round" pathLength="100" strokeDasharray="38 100" />
			<path d="M190 260 A220 220 0 0 1 630 260" fill="none" stroke={tone} strokeWidth="34" strokeLinecap="round" pathLength="100" strokeDasharray="62 100" strokeDashoffset="-38" />
			<path d="M410 260 L410 96" stroke="#0f3d73" strokeWidth="10" strokeLinecap="round" transform={`rotate(${needle} 410 260)`} />
			<circle cx="410" cy="260" r="22" fill="#0f3d73" />
			<text x="330" y="318" fill={tone} fontSize="30" fontWeight="950">保本ROI红线</text>
			<text x="182" y="122" fill="#ef4444" fontSize="24" fontWeight="900">亏损区</text>
			<text x="548" y="122" fill={tone} fontSize="24" fontWeight="900">安全区</text>
		</svg>
	);
};

const DemoGrid = () => (
	<>
		{[0, 1, 2, 3].map((i) => (
			<line key={`h-${i}`} x1="52" x2="768" y1={74 + i * 66} y2={74 + i * 66} stroke="rgba(37,99,235,0.09)" strokeWidth="2" />
		))}
		{[0, 1, 2, 3, 4].map((i) => (
			<line key={`v-${i}`} y1="48" y2="306" x1={100 + i * 146} x2={100 + i * 146} stroke="rgba(37,99,235,0.07)" strokeWidth="2" />
		))}
	</>
);

const FinalMessage = ({reveal, close}: {reveal: number; close: number}) => (
	<div
		style={{
			position: "absolute",
			left: 92,
			right: 92,
			top: 1320,
			textAlign: "center",
			zIndex: 12,
			opacity: reveal,
			transform: `translateY(${(1 - reveal) * 36 - close * 18}px) scale(${0.94 + reveal * 0.06})`,
		}}
	>
		<div style={finalTitleStyle}>让AI接管重复工作</div>
		<div style={finalSubStyle}>让经营更智能</div>
	</div>
);

const SoftVignette = () => (
	<div
		style={{
			position: "absolute",
			inset: 0,
			pointerEvents: "none",
			background:
				"linear-gradient(180deg, rgba(255,255,255,0.36), transparent 18%, transparent 76%, rgba(255,255,255,0.48)), radial-gradient(circle at 50% 48%, transparent 0%, transparent 58%, rgba(37,99,235,0.10) 100%)",
			zIndex: 20,
		}}
	/>
);

const stageStyle: CSSProperties = {
	background: "#f8fbff",
	color: "#0f172a",
	fontFamily:
		'-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
	overflow: "hidden",
};

const workbenchPillStyle: CSSProperties = {
	width: "fit-content",
	margin: "0 auto 28px",
	padding: "15px 24px",
	borderRadius: 999,
	display: "flex",
	alignItems: "center",
	gap: 12,
	color: "#2563eb",
	fontSize: 24,
	fontWeight: 900,
	background: "rgba(255,255,255,0.74)",
	border: "1px solid rgba(147,197,253,0.34)",
	boxShadow: "0 18px 60px rgba(37,99,235,0.10)",
};

const heroTitleStyle: CSSProperties = {
	color: "#0f3d73",
	fontSize: 68,
	lineHeight: 1.08,
	fontWeight: 980,
	letterSpacing: 0,
	textShadow: "0 22px 60px rgba(37,99,235,0.13)",
};

const heroSubStyle: CSSProperties = {
	marginTop: 18,
	color: "#54749d",
	fontSize: 27,
	fontWeight: 780,
};

const focusTitleStyle: CSSProperties = {
	color: "#0f3d73",
	fontSize: 48,
	lineHeight: 1.12,
	fontWeight: 980,
	letterSpacing: 0,
};

const focusDescStyle: CSSProperties = {
	marginTop: 14,
	color: "#506f97",
	fontSize: 24,
	lineHeight: 1.34,
	fontWeight: 760,
	maxWidth: 680,
};

const tagRowStyle: CSSProperties = {
	display: "flex",
	gap: 16,
	marginTop: 34,
};

const tagStyle: CSSProperties = {
	padding: "13px 18px",
	borderRadius: 999,
	background: "rgba(37,99,235,0.08)",
	border: "1px solid rgba(37,99,235,0.16)",
	color: "#1d4ed8",
	fontSize: 22,
	fontWeight: 900,
	whiteSpace: "nowrap",
};

const demoShellStyle: CSSProperties = {
	position: "absolute",
	left: 54,
	right: 54,
	bottom: 54,
	height: 360,
	borderRadius: 38,
	border: "1px solid rgba(147,197,253,0.26)",
	background:
		"linear-gradient(135deg, rgba(255,255,255,0.66), rgba(240,248,255,0.46))",
	boxShadow: "inset 0 1px 0 rgba(255,255,255,0.78)",
	overflow: "hidden",
};

const svgStyle: CSSProperties = {
	position: "absolute",
	inset: 0,
	width: "100%",
	height: "100%",
};

const docCardStyle: CSSProperties = {
	position: "absolute",
	width: 170,
	height: 190,
	borderRadius: 28,
	padding: 20,
	display: "grid",
	alignContent: "start",
	gap: 13,
	color: "#164a83",
	fontSize: 25,
	fontWeight: 920,
	background: "rgba(255,255,255,0.78)",
	border: "1px solid rgba(147,197,253,0.24)",
	boxShadow: "0 24px 70px rgba(37,99,235,0.10)",
};

const riskPointStyle: CSSProperties = {
	position: "absolute",
	right: 14,
	bottom: 14,
	padding: "7px 11px",
	borderRadius: 99,
	color: "#ef4444",
	background: "rgba(239,68,68,0.10)",
	border: "1px solid rgba(239,68,68,0.22)",
	fontSize: 18,
	fontWeight: 900,
};

const scanLabelStyle: CSSProperties = {
	position: "absolute",
	left: 300,
	bottom: 30,
	color: "#2563eb",
	fontSize: 26,
	fontWeight: 930,
};

const billColumnStyle: CSSProperties = {
	position: "absolute",
	top: 48,
	width: 205,
	display: "grid",
	gap: 18,
};

const billRowStyle: CSSProperties = {
	height: 46,
	borderRadius: 16,
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	padding: "0 15px",
	color: "#164a83",
	fontSize: 20,
	fontWeight: 880,
	background: "rgba(255,255,255,0.72)",
	border: "1px solid rgba(147,197,253,0.20)",
};

const creativeCardStyle: CSSProperties = {
	position: "absolute",
	width: 260,
	height: 246,
	borderRadius: 30,
	padding: 18,
	background: "rgba(255,255,255,0.76)",
	border: "1px solid rgba(147,197,253,0.24)",
	boxShadow: "0 24px 70px rgba(37,99,235,0.10)",
};

const creativeImageStyle: CSSProperties = {
	height: 122,
	borderRadius: 22,
	background: "linear-gradient(135deg, rgba(148,163,184,0.42), rgba(219,234,254,0.78))",
};

const creativeBarStyle: CSSProperties = {
	marginTop: 20,
	width: "56%",
	height: 14,
	borderRadius: 99,
	background: "rgba(37,99,235,0.22)",
};

const scoreStyle: CSSProperties = {
	marginTop: 18,
	fontSize: 30,
	fontWeight: 950,
};

const metricRiseStyle: CSSProperties = {
	position: "absolute",
	left: 286,
	bottom: 32,
	padding: "12px 18px",
	borderRadius: 999,
	color: "#1d4ed8",
	background: "rgba(37,99,235,0.08)",
	border: "1px solid rgba(37,99,235,0.16)",
	fontSize: 22,
	fontWeight: 930,
};

const finalTitleStyle: CSSProperties = {
	color: "#0f3d73",
	fontSize: 72,
	lineHeight: 1.1,
	fontWeight: 980,
	letterSpacing: 0,
	textShadow: "0 22px 68px rgba(37,99,235,0.15)",
};

const finalSubStyle: CSSProperties = {
	marginTop: 24,
	color: "#55769f",
	fontSize: 36,
	fontWeight: 800,
};

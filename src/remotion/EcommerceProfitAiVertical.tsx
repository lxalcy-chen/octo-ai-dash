import type {CSSProperties} from "react";
import {
	AbsoluteFill,
	Easing,
	interpolate,
	useCurrentFrame,
	useVideoConfig,
} from "remotion";
import {
	Bot,
	CheckCircle2,
	Package,
	ReceiptText,
	ScanLine,
	ShieldCheck,
	Truck,
	Users,
	WalletCards,
	Zap,
} from "lucide-react";

const clamp = {
	extrapolateLeft: "clamp" as const,
	extrapolateRight: "clamp" as const,
};

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
const easeInOut = Easing.bezier(0.45, 0, 0.55, 1);
const pressureEase = Easing.bezier(0.2, 0.9, 0.18, 1);

const progress = (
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

const costBlocks = [
	{
		label: "投流成本",
		icon: Zap,
		side: "left",
		y: 96,
		start: 5.2,
		compress: 92,
		tone: "#2563eb",
	},
	{
		label: "平台费用",
		icon: WalletCards,
		side: "right",
		y: 96,
		start: 6.1,
		compress: 82,
		tone: "#0ea5e9",
	},
	{
		label: "物流成本",
		icon: Truck,
		side: "left",
		y: 226,
		start: 7,
		compress: 72,
		tone: "#38bdf8",
	},
	{
		label: "退货损耗",
		icon: Package,
		side: "right",
		y: 226,
		start: 7.9,
		compress: 66,
		tone: "#60a5fa",
	},
	{
		label: "人工成本",
		icon: Users,
		side: "left",
		y: 356,
		start: 8.8,
		compress: 58,
		tone: "#3b82f6",
	},
	{
		label: "税务成本",
		icon: ReceiptText,
		side: "right",
		y: 356,
		start: 9.7,
		compress: 52,
		tone: "#0284c7",
	},
] as const;

export const EcommerceProfitAiVertical = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const seconds = frame / fps;

	const intro = progress(frame, fps, 0.2, 1.2, easeInOut);
	const pressure = progress(frame, fps, 5, 12, pressureEase);
	const warning = progress(frame, fps, 12, 13, easeOut);
	const aiEnter = progress(frame, fps, 16, 17.4, easeInOut);
	const organize = progress(frame, fps, 16.8, 19, easeInOut);
	const finalHold = progress(frame, fps, 18, 19.4, easeOut);

	return (
		<AbsoluteFill style={stageStyle}>
			<Background frame={frame} fps={fps} aiEnter={aiEnter} />
			<TopAnalytics
				frame={frame}
				fps={fps}
				intro={intro}
				pressure={pressure}
				aiEnter={aiEnter}
			/>
			<ProfitPressure
				frame={frame}
				fps={fps}
				pressure={pressure}
				warning={warning}
				organize={organize}
				seconds={seconds}
			/>
			<SubtitleSafeBand />
			<AiResultArea
				frame={frame}
				fps={fps}
				aiEnter={aiEnter}
				organize={organize}
				finalHold={finalHold}
			/>
			<Vignette />
		</AbsoluteFill>
	);
};

const Background = ({
	frame,
	fps,
	aiEnter,
}: {
	frame: number;
	fps: number;
	aiEnter: number;
}) => {
	const scan = progress(frame, fps, 16, 18.2, easeInOut);
	const scanY = interpolate(scan, [0, 1], [630, 1120], clamp);

	return (
		<div style={{position: "absolute", inset: 0, overflow: "hidden"}}>
			<div
				style={{
					position: "absolute",
					inset: 0,
					background:
						"linear-gradient(180deg, #f8fbff 0%, #edf7ff 48%, #f9fcff 100%)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					inset: 0,
					backgroundImage:
						"linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.07) 1px, transparent 1px)",
					backgroundSize: "72px 72px",
					transform: `translateY(${-frame * 0.08}px)`,
					opacity: 0.55,
					maskImage:
						"linear-gradient(180deg, black 0%, black 60%, transparent 86%)",
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 100,
					right: 100,
					top: 88,
					height: 1020,
					background:
						"radial-gradient(circle at 50% 18%, rgba(14,165,233,0.23), transparent 42%), radial-gradient(circle at 50% 76%, rgba(37,99,235,0.12), transparent 50%)",
					filter: "blur(18px)",
					opacity: 0.78,
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 0,
					right: 0,
					top: scanY - 70,
					height: 140,
					background:
						"linear-gradient(180deg, transparent, rgba(14,165,233,0.32), rgba(255,255,255,0.86), transparent)",
					opacity: aiEnter,
					boxShadow: "0 0 80px rgba(14,165,233,0.42)",
					mixBlendMode: "screen",
				}}
			/>
		</div>
	);
};

const TopAnalytics = ({
	frame,
	fps,
	intro,
	pressure,
	aiEnter,
}: {
	frame: number;
	fps: number;
	intro: number;
	pressure: number;
	aiEnter: number;
}) => {
	const lineGrow = progress(frame, fps, 1.2, 4.7, easeInOut);
	const laterGrow = progress(frame, fps, 5, 15.8, Easing.linear);
	const sales = Math.round(interpolate(lineGrow + laterGrow * 0.55, [0, 1.55], [168, 342], clamp));
	const orders = Math.round(interpolate(lineGrow + laterGrow * 0.5, [0, 1.5], [23100, 48600], clamp));
	const shift = aiEnter * -16;

	return (
		<div
			style={{
				position: "absolute",
				left: 72,
				right: 72,
				top: 120,
				height: 500,
				opacity: intro,
				transform: `translateY(${(1 - intro) * 34 + shift}px)`,
			}}
		>
			<div style={glassPanelStyle}>
				<div style={panelHeaderStyle}>
					<span>经营数据</span>
					<span style={statusPillStyle}>持续增长</span>
				</div>
				<div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22}}>
					<MetricCard title="销售额" value={`${sales}万`} glow="#2563eb" />
					<MetricCard title="订单量" value={orders.toLocaleString("zh-CN")} glow="#0ea5e9" />
				</div>
				<div style={{position: "absolute", left: 40, right: 40, bottom: 36, height: 188}}>
					<SalesLine progress={lineGrow} laterGrow={laterGrow} pressure={pressure} />
					<OrderBars frame={frame} fps={fps} />
				</div>
			</div>
		</div>
	);
};

const MetricCard = ({
	title,
	value,
	glow,
}: {
	title: string;
	value: string;
	glow: string;
}) => (
	<div
		style={{
			height: 136,
			borderRadius: 28,
			background: "linear-gradient(135deg, rgba(255,255,255,0.78), rgba(219,239,255,0.46))",
			border: "1px solid rgba(147,197,253,0.34)",
			boxShadow: `0 22px 70px ${glow}18, inset 0 1px 0 rgba(255,255,255,0.86)`,
			padding: "24px 28px",
		}}
	>
		<div style={{fontSize: 26, color: "#4b6f9d", fontWeight: 760}}>{title}</div>
		<div style={{marginTop: 10, fontSize: 54, lineHeight: 1, color: "#0f3d73", fontWeight: 950}}>
			{value}
		</div>
	</div>
);

const SalesLine = ({
	progress: drawProgress,
	laterGrow,
	pressure,
}: {
	progress: number;
	laterGrow: number;
	pressure: number;
}) => {
	const path =
		"M 16 136 C 98 120, 138 122, 198 96 C 272 64, 336 92, 410 62 C 510 22, 608 50, 704 18 C 780 -4, 850 14, 932 -10";
	const dash = 1060;
	const offset = dash - dash * Math.min(1, drawProgress + laterGrow * 0.22);

	return (
		<svg viewBox="0 0 960 170" style={{position: "absolute", inset: 0, width: "100%", height: "100%"}}>
			<path d={path} fill="none" stroke="rgba(37,99,235,0.12)" strokeWidth={18} strokeLinecap="round" />
			<path
				d={path}
				fill="none"
				stroke="url(#salesGradient)"
				strokeWidth={9}
				strokeLinecap="round"
				strokeDasharray={dash}
				strokeDashoffset={offset}
			/>
			<circle
				cx={interpolate(drawProgress + laterGrow * 0.2, [0, 1.2], [16, 932], clamp)}
				cy={interpolate(drawProgress + laterGrow * 0.2, [0, 1.2], [136, 4], clamp)}
				r={9 + pressure * 2}
				fill="#2563eb"
				opacity={drawProgress}
			/>
			<defs>
				<linearGradient id="salesGradient" x1="0" x2="1">
					<stop offset="0%" stopColor="#60a5fa" />
					<stop offset="55%" stopColor="#2563eb" />
					<stop offset="100%" stopColor="#0ea5e9" />
				</linearGradient>
			</defs>
		</svg>
	);
};

const OrderBars = ({frame, fps}: {frame: number; fps: number}) => {
	const bars = [0.28, 0.42, 0.5, 0.62, 0.76, 0.88, 1];

	return (
		<div style={{position: "absolute", right: 4, bottom: 12, width: 260, height: 118, display: "flex", alignItems: "flex-end", gap: 14}}>
			{bars.map((bar, index) => {
				const grow = progress(frame, fps, 1.6 + index * 0.18, 3.1 + index * 0.18, easeOut);
				return (
					<div
						key={bar}
						style={{
							width: 24,
							height: `${26 + bar * 88 * grow}px`,
							borderRadius: 12,
							background:
								"linear-gradient(180deg, rgba(14,165,233,0.95), rgba(37,99,235,0.72))",
							boxShadow: "0 12px 28px rgba(37,99,235,0.18)",
							opacity: 0.88,
						}}
					/>
				);
			})}
		</div>
	);
};

const ProfitPressure = ({
	frame,
	fps,
	pressure,
	warning,
	organize,
	seconds,
}: {
	frame: number;
	fps: number;
	pressure: number;
	warning: number;
	organize: number;
	seconds: number;
}) => {
	const barIntro = progress(frame, fps, 5, 5.8, easeOut);
	const squeezeWidth = interpolate(pressure, [0, 1], [680, 112], clamp);
	const squeezeHeight = interpolate(pressure, [0, 1], [86, 28], clamp);
	const cleanFade = 1 - organize * 0.88;
	const warningOut = 1 - progress(frame, fps, 16, 16.6, easeInOut);

	return (
		<div style={{position: "absolute", left: 0, right: 0, top: 650, height: 470}}>
			<div
				style={{
					position: "absolute",
					left: 172,
					right: 172,
					top: 24,
					height: 418,
					borderRadius: 44,
					border: "1px solid rgba(147,197,253,0.22)",
					background: "linear-gradient(135deg, rgba(255,255,255,0.46), rgba(219,239,255,0.2))",
					boxShadow: "inset 0 1px 0 rgba(255,255,255,0.62)",
					opacity: barIntro * cleanFade,
				}}
			/>
			<div
				style={{
					position: "absolute",
					left: 0,
					right: 0,
					top: 40,
					textAlign: "center",
					fontSize: 38,
					fontWeight: 920,
					color: "#164a83",
					opacity: barIntro * cleanFade * (1 - warning * 0.45),
				}}
			>
				真实利润空间
			</div>
			<div
				style={{
					position: "absolute",
					left: "50%",
					top: 190,
					width: squeezeWidth,
					height: squeezeHeight,
					borderRadius: 999,
					background:
						"linear-gradient(90deg, rgba(37,99,235,0.92), rgba(14,165,233,0.95), rgba(125,211,252,0.95))",
					boxShadow: `0 0 ${44 + warning * 34}px rgba(37,99,235,${0.28 - warning * 0.1}), inset 0 1px 0 rgba(255,255,255,0.5)`,
					transform: `translateX(-50%) scaleY(${barIntro})`,
					opacity: barIntro * cleanFade,
				}}
			/>
			{costBlocks.map((block, index) => (
				<CostBlock
					key={block.label}
					block={block}
					frame={frame}
					fps={fps}
					pressure={pressure}
					organize={organize}
					seconds={seconds}
					index={index}
				/>
			))}
			<div
				style={{
					position: "absolute",
					left: 150,
					right: 150,
					top: 168,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					gap: 22,
					fontSize: 52,
					lineHeight: 1.08,
					fontWeight: 960,
					color: "#0f3d73",
					opacity: warning * warningOut,
					transform: `translateY(${(1 - warning) * 22}px)`,
					textShadow:
						"0 2px 0 rgba(255,255,255,0.92), 0 24px 70px rgba(37,99,235,0.28)",
					zIndex: 5,
				}}
			>
				<span>卖得多</span>
				<span style={{fontSize: 48, color: "#2563eb"}}>≠</span>
				<span>赚得多</span>
			</div>
		</div>
	);
};

const CostBlock = ({
	block,
	frame,
	fps,
	pressure,
	organize,
	seconds,
	index,
}: {
	block: (typeof costBlocks)[number];
	frame: number;
	fps: number;
	pressure: number;
	organize: number;
	seconds: number;
	index: number;
}) => {
	const enter = progress(frame, fps, block.start, block.start + 0.7, easeOut);
	const push = progress(frame, fps, block.start + 0.2, 12, pressureEase);
	const leftStart = block.side === "left" ? -260 : 1080;
	const restX = block.side === "left" ? 150 : 732;
	const pressX = block.side === "left" ? 310 + block.compress : 582 - block.compress;
	const finalX = restX * (1 - push) + pressX * push;
	const x = leftStart * (1 - enter) + finalX * enter;
	const y = block.y;
	const Icon = block.icon;
	const active = seconds >= block.start && seconds <= block.start + 1.55;
	const dimForWarning = seconds >= 12 && seconds < 16 ? 0.38 : 1;
	const labelOpacity = (active ? 1 : 0.12) * (1 - organize);
	const organizedX = 250 + (index % 3) * 205;
	const organizedY = 860 + Math.floor(index / 3) * 82;
	const moveX = x * (1 - organize) + organizedX * organize;
	const moveY = y * (1 - organize) + organizedY * organize;

	return (
		<div
			style={{
				position: "absolute",
				left: 0,
				top: 0,
				width: organize > 0.2 ? 164 : 202,
				height: organize > 0.2 ? 58 : 92,
				borderRadius: organize > 0.2 ? 18 : 26,
				border: `1px solid ${block.tone}38`,
				background:
					"linear-gradient(135deg, rgba(255,255,255,0.86), rgba(219,239,255,0.56))",
				boxShadow: `0 28px 72px ${block.tone}1f, inset 0 1px 0 rgba(255,255,255,0.86)`,
				backdropFilter: "blur(18px)",
				opacity: enter * (1 - organize * 0.08) * dimForWarning,
				transform: `translate3d(${moveX}px, ${moveY}px, 0) scale(${0.92 + enter * 0.08 - organize * 0.05})`,
				zIndex: 2,
			}}
		>
			<div
				style={{
					position: "absolute",
					left: organize > 0.2 ? 14 : 18,
					top: organize > 0.2 ? 13 : 18,
					width: organize > 0.2 ? 32 : 54,
					height: organize > 0.2 ? 32 : 54,
					borderRadius: organize > 0.2 ? 12 : 18,
					display: "grid",
					placeItems: "center",
					color: "white",
					background: block.tone,
					boxShadow: `0 14px 32px ${block.tone}55`,
				}}
			>
				<Icon size={organize > 0.2 ? 18 : 28} strokeWidth={1.9} />
			</div>
			<div
				style={{
					position: "absolute",
					left: organize > 0.2 ? 56 : 84,
					top: organize > 0.2 ? 17 : 28,
					fontSize: organize > 0.2 ? 20 : 28,
					fontWeight: 900,
					color: "#154273",
					opacity: labelOpacity,
					whiteSpace: "nowrap",
				}}
			>
				{block.label}
			</div>
		</div>
	);
};

const SubtitleSafeBand = () => (
	<div
		style={{
			position: "absolute",
			left: 0,
			right: 0,
			top: 1210,
			height: 200,
			background:
				"linear-gradient(180deg, rgba(248,251,255,0.10), rgba(248,251,255,0.78), rgba(248,251,255,0.12))",
			opacity: 0.82,
		}}
	/>
);

const AiResultArea = ({
	frame,
	fps,
	aiEnter,
	organize,
	finalHold,
}: {
	frame: number;
	fps: number;
	aiEnter: number;
	organize: number;
	finalHold: number;
}) => {
	const scanPulse = progress(frame, fps, 16, 17.5, easeOut);

	return (
		<div style={{position: "absolute", left: 0, right: 0, top: 1450, height: 330}}>
			<DataFlow frame={frame} fps={fps} opacity={0.22 + aiEnter * 0.32} />
			<div
				style={{
					position: "absolute",
					left: 88,
					top: 6,
					width: 728,
					height: 286,
					borderRadius: 38,
					border: "1px solid rgba(147,197,253,0.32)",
					background:
						"linear-gradient(135deg, rgba(255,255,255,0.82), rgba(219,239,255,0.58))",
					boxShadow:
						"0 36px 110px rgba(37,99,235,0.14), inset 0 1px 0 rgba(255,255,255,0.9)",
					backdropFilter: "blur(22px)",
					opacity: aiEnter,
					transform: `translateY(${(1 - aiEnter) * 28}px)`,
				}}
			>
				<div style={{position: "absolute", left: 36, top: 28, display: "flex", alignItems: "center", gap: 16}}>
					<div style={aiIconStyle}>
						<ScanLine size={28} />
					</div>
					<div style={{fontSize: 30, color: "#12467d", fontWeight: 940}}>AI利润分析</div>
				</div>
				<div style={{position: "absolute", left: 36, right: 36, top: 96, display: "grid", gap: 18}}>
					{[
						{label: "真实利润已核算", icon: CheckCircle2, start: 17.2},
						{label: "成本结构已归因", icon: WalletCards, start: 17.8},
						{label: "税务风险已识别", icon: ShieldCheck, start: 18.4},
					].map((item) => {
						const row = progress(frame, fps, item.start, item.start + 0.45, easeOut);
						const Icon = item.icon;
						return (
							<div
								key={item.label}
								style={{
									height: 46,
									display: "flex",
									alignItems: "center",
									gap: 14,
									color: "#1d4f86",
									fontSize: 25,
									fontWeight: 860,
									opacity: row,
									transform: `translateX(${(1 - row) * 22}px)`,
								}}
							>
								<Icon size={25} color="#2563eb" />
								<span>{item.label}</span>
							</div>
						);
					})}
				</div>
				<div
					style={{
						position: "absolute",
						left: 0,
						right: 0,
						top: 0,
						height: 3,
						background: "linear-gradient(90deg, transparent, #38bdf8, transparent)",
						opacity: scanPulse * (1 - finalHold * 0.35),
						transform: `translateY(${interpolate(scanPulse, [0, 1], [18, 252], clamp)}px)`,
						boxShadow: "0 0 24px rgba(56,189,248,0.9)",
					}}
				/>
			</div>
			<OctopusAssistant aiEnter={aiEnter} organize={organize} frame={frame} />
		</div>
	);
};

const DataFlow = ({
	frame,
	fps,
	opacity,
}: {
	frame: number;
	fps: number;
	opacity: number;
}) => {
	const appear = progress(frame, fps, 14.8, 16.4, easeInOut);
	const lines = [0, 1, 2, 3, 4, 5];

	return (
		<svg viewBox="0 0 1080 330" style={{position: "absolute", inset: 0, width: "100%", height: "100%", opacity: appear * opacity}}>
			{lines.map((line) => {
				const y = 52 + line * 42;
				const shift = (frame * (1.4 + line * 0.18)) % 180;
				return (
					<g key={line} transform={`translate(${-shift} 0)`}>
						<path
							d={`M 120 ${y} C 260 ${y - 38}, 358 ${y + 34}, 500 ${y} S 762 ${y - 20}, 960 ${y + 10}`}
							fill="none"
							stroke="rgba(37,99,235,0.25)"
							strokeWidth="2"
						/>
						<circle cx={220 + line * 92} cy={y - 18 + (line % 2) * 20} r="5" fill="#38bdf8" opacity="0.7" />
						<circle cx={520 + line * 68} cy={y + 8 - (line % 2) * 18} r="4" fill="#2563eb" opacity="0.55" />
					</g>
				);
			})}
		</svg>
	);
};

const OctopusAssistant = ({
	aiEnter,
	organize,
	frame,
}: {
	aiEnter: number;
	organize: number;
	frame: number;
}) => {
	const bob = Math.sin(frame / 18) * 5;

	return (
		<div
			style={{
				position: "absolute",
				right: 92,
				bottom: 18,
				width: 142,
				height: 142,
				opacity: aiEnter * 0.72,
				transform: `translateY(${(1 - aiEnter) * 26 + bob}px) scale(${0.92 + organize * 0.08})`,
			}}
		>
			<div
				style={{
					position: "absolute",
					left: 28,
					top: 10,
					width: 88,
					height: 82,
					borderRadius: "42px 42px 34px 34px",
					background: "linear-gradient(135deg, #2563eb, #38bdf8)",
					boxShadow: "0 24px 60px rgba(37,99,235,0.25), inset 0 1px 0 rgba(255,255,255,0.5)",
				}}
			>
				<Bot
					size={42}
					color="white"
					strokeWidth={1.8}
					style={{position: "absolute", left: 23, top: 20}}
				/>
			</div>
			{[0, 1, 2, 3].map((i) => (
				<div
					key={i}
					style={{
						position: "absolute",
						left: 28 + i * 22,
						top: 90 + (i % 2) * 5,
						width: 18,
						height: 42,
						borderRadius: 99,
						background: "linear-gradient(180deg, rgba(56,189,248,0.9), rgba(37,99,235,0.65))",
						transform: `rotate(${(i - 1.5) * 9 + Math.sin(frame / 14 + i) * 3}deg)`,
						transformOrigin: "50% 0%",
					}}
				/>
			))}
		</div>
	);
};

const Vignette = () => (
	<div
		style={{
			position: "absolute",
			inset: 0,
			pointerEvents: "none",
			background:
				"linear-gradient(180deg, rgba(255,255,255,0.24), transparent 16%, transparent 76%, rgba(255,255,255,0.32)), radial-gradient(circle at 50% 42%, transparent 0%, transparent 56%, rgba(37,99,235,0.08) 100%)",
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

const glassPanelStyle: CSSProperties = {
	position: "relative",
	height: "100%",
	borderRadius: 46,
	border: "1px solid rgba(147,197,253,0.34)",
	background: "linear-gradient(135deg, rgba(255,255,255,0.78), rgba(219,239,255,0.44))",
	boxShadow:
		"0 38px 120px rgba(37,99,235,0.16), inset 0 1px 0 rgba(255,255,255,0.9)",
	backdropFilter: "blur(22px)",
	padding: 38,
	overflow: "hidden",
};

const panelHeaderStyle: CSSProperties = {
	height: 54,
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	color: "#164a83",
	fontSize: 32,
	fontWeight: 930,
	marginBottom: 24,
};

const statusPillStyle: CSSProperties = {
	padding: "10px 18px",
	borderRadius: 999,
	background: "rgba(37,99,235,0.09)",
	border: "1px solid rgba(37,99,235,0.16)",
	color: "#2563eb",
	fontSize: 22,
	fontWeight: 850,
};

const aiIconStyle: CSSProperties = {
	width: 54,
	height: 54,
	borderRadius: 18,
	display: "grid",
	placeItems: "center",
	color: "white",
	background: "linear-gradient(135deg, #2563eb, #38bdf8)",
	boxShadow: "0 16px 38px rgba(37,99,235,0.28)",
};

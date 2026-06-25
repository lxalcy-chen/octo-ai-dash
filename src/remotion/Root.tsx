import { Composition } from "remotion";
import { CinematicDashboard } from "./CinematicDashboard";
import { CinematicAiShowcase } from "./CinematicAiShowcase";
import { CinematicDataEngine } from "./CinematicDataEngine";
import { CinematicAiInsight } from "./CinematicAiInsight";
import { CinematicAiGenesis } from "./CinematicAiGenesis";
import { CinematicAutonomousWorkflow } from "./CinematicAutonomousWorkflow";
import { CinematicMultiAgentCollaboration } from "./CinematicMultiAgentCollaboration";
import { EcommerceAiCalmVertical } from "./EcommerceAiCalmVertical";
import { EcommerceMorningAiAssistant } from "./EcommerceMorningAiAssistant";
import { EcommerceAgentMatrixVertical } from "./EcommerceAgentMatrixVertical";
import { EcommerceProfitAiVertical } from "./EcommerceProfitAiVertical";
import { OctopusOfficialBrandOpening } from "./OctopusOfficialBrandOpening";
import { OctopusCardFlythrough } from "./OctopusCardFlythrough";
import { OctopusDashboardVideo } from "./compositions/OctopusDashboardVideo";
import { AiQaDashboardExplainer } from "./AiQaDashboardExplainer";
import { FinalBrandScene } from "./FinalBrandScene";
import { EcommerceProfitScreenDemoVertical } from "./EcommerceProfitScreenDemoVertical";
import { BACKEND_SRT_DEMO_FRAMES, EcommerceBackendSrtDemo } from "./EcommerceBackendSrtDemo";
import {
  PLATFORM_PROFIT_EXPLAINER_FRAMES,
  PlatformProfitExplainerVertical,
} from "./PlatformProfitExplainerVertical";
import {
  CURRENT_BACKEND_COMPOSITE_FRAMES,
  CurrentBackendCompositeVertical,
} from "./CurrentBackendCompositeVertical";
import {
  CURRENT_BACKEND_VIDEO_FRAMES,
  CurrentBackendComposite,
} from "./CurrentBackendComposite";

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="CurrentBackendCompositeVideo69s"
        component={CurrentBackendComposite}
        durationInFrames={CURRENT_BACKEND_VIDEO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DebugBackendCamera"
        component={CurrentBackendComposite}
        durationInFrames={CURRENT_BACKEND_VIDEO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ debug: true }}
      />
      <Composition
        id="CurrentBackendCompositeVertical69s"
        component={CurrentBackendCompositeVertical}
        durationInFrames={CURRENT_BACKEND_COMPOSITE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PlatformProfitExplainerVertical36s"
        component={PlatformProfitExplainerVertical}
        durationInFrames={PLATFORM_PROFIT_EXPLAINER_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EcommerceBackendSrtDemo67s"
        component={EcommerceBackendSrtDemo}
        durationInFrames={BACKEND_SRT_DEMO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EcommerceProfitScreenDemoVertical65s"
        component={EcommerceProfitScreenDemoVertical}
        durationInFrames={1950}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FinalBazhuayuAgentBrandBg40s"
        component={FinalBrandScene}
        durationInFrames={1200}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          backgroundMode: "blueWhite",
        }}
      />
      <Composition
        id="FinalBazhuayuAgentBrandGreen40s"
        component={FinalBrandScene}
        durationInFrames={1200}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          backgroundMode: "greenScreen",
        }}
      />
      <Composition
        id="AiQaDashboardExplainer30s"
        component={AiQaDashboardExplainer}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="OctopusOfficialBrandOpening22s"
        component={OctopusOfficialBrandOpening}
        durationInFrames={660}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="EcommerceMorningAiAssistant15s"
        component={EcommerceMorningAiAssistant}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EcommerceAgentMatrixVertical15s"
        component={EcommerceAgentMatrixVertical}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EcommerceProfitAiVertical20s"
        component={EcommerceProfitAiVertical}
        durationInFrames={600}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EcommerceAiCalmVertical15s"
        component={EcommerceAiCalmVertical}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OctopusDashboardVideo21s"
        component={OctopusDashboardVideo}
        durationInFrames={630}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="CinematicDashboard10s"
        component={CinematicDashboard}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Octopus AI Data Command Center",
        }}
      />
      <Composition
        id="CinematicAiShowcase10s"
        component={CinematicAiShowcase}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Octopus AI Business Intelligence",
        }}
      />
      <Composition
        id="CinematicDataEngine10s"
        component={CinematicDataEngine}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Octopus AI Data Integration Engine",
        }}
      />
      <Composition
        id="CinematicAiInsight10s"
        component={CinematicAiInsight}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Octopus AI Strategic Insight Engine",
        }}
      />
      <Composition
        id="CinematicAiGenesis36s"
        component={CinematicAiGenesis}
        durationInFrames={1080}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "让AI理解商业",
        }}
      />
      <Composition
        id="CinematicAutonomousWorkflow20s"
        component={CinematicAutonomousWorkflow}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "AI Autonomous Workflow Showcase",
        }}
      />
      <Composition
        id="CinematicMultiAgentCollaboration20s"
        component={CinematicMultiAgentCollaboration}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Multi-Agent Collaboration Showcase",
        }}
      />
      <Composition
        id="OctopusCardFlythrough10s"
        component={OctopusCardFlythrough}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "八爪鱼Agent",
        }}
      />
    </>
  );
};

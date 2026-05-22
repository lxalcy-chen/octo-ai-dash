import { Composition } from "remotion";
import { CinematicDashboard } from "./CinematicDashboard";
import { CinematicAiShowcase } from "./CinematicAiShowcase";
import { CinematicDataEngine } from "./CinematicDataEngine";
import { CinematicAiInsight } from "./CinematicAiInsight";
import { CinematicAiGenesis } from "./CinematicAiGenesis";
import { CinematicAutonomousWorkflow } from "./CinematicAutonomousWorkflow";
import { CinematicMultiAgentCollaboration } from "./CinematicMultiAgentCollaboration";
import { EcommerceAiCalmVertical } from "./EcommerceAiCalmVertical";
import { EcommerceAgentMatrixVertical } from "./EcommerceAgentMatrixVertical";
import { EcommerceProfitAiVertical } from "./EcommerceProfitAiVertical";
import { OctopusCardFlythrough } from "./OctopusCardFlythrough";
import { OctopusDashboardVideo } from "./compositions/OctopusDashboardVideo";

export const RemotionRoot = () => {
  return (
    <>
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

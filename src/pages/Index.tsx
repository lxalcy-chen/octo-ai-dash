import { TopBar } from "@/components/octopus/TopBar";
import { SideNav } from "@/components/octopus/SideNav";
import { Dashboard } from "@/components/octopus/Dashboard";
import { ChatPanel } from "@/components/octopus/ChatPanel";

const Index = () => {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <SideNav />
        <main className="flex-1 flex overflow-hidden">
          <div className="w-[70%] overflow-y-auto scrollbar-thin p-6">
            <Dashboard />
          </div>
          <div className="w-[30%] border-l border-border/60 bg-card/60 backdrop-blur-sm flex flex-col">
            <ChatPanel />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;

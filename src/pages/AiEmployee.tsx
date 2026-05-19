import { EmployeeSideNav } from "@/components/octopus/EmployeeSideNav";
import { EmployeeDashboard } from "@/components/octopus/EmployeeDashboard";
import { ChatPanel } from "@/components/octopus/ChatPanel";

const AiEmployee = () => {
  return (
    <div className="flex flex-1 overflow-hidden">
      <EmployeeSideNav />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <EmployeeDashboard />
      </main>
      <aside className="w-[30%] min-w-[340px] max-w-[480px] border-l border-border/60 bg-card/60 backdrop-blur-md flex flex-col">
        <ChatPanel />
      </aside>
    </div>
  );
};

export default AiEmployee;

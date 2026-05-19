import { TopBar } from "@/components/octopus/TopBar";
import { SideNav } from "@/components/octopus/SideNav";
import { Dashboard } from "@/components/octopus/Dashboard";

const Index = () => {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <SideNav />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Dashboard />
        </main>
      </div>
    </div>
  );
};

export default Index;

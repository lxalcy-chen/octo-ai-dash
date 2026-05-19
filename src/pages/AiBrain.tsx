import { SideNav } from "@/components/octopus/SideNav";
import { Dashboard } from "@/components/octopus/Dashboard";

const AiBrain = () => {
  return (
    <div className="flex flex-1 overflow-hidden">
      <SideNav />
      <main className="flex-1 overflow-y-auto scrollbar-thin">
        <Dashboard />
      </main>
    </div>
  );
};

export default AiBrain;

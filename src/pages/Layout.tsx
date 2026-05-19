import { Outlet } from "react-router-dom";
import { TopBar } from "@/components/octopus/TopBar";

const Layout = () => {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <TopBar />
      <Outlet />
    </div>
  );
};

export default Layout;

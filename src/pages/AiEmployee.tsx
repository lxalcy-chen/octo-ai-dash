import { EmployeeSideNav } from "@/components/octopus/EmployeeSideNav";
import { DashboardV2 } from "@/components/octopus/DashboardV2";
import { AiWorkbenchV2 } from "@/components/octopus/AiWorkbenchV2";
import { AiReportModal } from "@/components/octopus/AiReportModal";
import {
  EMPLOYEE_DATA_SOURCE_EVENT,
  EmployeeDataSourceId,
  getStoredEmployeeDataSource,
} from "@/components/octopus/dataSources";
import { useEffect, useState } from "react";

const AiEmployee = () => {
  const [reportOpen, setReportOpen] = useState(false);
  const [source, setSource] = useState<EmployeeDataSourceId>(() => getStoredEmployeeDataSource());

  useEffect(() => {
    const openDemoReport = () => setReportOpen(true);
    const handleSourceChange = (event: Event) => setSource((event as CustomEvent<EmployeeDataSourceId>).detail);
    window.addEventListener("demo-open-report", openDemoReport);
    window.addEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
    return () => {
      window.removeEventListener("demo-open-report", openDemoReport);
      window.removeEventListener(EMPLOYEE_DATA_SOURCE_EVENT, handleSourceChange);
    };
  }, []);

  return (
    <div className="flex flex-1 overflow-hidden bg-[#EEF6FF]">
      <EmployeeSideNav />
      <main className="relative min-w-0 flex-1 overflow-hidden">
        <DashboardV2 mode={source} onOpenReport={() => setReportOpen(true)} />
      </main>
      <div className="flex w-[452px] shrink-0 border-l border-blue-100/70 bg-blue-50/35 p-3">
        <AiWorkbenchV2 mode={source} />
      </div>
      <AiReportModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
};

export default AiEmployee;

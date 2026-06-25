export type EmployeeDataSourceId = "normal" | "risk";

export const EMPLOYEE_DATA_SOURCE_STORAGE_KEY = "octopus-ai-employee-data-source-v1";
export const EMPLOYEE_DATA_SOURCE_EVENT = "octopus:employee-data-source-change";

export const employeeDataSources: {
  id: EmployeeDataSourceId;
  name: string;
  label: string;
  description: string;
  badge: string;
  tone: "healthy" | "risk";
}[] = [
  {
    id: "normal",
    name: "经营健康模式",
    label: "经营健康模式",
    description: "成交、退款、投放和真实利润处于健康区间，AI 持续巡检优化点。",
    badge: "AI 巡检正常",
    tone: "healthy",
  },
  {
    id: "risk",
    name: "重点关注模式",
    label: "重点关注模式",
    description: "成交额仍有规模，但退款、投放和售后成本正在压缩真实利润。",
    badge: "AI 已识别异常",
    tone: "risk",
  },
];

export const isEmployeeDataSourceId = (value: string | null): value is EmployeeDataSourceId =>
  value === "normal" || value === "risk";

export const getStoredEmployeeDataSource = (): EmployeeDataSourceId => {
  if (typeof window === "undefined") return "risk";

  const stored = window.localStorage.getItem(EMPLOYEE_DATA_SOURCE_STORAGE_KEY);
  return isEmployeeDataSourceId(stored) ? stored : "risk";
};

export const setStoredEmployeeDataSource = (source: EmployeeDataSourceId) => {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(EMPLOYEE_DATA_SOURCE_STORAGE_KEY, source);
  window.dispatchEvent(new CustomEvent<EmployeeDataSourceId>(EMPLOYEE_DATA_SOURCE_EVENT, { detail: source }));
};

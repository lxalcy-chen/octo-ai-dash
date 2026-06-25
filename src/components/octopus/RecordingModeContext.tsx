import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isDemoRecordingMode } from "./demoController";

type RecordingModeContextValue = {
  recordingMode: boolean;
  setRecordingMode: (value: boolean) => void;
  toggleRecordingMode: () => void;
};

const RecordingModeContext = createContext<RecordingModeContextValue | null>(null);

export const RecordingModeProvider = ({ children }: { children: ReactNode }) => {
  const [recordingMode, setRecordingMode] = useState(() => isDemoRecordingMode());

  useEffect(() => {
    const syncRecordingMode = (event: Event) => {
      const nextValue = (event as CustomEvent<boolean>).detail;
      setRecordingMode(Boolean(nextValue));
    };

    window.addEventListener("demo-recording-mode-change", syncRecordingMode);
    return () => window.removeEventListener("demo-recording-mode-change", syncRecordingMode);
  }, []);

  const value = useMemo(
    () => ({
      recordingMode,
      setRecordingMode,
      toggleRecordingMode: () => setRecordingMode((current) => !current),
    }),
    [recordingMode],
  );

  return <RecordingModeContext.Provider value={value}>{children}</RecordingModeContext.Provider>;
};

export const useRecordingMode = () => {
  const context = useContext(RecordingModeContext);
  if (!context) {
    throw new Error("useRecordingMode must be used within RecordingModeProvider");
  }
  return context;
};

"use client";

import { createContext, useCallback, useContext, useState, ReactNode } from "react";

// Matches exactly what server/src/controllers/ai.controller.ts reads off
// the `context` field — anything else added here would be silently ignored
// by the backend until it's taught to read it.
export type JimmyContextData = {
  house?: string;
  // Floor name (e.g. "Basics"), not a number.
  floor?: string;
  lessonTitle?: string;
  lessonType?: string;
  hintsUsed?: number;
  attempts?: number;
};

type JimmyContextValue = {
  context: JimmyContextData;
  setContext: (data: JimmyContextData) => void;
  clearContext: () => void;
  // When true the tutor button is hidden entirely — e.g. on a quiz lesson
  // before the student's scored attempt, so Jimmy can't be asked for answers.
  suspended: boolean;
  setSuspended: (suspended: boolean) => void;
};

const JimmyReactContext = createContext<JimmyContextValue | null>(null);

// Default state is `{}` — no lesson fields set, so the backend's template
// falls back to "unknown" for each and Jimmy answers generally instead of
// lesson-specifically. A lesson page calls setContext() while mounted and
// clearContext() on unmount so the next page doesn't inherit a stale lesson.
export function JimmyProvider({ children }: { children: ReactNode }) {
  const [context, setContextState] = useState<JimmyContextData>({});
  const [suspended, setSuspended] = useState(false);

  const setContext = useCallback((data: JimmyContextData) => {
    setContextState(data);
  }, []);

  const clearContext = useCallback(() => {
    setContextState({});
  }, []);

  return (
    <JimmyReactContext.Provider value={{ context, setContext, clearContext, suspended, setSuspended }}>
      {children}
    </JimmyReactContext.Provider>
  );
}

export function useJimmyContext() {
  const ctx = useContext(JimmyReactContext);
  if (!ctx) {
    throw new Error("useJimmyContext must be used within a JimmyProvider");
  }
  return ctx;
}

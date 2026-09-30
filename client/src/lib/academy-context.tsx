"use client";

import { Academy } from "@/types/Academy";
import { createContext, useContext, ReactNode, useEffect } from "react";



const AcademyContext = createContext<Academy | null>(null);

export function AcademyProvider({
  academy,
  children,
}: {
  academy: Academy;
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-primary", academy.theme.primaryColor);
    root.style.setProperty("--color-secondary", academy.theme.secondaryColor);
    root.style.setProperty("--color-background", academy.theme.backgroundColor);
    root.style.setProperty("--color-surface", academy.theme.surfaceColor);
    root.style.setProperty("--color-text", academy.theme.textColor);
    root.style.setProperty("--color-text-muted", academy.theme.textMutedColor);
    root.style.setProperty("--color-border", academy.theme.borderColor);
  }, [academy]);
  return (
    <AcademyContext.Provider value={academy}>
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const context = useContext(AcademyContext);
  if (!context) {
    throw new Error("useAcademy must be used within an AcademyProvider");
  }
  return context;
}
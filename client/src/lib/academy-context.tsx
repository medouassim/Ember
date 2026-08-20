"use client";

import { createContext, useContext, ReactNode } from "react";

type Academy = {
  _id: string;
  name: string;
  slug: string;
  pathName: string;
  plan: "free" | "premium";
};

const AcademyContext = createContext<Academy | null>(null);

export function AcademyProvider({
  academy,
  children,
}: {
  academy: Academy;
  children: ReactNode;
}) {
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
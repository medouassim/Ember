import { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AcademyProvider } from "@/lib/academy-context";
import { getAcademy } from "@/lib/getAcademy";
import { safeTheme, themeVariables } from "@/lib/academyLanding";

// Title only: students never see Ember, so academy pages get no Ember icon.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ academySlug: string }>;
}): Promise<Metadata> {
  const { academySlug } = await params;
  const academy = await getAcademy(academySlug);
  return academy ? { title: academy.name } : {};
}

export default async function AcademyLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ academySlug: string }>;
}) {
  const { academySlug } = await params;
  const academy = await getAcademy(academySlug);

  if (!academy) {
    notFound();
  }

  // The academy's colours as local variables from the first paint (AcademyProvider
  // also sets them on <html> once it runs, for portalled UI and the body).
  return (
    <div className="contents" style={themeVariables(safeTheme(academy.theme))}>
      <AcademyProvider academy={academy}>{children}</AcademyProvider>
    </div>
  );
}

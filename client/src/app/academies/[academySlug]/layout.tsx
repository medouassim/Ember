import { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AcademyProvider } from "@/lib/academy-context";
import { getAcademy } from "@/lib/getAcademy";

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

  return <AcademyProvider academy={academy}>{children}</AcademyProvider>;
}

import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { AcademyProvider } from "@/lib/academy-context";

type Academy = {
  _id: string;
  name: string;
  slug: string;
  pathName: string;
  plan: "free" | "premium";
};

async function getAcademy(slug: string): Promise<Academy | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/academies/${slug}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.data;
  } catch {
    return null;
  }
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
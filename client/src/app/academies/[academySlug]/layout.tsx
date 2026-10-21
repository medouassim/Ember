import { ReactNode, cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AcademyProvider } from "@/lib/academy-context";
import { Academy } from "@/types/Academy";

// cache() dedupes per request, so generateMetadata and the layout share one fetch.
const getAcademy = cache(async (slug: string): Promise<Academy | null> => {
  const url = `${process.env.NEXT_PUBLIC_API_URL}/academies/${slug}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      console.error("getAcademy failed:", res.status, url);
      return null;
    }
    const data = await res.json();
    return data.data;
  } catch (err) {
    console.error("getAcademy error:", url, err);
    return null;
  }
});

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

import { cache } from "react";
import type { Academy } from "@/types/Academy";

// Server only. cache() dedupes per request, so the academy layout, its
// generateMetadata and the landing page share one fetch.
export const getAcademy = cache(async (slug: string): Promise<Academy | null> => {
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

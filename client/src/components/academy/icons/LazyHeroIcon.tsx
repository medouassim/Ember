"use client";

import { useEffect, useState } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

/** An allowlisted lucide icon by name; renders nothing for an unknown name or while loading. */
export default function LazyHeroIcon({ name, ...props }: { name: string } & LucideProps) {
  const [loaded, setLoaded] = useState<{ name: string; Icon: LucideIcon } | null>(null);

  useEffect(() => {
    if (!name) return;
    let cancelled = false;
    // The loader map is its own chunk too, so pages whose paths show no icon never download it.
    import("./iconLoaders")
      // Unknown names (not in the allowlist) have no loader and render nothing.
      .then(({ LOADERS }) => (Object.hasOwn(LOADERS, name) ? LOADERS[name]() : null))
      .then((mod) => {
        if (mod && !cancelled) setLoaded({ name, Icon: mod.default });
      })
      .catch(() => {
        // Decorative: a failed chunk just leaves the space empty.
      });
    return () => {
      cancelled = true;
    };
  }, [name]);

  if (!loaded || loaded.name !== name) return null;
  return <loaded.Icon {...props} />;
}

"use client";

import { JSX, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useAcademy } from "@/lib/academy-context";

import { IconWand, IconBolt, IconWing, IconFist, IconEye, IconRocket } from "./UniverseIcons";

type Item = {
  el: "icon" | "code";
  content?: string;
  Icon?: (props: { size: string }) => JSX.Element;
  top: string;
  left?: string;
  right?: string;
  color: string;
  size: string;
  duration: number;
  delay: number;
  driftY: number;
  driftRotate: number;
};

// Six universe glyphs + a larger set of real code fragments, scattered
// around the edges — kept clear of the center ~40% where the headline
// sits. Code fragments now heavily outweigh the anime glyphs so the
// hero reads as a coding platform first.
const ITEMS: Item[] = [
  { el: "icon", Icon: IconWand, top: "14%", left: "8%", color: "var(--color-primary)", size: "35px", duration: 6, delay: 0, driftY: 14, driftRotate: 6 },
  { el: "icon", Icon: IconBolt, top: "62%", left: "6%", color: "var(--color-secondary)", size: "35px", duration: 5, delay: 0.6, driftY: 10, driftRotate: -5 },
  { el: "icon", Icon: IconWing, top: "22%", right: "10%", color: "var(--color-primary)", size: "35px", duration: 7, delay: 0.3, driftY: 12, driftRotate: 4 },
  { el: "icon", Icon: IconFist, top: "68%", right: "8%", color: "var(--color-secondary)", size: "35px", duration: 5.5, delay: 1, driftY: 14, driftRotate: -6 },
  { el: "icon", Icon: IconEye, top: "40%", left: "4%", color: "#525252", size: "35px", duration: 6.5, delay: 1.4, driftY: 10, driftRotate: 5 },
  { el: "icon", Icon: IconRocket, top: "38%", right: "5%", color: "#525252", size: "35px", duration: 6, delay: 0.8, driftY: 12, driftRotate: -4 },

  { el: "code", content: "{ }", top: "30%", left: "16%", color: "var(--color-primary)", size: "13px", duration: 5, delay: 0.4, driftY: 8, driftRotate: 0 },
  { el: "code", content: "=>", top: "78%", left: "18%", color: "var(--color-text-muted)", size: "13px", duration: 6, delay: 1.1, driftY: 8, driftRotate: 0 },
  { el: "code", content: "01001", top: "10%", right: "18%", color: "var(--color-text-muted)", size: "12px", duration: 7, delay: 0.2, driftY: 8, driftRotate: 0 },
  { el: "code", content: "$_", top: "82%", right: "16%", color: "var(--color-secondary)", size: "13px", duration: 5.5, delay: 0.9, driftY: 8, driftRotate: 0 },
  { el: "code", content: "&&", top: "50%", left: "10%", color: "#525252", size: "12px", duration: 6, delay: 1.6, driftY: 8, driftRotate: 0 },
  { el: "code", content: "//", top: "52%", right: "13%", color: "#525252", size: "13px", duration: 5, delay: 1.2, driftY: 8, driftRotate: 0 },

  { el: "code", content: "const {academy} = () =>", top: "6%", left: "28%", color: "var(--color-primary)", size: "14px", duration: 6.5, delay: 0.5, driftY: 8, driftRotate: 0 },
  { el: "code", content: "npm run dev", top: "90%", left: "30%", color: "#525252", size: "13px", duration: 5.5, delay: 1.3, driftY: 8, driftRotate: 0 },
  { el: "code", content: "</>", top: "18%", left: "20%", color: "var(--color-text-muted)", size: "16px", duration: 6, delay: 0.7, driftY: 10, driftRotate: 0 },
  { el: "code", content: "git commit -m", top: "8%", right: "28%", color: "var(--color-secondary)", size: "13px", duration: 6, delay: 1.5, driftY: 8, driftRotate: 0 },
  { el: "code", content: "return (", top: "72%", left: "14%", color: "var(--color-primary)", size: "13px", duration: 5, delay: 1.8, driftY: 8, driftRotate: 0 },
  { el: "code", content: "async function", top: "86%", right: "26%", color: "#525252", size: "13px", duration: 6.5, delay: 0.3, driftY: 8, driftRotate: 0 },
  { el: "code", content: "===", top: "34%", right: "22%", color: "var(--color-text-muted)", size: "14px", duration: 5, delay: 1, driftY: 8, driftRotate: 0 },
  { el: "code", content: "[0, 1, 1, 2]", top: "58%", right: "18%", color: "var(--color-primary)", size: "12px", duration: 6, delay: 0.6, driftY: 8, driftRotate: 0 },
  { el: "code", content: "class Path", top: "44%", left: "18%", color: "#525252", size: "13px", duration: 5.5, delay: 1.4, driftY: 8, driftRotate: 0 },
  { el: "code", content: "export default", top: "64%", right: "24%", color: "var(--color-text-muted)", size: "12px", duration: 6, delay: 0.9, driftY: 8, driftRotate: 0 },
  { el: "code", content: "0x7C3AED", top: "24%", left: "22%", color: "var(--color-secondary)", size: "12px", duration: 6.5, delay: 1.6, driftY: 8, driftRotate: 0 },
  { el: "code", content: "!== null", top: "76%", right: "10%", color: "#525252", size: "13px", duration: 5, delay: 0.4, driftY: 8, driftRotate: 0 },
];

// The academy's slug as a JS identifier for the "const … = () =>" snippet:
// "tech-pixou" → "techPixou"; a leading digit gets an underscore.
function slugToIdentifier(slug: string): string {
  const camel = slug.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : ""));
  return /^[0-9]/.test(camel) ? `_${camel}` : camel;
}

export default function HeroAtmosphere() {
  const containerRef = useRef<HTMLDivElement>(null);
  const identifier = slugToIdentifier(useAcademy().slug);

  useGSAP(() => {
    const nodes = gsap.utils.toArray<HTMLElement>(".atmo-item");
    nodes.forEach((node, i) => {
      const item = ITEMS[i];
      gsap.to(node, {
        y: `+=${item.driftY}`,
        rotate: item.driftRotate,
        duration: item.duration,
        delay: item.delay,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }, { scope: containerRef });

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {ITEMS.map((item, i) => (
        <div
          key={i}
          className="atmo-item absolute"
          style={{
            top: item.top,
            left: item.left,
            right: item.right,
            color: item.color,
            opacity: item.el === "icon" ? 0.3 : 0.35,
          }}
        >
          {item.el === "icon" && item.Icon ? (
            <item.Icon size={item.size} />
          ) : (
            <span
              className="font-mono"
              style={{ fontSize: item.size }}
            >
              {item.content?.replace("{academy}", identifier)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
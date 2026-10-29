"use client";

// Ember's GSAP plugins, registered once and in client code only. Import gsap,
// ScrollTrigger and useGSAP from here instead of registering them again.
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

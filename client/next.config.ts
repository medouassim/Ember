import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Default bottom-left position overlaps the Pomodoro widget's floating button.
  devIndicators: {
    position: "top-right",
  },
};

export default nextConfig;

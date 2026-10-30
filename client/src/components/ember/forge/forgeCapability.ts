// Whether this browser should get the 3D anvil at all. Plain module with no
// three.js import, so asking costs nothing: no save-data, no reduced data or
// motion, and WebGL that runs on a real GPU (failIfMajorPerformanceCaveat turns
// software renderers away). Probed once per page load.
type NavigatorWithConnection = Navigator & { connection?: { saveData?: boolean } };

let cached: boolean | null = null;

function hasHardwareWebGL(): boolean {
  const canvas = document.createElement("canvas");
  const attributes: WebGLContextAttributes = { failIfMajorPerformanceCaveat: true };
  const gl = canvas.getContext("webgl2", attributes) ?? canvas.getContext("webgl", attributes);
  if (!gl) return false;
  // Free the probe's context straight away; browsers cap live contexts.
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

export function canRunForgeScene(): boolean {
  if (cached !== null) return cached;
  const saveData = (navigator as NavigatorWithConnection).connection?.saveData === true;
  cached =
    !saveData &&
    !matchMedia("(prefers-reduced-data: reduce)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    hasHardwareWebGL();
  return cached;
}

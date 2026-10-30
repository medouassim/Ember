import { useFrame, useThree } from "@react-three/fiber";
import { BloomEffect, EffectComposer, EffectPass, RenderPass } from "postprocessing";
import { useEffect, useMemo } from "react";
import { HalfFloatType } from "three";

// Bloom so the hot metal and sparks glow, with postprocessing driven directly:
// @react-three/postprocessing would pull its unused N8AO effect (91 kB gzipped)
// into the 3D chunk. Rendering at priority 1 takes over from R3F's own render.
export default function ForgeBloom() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const composer = useMemo(() => {
    const effectComposer = new EffectComposer(gl, { multisampling: 4, frameBufferType: HalfFloatType });
    effectComposer.addPass(new RenderPass(scene, camera));
    effectComposer.addPass(
      new EffectPass(
        camera,
        new BloomEffect({ intensity: 1.6, luminanceThreshold: 0.6, luminanceSmoothing: 0.15, mipmapBlur: true, radius: 0.7 }),
      ),
    );
    return effectComposer;
  }, [gl, scene, camera]);
  // Disposes the passes, their effects and render targets.
  useEffect(() => () => composer.dispose(), [composer]);
  useEffect(() => composer.setSize(size.width, size.height, false), [composer, size, dpr]);

  useFrame((_, delta) => composer.render(delta), 1);
  return null;
}

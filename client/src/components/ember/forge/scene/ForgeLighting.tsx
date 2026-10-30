/* eslint-disable react-hooks/immutability -- three.js objects (camera, scene, buffers) are mutated in effects and the frame loop by design, outside React render */
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import {
  BackSide,
  BoxGeometry,
  Color,
  DoubleSide,
  Fog,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
} from "three";
import type { ForgePalette } from "./forgeColors";

// The prototype's dark room for metallic reflections (a warm panel above, a
// second panel at the side), its fog, and the rim, key and ambient lights. The
// prototype's cool side panel and cool key light have no forge token; both use
// the warm muted token instead. Intensities are ×π for three's physical light
// units since r155.
type ForgeLightingProps = {
  palette: ForgePalette;
};

export default function ForgeLighting({ palette }: ForgeLightingProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const room = new Scene();
    const geometries = [new BoxGeometry(12, 12, 12), new PlaneGeometry(6, 2), new PlaneGeometry(3, 4)];
    const materials = [
      new MeshBasicMaterial({ color: palette.bg, side: BackSide }),
      new MeshBasicMaterial({ color: palette.heat[3].clone().multiplyScalar(2.4), side: DoubleSide }),
      new MeshBasicMaterial({ color: palette.muted.clone().multiplyScalar(0.4), side: DoubleSide }),
    ];
    const box = new Mesh(geometries[0], materials[0]);
    const warm = new Mesh(geometries[1], materials[1]);
    warm.position.set(0, 4, 0);
    warm.rotation.x = Math.PI / 2;
    const side = new Mesh(geometries[2], materials[2]);
    side.position.set(-5, 1, 2);
    side.rotation.y = Math.PI / 2;
    room.add(box, warm, side);

    const pmrem = new PMREMGenerator(gl);
    const environment = pmrem.fromScene(room, 0.04).texture;
    pmrem.dispose();
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());

    scene.environment = environment;
    scene.background = palette.bg.clone();
    scene.fog = new Fog(palette.bg.clone(), 10, 22);
    return () => {
      environment.dispose();
      scene.environment = null;
      scene.background = null;
      scene.fog = null;
    };
  }, [gl, scene, palette]);

  return (
    <>
      <directionalLight color={palette.heat[2]} intensity={1.8 * Math.PI} position={[3, 3, -4]} />
      <directionalLight color={palette.muted} intensity={1.6 * Math.PI} position={[-4, 3, 5]} />
      <hemisphereLight args={[palette.line3, new Color(0, 0, 0), 1.4 * Math.PI]} />
    </>
  );
}

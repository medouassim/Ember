import { ExtrudeGeometry, Shape } from "three";
import { ANVIL_PATH } from "../forgeGeometry";

// The anvil extruded from the same silhouette as AnvilStatic (ANVIL_PATH), with
// forge-3d-reference.html's scale, bevel and centring, plus where its hot bar sits.
const S = 70;
const DEPTH = 1.3;

// SVG units → scene units: x around SVG 190, y up from the base line (SVG 158).
const toScene = (x: number, y: number): [number, number] => [(x - 190) / S, (158 - y) / S];

// ANVIL_PATH uses absolute M, L, C and Z only.
function anvilShape(): Shape {
  const shape = new Shape();
  const tokens = ANVIL_PATH.match(/[MLCZ]|-?\d*\.?\d+/g) ?? [];
  let command = "";
  let args: number[] = [];
  for (const token of tokens) {
    if (/[MLCZ]/.test(token)) {
      command = token;
      args = [];
      continue;
    }
    args.push(Number(token));
    if ((command === "M" || command === "L") && args.length === 2) {
      const [x, y] = toScene(args[0], args[1]);
      if (command === "M") shape.moveTo(x, y);
      else shape.lineTo(x, y);
      command = "L";
      args = [];
    } else if (command === "C" && args.length === 6) {
      const [x1, y1] = toScene(args[0], args[1]);
      const [x2, y2] = toScene(args[2], args[3]);
      const [x, y] = toScene(args[4], args[5]);
      shape.bezierCurveTo(x1, y1, x2, y2, x, y);
      args = [];
    }
  }
  return shape;
}

export type AnvilParts = {
  geometry: ExtrudeGeometry;
  // An SVG point (ANVIL_PATH units) on the anvil's front face, in the centred geometry's units
  frontPoint: (x: number, y: number) => [number, number, number];
  // The flat working face and the base, in the centred geometry's units
  top: number;
  bottom: number;
  bar: { x: number; y: number; top: number; width: number; height: number; depth: number };
};

export function buildAnvil(): AnvilParts {
  const geometry = new ExtrudeGeometry(anvilShape(), {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.05,
    bevelSegments: 5,
    curveSegments: 32,
  });
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const cx = (box.min.x + box.max.x) / 2;
  const cy = (box.min.y + box.max.y) / 2;
  geometry.translate(-cx, -cy, -DEPTH / 2);
  geometry.computeBoundingBox();

  const top = (158 - 46) / S - cy;
  const height = 0.17;
  const y = top + 0.07 + height / 2;
  return {
    geometry,
    frontPoint: (x, y) => {
      const [sx, sy] = toScene(x, y);
      return [sx - cx, sy - cy, DEPTH / 2];
    },
    top,
    bottom: geometry.boundingBox!.min.y,
    bar: { x: (192 - 190) / S - cx, y, top: y + height / 2, width: 2.1, height, depth: 0.34 },
  };
}

export interface TerrainSettings {
  height: number;
  density: number;
  rotation: number;
}

export const defaultTerrain: TerrainSettings = {
  height: 72,
  density: 46,
  rotation: -28,
};

function elevation(x: number, y: number) {
  const hill = (cx: number, cy: number, width: number, depth: number) =>
    Math.exp(-(((x - cx) / width) ** 2 + ((y - cy) / depth) ** 2));
  const peaks =
    1.02 * hill(-0.15, 0.18, 0.35, 0.51) +
    0.71 * hill(0.43, -0.35, 0.32, 0.38) +
    0.45 * hill(-0.57, -0.26, 0.27, 0.42);
  const edge = Math.max(0, (1 - x * x) * (1 - y * y));
  return (
    peaks * (0.91 + 0.09 * Math.sin(9 * x + 5 * y)) +
    edge * (0.1 + 0.06 * Math.sin(7 * x - 4 * y))
  );
}

// Draw back-to-front so nearer facets hide the far slopes without a WebGL context.
export function drawTerrain(
  canvas: HTMLCanvasElement,
  settings: TerrainSettings,
  ink: string,
  paper: string,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = 640;
  const height = 320;
  context.setTransform(
    canvas.width / width,
    0,
    0,
    canvas.height / height,
    0,
    0,
  );
  context.clearRect(0, 0, width, height);
  const angle = (settings.rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const count = settings.density;
  const point = (i: number, j: number) => {
    const x = (i / count) * 2 - 1;
    const y = (j / count) * 2 - 1;
    const depth = x * sin + y * cos;
    return {
      x: 320 + (x * cos - y * sin) * 195,
      y: 208 + depth * 53 - elevation(x, y) * settings.height * 1.75,
      depth,
    };
  };
  const vertices = Array.from({ length: count + 1 }, (_, j) =>
    Array.from({ length: count + 1 }, (_, i) => point(i, j)),
  );
  const faces = [];
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      faces.push([
        vertices[j][i],
        vertices[j][i + 1],
        vertices[j + 1][i + 1],
        vertices[j + 1][i],
      ]);
    }
  }
  faces.sort((a, b) => a[0].depth - b[0].depth);
  context.fillStyle = paper;
  context.strokeStyle = ink;
  context.lineWidth = 0.66;
  context.lineJoin = "round";
  for (const corners of faces) {
    context.beginPath();
    context.moveTo(corners[0].x, corners[0].y);
    for (const corner of corners.slice(1)) context.lineTo(corner.x, corner.y);
    context.closePath();
    context.fill();
    context.stroke();
  }
}

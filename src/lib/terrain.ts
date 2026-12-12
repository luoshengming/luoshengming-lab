export const terrains = { peaks: '群山', crater: '火山口', ripples: '涟漪' } as const;

export interface TerrainSettings {
  shape: keyof typeof terrains;
  height: number;
  density: number;
  rotation: number;
}

export const defaultTerrain: TerrainSettings = {
  shape: 'peaks',
  height: 72,
  density: 46,
  rotation: -28,
};

function elevation(x: number, y: number, shape: TerrainSettings['shape']) {
  const r = Math.hypot(x, y);
  if (shape === 'crater') {
    const rim = 0.43 + 0.035 * Math.sin(6 * x - 3 * y);
    return (
      Math.exp(-(((r - rim) / 0.18) ** 2)) * (0.79 + 0.12 * Math.sin(x * 11) * Math.cos(y * 6)) +
      0.08 * Math.exp(-r * r)
    );
  }
  if (shape === 'ripples') {
    return (0.55 + 0.38 * Math.cos(r * 17)) * Math.exp(-2.1 * r * r);
  }
  const hill = (cx: number, cy: number, width: number, depth: number) =>
    Math.exp(-(((x - cx) / width) ** 2 + ((y - cy) / depth) ** 2));
  const peaks =
    1.02 * hill(-0.15, 0.18, 0.35, 0.51) +
    0.71 * hill(0.43, -0.35, 0.32, 0.38) +
    0.45 * hill(-0.57, -0.26, 0.27, 0.42);
  const edge = Math.max(0, (1 - x * x) * (1 - y * y));
  return (
    peaks * (0.91 + 0.09 * Math.sin(9 * x + 5 * y)) + edge * (0.1 + 0.06 * Math.sin(7 * x - 4 * y))
  );
}

// The camera angle only changes the view. All exporters use this Y-up model.
export function terrainMesh({ shape, density, height }: TerrainSettings) {
  const size = density + 1;
  const vertices = Array.from({ length: size * size }, (_, index) => {
    const x = ((index % size) / density) * 2 - 1;
    const y = (Math.floor(index / size) / density) * 2 - 1;
    return { x, y: (elevation(x, y, shape) * height) / 100, z: -y };
  });
  const faces: number[][] = [];
  for (let j = 0; j < density; j++) {
    for (let i = 0; i < density; i++) {
      const a = j * size + i;
      faces.push([a, a + 1, a + size + 1, a + size]);
    }
  }
  return { vertices, faces };
}

export function terrainObj(settings: TerrainSettings) {
  const { vertices, faces } = terrainMesh(settings);
  const lines = [
    'o terrain',
    ...vertices.map(({ x, y, z }) => `v ${x.toFixed(6)} ${y.toFixed(6)} ${z.toFixed(6)}`),
  ];
  for (const [a, b, c, d] of faces) {
    lines.push(`f ${a + 1} ${b + 1} ${c + 1}`, `f ${a + 1} ${c + 1} ${d + 1}`);
  }
  return `${lines.join('\n')}\n`;
}

// Draw back-to-front so nearer facets hide the far slopes without a WebGL context.
export function drawTerrain(
  canvas: HTMLCanvasElement,
  settings: TerrainSettings,
  ink: string,
  paper: string,
  accent: string,
) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = 640;
  const height = 320;
  context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  context.clearRect(0, 0, width, height);
  const angle = (settings.rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const { vertices, faces } = terrainMesh(settings);
  const view = vertices.map((vertex) => {
    const depth = vertex.x * sin - vertex.z * cos;
    return {
      x: 320 + (vertex.x * cos + vertex.z * sin) * 195,
      y: 208 + depth * 53 - vertex.y * 175,
      depth,
    };
  });
  faces.sort((a, b) => view[a[0]].depth - view[b[0]].depth);
  const line = context.createLinearGradient(0, 42, 0, 272);
  line.addColorStop(0, accent);
  line.addColorStop(0.66, ink);
  line.addColorStop(1, ink);
  context.strokeStyle = line;
  const shades = Array.from(
    { length: 17 },
    (_, i) => `color-mix(in srgb,${ink} ${i * 2}%,${paper})`,
  );
  context.lineWidth = 0.66;
  context.lineJoin = 'round';
  for (const corners of faces) {
    const [a, b, , d] = corners;
    const slopeX = ((vertices[b].y - vertices[a].y) * settings.density) / 2;
    const slopeZ = ((vertices[d].y - vertices[a].y) * settings.density) / 2;
    const light = (1 + 0.65 * slopeX + 0.45 * slopeZ) / Math.hypot(1, slopeX, slopeZ);
    const shade = Math.round(Math.min(1, Math.max(0, (1 - light) * 0.55)) * 16);
    context.fillStyle = shades[shade];
    context.beginPath();
    context.moveTo(view[a].x, view[a].y);
    for (let i = 1; i < 4; i++) {
      const point = view[corners[i]];
      context.lineTo(point.x, point.y);
    }
    context.closePath();
    context.fill();
    context.stroke();
  }
}

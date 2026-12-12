import { describe, expect, it } from 'vitest';
import { defaultTerrain, terrainMesh, terrainObj } from './terrain.ts';

describe('terrain model', () => {
  it('keeps points and OBJ indices consistent for each grid cell', () => {
    const settings = { ...defaultTerrain, density: 12 };
    const mesh = terrainMesh(settings);
    expect(mesh.vertices).toHaveLength(169);
    expect(mesh.faces).toHaveLength(144);
    const lines = terrainObj(settings).trim().split('\n');
    expect(lines.slice(170, 172)).toEqual(['f 1 2 15', 'f 1 15 14']);
    expect(lines.at(-1)).toBe('f 155 169 168');
    expect(lines).toHaveLength(1 + 169 + 288);
  });
  it('exports only geometry, independently of camera rotation', () => {
    expect(terrainObj(defaultTerrain)).toBe(terrainObj({ ...defaultTerrain, rotation: 90 }));
    expect(
      terrainMesh({ ...defaultTerrain, height: 0 }).vertices.every((point) => point.y === 0),
    ).toBe(true);
  });
  it('distinguishes a crater and a raised central ripple', () => {
    const crater = terrainMesh({ ...defaultTerrain, shape: 'crater' });
    const ripple = terrainMesh({ ...defaultTerrain, shape: 'ripples' });
    const center = Math.floor(crater.vertices.length / 2);
    expect(crater.vertices[center].y).toBeLessThan(crater.vertices[center + 10].y);
    expect(ripple.vertices[center].y).toBeGreaterThan(ripple.vertices[center + 10].y);
  });
});

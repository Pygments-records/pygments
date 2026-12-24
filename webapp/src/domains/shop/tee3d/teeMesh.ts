// Generated from the Blender simulation of the tee (front, back and collar panels).
// tee.bin holds, for each part from its offset: positions and normals (Int16 x3), UVs (Uint16 x2),
// then triangle indices (Uint16 x3).
export type MeshPart = { vertices: number; triangles: number; offset: number }

export const MESH_PARTS: Record<'front' | 'back' | 'collar', MeshPart> = {
  front: { vertices: 6367, triangles: 12314, offset: 0 },
  back: { vertices: 6526, triangles: 12632, offset: 175756 },
  collar: { vertices: 1600, triangles: 2880, offset: 355964 },
}

/** Outline of the « P » of the back print, on an 800 x 800 grid */
export const LETTER_OUTLINE: Array<[number, number]> = [
  [501, 180],
  [477, 173],
  [449, 169],
  [248, 169],
  [248, 502],
  [204, 503],
  [204, 569],
  [246, 569],
  [248, 571],
  [248, 630],
  [345, 630],
  [345, 570],
  [301, 569],
  [301, 504],
  [303, 502],
  [345, 502],
  [346, 480],
  [447, 480],
  [480, 475],
  [500, 469],
  [524, 458],
  [544, 444],
  [556, 433],
  [574, 409],
  [588, 377],
  [595, 338],
  [594, 301],
  [587, 269],
  [575, 242],
  [562, 223],
  [535, 198],
]

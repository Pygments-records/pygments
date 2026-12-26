// Generated from the 3D model of our designer (body panels, sleeves, hems and collar), lightened.
// tee.bin holds, for each part from its offset: positions and normals (Int16 x3), UVs (Uint16 x2),
// then triangle indices (Uint16 x3).
export type MeshPart = { vertices: number; triangles: number; offset: number }

export const MESH_PARTS: Record<'front' | 'back' | 'sleeves' | 'trim' | 'collar', MeshPart> = {
  front: { vertices: 4165, triangles: 7846, offset: 0 },
  back: { vertices: 6766, triangles: 13074, offset: 113716 },
  sleeves: { vertices: 4292, triangles: 7986, offset: 300416 },
  trim: { vertices: 10881, triangles: 15222, offset: 417004 },
  collar: { vertices: 3515, triangles: 4936, offset: 682432 },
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

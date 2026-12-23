// Placeholder artwork for releases without a cover yet: brand waves, one variant per release.
export type WaveArtwork = { color: string; background: string; paths: string[] }

const artworks: WaveArtwork[] = [
  {
    color: '#FFBE0B',
    background: '#2A2346',
    paths: [
      'M0 220 C 70 150, 140 270, 210 190 S 280 140, 300 170',
      'M0 236 C 70 166, 140 286, 210 206 S 280 156, 300 186',
      'M0 252 C 70 182, 140 302, 210 222 S 280 172, 300 202',
    ],
  },
  {
    color: '#65B8C4',
    background: '#231D3C',
    paths: [
      'M0 90 C 80 160, 150 40, 220 110 S 290 150, 300 120',
      'M0 106 C 80 176, 150 56, 220 126 S 290 166, 300 136',
      'M0 122 C 80 192, 150 72, 220 142 S 290 182, 300 152',
    ],
  },
  {
    color: '#F3934F',
    background: '#2E2240',
    paths: [
      'M0 160 C 50 60, 120 240, 190 130 S 270 70, 300 110',
      'M0 176 C 50 76, 120 256, 190 146 S 270 86, 300 126',
      'M0 192 C 50 92, 120 272, 190 162 S 270 102, 300 142',
    ],
  },
  {
    color: '#9D63C6',
    background: '#262040',
    paths: [
      'M0 240 C 90 200, 160 120, 230 170 S 290 230, 300 210',
      'M0 224 C 90 184, 160 104, 230 154 S 290 214, 300 194',
      'M0 208 C 90 168, 160 88, 230 138 S 290 198, 300 178',
    ],
  },
]

export const waveArtwork = (catalogNumber: string): WaveArtwork => {
  const number = Number(catalogNumber.replace(/\D/g, ''))
  return artworks[number % artworks.length] as WaveArtwork
}

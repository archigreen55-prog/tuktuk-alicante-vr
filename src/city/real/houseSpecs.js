// Houses drawn one by one after photos (houses.js builds them). One entry = one OpenStreetMap outline.
// Heights in metres from the pavement. `from`: the photo it was read from (docs/report-real-look.md; pa1 = Plaza del Ayuntamiento 1, t3 = julio de 2022 57, c4 = Casa Carbonell 01, ra14 = Rafael Altamira 14); `guess: true`: the photo shows
// only a part of the house, the rest follows its twin and waits for a photo of the owner.
//   gf: ground floor { h, type: 'arcade' | 'shops', w (opening / bay), top (crown of the opening), depth }
//   floors: [{ y0, y1 (opening), w, rise, bal: 'long' | 'each' | 'rail', leaves, closed (share of closed shutters), sur: 'flat' | 'panel' | 'crest', swag }]
//   top: { y (cornice), type: 'cornice' | 'eaves', attic: 'awnings' | 'plain' }
//   front: edges whose pavement sets the height of the house; gf type 'windows': { y0, top, w, rise, bars, door: { edge: axis } }; foot: a stone plinth; floors.blind: roller blinds over the balcony
//   edges[i].bows: glazed bays { i (axis), w, z, y0, y1, rows, rowH, n, col, frame, trim, panels, rail, balusters }; parts: several houses in one outline
//   edges[i].passage: an arched way through the house { u (metres from the left), w, top }
//   edges: { index: { blank: [columns without openings], art: [[cell, u, y, w, h]] } }, tower: a round corner { from, to, r }
const PLAZA = { block: 'plaza', pitch: 3.95, wall: ['stone', '#ffe7bf', 1.55], base: ['stone', '#ffe9c8', 1.5], trim: ['#ffedd0', 1.2], shutter: '#1f4a3a', frame: '#dfe2d8', iron: '#15231d', quoins: true,
  gf: { h: 6.5, type: 'arcade', w: 0.74, top: 5.7, depth: 2.6 },
  floors: [{ y0: 6.75, y1: 9.15, w: 1.15, bal: 'long', leaves: 'out', closed: 0.6 }, { y0: 10.1, y1: 12.4, w: 1.1, bal: 'each', leaves: 'out', closed: 0.45 }, { y0: 13.75, y1: 15.15, w: 1.05, leaves: null, closed: 0.25 }, { y0: 16.3, y1: 18.6, w: 1.15, bal: 'long', leaves: 'out', closed: 0.4 }],
  top: { y: 19.3, type: 'cornice', attic: 'awnings' } };

// the arcades face the square only: on Gravina and Sant Elm there are plain shop windows between rusticated piers (drive of 25.03.2024)
const PLAZA_SHOPS = { h: 6.5, type: 'shops', w: 0.68, top: 3.1 };

export const HOUSES = {
  'way/269124409': { ...PLAZA, from: 'pa1', edges: { 7: { gf: PLAZA_SHOPS } } },
  'way/269124407': { ...PLAZA, from: 'pa1', edges: { 5: { gf: PLAZA_SHOPS }, 6: { gf: PLAZA_SHOPS } }, top: { y: 19.3, type: 'cornice', attic: 'plain' } },
  'relation/21099255': { ...PLAZA, from: 't3', guess: true, edges: { 0: { gf: PLAZA_SHOPS }, 5: { gf: PLAZA_SHOPS } } },
  'way/269009537': { ...PLAZA, from: 't3', guess: true, top: { y: 19.3, type: 'cornice', attic: 'plain' } },
  // Audiencia Provincial: pale stone, tall arches, few wide windows, an open top storey under tiled eaves, the carved arms
  'way/33197821': { block: 'plaza', from: 'pa1', pitch: 4.55, wall: ['stone', '#fff4ea', 1.72], base: ['stone', '#fff3e6', 1.66], trim: ['#fff6ea', 1.2], frame: '#33383a', shutter: '#6b6458', iron: '#1b1d1f',
    gf: { h: 7.2, type: 'arcade', w: 0.7, top: 6.4, depth: 2.6 },
    floors: [{ y0: 7.7, y1: 10.3, w: 1.9, bal: 'each', sur: 'flat' }, { y0: 11.9, y1: 13.5, w: 1.6, sur: 'flat' }, { y0: 14.9, y1: 16.5, w: 1.6, sur: 'flat' }, { y0: 17.9, y1: 20.4, w: 3.2, bal: 'rail', open: true }],
    top: { y: 21.0, type: 'eaves' }, edges: { 6: { blank: [0], art: [['coat', 2.4, 14.6, 2.6, 3.2]] } } },
  // left of the town hall, after the repair of its front: cream stone, two floors of balconies, arched windows under the cornice
  'way/268434611': { block: 'plaza', from: 't3', pitch: 3.6, wall: ['stone', '#fff0dc', 1.6], base: ['stone', '#fff0dc', 1.5], trim: ['#fff5e6', 1.2], frame: '#20443c', shutter: '#20443c', iron: '#191b1c',
    gf: { h: 5.0, type: 'shops', w: 0.6, top: 3.5 },
    floors: [{ y0: 5.7, y1: 8.2, w: 1.2, bal: 'each', sur: 'crest' }, { y0: 9.5, y1: 11.9, w: 1.2, bal: 'each', sur: 'crest' }, { y0: 13.4, y1: 15.1, w: 1.4, rise: 0.65, band: true }],
    edges: { 13: { passage: { u: 3.4, w: 4.6, top: 4.85 } } }, top: { y: 16.3, type: 'cornice', attic: 'plain' } },
  // Rafael Altamira 14: red walls with stone frames over a stone floor with ornate balconies
  'way/269008944': { block: 'altamira', from: 'ra14', pitch: 2.5, wall: ['plaster', '#a85c4a', 1.0], base: ['stone', '#ffeed8', 1.45], trim: ['#f6e6cc', 1.1], frame: '#d9e2e6', shutter: '#b9bec0', iron: '#3a3f42', baseTo: 6.55,
    gf: { h: 3.6, type: 'shops', w: 0.78, top: 2.95 },
    floors: [{ y0: 3.75, y1: 5.9, w: 1.25, bal: 'rail' }, { y0: 6.85, y1: 9.2, w: 1.15, bal: 'each', sur: 'flat' }, { y0: 10.1, y1: 12.3, w: 1.1, bal: 'each', sur: 'flat', closed: 0.2 }, { y0: 13.2, y1: 15.2, w: 1.05, bal: 'each', sur: 'flat' }],
    top: { y: 16.0, type: 'cornice' } },
  // ---- Carrer de Jorge Juan, the north side from no. 11 to no. 23 (photos j13 to j23). The map has nos. 13 to 19 as one outline: the
  // four fronts share it, their widths are read from the photos; no. 17 and the house behind them are guesses
  'way/269125360': { block: 'jorge', from: 'j13', front: [10], pitch: 2.8, wall: ['plaster', '#dc8f3c', 1.05], base: ['stone', '#e8d3ae', 1.35], trim: ['#f1dfbd', 1.1], frame: '#6b4a30', shutter: '#e9e4d6', iron: '#1d1f20', quoins: true,
    gf: { h: 4.2, type: 'shops', w: 0.62, top: 3.0 },
    floors: [{ y0: 4.45, y1: 6.85, w: 1.15, bal: 'each', sur: 'crest', closed: 0.3 }, { y0: 7.9, y1: 10.1, w: 1.1, bal: 'each', sur: 'crest', closed: 0.3 }, { y0: 11.1, y1: 12.9, w: 1.05, bal: 'each', sur: 'flat', closed: 0.3 }], top: { y: 13.9, type: 'cornice' } },
  'way/269125359': { block: 'jorge', from: 'j13, j15, j19', guess: true, parts: [
    { p: [493.2, 21.1, 499.19, 17.67, 493.84, 9.03, 487.6, 12.4], e: '0111', pitch: 3.4, wall: ['plaster', '#caa8a6', 1.1], base: ['stone', '#e6cfa8', 1.3], trim: ['#efe0c4', 1.12], frame: '#4a3a30', shutter: '#2f6a4a', iron: '#1b1d1e',
      gf: { h: 3.95, type: 'shops', w: 0.8, top: 3.2 },
      floors: [{ y0: 4.2, y1: 6.7, w: 1.3, bal: 'long', brackets: 0, sur: 'crest', blind: '#ddd3bb' }, { y0: 7.75, y1: 10.05, w: 1.25, bal: 'long', brackets: 0, sur: 'crest', blind: '#ddd3bb' }, { y0: 11.1, y1: 12.9, w: 1.15, bal: 'long', brackets: 0, sur: 'flat', blind: '#9a7650' }], top: { y: 13.8, type: 'cornice', attic: 'plain', atticCol: '#efdfbd' } },
    { p: [499.19, 17.67, 505.7, 13.95, 500.62, 5.37, 493.84, 9.03], e: '0111', pitch: 2.5, wall: ['plaster', '#7396cc', 1.05], base: ['stone', '#ead7b2', 1.35], trim: ['#efe2c6', 1.12], frame: '#eceae2', shutter: '#e6e1d2', iron: '#17191a',
      gf: { h: 4.2, type: 'shops', w: 0.8, top: 3.3, rustic: true },
      floors: [{ y0: 4.4, y1: 6.8, w: 1.15, bal: 'each', sur: 'flat', closed: 0.35 }, { y0: 7.95, y1: 10.1, w: 1.1, bal: 'each', sur: 'flat', closed: 0.35 }, { y0: 11.3, y1: 13.2, w: 1.0, rise: 0.45, bal: 'rail', closed: 0.2 }], top: { y: 14.5, type: 'cornice' },
      edges: { 0: { bows: [{ i: 1, w: 2.5, z: 0.7, y0: 4.2, y1: 12.7, rows: [5.3, 8.9], rowH: 2.2, n: 2, col: '#dcc8a4', frame: '#eceae2', panels: [[4.45, 5.05, '#e2d2b2'], [7.75, 8.6, '#cdb891'], [11.5, 12.3, '#7396cc']], balusters: true }] } } },
    { p: [505.7, 13.95, 508.74, 12.22, 503.79, 3.67, 500.62, 5.37], e: '0111', guess: true, pitch: 3.5, wall: ['stone', '#efdcbc', 1.4], base: ['stone', '#e6d2b0', 1.35], trim: ['#efe0c4', 1.1], frame: '#4d4a44', shutter: '#37606a', iron: '#1b1d1e',
      gf: { h: 3.9, type: 'windows', y0: 0, top: 3.0, w: 1.6 }, floors: [{ y0: 4.4, y1: 6.7, w: 1.15, bal: 'each', sur: 'flat', closed: 1 }, { y0: 7.9, y1: 10.0, w: 1.1, bal: 'each', sur: 'flat' }], top: { y: 11.0, type: 'cornice' } },
    { p: [508.74, 12.22, 517.6, 7.2, 513, -1.3, 503.79, 3.67], e: '0111', pitch: 3.4, wall: ['stone', '#f1e6d0', 1.5], base: ['stone', '#e9dcc4', 1.4], trim: ['#e9dcc2', 1.1], frame: '#94713f', shutter: '#2f5563', iron: '#202224',
      gf: { h: 4.1, type: 'windows', y0: 1.0, top: 3.2, w: 1.5, bars: true, door: { 0: 1 } },
      floors: [{ y0: 4.5, y1: 6.8, w: 1.2, bal: 'each' }, { y0: 8.1, y1: 10.4, w: 1.2, bal: 'each', sur: 'crest', closed: 0.35 }, { y0: 11.6, y1: 13.2, w: 1.0, bal: 'each', sur: 'crest' }], top: { y: 14.1, type: 'eaves' },
      edges: { 0: { bows: [{ i: 1, w: 3.0, z: 0.8, y0: 7.9, y1: 11.0, rows: [8.75], rowH: 2.05, n: 4, col: '#94713f' }, { i: 1, w: 1.9, z: 0.55, y0: 11.3, y1: 13.6, rows: [11.95], rowH: 1.45, n: 3, col: '#94713f' }] } } },
    { p: [487.6, 12.4, 485.4, 8.9, 483.9, 6.7, 479.4, -0.7, 475.2, -7.2, 503.2, -25.2, 506.3, -19.9, 500.5, -16.3, 510.9, -0.3, 513, -1.3], e: '1101212001', guess: true, pitch: 3.3, wall: ['plaster', '#e6cfa6', 1.05], base: ['stone', '#e6d2b0', 1.3], trim: ['#efe0c4', 1.1], frame: '#5a4636', shutter: '#4b5b45', iron: '#1b1d1e',
      gf: { h: 3.9, type: 'shops', w: 0.6, top: 3.0 }, floors: [{ y0: 4.4, y1: 6.7, w: 1.1, bal: 'each', closed: 0.3 }, { y0: 7.8, y1: 9.8, w: 1.05, bal: 'each', closed: 0.3 }], top: { y: 10.9, type: 'cornice' } },
  ] },
  'way/269125358': { block: 'jorge', from: 'j21', front: [13, 14], pitch: 3.4, wall: ['plaster', '#dda3a4', 1.12], base: ['plaster', '#dda3a4', 1.12], trim: ['#f2e6cd', 1.14], frame: '#94713f', shutter: '#6d5334', iron: '#1b1d1e', foot: { h: 1.3, col: '#b3a99a' },
    gf: { h: 4.7, type: 'windows', y0: 1.3, top: 3.8, w: 1.2, door: { 14: 2 } },
    floors: [{ y0: 5.1, y1: 7.6, w: 1.15, bal: 'each', sur: 'crest' }, { y0: 9.0, y1: 10.9, w: 1.05, bal: 'rail', sur: 'crest' }], top: { y: 12.1, type: 'eaves', wood: '#5d3f2b', attic: 'glass', atticCol: '#ece6d8' },
    edges: { 13: { bows: [{ i: 1, w: 2.5, z: 0.8, y0: 5.0, y1: 8.4, rows: [5.9], rowH: 2.2, n: 3, col: '#80552f', trim: '#e9dcc2', rail: true }] }, 14: { bows: [{ i: 1, w: 2.3, z: 0.8, y0: 5.0, y1: 8.4, rows: [5.9], rowH: 2.2, n: 3, col: '#80552f', trim: '#e9dcc2', rail: true }] } } },
  'way/269125363': { block: 'jorge', from: 'j23', front: [3], pitch: 3.3, wall: ['plaster', '#b28460', 1.05], base: ['stone', '#c9bca6', 1.25], trim: ['#fbfaf5', 1.2], frame: '#efeee8', shutter: '#d8d4c8', iron: '#1b1d1e',
    gf: { h: 4.9, type: 'windows', y0: 1.7, top: 4.1, w: 1.6, rise: 0.35, door: { 3: 0 } },
    floors: [{ y0: 5.2, y1: 7.5, w: 1.2, bal: 'each', sur: 'crest' }, { y0: 8.9, y1: 11.1, w: 1.15, bal: 'each', sur: 'crest', band: true }, { y0: 12.4, y1: 14.2, w: 1.1, bal: 'each', sur: 'crest', band: true }], top: { y: 15.5, type: 'eaves', wood: '#54301f' } },
  // ---- Carrer de Sant Josep, the north side of the lane to the cathedral, after two views along it ("Alicante - panoramio" 10 and 44):
  // rows of iron balconies on slabs, a grey house, a yellow one with flower pots, a blue one, a cream one; axes and widths are guesses
  'way/265435782': { block: 'josep', from: 'nx168, nx171', front: [8], pitch: 2.9, wall: ['plaster', '#dcd8ce', 1.1], base: ['stone', '#d9d2c2', 1.3], trim: ['#f0ece0', 1.12], frame: '#5a5650', shutter: '#8c8a82', iron: '#17191a',
    gf: { h: 4.0, type: 'shops', w: 0.6, top: 3.0 },
    floors: [{ y0: 4.3, y1: 6.7, w: 1.15, bal: 'long', sur: 'flat', closed: 0.3 }, { y0: 7.7, y1: 9.9, w: 1.1, bal: 'each', sur: 'flat', closed: 0.3 }, { y0: 11.0, y1: 13.1, w: 1.1, bal: 'each', sur: 'flat', closed: 0.3 }, { y0: 14.1, y1: 15.9, w: 1.0, bal: 'each', closed: 0.3 }], top: { y: 16.9, type: 'cornice' } },
  'way/265435790': { block: 'josep', from: 'nx168, nx171', front: [6], pitch: 2.9, wall: ['plaster', '#ecd68e', 1.1], base: ['stone', '#e2d6bc', 1.3], trim: ['#f3ebd4', 1.12], frame: '#6a4c34', shutter: '#6b5a44', iron: '#17191a',
    gf: { h: 3.9, type: 'shops', w: 0.62, top: 3.0 },
    floors: [{ y0: 4.2, y1: 6.5, w: 1.15, bal: 'each', sur: 'flat', closed: 0.3 }, { y0: 7.5, y1: 9.6, w: 1.1, bal: 'each', sur: 'flat', closed: 0.3 }, { y0: 10.6, y1: 12.5, w: 1.05, bal: 'each', sur: 'flat', closed: 0.3 }], top: { y: 13.6, type: 'eaves' } },
  'way/265435788': { block: 'josep', from: 'nx168', front: [4], pitch: 3.1, wall: ['plaster', '#8fb0d2', 1.08], base: ['stone', '#e2d6bc', 1.3], trim: ['#f3ecdc', 1.12], frame: '#ece9e0', shutter: '#dcd8cc', iron: '#17191a',
    gf: { h: 3.8, type: 'shops', w: 0.62, top: 2.95 },
    floors: [{ y0: 4.1, y1: 6.3, w: 1.1, bal: 'each', sur: 'flat', closed: 0.3 }, { y0: 7.5, y1: 9.5, w: 1.05, bal: 'each', sur: 'flat', closed: 0.3 }], top: { y: 10.7, type: 'cornice' } },
  'way/265435781': { block: 'josep', from: 'nx168, nx171', front: [6], pitch: 3.2, wall: ['plaster', '#f0dfba', 1.1], base: ['stone', '#e2d6bc', 1.3], trim: ['#f5ecd6', 1.14], frame: '#6a4c34', shutter: '#4c5f4a', iron: '#17191a',
    gf: { h: 3.9, type: 'shops', w: 0.62, top: 3.0 },
    floors: [{ y0: 4.2, y1: 6.5, w: 1.15, bal: 'each', sur: 'crest', closed: 0.3 }, { y0: 7.5, y1: 9.6, w: 1.1, bal: 'each', sur: 'crest', closed: 0.3 }, { y0: 10.6, y1: 12.5, w: 1.05, bal: 'each', sur: 'flat', closed: 0.3 }], top: { y: 13.6, type: 'cornice' } },
};
// arches over a street: from a to b, left to right as seen from the square
export const ARCHES = [{ block: 'plaza', a: [456.3, 85.4], b: [452.3, 90.2], top: 5.6, h: 6.5, wall: '#ffe9c8' }];

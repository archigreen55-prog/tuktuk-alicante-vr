// Houses drawn one by one after photos (houses.js builds them). One entry = one OpenStreetMap outline.
// Heights in metres from the pavement. `from`: the photo it was read from (docs/report-real-look.md; pa1 = Plaza del Ayuntamiento 1, t3 = julio de 2022 57, c4 = Casa Carbonell 01, ra14 = Rafael Altamira 14); `guess: true`: the photo shows
// only a part of the house, the rest follows its twin and waits for a photo of the owner.
//   gf: ground floor { h, type: 'arcade' | 'shops', w (opening / bay), top (crown of the opening), depth }
//   floors: [{ y0, y1 (opening), w, rise, bal: 'long' | 'each' | 'rail', leaves, closed (share of closed shutters), sur: 'flat' | 'panel' | 'crest', swag }]
//   top: { y (cornice), type: 'cornice' | 'eaves', attic: 'awnings' | 'plain' }
//   edges: { index: { blank: [columns without openings], art: [[cell, u, y, w, h]] } }, tower: a round corner { from, to, r }
const PLAZA = { block: 'plaza', pitch: 3.95, wall: ['stone', '#ffe7bf', 1.55], base: ['stone', '#ffe9c8', 1.5], trim: ['#ffedd0', 1.2], shutter: '#1f4a3a', frame: '#dfe2d8', iron: '#15231d', quoins: true,
  gf: { h: 6.5, type: 'arcade', w: 0.74, top: 5.7, depth: 2.6 },
  floors: [{ y0: 6.75, y1: 9.15, w: 1.15, bal: 'long', leaves: 'out', closed: 0.6 }, { y0: 10.1, y1: 12.4, w: 1.1, bal: 'each', leaves: 'out', closed: 0.45 }, { y0: 13.75, y1: 15.15, w: 1.05, leaves: null, closed: 0.25 }, { y0: 16.3, y1: 18.6, w: 1.15, bal: 'long', leaves: 'out', closed: 0.4 }],
  top: { y: 19.3, type: 'cornice', attic: 'awnings' } };

export const HOUSES = {
  'way/269124409': { ...PLAZA, from: 'pa1' },
  'way/269124407': { ...PLAZA, from: 'pa1', top: { y: 19.3, type: 'cornice', attic: 'plain' } },
  'relation/21099255': { ...PLAZA, from: 't3', guess: true },
  'way/269009537': { ...PLAZA, from: 't3', guess: true, top: { y: 19.3, type: 'cornice', attic: 'plain' } },
  // Audiencia Provincial: pale stone, tall arches, few wide windows, an open top storey under tiled eaves, the carved arms
  'way/33197821': { block: 'plaza', from: 'pa1', pitch: 4.55, wall: ['stone', '#fff4ea', 1.72], base: ['stone', '#fff3e6', 1.66], trim: ['#fff6ea', 1.2], frame: '#33383a', shutter: '#6b6458', iron: '#1b1d1f',
    gf: { h: 7.2, type: 'arcade', w: 0.7, top: 6.4, depth: 2.6 },
    floors: [{ y0: 7.7, y1: 10.3, w: 1.9, bal: 'each', sur: 'flat' }, { y0: 11.9, y1: 13.5, w: 1.6, sur: 'flat' }, { y0: 14.9, y1: 16.5, w: 1.6, sur: 'flat' }, { y0: 17.9, y1: 20.4, w: 3.2, bal: 'rail', open: true }],
    top: { y: 21.0, type: 'eaves' }, edges: { 6: { blank: [0], art: [['coat', 2.4, 14.6, 2.6, 3.2]] } } },
  // the white house beside Casa Carbonell: sandstone below, sand-coloured panels over wide windows, garlands, a round corner
  'relation/21057400': { block: 'explanada', from: 'c4', pitch: 3.3, wall: ['plaster', '#fbfaf6', 1.18], base: ['stone', '#ffdfc6', 1.36], trim: ['#fff8ee', 1.14], frame: '#eceae4', shutter: '#b9a98a', iron: '#4a4d50', panel: '#e9d9ae',
    gf: { h: 7.0, type: 'shops', w: 0.66, top: 3.4, mezz: [4.5, 6.3], rustic: true },
    floors: [0, 1, 2, 3, 4].map((i) => ({ y0: 7.6 + i * 3.35, y1: 9.95 + i * 3.35, w: 1.5, bal: i === 0 ? 'long' : 'each', closed: 0.2, sur: 'panel', swag: i > 0 })).concat([{ y0: 24.4, y1: 26.6, w: 1.6, bal: 'rail', closed: 0.15, pillars: true }]),
    top: { y: 27.4, type: 'cornice', attic: 'plain' }, tower: { from: 0, to: 9, r: 2.05, top: 30.6 } },
  // left of the town hall, after the repair of its front: cream stone, two floors of balconies, arched windows under the cornice
  'way/268434611': { block: 'plaza', from: 't3', pitch: 3.6, wall: ['stone', '#fff0dc', 1.6], base: ['stone', '#fff0dc', 1.5], trim: ['#fff5e6', 1.2], frame: '#20443c', shutter: '#20443c', iron: '#191b1c',
    gf: { h: 5.0, type: 'shops', w: 0.6, top: 3.5 },
    floors: [{ y0: 5.7, y1: 8.2, w: 1.2, bal: 'each', sur: 'crest' }, { y0: 9.5, y1: 11.9, w: 1.2, bal: 'each', sur: 'crest' }, { y0: 13.4, y1: 15.1, w: 1.4, rise: 0.65, band: true }],
    top: { y: 16.3, type: 'cornice', attic: 'plain' } },
  // Rafael Altamira 14: red walls with stone frames over a stone floor with ornate balconies
  'way/269008944': { block: 'altamira', from: 'ra14', pitch: 2.5, wall: ['plaster', '#a85c4a', 1.0], base: ['stone', '#ffeed8', 1.45], trim: ['#f6e6cc', 1.1], frame: '#d9e2e6', shutter: '#b9bec0', iron: '#3a3f42', baseTo: 6.55,
    gf: { h: 3.6, type: 'shops', w: 0.78, top: 2.95 },
    floors: [{ y0: 3.75, y1: 5.9, w: 1.25, bal: 'rail' }, { y0: 6.85, y1: 9.2, w: 1.15, bal: 'each', sur: 'flat' }, { y0: 10.1, y1: 12.3, w: 1.1, bal: 'each', sur: 'flat', closed: 0.2 }, { y0: 13.2, y1: 15.2, w: 1.05, bal: 'each', sur: 'flat' }],
    top: { y: 16.0, type: 'cornice' } },
};
// arches over a street: from a to b, left to right as seen from the square
export const ARCHES = [{ block: 'plaza', a: [456.3, 85.4], b: [452.3, 90.2], top: 5.6, h: 6.5, wall: '#ffe9c8' }];

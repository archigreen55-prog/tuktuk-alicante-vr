// Plaza Mar 2, the shopping centre by the Avinguda de Dénia (OpenStreetMap way/1457824001). Shared by tools/build-city.mjs (a level car park, walls to
// bump into) and by plazaMar.js (the building). Metres along the centre (u, to the north-east) and across it (v, to the south-east) from its west corner.
export const PLAZA_MAR = 'way/1457824001';
export const LEVEL = 33.7;   // the car park before the doors: the IGN height model has it at 33.5 to 34.0
const O = [1145.8, -941.9], D = [0.7266, -0.687];
export const toWorld = (u, v) => [O[0] + D[0] * u - D[1] * v, O[1] + D[1] * u + D[0] * v];
export const toLocal = (x, z) => { const a = x - O[0], b = z - O[1]; return [D[0] * a + D[1] * b, D[0] * b - D[1] * a]; };
export const AXIS = D;
// the car park round the west side (way/1457824000), its outer edge first and then along the house front
export const EDGE = [[1243.6, -854.3], [1222.4, -834], [1193.4, -821.7], [1154.2, -862.2], [1104.1, -914], [1103.3, -923.4], [1132.6, -969.7], [1144.2, -988.1], [1163.1, -1018], [1168.5, -1022.7], [1173.1, -1023.9], [1209, -1022], [1293.3, -1103.3]];
const FRONT = [[218, 0], [177, 0], [177, -6.5], [159, -6.5], [159, 0], [56, 0], [56, -5.6], [39.6, -5.6], [39.6, 0], [0, 0], [0, 22], [-7.4, 22], [-7.4, 34], [0, 34], [0, 106], [3, 110], [7, 113.4], [11, 115], [15.6, 116]];
export const CAR_PARK = [...EDGE, ...FRONT.map((p) => toWorld(...p)), [1247.1, -857.7]];
export const HALL = [...FRONT, [15.6, 130.6], [32, 130.6], [32, 126.5], [40.8, 126.5], [40.8, 130], [218, 130]];   // the house itself, local metres
// ways of OpenStreetMap that run on its upper car park, under it or on its ramps: no streets of the game
export const INSIDE = new Set([123245925, 123245929, 123245931, 123245934, 123245946, 123245947, 123245950, 1457823992, 1457823995, 123245943, 1457823993, 1457823994, 1460504836, 123245937, 123245939, 1457824007, 1457824008, 1457824009, 1457824010, 1457824011, 1457824002, 123245948]);

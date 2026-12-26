// Where each muscle and skin area sits on the neutral body artwork. Every shape
// is a centre line plus a width, drawn as a soft rounded stroke: approximate
// zones on purpose, because real nerve territories overlap and have no edges.
// Points are source pixels of the shared 971 x 1619 canvas.
export const ATLAS_IMAGE = "/spine-atlas/body-map-neutral.webp";
export const ATLAS_IMAGE_WIDTH = 971;
export const ATLAS_IMAGE_HEIGHT = 1619;

// The body's midline in each figure, used to mirror one-sided shapes.
const MIDLINE = { front: 262, back: 719 };

const one = (width, ...points) => [{ width, points }];
const pair = (view, width, ...points) => [
  { width, points },
  { width, points: points.map(([x, y]) => [2 * MIDLINE[view] - x, y]) },
];
const front = (width, ...points) => pair("front", width, ...points);
const back = (width, ...points) => pair("back", width, ...points);

export const muscleShapes = {
  suboccipitals: one(24, [702, 222], [736, 222]),
  "upper-traps": back(32, [698, 268], [648, 304]),
  "levator-scapulae": back(14, [700, 246], [684, 310]),
  diaphragm: one(16, [196, 456], [262, 434], [328, 456]),
  rhomboids: back(26, [698, 348], [688, 412]),
  deltoid: [...front(42, [126, 340], [112, 385]), ...back(42, [574, 338], [562, 385])],
  supraspinatus: back(18, [632, 322], [666, 334]),
  infraspinatus: back(34, [618, 384], [652, 396]),
  "serratus-anterior": front(24, [172, 440], [184, 505]),
  "pec-major": front(62, [172, 378], [222, 366]),
  "pec-minor": front(22, [178, 350], [188, 408]),
  lats: back(46, [630, 455], [668, 535]),
  biceps: front(34, [116, 430], [106, 505]),
  triceps: back(36, [572, 425], [560, 500]),
  "wrist-extensors": [...front(20, [82, 550], [62, 640]), ...back(20, [530, 545], [514, 610])],
  "wrist-flexors": front(18, [112, 555], [94, 630]),
  "finger-extensors": back(18, [530, 610], [508, 690]),
  "finger-flexors": front(16, [92, 625], [72, 695]),
  "hand-intrinsics": [...front(28, [54, 735], [48, 780]), ...back(26, [512, 735], [508, 785])],
  intercostals: [...front(16, [200, 432], [204, 520]), ...back(16, [664, 410], [676, 470])],
  abdominals: [...one(92, [262, 470], [262, 660]), ...front(30, [178, 545], [194, 620])],
  "erector-spinae": back(20, [704, 350], [702, 640]),
  ql: back(28, [664, 550], [672, 604]),
  "hip-flexors": front(34, [188, 622], [202, 682]),
  adductors: front(28, [234, 745], [224, 860]),
  quads: front(62, [164, 745], [168, 920]),
  "glute-med": back(40, [626, 640], [664, 636]),
  "glute-max": back(84, [656, 708], [650, 738]),
  piriformis: back(20, [692, 692], [630, 714]),
  hamstrings: back(56, [636, 825], [640, 960]),
  tibialis: front(20, [162, 1060], [174, 1250]),
  "toe-extensors": [...front(14, [148, 1130], [160, 1270]), ...front(20, [162, 1315], [146, 1368])],
  fibularis: [...front(16, [131, 1075], [145, 1220]), ...back(16, [594, 1085], [606, 1220])],
  calves: back(70, [632, 1062], [632, 1140]),
  plantar: one(42, [496, 1372], [494, 1505]),
  "pelvic-floor": [...one(24, [262, 728], [262, 738]), ...one(24, [719, 742], [719, 754])],
};

// T2 to T12 wrap the trunk as near-level bands, a little higher at the back.
const trunkBand = (index) => {
  const frontY = 345 + index * 28.5;
  const backY = 326 + index * 22;
  return [...one(24, [176, frontY], [348, frontY]), ...one(18, [634, backY], [804, backY])];
};

export const dermatomeShapes = {
  C1: [],
  C2: [...one(66, [698, 160], [740, 160]), ...front(16, [211, 180], [214, 205])],
  C3: [...one(36, [236, 262], [288, 262]), ...one(36, [702, 236], [736, 236])],
  C4: [...one(26, [160, 312], [364, 312]), ...one(30, [626, 298], [812, 298])],
  C5: [...front(34, [116, 345], [104, 430], [96, 520]), ...back(28, [566, 345], [556, 440])],
  C6: front(24, [82, 555], [62, 640], [62, 710], [74, 790]),
  C7: [
    ...front(18, [42, 725], [38, 780], [62, 832]),
    ...back(20, [556, 470], [530, 580], [508, 690]),
  ],
  C8: back(20, [500, 735], [500, 785], [526, 835]),
  T1: front(18, [128, 520], [112, 590], [88, 665]),
  T2: [...trunkBand(0), ...front(18, [148, 420], [136, 485])],
  ...Object.fromEntries(
    Array.from({ length: 10 }, (_, index) => [`T${index + 3}`, trunkBand(index + 1)])
  ),
  L1: [...front(26, [160, 665], [232, 716]), ...one(20, [636, 570], [802, 570])],
  L2: [...front(46, [146, 725], [220, 785]), ...one(20, [630, 594], [808, 594])],
  L3: [...front(50, [146, 825], [196, 890], [208, 955]), ...one(20, [624, 618], [814, 618])],
  L4: [
    ...front(30, [170, 990], [196, 1080], [188, 1190], [182, 1300]),
    ...one(14, [526, 1400], [516, 1475]),
  ],
  L5: [
    ...front(26, [136, 1060], [144, 1180], [158, 1290], [152, 1375]),
    ...one(38, [500, 1345], [502, 1445]),
  ],
  S1: [
    ...front(16, [132, 1340], [120, 1382]),
    ...back(28, [604, 800], [606, 950], [604, 1100], [630, 1260], [634, 1380]),
    ...one(24, [462, 1375], [470, 1450], [486, 1540]),
  ],
  S2: back(28, [668, 805], [664, 900], [648, 1000], [648, 1120]),
  S3: back(34, [688, 716], [684, 752]),
  S4: one(24, [719, 736], [719, 754]),
  S5: one(24, [719, 736], [719, 754]),
};

export const shapePath = ({ points }) =>
  points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x} ${y}`).join(" ");

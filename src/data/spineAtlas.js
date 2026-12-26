// Spine & Nerve Atlas: which disc sits beside which nerve root, and which
// muscles, movements and skin areas each root usually takes part in.
//
// Each muscle and movement stores its own roots, and every other lookup (disc
// to muscles, root to movements, muscle back to roots) is derived from that,
// so the forward and reverse views cannot disagree.
//
// The content follows commonly taught patterns. The ten movements marked
// `standardTest` are the key muscle functions of the ISNCSCI neurological exam.
// Published tables differ by a level for several muscles and people vary, and
// this file has NOT been reviewed by a clinician; the screen says so too.

const range = (prefix, from, to) =>
  Array.from({ length: to - from + 1 }, (_, index) => `${prefix}${from + index}`);

export const SPINE_REGIONS = [
  { id: "cervical", label: "Cervical", place: "Neck", roots: range("C", 1, 8) },
  { id: "thoracic", label: "Thoracic", place: "Mid back", roots: range("T", 1, 12) },
  { id: "lumbar", label: "Lumbar", place: "Low back", roots: range("L", 1, 5) },
  { id: "sacral", label: "Sacral", place: "Pelvis", roots: range("S", 1, 5) },
];

export const ROOT_IDS = SPINE_REGIONS.flatMap((region) => region.roots);

// `sensation` is the skin area; `reflex` is the tendon reflex usually tested.
const rootDetails = {
  C1: { sensation: "Usually has no skin area of its own" },
  C2: { sensation: "Back of the head, behind the ear" },
  C3: { sensation: "Side of the neck, down to the hollow above the collarbone" },
  C4: { sensation: "Top of the shoulder" },
  C5: { sensation: "Outer upper arm, down to the outer elbow crease", reflex: "Biceps" },
  C6: { sensation: "Outer forearm and thumb", reflex: "Biceps and brachioradialis" },
  C7: { sensation: "Middle finger and back of the hand", reflex: "Triceps" },
  C8: { sensation: "Little finger and inner edge of the hand" },
  T1: { sensation: "Inner forearm, up to the inner elbow crease" },
  T2: { sensation: "Inner upper arm, armpit and upper chest" },
  T3: { sensation: "Band around the upper chest" },
  T4: { sensation: "Band around the chest at nipple level" },
  T5: { sensation: "Band around the chest, just below nipple level" },
  T6: { sensation: "Band level with the bottom of the breastbone" },
  T7: { sensation: "Band around the upper abdomen" },
  T8: { sensation: "Band around the upper abdomen" },
  T9: { sensation: "Band just above the navel" },
  T10: { sensation: "Band level with the navel" },
  T11: { sensation: "Band just below the navel" },
  T12: { sensation: "Band around the lowest abdomen, above the groin" },
  L1: { sensation: "Groin and the top of the thigh" },
  L2: { sensation: "Front of the upper thigh" },
  L3: { sensation: "Front of the lower thigh and inner knee" },
  L4: { sensation: "Inner shin and inner ankle", reflex: "Knee jerk (with L3)" },
  L5: { sensation: "Outer shin, top of the foot and big toe" },
  S1: { sensation: "Outer foot, little toe and heel", reflex: "Ankle jerk" },
  S2: { sensation: "Back of the thigh and behind the knee" },
  S3: { sensation: "Lower inner buttock" },
  S4: { sensation: "Skin around the anus (shared with S5)" },
  S5: { sensation: "Skin around the anus (shared with S4)" },
};

const regionOf = (rootId) => SPINE_REGIONS.find((region) => region.roots.includes(rootId));

function exitDescription(rootId) {
  const number = Number(rootId.slice(1));
  if (rootId === "C1")
    return "Leaves between the skull and the C1 vertebra. There is no disc here.";
  if (rootId === "C2") return "Leaves between the C1 and C2 vertebrae. There is no disc here.";
  if (rootId === "C8") return "Leaves between the C7 and T1 vertebrae.";
  if (rootId[0] === "C") return `Leaves above the C${number} vertebra.`;
  if (rootId === "S5") return "Leaves at the very bottom of the sacrum. There are no discs here.";
  if (rootId[0] === "S") return "Leaves through the fused sacrum. There are no discs here.";
  return `Leaves below the ${rootId} vertebra.`;
}

export const nerveRoots = ROOT_IDS.map((id) => ({
  id,
  region: regionOf(id).id,
  exit: exitDescription(id),
  reflex: null,
  ...rootDetails[id],
}));

const vertebrae = [...range("C", 2, 7), ...range("T", 1, 12), ...range("L", 1, 5), "S1"];

// Neck roots leave almost level with their disc, so C5–C6 meets C6. In the low
// back the next root down crosses the disc before leaving, so a typical L4–L5
// bulge meets L5, and one far out to the side meets L4.
export const discs = vertebrae.slice(0, -1).map((upper, index) => {
  const lower = vertebrae[index + 1];
  const region = upper[0] === "C" ? "cervical" : upper[0] === "T" ? "thoracic" : "lumbar";
  let primaryRoot = upper;
  let secondaryRoot = null;
  if (region === "cervical") primaryRoot = upper === "C7" ? "C8" : lower;
  if (region === "lumbar") {
    primaryRoot = lower;
    secondaryRoot = upper;
  }
  return {
    id: `${upper}-${lower}`,
    label: `${upper}–${lower}`,
    region,
    primaryRoot,
    secondaryRoot,
  };
});

// `main` are the roots usually doing most of the work, `also` the ones sharing
// it. `triggerPointKey` and `stretchKeys` point at the app's existing guides.
export const atlasMuscles = [
  {
    key: "suboccipitals",
    name: "Suboccipitals",
    area: "Neck & trunk",
    nerve: "Suboccipital nerve",
    main: ["C1"],
    also: [],
    triggerPointKey: "suboccipitals",
    stretchKeys: ["neck"],
  },
  {
    key: "upper-traps",
    name: "Upper trapezius",
    area: "Neck & trunk",
    nerve: "Accessory nerve (cranial nerve XI), with C3–C4 branches",
    main: ["C3", "C4"],
    also: [],
    note: "Its main motor supply is a cranial nerve, so C3–C4 are only part of the story.",
    triggerPointKey: "upper-traps",
    stretchKeys: ["neck", "upbk"],
  },
  {
    key: "levator-scapulae",
    name: "Levator scapulae",
    area: "Neck & trunk",
    nerve: "C3–C4 branches and the dorsal scapular nerve",
    main: ["C4"],
    also: ["C3", "C5"],
    triggerPointKey: "levator-scapulae",
    stretchKeys: ["neck"],
  },
  {
    key: "diaphragm",
    name: "Diaphragm",
    area: "Neck & trunk",
    nerve: "Phrenic nerve",
    main: ["C4"],
    also: ["C3", "C5"],
    note: "Sits deep under the ribs; the map marks its approximate level.",
    stretchKeys: [],
  },
  {
    key: "rhomboids",
    name: "Rhomboids",
    area: "Shoulder & chest",
    nerve: "Dorsal scapular nerve",
    main: ["C5"],
    also: ["C4"],
    triggerPointKey: "rhomboids",
    stretchKeys: ["upbk"],
  },
  {
    key: "deltoid",
    name: "Deltoid",
    area: "Shoulder & chest",
    nerve: "Axillary nerve",
    main: ["C5"],
    also: ["C6"],
    triggerPointKey: "rear-delt",
    stretchKeys: ["shldr"],
  },
  {
    key: "supraspinatus",
    name: "Supraspinatus",
    area: "Shoulder & chest",
    nerve: "Suprascapular nerve",
    main: ["C5"],
    also: ["C6"],
    stretchKeys: ["shldr"],
  },
  {
    key: "infraspinatus",
    name: "Infraspinatus",
    area: "Shoulder & chest",
    nerve: "Suprascapular nerve",
    main: ["C5"],
    also: ["C6"],
    triggerPointKey: "infraspinatus",
    stretchKeys: ["shldr"],
  },
  {
    key: "serratus-anterior",
    name: "Serratus anterior",
    area: "Shoulder & chest",
    nerve: "Long thoracic nerve",
    main: ["C6"],
    also: ["C5", "C7"],
    stretchKeys: [],
  },
  {
    key: "pec-major",
    name: "Pectoralis major",
    area: "Shoulder & chest",
    nerve: "Lateral and medial pectoral nerves",
    main: ["C7"],
    also: ["C5", "C6", "C8", "T1"],
    triggerPointKey: "pec-major",
    stretchKeys: ["chest"],
  },
  {
    key: "pec-minor",
    name: "Pectoralis minor",
    area: "Shoulder & chest",
    nerve: "Medial pectoral nerve",
    main: ["C8"],
    also: ["T1"],
    triggerPointKey: "pec-minor",
    stretchKeys: ["chest"],
  },
  {
    key: "lats",
    name: "Latissimus dorsi",
    area: "Shoulder & chest",
    nerve: "Thoracodorsal nerve",
    main: ["C7"],
    also: ["C6", "C8"],
    triggerPointKey: "lats",
    stretchKeys: ["obl"],
  },
  {
    key: "biceps",
    name: "Biceps & brachialis",
    area: "Arm & hand",
    nerve: "Musculocutaneous nerve",
    main: ["C5", "C6"],
    also: [],
    stretchKeys: ["arms"],
  },
  {
    key: "triceps",
    name: "Triceps",
    area: "Arm & hand",
    nerve: "Radial nerve",
    main: ["C7"],
    also: ["C6", "C8"],
    stretchKeys: ["arms"],
  },
  {
    key: "wrist-extensors",
    name: "Wrist extensors",
    area: "Arm & hand",
    nerve: "Radial nerve",
    main: ["C6"],
    also: ["C7"],
    stretchKeys: [],
  },
  {
    key: "wrist-flexors",
    name: "Wrist flexors",
    area: "Arm & hand",
    nerve: "Median and ulnar nerves",
    main: ["C7"],
    also: ["C6", "C8"],
    stretchKeys: [],
  },
  {
    key: "finger-extensors",
    name: "Finger extensors",
    area: "Arm & hand",
    nerve: "Radial nerve (posterior interosseous branch)",
    main: ["C7"],
    also: ["C8"],
    stretchKeys: [],
  },
  {
    key: "finger-flexors",
    name: "Finger flexors",
    area: "Arm & hand",
    nerve: "Median and ulnar nerves",
    main: ["C8"],
    also: ["C7", "T1"],
    stretchKeys: [],
  },
  {
    key: "hand-intrinsics",
    name: "Small hand muscles",
    area: "Arm & hand",
    nerve: "Ulnar and median nerves",
    main: ["T1"],
    also: ["C8"],
    stretchKeys: [],
  },
  {
    key: "intercostals",
    name: "Intercostals",
    area: "Neck & trunk",
    nerve: "Intercostal nerves",
    main: range("T", 1, 11),
    also: [],
    note: "Each rib space is supplied by the root at its own level.",
    stretchKeys: ["obl"],
  },
  {
    key: "abdominals",
    name: "Abdominals & obliques",
    area: "Neck & trunk",
    nerve: "Lower intercostal and subcostal nerves",
    main: range("T", 7, 12),
    also: ["L1"],
    stretchKeys: ["abs", "obl"],
  },
  {
    key: "erector-spinae",
    name: "Erector spinae",
    area: "Neck & trunk",
    nerve: "Dorsal branches of the spinal nerves",
    main: [],
    also: [...range("T", 1, 12), ...range("L", 1, 5)],
    note: "Every level supplies its own section, so no single root is in charge.",
    stretchKeys: ["lbk"],
  },
  {
    key: "ql",
    name: "Quadratus lumborum",
    area: "Neck & trunk",
    nerve: "Direct branches from T12–L4",
    main: ["L1", "L2"],
    also: ["T12", "L3", "L4"],
    triggerPointKey: "ql",
    stretchKeys: ["lbk", "obl"],
  },
  {
    key: "hip-flexors",
    name: "Hip flexors (iliopsoas)",
    area: "Hip & thigh",
    nerve: "Femoral nerve and direct lumbar branches",
    main: ["L2"],
    also: ["L1", "L3"],
    triggerPointKey: "hip-flexors",
    stretchKeys: ["hips"],
  },
  {
    key: "adductors",
    name: "Adductors",
    area: "Hip & thigh",
    nerve: "Obturator nerve",
    main: ["L3"],
    also: ["L2", "L4"],
    stretchKeys: ["groin"],
  },
  {
    key: "quads",
    name: "Quadriceps",
    area: "Hip & thigh",
    nerve: "Femoral nerve",
    main: ["L3"],
    also: ["L2", "L4"],
    triggerPointKey: "quads",
    stretchKeys: ["quads"],
  },
  {
    key: "glute-med",
    name: "Gluteus medius & minimus",
    area: "Hip & thigh",
    nerve: "Superior gluteal nerve",
    main: ["L5"],
    also: ["L4", "S1"],
    triggerPointKey: "glute-med",
    stretchKeys: ["hips"],
  },
  {
    key: "glute-max",
    name: "Gluteus maximus",
    area: "Hip & thigh",
    nerve: "Inferior gluteal nerve",
    main: ["S1"],
    also: ["L5", "S2"],
    triggerPointKey: "glute-max",
    stretchKeys: ["hips"],
  },
  {
    key: "piriformis",
    name: "Piriformis",
    area: "Hip & thigh",
    nerve: "Nerve to piriformis",
    main: ["S1"],
    also: ["S2"],
    triggerPointKey: "piriformis",
    stretchKeys: ["hips"],
  },
  {
    key: "hamstrings",
    name: "Hamstrings",
    area: "Hip & thigh",
    nerve: "Sciatic nerve",
    main: ["S1"],
    also: ["L5", "S2"],
    triggerPointKey: "hamstrings",
    stretchKeys: ["hams"],
  },
  {
    key: "tibialis",
    name: "Tibialis anterior",
    area: "Lower leg & foot",
    nerve: "Deep fibular nerve",
    main: ["L4"],
    also: ["L5"],
    triggerPointKey: "tibialis",
    stretchKeys: ["ankles"],
  },
  {
    key: "toe-extensors",
    name: "Toe extensors",
    area: "Lower leg & foot",
    nerve: "Deep fibular nerve",
    main: ["L5"],
    also: ["S1"],
    stretchKeys: ["feet"],
  },
  {
    key: "fibularis",
    name: "Fibularis (peroneals)",
    area: "Lower leg & foot",
    nerve: "Superficial fibular nerve",
    main: ["L5"],
    also: ["S1"],
    stretchKeys: ["ankles"],
  },
  {
    key: "calves",
    name: "Calves",
    area: "Lower leg & foot",
    nerve: "Tibial nerve",
    main: ["S1"],
    also: ["S2"],
    triggerPointKey: "calves",
    stretchKeys: ["calves"],
  },
  {
    key: "plantar",
    name: "Small foot muscles",
    area: "Lower leg & foot",
    nerve: "Medial and lateral plantar nerves",
    main: ["S2"],
    also: ["S1", "S3"],
    triggerPointKey: "plantar",
    stretchKeys: ["feet"],
  },
  {
    key: "pelvic-floor",
    name: "Pelvic floor",
    area: "Hip & thigh",
    nerve: "Pudendal nerve and direct sacral branches",
    main: ["S3", "S4"],
    also: ["S2"],
    stretchKeys: [],
  },
];

export const MUSCLE_AREAS = [...new Set(atlasMuscles.map((muscle) => muscle.area))];

const movement = (key, name, main, also, muscles, standardTest = false) => ({
  key,
  name,
  main,
  also,
  muscles,
  standardTest,
});

export const atlasMovements = [
  movement("neck-nod", "Nod and tilt the head back", ["C1", "C2"], [], ["suboccipitals"]),
  movement(
    "neck-side",
    "Tilt the head sideways",
    ["C3"],
    ["C4"],
    ["upper-traps", "levator-scapulae"]
  ),
  movement(
    "shoulder-shrug",
    "Shrug the shoulders",
    ["C4"],
    ["C3"],
    ["upper-traps", "levator-scapulae"]
  ),
  movement(
    "shoulder-raise",
    "Raise the arm to the side",
    ["C5"],
    ["C6"],
    ["deltoid", "supraspinatus"]
  ),
  movement("elbow-bend", "Bend the elbow", ["C5"], ["C6"], ["biceps"], true),
  movement("wrist-back", "Bend the wrist back", ["C6"], ["C7"], ["wrist-extensors"], true),
  movement("elbow-straighten", "Straighten the elbow", ["C7"], ["C6", "C8"], ["triceps"], true),
  movement("finger-straighten", "Straighten the fingers", ["C7"], ["C8"], ["finger-extensors"]),
  movement("finger-curl", "Curl the fingers", ["C8"], ["C7", "T1"], ["finger-flexors"], true),
  movement("finger-spread", "Spread the fingers", ["T1"], ["C8"], ["hand-intrinsics"], true),
  movement("rib-breathing", "Expand the ribs to breathe", range("T", 1, 11), [], ["intercostals"]),
  movement("trunk-curl", "Curl and brace the trunk", range("T", 7, 12), ["L1"], ["abdominals"]),
  movement(
    "hip-lift",
    "Lift the knee toward the chest",
    ["L2"],
    ["L1", "L3"],
    ["hip-flexors"],
    true
  ),
  movement("thigh-squeeze", "Squeeze the thighs together", ["L3"], ["L2", "L4"], ["adductors"]),
  movement("knee-straighten", "Straighten the knee", ["L3"], ["L2", "L4"], ["quads"], true),
  movement("foot-lift", "Pull the foot up", ["L4"], ["L5"], ["tibialis"], true),
  movement("toe-lift", "Lift the big toe", ["L5"], ["S1"], ["toe-extensors"], true),
  movement("hip-out", "Move the leg out to the side", ["L5"], ["L4", "S1"], ["glute-med"]),
  movement("foot-push", "Push up onto the toes", ["S1"], ["S2"], ["calves"], true),
  movement("hip-back", "Drive the hip back", ["S1"], ["L5", "S2"], ["glute-max", "hamstrings"]),
  movement("knee-bend", "Bend the knee", ["S1"], ["L5", "S2"], ["hamstrings"]),
  movement("toe-curl", "Curl and spread the toes", ["S2"], ["S1", "S3"], ["plantar"]),
  movement("pelvic-lift", "Lift the pelvic floor", ["S3", "S4"], ["S2"], ["pelvic-floor"]),
];

export const findRoot = (id) => nerveRoots.find((root) => root.id === id) ?? null;
export const findDisc = (id) => discs.find((disc) => disc.id === id) ?? null;
export const findMuscle = (key) => atlasMuscles.find((muscle) => muscle.key === key) ?? null;
export const findMovement = (key) => atlasMovements.find((item) => item.key === key) ?? null;

export const rootRole = (item, rootId) =>
  item.main.includes(rootId) ? "main" : item.also.includes(rootId) ? "shared" : null;

const suppliedBy = (items, rootId) =>
  items
    .map((item) => ({ item, role: rootRole(item, rootId) }))
    .filter(({ role }) => role)
    .sort((a, b) => (a.role === b.role ? 0 : a.role === "main" ? -1 : 1));

export const musclesForRoot = (rootId) => suppliedBy(atlasMuscles, rootId);
export const movementsForRoot = (rootId) => suppliedBy(atlasMovements, rootId);

// Turns whatever was tapped into one shape for the screen: the roots involved,
// split into primary and secondary. A disc's primary root is the one it usually
// meets; a muscle's or movement's are the ones doing most of the work.
export function resolveSelection(selection) {
  if (!selection) return null;
  const { type, id } = selection;
  if (type === "root") {
    const root = findRoot(id);
    return root && { type, title: `${id} nerve root`, primary: [id], secondary: [], root };
  }
  if (type === "disc") {
    const disc = findDisc(id);
    return (
      disc && {
        type,
        title: `${disc.label} disc`,
        primary: [disc.primaryRoot],
        secondary: disc.secondaryRoot ? [disc.secondaryRoot] : [],
        disc,
      }
    );
  }
  const item = type === "muscle" ? findMuscle(id) : findMovement(id);
  if (!item) return null;
  // Erector spinae has no leading root: all of its roots count equally.
  const hasMain = item.main.length > 0;
  return {
    type,
    title: item.name,
    primary: hasMain ? item.main : item.also,
    secondary: hasMain ? item.also : [],
    [type]: item,
  };
}

// Collapses runs so a long list reads "T7–T12, L1", not seven separate names.
export function formatRoots(rootIds) {
  const indexes = rootIds.map((id) => ROOT_IDS.indexOf(id)).sort((a, b) => a - b);
  const runs = [];
  indexes.forEach((index) => {
    const run = runs[runs.length - 1];
    const sameRegion = run && ROOT_IDS[run[0]][0] === ROOT_IDS[index][0];
    if (sameRegion && run[1] === index - 1) run[1] = index;
    else runs.push([index, index]);
  });
  return runs
    .map(([from, to]) => {
      if (from === to) return ROOT_IDS[from];
      return `${ROOT_IDS[from]}${to - from === 1 ? ", " : "–"}${ROOT_IDS[to]}`;
    })
    .join(", ");
}

export const furtherReading = [
  {
    label: "ISNCSCI worksheet (American Spinal Injury Association)",
    note: "The standard exam's skin points and key muscles",
    url: "https://asia-spinalinjury.org/wp-content/uploads/2026/07/ISNCSCI-Worksheet_Both-Sides_4_2026.pdf",
  },
  {
    label: "StatPearls: Lumbar Disc Herniation",
    note: "Which root a low-back disc usually meets",
    url: "https://www.statpearls.com/articlelibrary/viewarticle/24453",
  },
  {
    label: "StatPearls: Shoulder and Upper Limb Nerves",
    note: "How the arm's nerves branch",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK526056/",
  },
  {
    label: "Royal Free NHS: Cauda equina syndrome",
    note: "Warning signs that need emergency care",
    url: "https://royalfree.nhs.uk/patients-and-visitors/patient-information-leaflets/cauda-equina-syndrome",
  },
];

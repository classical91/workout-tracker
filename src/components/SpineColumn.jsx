import { discs } from "../data/spineAtlas.js";

const REGION_COLORS = {
  cervical: "#6CA7FF",
  thoracic: "#4ECDC4",
  lumbar: "#FFD93D",
  sacral: "#C77DFF",
};

// Side view, front of the body to the left. Vertebrae grow toward the low back
// and follow the neck / mid-back / low-back curves.
const SEGMENTS = [
  { region: "cervical", prefix: "C", count: 7, height: 9, width: 22, bend: -7, gap: 4 },
  { region: "thoracic", prefix: "T", count: 12, height: 11, width: 26, bend: 13, gap: 4 },
  { region: "lumbar", prefix: "L", count: 5, height: 16, width: 34, bend: -11, gap: 6 },
];

const vertebrae = [];
let y = 8;
SEGMENTS.forEach((segment) => {
  for (let index = 0; index < segment.count; index += 1) {
    const progress = (index + 0.5) / segment.count;
    vertebrae.push({
      id: `${segment.prefix}${index + 1}`,
      region: segment.region,
      x: 52 + segment.bend * Math.sin(Math.PI * progress),
      y,
      width: segment.width,
      height: segment.height,
      tilt: -segment.bend * 0.9 * Math.cos(Math.PI * progress),
      gap: segment.gap,
    });
    y += segment.height + segment.gap;
  }
});
const sacrumTop = y;
export const COLUMN_HEIGHT = sacrumTop + 66;

const byId = new Map(vertebrae.map((vertebra) => [vertebra.id, vertebra]));

const discMarks = discs.map((disc) => {
  const [upperId, lowerId] = disc.id.split("-");
  const upper = byId.get(upperId);
  const lower = byId.get(lowerId);
  const nextX = lower ? lower.x : 54;
  return {
    disc,
    x: (upper.x + nextX) / 2,
    y: upper.y + upper.height + upper.gap / 2,
    width: upper.width - 2,
    height: upper.gap + 0.5,
    tilt: lower ? (upper.tilt + lower.tilt) / 2 : 12,
  };
});

// An overview for orientation: discs here respond to a pointer, and the labelled
// level list beside it is the keyboard and screen-reader route to the same thing.
export function SpineColumn({ region, activeDiscId, activeRoots = [], onRegion, onDisc }) {
  const opacity = (id) => (id === region ? 1 : 0.42);
  const sacralActive = activeRoots.some((root) => root[0] === "S");

  return (
    <svg
      className="spine-atlas__column"
      viewBox={`0 0 104 ${COLUMN_HEIGHT}`}
      role="img"
      aria-label={`Side view of the spine with the ${region} region highlighted`}
    >
      {vertebrae.map((vertebra) => {
        const { id, x, width, height } = vertebra;
        const color = REGION_COLORS[vertebra.region];
        const middle = vertebra.y + height / 2;
        return (
          <g
            key={id}
            opacity={opacity(vertebra.region)}
            transform={`rotate(${vertebra.tilt} ${x} ${middle})`}
            onClick={() => onRegion(vertebra.region)}
            style={{ cursor: "pointer" }}
          >
            <title>{`${id} vertebra`}</title>
            <path
              d={`M${x + width / 2} ${middle} l${width * 0.42} ${height * 0.35}`}
              stroke={color}
              strokeOpacity="0.55"
              strokeWidth={height * 0.42}
              strokeLinecap="round"
            />
            <rect
              x={x - width / 2}
              y={vertebra.y}
              width={width}
              height={height}
              rx="3"
              fill={`${color}40`}
              stroke={color}
              strokeWidth="1"
            />
          </g>
        );
      })}

      <g
        opacity={opacity("sacral")}
        onClick={() => onRegion("sacral")}
        style={{ cursor: "pointer" }}
      >
        <title>Sacrum</title>
        <path
          d={`M38 ${sacrumTop + 3} L74 ${sacrumTop - 3} Q88 ${sacrumTop + 26} 82 ${sacrumTop + 50} L74 ${sacrumTop + 60} Q70 ${sacrumTop + 28} 38 ${sacrumTop + 3} Z`}
          fill={sacralActive ? "#FF6B35" : `${REGION_COLORS.sacral}40`}
          stroke={REGION_COLORS.sacral}
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </g>

      {discMarks.map(({ disc, x, y: middle, width, height, tilt }) => {
        const active = disc.id === activeDiscId;
        return (
          <g
            key={disc.id}
            transform={`rotate(${tilt} ${x} ${middle})`}
            onClick={() => onDisc(disc)}
            style={{ cursor: "pointer" }}
          >
            <title>{`${disc.label} disc`}</title>
            <rect x={x - width / 2} y={middle - 5} width={width} height="10" fill="transparent" />
            <rect
              x={x - width / 2 - (active ? 4 : 0)}
              y={middle - height / 2 - (active ? 1.5 : 0)}
              width={width + (active ? 8 : 0)}
              height={height + (active ? 3 : 0)}
              rx="2"
              fill={active ? "#FF6B35" : "#F0EDE8"}
              opacity={active ? 1 : opacity(disc.region) * 0.75}
            />
          </g>
        );
      })}
    </svg>
  );
}

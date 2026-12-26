import {
  ATLAS_IMAGE,
  ATLAS_IMAGE_HEIGHT,
  ATLAS_IMAGE_WIDTH,
  shapePath,
} from "../data/spineAtlasShapes.js";

const TOP = 70;

const LEVEL_STYLE = {
  strong: { stroke: "#FF6B35", opacity: 0.78 },
  soft: { stroke: "#FFB08F", opacity: 0.42 },
  secondary: { stroke: "#4ECDC4", opacity: 0.5 },
  idle: { stroke: "#C9D3E6", opacity: 0.24 },
};
const LEVEL_ORDER = ["idle", "secondary", "soft", "strong"];

const reach = (shape) => {
  const [first] = shape.points;
  const last = shape.points[shape.points.length - 1];
  return shape.width * (shape.width + Math.hypot(last[0] - first[0], last[1] - first[1]));
};

// `zones` is [{ id, label, shapes, level }]. Stronger levels paint on top, and
// within a level the large shapes go first so small ones stay tappable.
export function NerveBodyMap({ zones, label, onSelect }) {
  const strokes = zones
    .flatMap((zone) => zone.shapes.map((shape, index) => ({ zone, shape, index })))
    .sort(
      (a, b) =>
        LEVEL_ORDER.indexOf(a.zone.level) - LEVEL_ORDER.indexOf(b.zone.level) ||
        reach(b.shape) - reach(a.shape)
    );

  return (
    <div className="spine-atlas__map">
      <svg
        viewBox={`0 ${TOP} ${ATLAS_IMAGE_WIDTH} ${ATLAS_IMAGE_HEIGHT - TOP - 40}`}
        role="img"
        aria-label={label}
      >
        <defs>
          <filter id="spine-atlas-soften" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        <image
          href={ATLAS_IMAGE}
          width={ATLAS_IMAGE_WIDTH}
          height={ATLAS_IMAGE_HEIGHT}
          preserveAspectRatio="none"
        />
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#spine-atlas-soften)"
        >
          {strokes.map(({ zone, shape, index }) => (
            <path
              key={`${zone.id}-${index}`}
              data-zone={zone.id}
              data-level={zone.level}
              d={shapePath(shape)}
              strokeWidth={shape.width}
              onClick={() => onSelect(zone.id)}
              style={{ ...LEVEL_STYLE[zone.level], cursor: "pointer" }}
            >
              <title>{zone.label}</title>
            </path>
          ))}
        </g>
      </svg>
      <span className="spine-atlas__map-label" style={{ left: 10 }}>
        Front
      </span>
      <span className="spine-atlas__map-label" style={{ right: 10 }}>
        Back
      </span>
    </div>
  );
}

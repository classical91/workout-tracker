import { useState } from "react";
import { T, font } from "../theme.js";
import { ScreenHeader } from "../components/ScreenHeader.jsx";
import { SpineColumn } from "../components/SpineColumn.jsx";
import { NerveBodyMap } from "../components/NerveBodyMap.jsx";
import {
  MUSCLE_AREAS,
  SPINE_REGIONS,
  atlasMovements,
  atlasMuscles,
  discs,
  findMuscle,
  findRoot,
  formatRoots,
  furtherReading,
  movementsForRoot,
  musclesForRoot,
  nerveRoots,
  resolveSelection,
} from "../data/spineAtlas.js";
import { dermatomeShapes, muscleShapes } from "../data/spineAtlasShapes.js";
import { stretchSections } from "../data/stretches.js";
import "../components/spineAtlas.css";

const VIEWS = [
  { id: "muscles", label: "Muscles" },
  { id: "movements", label: "Movements" },
  { id: "sensation", label: "Sensation" },
];

const stretchesByKey = new Map(
  stretchSections.flatMap((section) => section.items.map((item) => [item.key, item]))
);

// One row per disc, plus the roots that leave where there is no disc.
const levelRows = (regionId) => {
  const discRows = discs
    .filter((disc) => disc.region === regionId)
    .map((disc) => ({
      disc,
      // The root that leaves beside this disc. In the low back that is not the
      // one a typical bulge meets, which the summary explains.
      root: disc.secondaryRoot ?? disc.primaryRoot,
    }));
  const covered = new Set(discRows.map((row) => row.root));
  const bareRows = nerveRoots
    .filter((root) => root.region === regionId && !covered.has(root.id))
    .map((root) => ({ disc: null, root: root.id }));
  return [...bareRows, ...discRows];
};

// How strongly each muscle lights up for the current selection.
function muscleLevels(selected) {
  const levels = new Map();
  if (!selected) return levels;
  if (selected.type === "muscle") return levels.set(selected.muscle.key, "strong");
  if (selected.type === "movement") {
    selected.movement.muscles.forEach((key) => levels.set(key, "strong"));
    return levels;
  }
  selected.secondary.forEach((rootId) =>
    musclesForRoot(rootId).forEach(({ item }) => levels.set(item.key, "secondary"))
  );
  selected.primary.forEach((rootId) =>
    musclesForRoot(rootId).forEach(({ item, role }) =>
      levels.set(item.key, role === "main" ? "strong" : "soft")
    )
  );
  return levels;
}

function summaryText(selected) {
  if (selected.type === "disc") {
    const { disc } = selected;
    if (disc.region === "lumbar") {
      return `A bulge here most often presses on ${disc.primaryRoot}, the root passing down behind the disc. One far out to the side can press on ${disc.secondaryRoot} instead. Many disc bulges press on nothing and cause no symptoms.`;
    }
    const rare =
      disc.region === "thoracic"
        ? " Symptomatic discs are uncommon in this part of the spine."
        : "";
    return `The root beside this disc is ${disc.primaryRoot}, so that is the one a bulge here would usually affect.${rare} Many disc bulges press on nothing and cause no symptoms.`;
  }
  if (selected.type === "root") return selected.root.exit;
  if (selected.type === "muscle") return selected.muscle.note ?? null;
  return selected.movement.standardTest
    ? "One of the ten movements clinicians use as a standard strength check."
    : null;
}

function Segments({ label, options, value, onChange }) {
  return (
    <div className="spine-atlas__segments" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SupplyList({ entries, detail, onSelect }) {
  if (entries.length === 0) {
    return <p className="spine-atlas__muted">None listed for this root.</p>;
  }
  return (
    <ul className="spine-atlas__rows">
      {entries.map(({ item, role }) => (
        <li key={item.key}>
          <button type="button" className="spine-atlas__row" onClick={() => onSelect(item.key)}>
            <span>
              <strong>{item.name}</strong>
              <small>{detail(item)}</small>
            </span>
            {role && (
              <span className="spine-atlas__role">{role === "main" ? "Main root" : "Shared"}</span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

const muscleDetail = (muscle) =>
  `${muscle.nerve} · ${formatRoots([...muscle.main, ...muscle.also])}`;
const movementDetail = (item) =>
  `${item.muscles.map((key) => findMuscle(key).name).join(", ")} · ${formatRoots([
    ...item.main,
    ...item.also,
  ])}`;

export function SpineAtlasScreen({ onBack, onNavigate }) {
  const [selection, setSelection] = useState(null);
  const [region, setRegion] = useState("lumbar");
  const [view, setView] = useState("muscles");
  const selected = resolveSelection(selection);

  const select = (type, id) => setSelection({ type, id });
  const selectRoot = (id) => {
    setRegion(findRoot(id).region);
    select("root", id);
  };
  const selectDisc = (disc) => {
    setRegion(disc.region);
    select("disc", disc.id);
  };
  const selectMuscle = (key) => {
    const muscle = resolveSelection({ type: "muscle", id: key });
    setRegion(findRoot(muscle.primary[0]).region);
    select("muscle", key);
  };
  const selectMovement = (key) => {
    const item = resolveSelection({ type: "movement", id: key });
    setRegion(findRoot(item.primary[0]).region);
    select("movement", key);
  };

  const relation = (rootId) => {
    if (selected?.primary.includes(rootId)) return "primary";
    if (selected?.secondary.includes(rootId)) return "secondary";
    return undefined;
  };

  const levels = muscleLevels(selected);
  const zones =
    view === "sensation"
      ? nerveRoots.map((root) => ({
          id: root.id,
          label: `${root.id}: ${root.sensation}`,
          shapes: dermatomeShapes[root.id],
          level: { primary: "strong", secondary: "secondary" }[relation(root.id)] ?? "idle",
        }))
      : atlasMuscles.map((muscle) => ({
          id: muscle.key,
          label: muscle.name,
          shapes: muscleShapes[muscle.key],
          level: levels.get(muscle.key) ?? "idle",
        }));

  const rootsShown = selected ? [...selected.primary, ...selected.secondary] : [];
  const bySpine = selected?.type === "disc" || selected?.type === "root";
  const text = selected && summaryText(selected);

  // Muscles worth linking to the stretch library: the chosen muscle, or the
  // ones the primary root mainly drives.
  const linkedMuscles = !selected
    ? []
    : bySpine
      ? selected.primary.flatMap((rootId) =>
          musclesForRoot(rootId)
            .filter(({ role }) => role === "main")
            .map(({ item }) => item)
        )
      : selected.type === "muscle"
        ? [selected.muscle]
        : selected.movement.muscles.map(findMuscle);
  const stretches = [...new Set(linkedMuscles.flatMap((muscle) => muscle.stretchKeys))].map((key) =>
    stretchesByKey.get(key)
  );
  const hasTriggerPoints = linkedMuscles.some((muscle) => muscle.triggerPointKey);

  const supplyGroups = (lookup, detail, onSelect) =>
    rootsShown.map((rootId) => (
      <div key={rootId}>
        <h3>
          {rootId}
          {relation(rootId) === "secondary" && " (less often)"}
        </h3>
        <SupplyList entries={lookup(rootId)} detail={detail} onSelect={onSelect} />
      </div>
    ));

  const renderList = () => {
    if (view === "sensation") {
      const roots = selected ? rootsShown : nerveRoots.map((root) => root.id);
      return (
        <ul className="spine-atlas__rows">
          {roots.map((rootId) => {
            const root = findRoot(rootId);
            return (
              <li key={rootId}>
                <button
                  type="button"
                  className="spine-atlas__row"
                  onClick={() => selectRoot(rootId)}
                >
                  <span>
                    <strong>{rootId}</strong>
                    <small>{root.sensation}</small>
                    {root.reflex && <small>Reflex: {root.reflex}</small>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      );
    }
    if (view === "movements") {
      if (bySpine) return supplyGroups(movementsForRoot, movementDetail, selectMovement);
      const items =
        selected?.type === "muscle"
          ? atlasMovements.filter((item) => item.muscles.includes(selected.muscle.key))
          : selected
            ? [selected.movement]
            : atlasMovements;
      if (items.length === 0) {
        return (
          <p className="spine-atlas__muted">No single test movement is listed for this muscle.</p>
        );
      }
      return (
        <SupplyList
          entries={items.map((item) => ({ item }))}
          detail={movementDetail}
          onSelect={selectMovement}
        />
      );
    }
    if (bySpine) return supplyGroups(musclesForRoot, muscleDetail, selectMuscle);
    const muscles =
      selected?.type === "muscle"
        ? [selected.muscle]
        : selected
          ? selected.movement.muscles.map(findMuscle)
          : atlasMuscles;
    return (
      <SupplyList
        entries={muscles.map((item) => ({ item }))}
        detail={muscleDetail}
        onSelect={selectMuscle}
      />
    );
  };

  return (
    <div
      className="spine-atlas"
      style={{
        minHeight: "100vh",
        background: T.bg,
        fontFamily: font,
        color: T.text,
        paddingBottom: 60,
        "--atlas-bg": T.bg,
        "--atlas-surface": T.surface,
        "--atlas-surface2": T.surface2,
        "--atlas-border": T.border,
        "--atlas-text": T.text,
        "--atlas-muted": T.muted,
        "--atlas-accent": T.orange,
      }}
    >
      <ScreenHeader
        title="Spine & Nerve Atlas"
        subtitle="DISCS · NERVES · MUSCLES"
        emoji="🦴"
        color={T.purple}
        onBack={onBack}
      />
      <div style={{ maxWidth: 500, margin: "0 auto", padding: "0 20px" }}>
        <p className="spine-atlas__muted" style={{ marginBottom: 16 }}>
          For learning, not diagnosis. Nerve supply overlaps and varies between people, and this
          page has not been reviewed by a clinician.
        </p>

        <section className="spine-atlas__panel" aria-labelledby="spine-atlas-picker">
          <h2 id="spine-atlas-picker">Pick a spinal level</h2>
          <Segments
            label="Spine region"
            options={SPINE_REGIONS}
            value={region}
            onChange={setRegion}
          />
          <div className="spine-atlas__picker">
            <SpineColumn
              region={region}
              activeDiscId={selected?.disc?.id}
              activeRoots={selected?.primary}
              onRegion={setRegion}
              onDisc={selectDisc}
            />
            <div>
              <div className="spine-atlas__levels-head">
                <span>Disc</span>
                <span style={{ textAlign: "center" }}>Nerve exiting</span>
              </div>
              <ul className="spine-atlas__levels">
                {levelRows(region).map(({ disc, root }) => (
                  <li key={root}>
                    {disc ? (
                      <button
                        type="button"
                        className="spine-atlas__level"
                        aria-label={`${disc.label} disc`}
                        aria-pressed={selection?.type === "disc" && selection.id === disc.id}
                        onClick={() => selectDisc(disc)}
                      >
                        {disc.label}
                      </button>
                    ) : (
                      <span className="spine-atlas__no-disc">No disc</span>
                    )}
                    <button
                      type="button"
                      className="spine-atlas__level spine-atlas__level--root"
                      aria-label={`${root} nerve root`}
                      aria-pressed={selection?.type === "root" && selection.id === root}
                      data-related={relation(root)}
                      onClick={() => selectRoot(root)}
                    >
                      {root}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <h3 style={{ marginBottom: 0 }}>
            <label htmlFor="spine-atlas-muscle">Or start from a muscle</label>
          </h3>
          <select
            id="spine-atlas-muscle"
            className="spine-atlas__select"
            value={selection?.type === "muscle" ? selection.id : ""}
            onChange={(event) =>
              event.target.value ? selectMuscle(event.target.value) : setSelection(null)
            }
          >
            <option value="">Choose a muscle</option>
            {MUSCLE_AREAS.map((area) => (
              <optgroup key={area} label={area}>
                {atlasMuscles
                  .filter((muscle) => muscle.area === area)
                  .map((muscle) => (
                    <option key={muscle.key} value={muscle.key}>
                      {muscle.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </section>

        <section className="spine-atlas__panel" aria-label="Selection" aria-live="polite">
          {selected ? (
            <div className="spine-atlas__summary">
              <div className="spine-atlas__summary-head">
                <h2>{selected.title}</h2>
                <button
                  type="button"
                  className="spine-atlas__link"
                  onClick={() => setSelection(null)}
                >
                  Clear
                </button>
              </div>
              {selected.muscle && <p>Supplied by: {selected.muscle.nerve}</p>}
              {text && <p className="spine-atlas__muted">{text}</p>}
              {selected.type !== "root" && (
                <div className="spine-atlas__chips" role="group" aria-label="Nerve roots involved">
                  {rootsShown.map((rootId) => (
                    <button
                      key={rootId}
                      type="button"
                      className="spine-atlas__chip"
                      data-role={relation(rootId)}
                      onClick={() => selectRoot(rootId)}
                    >
                      {rootId}
                      {selected.secondary.length > 0 &&
                        (relation(rootId) === "primary"
                          ? " main"
                          : bySpine
                            ? " less often"
                            : " shared")}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="spine-atlas__muted">
              Pick a disc, a nerve root or a muscle to see how they connect. You can also tap the
              body map.
            </p>
          )}
        </section>

        <section className="spine-atlas__panel" aria-label="Body map">
          <Segments label="Show on the body map" options={VIEWS} value={view} onChange={setView} />
          <NerveBodyMap
            zones={zones}
            label={
              view === "sensation"
                ? "Body map of the skin areas each nerve root usually supplies"
                : "Body map of the muscles linked to the current selection"
            }
            onSelect={view === "sensation" ? selectRoot : selectMuscle}
          />
          {selected && (
            <ul className="spine-atlas__legend">
              <li>
                <span style={{ background: "#FF6B35" }} />
                {view !== "sensation" && !bySpine ? "Selected" : "Main root"}
              </li>
              {view !== "sensation" && bySpine && (
                <li>
                  <span style={{ background: "#FFB08F" }} />
                  Shared with other roots
                </li>
              )}
              {selected.secondary.length > 0 && (view === "sensation" || bySpine) && (
                <li>
                  <span style={{ background: "#4ECDC4" }} />
                  {bySpine ? "Less often affected root" : "Shared root"}
                </li>
              )}
            </ul>
          )}
          <p className="spine-atlas__muted" style={{ margin: "10px 0 6px", fontSize: 12 }}>
            Zones are approximate, and neighbouring ones overlap.
          </p>
          {renderList()}
        </section>

        {selected && (stretches.length > 0 || hasTriggerPoints) && (
          <section className="spine-atlas__panel" aria-labelledby="spine-atlas-stretches">
            <h2 id="spine-atlas-stretches">Related stretches</h2>
            <p className="spine-atlas__muted">
              General flexibility for these muscles, not treatment for a disc or nerve problem.
            </p>
            <ul className="spine-atlas__rows" style={{ marginTop: 8 }}>
              {stretches.map((stretch) => (
                <li key={stretch.key} style={{ padding: "10px 0", fontSize: 13 }}>
                  <strong>{stretch.name}</strong>{" "}
                  <span className="spine-atlas__muted">{stretch.hold}</span>
                  <p className="spine-atlas__muted">{stretch.detail}</p>
                </li>
              ))}
            </ul>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px" }}>
              {stretches.length > 0 && (
                <button
                  type="button"
                  className="spine-atlas__link"
                  onClick={() => onNavigate("stretch")}
                >
                  Open the stretch checklist
                </button>
              )}
              {hasTriggerPoints && (
                <button
                  type="button"
                  className="spine-atlas__link"
                  onClick={() => onNavigate("trigger-points")}
                >
                  Open Trigger Points
                </button>
              )}
            </div>
          </section>
        )}

        <section
          className="spine-atlas__panel spine-atlas__warning"
          aria-labelledby="spine-atlas-urgent"
        >
          <h2 id="spine-atlas-urgent">When to get emergency help</h2>
          <p>
            Go to an emergency department now if back or leg pain comes with numbness around the
            genitals, buttocks or inner thighs, new trouble peeing or controlling your bladder or
            bowels, or weakness in both legs. See a clinician promptly about any new or worsening
            weakness or numbness.
          </p>
        </section>

        <section className="spine-atlas__panel" aria-labelledby="spine-atlas-library">
          <h2 id="spine-atlas-library">Anatomy library</h2>
          <details>
            <summary>Discs and nerve roots</summary>
            <p>
              Discs are the cushions between vertebrae. Nerve roots leave the spine in pairs beside
              them. There are 23 discs and 30 pairs of roots shown here: none between the skull, C1
              and C2, and none within the fused sacrum.
            </p>
          </details>
          <details>
            <summary>Why the numbering shifts</summary>
            <p>
              Neck roots C1 to C7 leave above the vertebra they are named after. C8 has no vertebra
              of its own and leaves below C7. From T1 down, each root leaves below its vertebra.
            </p>
          </details>
          <details>
            <summary>Myotomes and dermatomes</summary>
            <p>
              A myotome is the group of muscles one root helps drive, tested through movements. A
              dermatome is the patch of skin one root reports from. Most muscles and patches draw on
              more than one root, which is why a single sign rarely points to one level.
            </p>
          </details>
          <h3>Further reading</h3>
          <ul className="spine-atlas__rows">
            {furtherReading.map((source) => (
              <li key={source.url} style={{ padding: "10px 0", fontSize: 13 }}>
                <a href={source.url} target="_blank" rel="noreferrer" style={{ color: T.text }}>
                  {source.label}
                </a>
                <p className="spine-atlas__muted">{source.note}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

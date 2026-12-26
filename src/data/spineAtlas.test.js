import { describe, expect, it } from "vitest";
import {
  ROOT_IDS,
  atlasMovements,
  atlasMuscles,
  discs,
  findDisc,
  findMuscle,
  formatRoots,
  musclesForRoot,
  nerveRoots,
  resolveSelection,
} from "./spineAtlas.js";
import {
  ATLAS_IMAGE_HEIGHT,
  ATLAS_IMAGE_WIDTH,
  dermatomeShapes,
  muscleShapes,
} from "./spineAtlasShapes.js";
import { stretchSections } from "./stretches.js";
import { triggerPointSections } from "./triggerPoints.js";

describe("spine atlas data", () => {
  it("covers every disc and nerve root once", () => {
    expect(discs).toHaveLength(23);
    expect(new Set(discs.map((disc) => disc.id)).size).toBe(23);
    expect(nerveRoots).toHaveLength(30);
    nerveRoots.forEach((root) => expect(root.sensation, root.id).toBeTruthy());
  });

  it.each([
    ["C2-C3", "C3", null],
    ["C5-C6", "C6", null],
    ["C7-T1", "C8", null],
    ["T1-T2", "T1", null],
    ["T12-L1", "T12", null],
    ["L1-L2", "L2", "L1"],
    ["L4-L5", "L5", "L4"],
    ["L5-S1", "S1", "L5"],
  ])("pairs the %s disc with the root it usually meets", (id, primaryRoot, secondaryRoot) => {
    expect(findDisc(id)).toMatchObject({ primaryRoot, secondaryRoot });
  });

  it("keeps the ten standard test movements on their standard roots", () => {
    const standard = atlasMovements.filter((item) => item.standardTest);
    expect(Object.fromEntries(standard.map((item) => [item.key, item.main.join()]))).toEqual({
      "elbow-bend": "C5",
      "wrist-back": "C6",
      "elbow-straighten": "C7",
      "finger-curl": "C8",
      "finger-spread": "T1",
      "hip-lift": "L2",
      "knee-straighten": "L3",
      "foot-lift": "L4",
      "toe-lift": "L5",
      "foot-push": "S1",
    });
  });

  it("only references roots, muscles, stretches and trigger points that exist", () => {
    const stretchKeys = stretchSections.flatMap((section) => section.items.map((i) => i.key));
    const triggerKeys = triggerPointSections.flatMap((section) => section.items.map((i) => i.key));
    [...atlasMuscles, ...atlasMovements].forEach((item) => {
      const roots = [...item.main, ...item.also];
      expect(roots.length, item.key).toBeGreaterThan(0);
      expect(new Set(roots).size, item.key).toBe(roots.length);
      roots.forEach((root) => expect(ROOT_IDS).toContain(root));
    });
    atlasMovements.forEach((item) =>
      item.muscles.forEach((key) => expect(findMuscle(key), key).not.toBeNull())
    );
    atlasMuscles.forEach((muscle) => {
      muscle.stretchKeys.forEach((key) => expect(stretchKeys).toContain(key));
      if (muscle.triggerPointKey) expect(triggerKeys).toContain(muscle.triggerPointKey);
    });
    // Every existing trigger-point region can be looked up in the atlas.
    expect(
      atlasMuscles
        .map((m) => m.triggerPointKey)
        .filter(Boolean)
        .sort()
    ).toEqual([...triggerKeys].sort());
  });

  it("gives every muscle and skin area a place inside the artwork", () => {
    expect(Object.keys(muscleShapes).sort()).toEqual(atlasMuscles.map((m) => m.key).sort());
    expect(Object.keys(dermatomeShapes).sort()).toEqual([...ROOT_IDS].sort());
    ROOT_IDS.filter((id) => id !== "C1").forEach((id) =>
      expect(dermatomeShapes[id].length, id).toBeGreaterThan(0)
    );
    [...Object.values(muscleShapes), ...Object.values(dermatomeShapes)].flat().forEach((shape) =>
      shape.points.forEach(([x, y]) => {
        expect(x > 0 && x < ATLAS_IMAGE_WIDTH).toBe(true);
        expect(y > 0 && y < ATLAS_IMAGE_HEIGHT).toBe(true);
      })
    );
  });

  it("lists main muscles before shared ones and resolves selections", () => {
    const roles = musclesForRoot("L5").map(({ role }) => role);
    expect(roles).toEqual([...roles].sort());
    expect(resolveSelection({ type: "disc", id: "L4-L5" })).toMatchObject({
      primary: ["L5"],
      secondary: ["L4"],
    });
    expect(resolveSelection({ type: "muscle", id: "erector-spinae" }).primary).toHaveLength(17);
    expect(resolveSelection({ type: "disc", id: "nope" })).toBeNull();
  });

  it("formats runs of roots", () => {
    expect(formatRoots(["L1", "T7", "T8", "T9"])).toBe("T7–T9, L1");
    expect(formatRoots(["C6", "C5"])).toBe("C5, C6");
  });
});

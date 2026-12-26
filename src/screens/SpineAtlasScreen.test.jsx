import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpineAtlasScreen } from "./SpineAtlasScreen.jsx";

const setup = () => {
  const onNavigate = vi.fn();
  const view = render(<SpineAtlasScreen onBack={vi.fn()} onNavigate={onNavigate} />);
  return { ...view, onNavigate };
};
const click = (name) => fireEvent.click(screen.getByRole("button", { name }));
const levelOf = (container, zone) =>
  container.querySelector(`[data-zone="${zone}"]`).getAttribute("data-level");

describe("SpineAtlasScreen", () => {
  it("highlights the muscles linked to a selected disc", () => {
    const { container } = setup();
    expect(levelOf(container, "toe-extensors")).toBe("idle");

    click("L4–L5 disc");

    expect(screen.getByRole("heading", { name: "L4–L5 disc" })).toBeInTheDocument();
    expect(levelOf(container, "toe-extensors")).toBe("strong");
    expect(levelOf(container, "hamstrings")).toBe("soft");
    expect(levelOf(container, "quads")).toBe("secondary");
    expect(levelOf(container, "biceps")).toBe("idle");
  });

  it("looks up a muscle's nerve roots and moves the spine to that region", () => {
    setup();
    fireEvent.change(screen.getByLabelText("Or start from a muscle"), {
      target: { value: "triceps" },
    });

    const roots = within(screen.getByRole("group", { name: "Nerve roots involved" }));
    expect(roots.getAllByRole("button").map((button) => button.textContent)).toEqual([
      "C7 main",
      "C6 shared",
      "C8 shared",
    ]);
    expect(screen.getByRole("button", { name: "Cervical" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("selects a muscle or a skin area from the body map", () => {
    const { container } = setup();
    fireEvent.click(container.querySelector('[data-zone="calves"]'));
    expect(screen.getByRole("heading", { name: "Calves" })).toBeInTheDocument();

    click("Sensation");
    fireEvent.click(container.querySelector('[data-zone="T10"]'));
    expect(screen.getByRole("heading", { name: "T10 nerve root" })).toBeInTheDocument();
    expect(levelOf(container, "T10")).toBe("strong");
  });

  it("shows movements for a sacral root, which has no disc", () => {
    setup();
    click("Sacral");
    expect(screen.queryByRole("button", { name: /disc$/ })).toBeNull();
    click("S1 nerve root");
    click("Movements");
    expect(screen.getByText("Push up onto the toes")).toBeInTheDocument();
    expect(screen.queryByText("Bend the elbow")).toBeNull();
  });

  it("links to the existing guides and can be cleared", () => {
    const { onNavigate } = setup();
    click("L5–S1 disc");
    click("Open the stretch checklist");
    click("Open Trigger Points");
    expect(onNavigate.mock.calls).toEqual([["stretch"], ["trigger-points"]]);

    click("Clear");
    expect(screen.queryByRole("heading", { name: "Related stretches" })).toBeNull();
  });

  it("says it is not diagnostic or clinically reviewed, and gives emergency signs", () => {
    setup();
    expect(screen.getByText(/not diagnosis/)).toHaveTextContent(
      "has not been reviewed by a clinician"
    );
    expect(screen.getByText(/Go to an emergency department now/)).toBeInTheDocument();
  });
});

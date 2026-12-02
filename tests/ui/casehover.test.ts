// @vitest-environment jsdom
// tests/ui/casehover.test.ts — reply-class rows highlight their region and
// the case map names every region.
import { describe, expect, it, vi } from "vitest";
import { Rat } from "../../src/geometry/rat.ts";
import { pt } from "../../src/geometry/pt.ts";
import { autoFit } from "../../src/viz/projection.ts";
import { caseHoverNodes, shortCase } from "../../src/ui/casehover.ts";
import { renderBranches } from "../../src/ui/panels/branches.ts";

const P = (x: number, y: number) => pt(Rat.make(BigInt(x)), Rat.make(BigInt(y)));
const cells = [
  { caseId: "k7:b0:sector-345", poly: [P(0, 0), P(4, 0), P(0, 4)] },
  { caseId: "k7:b0:central-135", poly: [P(4, 0), P(8, 0), P(4, 4)] },
];
const view = autoFit([P(0, 0), P(8, 4)], 800, 600);

describe("case hover", () => {
  it("shortens case ids", () => {
    expect(shortCase("k7:b0:sector-345")).toBe("sector-345");
  });
  it("highlights only the hovered case and names it", () => {
    const nodes = caseHoverNodes(cells, view, "k7:b0:sector-345", false);
    expect(nodes.filter((n) => n.attrs["class"] === "viz-case-hover").length).toBe(1);
    expect(nodes.filter((n) => n.attrs["class"] === "viz-case-name").length).toBe(1);
  });
  it("names every region when the case map is on and nothing is hovered", () => {
    const nodes = caseHoverNodes(cells, view, null, true);
    expect(nodes.filter((n) => n.attrs["class"] === "viz-case-name").length).toBe(2);
    expect(nodes.filter((n) => n.attrs["class"] === "viz-case-hover").length).toBe(0);
  });
  it("draws nothing when nothing is hovered and the map is off", () => {
    expect(caseHoverNodes(cells, view, null, false).length).toBe(0);
  });
  it("rows report hover and the panel explains the digits", () => {
    const el = document.createElement("div");
    const spy = vi.fn();
    renderBranches(
      el,
      [{ caseId: "k7:b0:sector-345", interaction: "interactive" }],
      spy,
    );
    const row = el.querySelector("li") as HTMLElement;
    row.dispatchEvent(new Event("mouseenter"));
    row.dispatchEvent(new Event("mouseleave"));
    expect(spy).toHaveBeenNthCalledWith(1, "k7:b0:sector-345");
    expect(spy).toHaveBeenNthCalledWith(2, null);
    expect(el.textContent).toContain("digits are the three of the six 4-holes");
  });
});

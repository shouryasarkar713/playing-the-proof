// @vitest-environment jsdom
// tests/ui/crowded.test.ts — near-coincident points are detected on screen.
import { describe, expect, it } from "vitest";
import { Rat } from "../../src/geometry/rat.ts";
import { pt } from "../../src/geometry/pt.ts";
import { autoFit } from "../../src/viz/projection.ts";
import { crowdedPairs } from "../../src/ui/crowded.ts";
import type { PlacedPoint } from "../../src/game/types.ts";

const P = (id: string, x: bigint, y: bigint, d = 1n, owner = "maker"): PlacedPoint =>
  ({ id, owner, pt: pt(Rat.make(x, d), Rat.make(y, d)), move: 1 }) as unknown as PlacedPoint;

describe("crowdedPairs", () => {
  it("flags two points that overlap once a far point sets the scale", () => {
    const pts = [P("p1", 0n, 0n), P("p2", 1n, 1n, 100n, "breaker"), P("p3", 500n, 700n)];
    const view = autoFit(pts.map((p) => p.pt), 800, 600);
    const pairs = crowdedPairs(pts, view);
    expect(pairs.length).toBe(1);
    expect(pairs[0]?.[0].id).toBe("p1");
  });
  it("flags nothing when points are well apart", () => {
    const pts = [P("p1", 0n, 0n), P("p2", 5n, 1n), P("p3", 9n, 8n)];
    expect(crowdedPairs(pts, autoFit(pts.map((p) => p.pt), 800, 600)).length).toBe(0);
  });
});

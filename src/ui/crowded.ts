// ui/crowded.ts — points that land within a few pixels of each other (for
// example Breaker's reply right next to the start point, with a far-away
// Maker point forcing a small scale) draw as ONE dot and hide a corner of a
// polygon. This module finds such pairs so the board can ring them and the
// result card can say so. Presentation only: no geometry decision uses it.
import type { GameState, PlacedPoint } from "../game/types.ts";
import { worldToScreen } from "../viz/projection.ts";
import type { View } from "../viz/projection.ts";
import { node } from "../viz/shapes.ts";
import type { SceneNode } from "../viz/scene.ts";

export const CROWD_PX = 10;

export function crowdedPairs(
  points: readonly PlacedPoint[],
  view: View,
  px: number = CROWD_PX,
): Array<readonly [PlacedPoint, PlacedPoint]> {
  const scr = points.map((p) => worldToScreen(p.pt, view));
  const out: Array<readonly [PlacedPoint, PlacedPoint]> = [];
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const a = scr[i] as { x: number; y: number };
      const b = scr[j] as { x: number; y: number };
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      if (dx * dx + dy * dy < px * px) {
        out.push([points[i] as PlacedPoint, points[j] as PlacedPoint]);
      }
    }
  }
  return out;
}

export function crowdedRings(
  points: readonly PlacedPoint[],
  view: View,
): SceneNode[] {
  return crowdedPairs(points, view).map(([a, b]) => {
    const sa = worldToScreen(a.pt, view);
    const sb = worldToScreen(b.pt, view);
    return node(`crowd-${a.id}-${b.id}`, "label", "circle", {
      class: "viz-crowd",
      cx: String((sa.x + sb.x) / 2),
      cy: String((sa.y + sb.y) / 2),
      r: "13",
      fill: "none",
      stroke: "#A87E00",
      "stroke-width": "1.5",
      "stroke-dasharray": "3 2",
    });
  });
}

// One sentence for the result card when two corners of a winning hole overlap.
export function crowdNote(state: GameState, view: View): string | null {
  if (state.terminal?.kind !== "maker-won") {
    return null;
  }
  const verts = new Set<string>();
  for (const h of state.terminal.witness) {
    for (const v of h.verts) {
      verts.add(String(v));
    }
  }
  const hits = crowdedPairs(state.points, view).filter(
    ([a, b]) => verts.has(String(a.id)) && verts.has(String(b.id)),
  );
  if (hits.length === 0) {
    return null;
  }
  const names = hits.map(([a, b]) => `${a.id} and ${b.id}`).join("; ");
  return `At this zoom ${names} are drawn almost on top of each other (dashed ring), so the hole looks like it has fewer corners; both are distinct corners of the hole listed above.`;
}

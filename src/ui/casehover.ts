// ui/casehover.ts — makes the reply-class names readable on the board:
// hovering (or focusing) a row of the Reply classes panel lights up that
// class's region, and with the case map on every region carries its short
// name. Presentation only; the cells come from engine/describe.ts caseWash.
import type { Pt } from "../geometry/pt.ts";
import { roundHalf, worldToScreen } from "../viz/projection.ts";
import type { View } from "../viz/projection.ts";
import { node } from "../viz/shapes.ts";
import type { SceneNode } from "../viz/scene.ts";

export interface CaseCellView {
  readonly caseId: string;
  readonly poly: readonly Pt[];
}

// "k7:b0:sector-345" -> "sector-345", "k5:b2:convex" -> "convex".
export function shortCase(caseId: string): string {
  const parts = caseId.split(":");
  return parts[parts.length - 1] as string;
}

function screenPoly(
  poly: readonly Pt[],
  view: View,
): Array<{ x: number; y: number }> {
  return poly.map((q) => worldToScreen(q, view));
}

function areaOf(s: ReadonlyArray<{ x: number; y: number }>): number {
  let a = 0;
  for (let i = 0; i < s.length; i += 1) {
    const p = s[i] as { x: number; y: number };
    const q = s[(i + 1) % s.length] as { x: number; y: number };
    a += p.x * q.y - q.x * p.y;
  }
  return a < 0 ? -a / 2 : a / 2;
}

export function caseHoverNodes(
  cells: readonly CaseCellView[],
  view: View,
  hover: string | null,
  showNames: boolean,
): SceneNode[] {
  const out: SceneNode[] = [];
  if (cells.length === 0) {
    return out;
  }
  if (hover !== null) {
    let i = 0;
    for (const c of cells) {
      if (c.caseId !== hover) {
        continue;
      }
      out.push(
        node(`case-hover-${i}`, "casemap", "polygon", {
          class: "viz-case-hover",
          points: screenPoly(c.poly, view)
            .map((p) => `${roundHalf(p.x)},${roundHalf(p.y)}`)
            .join(" "),
          fill: "#A87E00",
          opacity: "0.38",
          stroke: "#A87E00",
          "stroke-width": "2.5",
        }),
      );
      i += 1;
    }
  }
  if (showNames || hover !== null) {
    // One name per case, at the middle of its largest region.
    const best = new Map<string, { area: number; cx: number; cy: number }>();
    for (const c of cells) {
      const s = screenPoly(c.poly, view);
      if (s.length < 3) {
        continue;
      }
      const area = areaOf(s);
      const cur = best.get(c.caseId);
      if (cur === undefined || area > cur.area) {
        let sx = 0;
        let sy = 0;
        for (const p of s) {
          sx += p.x;
          sy += p.y;
        }
        best.set(c.caseId, { area, cx: sx / s.length, cy: sy / s.length });
      }
    }
    for (const [caseId, b] of best) {
      if (!showNames && caseId !== hover) {
        continue;
      }
      out.push(
        node(
          `case-name-${caseId}`,
          "label",
          "text",
          {
            class: "viz-case-name",
            x: String(roundHalf(b.cx)),
            y: String(roundHalf(b.cy)),
            "text-anchor": "middle",
            "font-size": "12",
            "font-weight": "bold",
            fill: "#1A202C",
          },
          shortCase(caseId),
        ),
      );
    }
  }
  return out;
}

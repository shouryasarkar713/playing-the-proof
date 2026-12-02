// @vitest-environment jsdom
// tests/ui/dismissable.test.ts — a result card can be hidden to inspect the
// board and brought back; hidden state is remembered on the host.
import { describe, expect, it } from "vitest";
import { makeDismissable } from "../../src/ui/panels/dismissable.ts";

describe("makeDismissable", () => {
  it("hides the card, shows a reopen tab, and restores it", () => {
    const host = document.createElement("div");
    const box = document.createElement("div");
    host.appendChild(box);
    makeDismissable(host, box);
    const hide = box.querySelector<HTMLButtonElement>(".card-hide")!;
    const pill = host.querySelector<HTMLButtonElement>(".card-reopen")!;
    expect(box.hidden).toBe(false);
    expect(pill.hidden).toBe(true);
    hide.click();
    expect(box.hidden).toBe(true);
    expect(pill.hidden).toBe(false);
    expect(host.classList.contains("card-hidden")).toBe(true);
    pill.click();
    expect(box.hidden).toBe(false);
    expect(host.classList.contains("card-hidden")).toBe(false);
  });

  it("keeps the hidden choice when the card is repainted", () => {
    const host = document.createElement("div");
    const first = document.createElement("div");
    host.appendChild(first);
    makeDismissable(host, first);
    first.querySelector<HTMLButtonElement>(".card-hide")!.click();
    host.replaceChildren();
    const second = document.createElement("div");
    host.appendChild(second);
    makeDismissable(host, second);
    expect(second.hidden).toBe(true);
  });
});

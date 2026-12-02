// ui/panels/dismissable.ts — lets the user hide a centred result card so the
// board underneath (the figure that was formed) can be inspected, and bring
// it back with a small "Show result" tab. The choice lasts until the card
// itself goes away (new game, undo past the terminal state).
export function makeDismissable(host: HTMLElement, box: HTMLElement): void {
  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "card-reopen";
  pill.textContent = "Show result";
  const hide = document.createElement("button");
  hide.type = "button";
  hide.className = "card-hide";
  hide.textContent = "View the board";
  hide.title = "Hide this card to inspect the figure on the board";
  const apply = (hidden: boolean): void => {
    host.classList.toggle("card-hidden", hidden);
    host.dataset["dismissed"] = hidden ? "1" : "0";
    box.hidden = hidden;
    pill.hidden = !hidden;
  };
  hide.addEventListener("click", () => apply(true));
  pill.addEventListener("click", () => apply(false));
  box.appendChild(hide);
  host.appendChild(pill);
  apply(host.dataset["dismissed"] === "1");
}

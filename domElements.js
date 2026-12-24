import { goldRule, objective } from "./config.js";

export const byId = id => document.getElementById(id);
export const players = { X: byId("playerX"), O: byId("playerO") };
export const board = byId("gameBoard");
export let cells = [];

export function setBoard(layout) {
  board.style.setProperty("--size", layout.size);
  board.dataset.size = layout.size;
  board.setAttribute("aria-label", [layout.name, objective(layout), goldRule(layout)].filter(Boolean).join(", "));
  cells = layout.initial.map((tile, index) => {
    if (tile === null) {
      const gap = document.createElement("span");
      gap.className = "gap";
      gap.setAttribute("aria-hidden", "true");
      return gap;
    }
    const button = document.createElement("button");
    button.className = "cell";
    if (layout.gold.includes(index)) button.classList.add("gold");
    button.dataset.index = index;
    button.append(document.createElement("span"));
    return button;
  });
  board.replaceChildren(...cells);
}

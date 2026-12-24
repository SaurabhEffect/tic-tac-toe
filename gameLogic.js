import { LEVELS } from "./config.js";

export function checkGameResult(board, layout = LEVELS[0]) {
  for (const combination of layout.lines) {
    const player = board[combination[0]];
    if (player && combination.every(i => board[i] === player)) {
      return { type:"win", player, combination };
    }
  }
  return board.includes("") ? null : {type:"draw"};
}

export function replayMoves(layout, moves) {
  if (!Array.isArray(moves) || moves.length > layout.initial.length) return null;
  const board = layout.initial.slice();
  let result = null;
  for (const [step, i] of moves.entries()) {
    if (result || !Number.isInteger(i) || board[i] !== "") return null;
    board[i] = step % 2 ? "O" : "X";
    result = checkGameResult(board, layout);
  }
  return { board, result };
}

export function adjacentCell(layout, index, key) {
  const delta = {ArrowUp:-layout.size, ArrowDown:layout.size, ArrowLeft:-1, ArrowRight:1}[key];
  if (!delta) return index;
  const count = layout.initial.length;
  do {
    index = (index + delta + count) % count;
  } while (layout.initial[index] === null);
  return index;
}

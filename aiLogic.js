import { LEVELS } from "./config.js";
import { checkGameResult } from "./gameLogic.js";

const other = mark => mark === "X" ? "O" : "X";
const pick = options => options[Math.floor(Math.random() * options.length)];

function available(board) {
  return board.flatMap((mark,i) => mark === "" ? [i] : []);
}

function classicScore(board, turn, depth, alpha, beta) {
  const result = checkGameResult(board);
  if (result) {
    if (!result.player) return 0;
    return depth - 10;
  }
  for (const index of available(board)) {
    board[index] = turn;
    const score = -classicScore(board, other(turn), depth+1, -beta, -alpha);
    board[index] = "";
    alpha = Math.max(alpha, score);
    if (alpha >= beta) break;
  }
  return alpha;
}

function candidates(board, turn, layout, lookAhead) {
  const options = available(board).map(i => ({i, win:false, block:false, score:0}));
  for (const option of options) {
    const finishes = new Set();
    const dangers = new Set();
    for (const line of layout.lines) {
      if (!line.includes(option.i)) continue;
      let ours = 0, theirs = 0, spare;
      for (const index of line) {
        if (index === option.i) continue;
        if (board[index] === "") spare = index;
        else if (board[index] === turn) ours++;
        else theirs++;
      }
      if (ours && theirs) continue;
      if (ours === layout.target - 1) option.win = true;
      if (theirs === layout.target - 1) option.block = true;
      if (ours === layout.target - 2) finishes.add(spare);
      if (theirs === layout.target - 2) dangers.add(spare);
      option.score += 8 ** (ours + theirs) * (theirs ? .85 : 1);
    }
    if (lookAhead) {
      if (finishes.size > 1) option.score += 5000;
      if (dangers.size > 1) option.score += 2400;
    }
  }
  return options.sort((a,b) => Number(b.win)-Number(a.win) || Number(b.block)-Number(a.block) || b.score-a.score);
}

export function bestMove(position, player, layout = LEVELS[0]) {
  if (checkGameResult(position,layout)) return null;
  if (layout.size !== 3) return candidates(position, player, layout, true)[0].i;
  if (position.every(tile => !tile)) return 4;
  const board = position.slice();
  let best = -Infinity;
  let move = null;
  for (const index of available(board)) {
    board[index] = player;
    const score = -classicScore(board, other(player), 0, -Infinity, Infinity);
    board[index] = "";
    if (score > best) {
      best = score;
      move = index;
    }
  }
  return move;
}

export function getAIMove(game) {
  const {layout, board} = game;
  const stage = layout.number;
  const moves = candidates(board, "O", layout, stage === 6 || stage >= 16);
  if (!moves.length) return null;
  if (moves[0].win) return moves[0].i;
  if (stage === 1 || (stage === 2 && Math.random() < .35)) return pick(moves).i;
  if (moves[0].block) return moves[0].i;
  if (stage === 2) return pick(moves.slice(0, 5)).i;
  if (stage === 3) return pick(moves.slice(0, 3)).i;
  if (stage === 4) return pick(moves.slice(0, 2)).i;
  if (stage === 5) return pick(moves.slice(0, 3)).i;
  if (stage > 6) {
    if (moves[0].score >= 5000) return moves[0].i;
    const choices = layout.target === 3 ? 2 : layout.rule === "axis" ? 5 : 4;
    return pick(moves.slice(0, choices)).i;
  }
  return pick(moves.filter(m => m.score === moves[0].score)).i;
}

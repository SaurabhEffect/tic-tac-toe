import { findLayout, GAME_MODES, localName } from "./config.js";
import { replayMoves } from "./gameLogic.js";

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("tictactoe_" + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    if (value === null) localStorage.removeItem("tictactoe_" + key);
    else localStorage.setItem("tictactoe_" + key, JSON.stringify(value));
  } catch (error) {
    console.warn("Could not save " + key, error);
  }
}

export function loadSettings() {
  const preferences = load("playerPrefs", {});
  const sound = load("soundEnabled");
  return {
    sound: typeof sound === "boolean" ? sound : true,
    reduced: typeof preferences.reduced === "boolean" ? preferences.reduced : null,
    skin: Number.isInteger(preferences.skin) ? preferences.skin : 0,
  };
}

export function saveSettings(game, reduced, skin) {
  save("playerPrefs", { reduced, skin });
  save("soundEnabled", game.soundEnabled);
}

export function saveGameState(game) {
  save("gameState", game.isGameActive && game.moves.length ? {
    moves: game.moves, usedHint: game.usedHint, usedUndo: game.usedUndo,
    gameMode: game.gameMode, level: game.layout.number,
  } : null);
}

export function restoreRound(game, unlocked) {
  const saved = load("gameState");
  if (!saved?.moves?.length || !Object.values(GAME_MODES).includes(saved.gameMode)) return false;
  // Rounds saved before the campaign used the classic board.
  const layout = findLayout(saved.level ?? 1);
  if (!layout || (saved.gameMode === GAME_MODES.AI ? layout.number > unlocked : !localName(layout))) return false;
  const round = replayMoves(layout, saved.moves);
  if (!round || round.result) return false;
  game.reset(layout, saved.gameMode);
  game.moves = saved.moves;
  game.board = round.board;
  game.currentPlayer = saved.moves.length % 2 ? "O" : "X";
  game.usedHint = saved.usedHint === true || saved.assisted === true;
  game.usedUndo = saved.usedUndo === true || saved.assisted === true;
  return true;
}

export const loadProgress = () => load("progress", {});
export const saveProgress = value => save("progress", value);

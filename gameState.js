import { GAME_MODES, LEVELS } from "./config.js";

class GameState {
  constructor() {
    this.soundEnabled = true;
    this.playerNameX = "You";
    this.playerNameO = "CPU";
    this.gameMode = GAME_MODES.AI;
    this.layout = LEVELS[0];
    this.reset();
  }

  reset(layout = this.layout, mode = this.gameMode) {
    this.layout = layout;
    this.gameMode = mode;
    this.board = layout.initial.slice();
    this.moves = [];
    this.usedHint = false;
    this.usedUndo = false;
    this.currentPlayer = "X";
    this.isGameActive = true;
  }

  makeMove(index) {
    if (!Number.isInteger(index) || this.board[index] !== "" || !this.isGameActive) return false;
    this.board[index] = this.currentPlayer;
    this.moves.push(index);
    return true;
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === "X" ? "O" : "X";
  }

  isAiTurn() {
    return this.gameMode === GAME_MODES.AI && this.currentPlayer === "O" && this.isGameActive;
  }

  undo() {
    if (!this.moves.length || !this.isGameActive) return false;
    do {
      this.board[this.moves.pop()] = "";
      this.switchPlayer();
    } while (this.moves.length && this.isAiTurn());
    this.usedUndo = true;
    return true;
  }
}

export const gameState = new GameState();

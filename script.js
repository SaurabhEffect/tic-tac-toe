import { GAME_MODES, LEVELS, findLayout, positionLabel } from "./config.js";
import { gameState as game } from "./gameState.js";
import { adjacentCell, checkGameResult } from "./gameLogic.js";
import { getAIMove, bestMove } from "./aiLogic.js";
import { loadSettings, saveSettings, restoreRound, saveGameState } from "./storage.js";
import { getPlayerNames, sanitizePlayerName, savePlayerNames } from "./playerManager.js";
import { statisticsManager as stats } from "./statisticsManager.js";
import { gameHistoryManager as history } from "./gameHistoryManager.js";
import { award, progressToday, rankOf, unlockedLevel } from "./progression.js";
import { sounds } from "./soundManager.js";
import { skins } from "./characters.js";
import { byId, cells, board, setBoard } from "./domElements.js";
import { renderStats, openRewards, openSettings } from "./panels.js";
import { showHome, showSetup, showScreen, guide, goalText } from "./menu.js";
import {
  initArt, applySettings, syncControls, showLevel, render, react,
  finishEffects, toast, showPanel, confirmAction,
} from "./uiController.js";

const settings = loadSettings();
const names = getPlayerNames();
if (["Player", "Player X"].includes(names.X)) names.X = "";
if (["Computer", "Player O"].includes(names.O)) names.O = "";
let progress = progressToday();
let result = null;
let aiTimer;
let reduced = settings.reduced;
let skin = skins[settings.skin]?.level <= rankOf(progress) ? settings.skin : 0;
game.soundEnabled = settings.sound;

const playing = () => !byId("match").hidden;
const solo = () => game.gameMode === GAME_MODES.AI;

function assignNames() {
  game.playerNameX = names.X || (solo() ? "You" : "Player X");
  game.playerNameO = solo() ? "CPU" : names.O || "Player O";
}

function syncSettings() {
  saveSettings(game, reduced, skin);
  applySettings(reduced, skin);
}

function currentProgress() {
  if (progress.date !== new Date().toDateString()) progress = progressToday();
  return progress;
}

function canCPUPlay() {
  return playing() && game.isAiTurn() && !document.querySelector("dialog[open]");
}

function scheduleCPU() {
  clearTimeout(aiTimer);
  if (canCPUPlay()) {
    aiTimer = setTimeout(() => {
      if (canCPUPlay()) play(getAIMove(game));
    }, 430 + 48 * Math.min(game.layout.number, 6));
  }
}

function refresh(lastMove) {
  render(stats.getSessionStats(), result, lastMove);
  saveGameState(game);
  scheduleCPU();
}

function play(index) {
  if (!game.makeMove(index)) return;
  const mark = game.currentPlayer;
  result = checkGameResult(game.board, game.layout);
  if (!result) {
    sounds.move(mark);
    react(mark);
    game.switchPlayer();
    refresh(index);
    return;
  }
  game.isGameActive = false;
  const winner = result.player || null;
  if (!winner) sounds.draw();
  else if (winner === "O" && solo()) sounds.loss();
  else sounds.win();

  stats.recordGameResult(result.type, winner);
  history.addGameToHistory(result.type, winner, game.playerNameX, game.playerNameO,
    game.board, game.moves, game.layout, game.gameMode);
  const reward = award(currentProgress(), game, result, stats.getAllTimeStats());
  result.stars = reward.stars;
  showLevel(progress);
  refresh(index);
  finishEffects(result, reward, progress);
}

function choose(index) {
  if (playing() && !game.isAiTurn()) play(index);
}

function enterMatch() {
  result = null;
  assignNames();
  setBoard(game.layout);
  syncControls();
  showScreen("match");
  refresh();
  board.querySelector(".cell").focus({preventScroll:true});
}

function startMatch(mode, layout, resume) {
  if (mode === GAME_MODES.AI && layout.number > unlockedLevel(progress)) return;
  sounds.click();
  if (resume) return enterMatch();
  const begin = () => {
    game.reset(layout, mode);
    enterMatch();
  };
  if (game.moves.length && game.isGameActive) {
    confirmAction("Start a new match?", "This replaces your unfinished round. Your stars, scores and XP will stay.", "Start", begin);
  } else begin();
}

function home() {
  sounds.click();
  clearTimeout(aiTimer);
  showHome(progress, game, true);
}

function setup(mode, initial) {
  sounds.click();
  clearTimeout(aiTimer);
  showSetup(mode, initial, progress, game, startMatch);
}

function hint() {
  if (!playing() || game.isAiTurn() || result) return;
  const index = bestMove(game.board, game.currentPlayer, game.layout);
  if (index === null) return;
  game.usedHint = true;
  saveGameState(game);
  cells[index].classList.add("hinted");
  const position = positionLabel(index,game.layout) + (game.layout.gold.includes(index) ? ", gold tile" : "");
  cells[index].setAttribute("aria-label", "Suggested move, " + position);
  toast("Try " + position);
  sounds.hint();
}

function toggleSound() {
  game.soundEnabled = !game.soundEnabled;
  if (game.soundEnabled) sounds.click();
  else sounds.mute();
  syncSettings();
}

function wireControls() {
  byId("cpuMode").onclick = () => setup(GAME_MODES.AI);
  byId("localMode").onclick = () => setup(GAME_MODES.TWO_PLAYER);
  byId("resume").onclick = () => { sounds.click(); enterMatch(); };
  byId("back").onclick = byId("mode").onclick = home;
  byId("changeBoard").onclick = () => setup(game.gameMode, game.layout);
  byId("rulesBtn").onclick = () => {
    sounds.click();
    guide(byId("guide"), game.layout, solo());
    byId("guideGoal").textContent = goalText(solo(), game.layout, progress) +
      (solo() ? " A draw or a loss lets you retry." : "");
    showPanel("rules", "How to play");
  };
  byId("gotIt").onclick = () => byId("panel").close();
  board.onclick = event => {
    const button = event.target.closest(".cell");
    if (button) choose(Number(button.dataset.index));
  };
  byId("restart").onclick = () => {
    if (solo() && result?.player === "X") {
      const next = findLayout(game.layout.number + 1);
      return setup(game.gameMode, next ?? LEVELS[0]);
    }
    sounds.click();
    game.reset();
    result = null;
    refresh();
  };
  byId("undo").onclick = () => {
    if (game.undo()) {
      sounds.click();
      refresh();
    }
  };
  byId("hint").onclick = hint;
  byId("soundToggle").onclick = toggleSound;
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat ||
        event.target.matches("select, input") || document.querySelector("dialog[open]")) return;
    const key = event.key.toLowerCase();
    if (key === "m") toggleSound();
    if (key === "escape" && byId("home").hidden) return home();
    if (!playing()) return;
    if (game.layout.size === 3 && /^[1-9]$/.test(key)) choose(Number(key)-1);
    if (key === "h") hint();
    if (key === "u") byId("undo").click();
    const target = cells.indexOf(event.target);
    if (target >= 0 && event.key.startsWith("Arrow")) {
      event.preventDefault();
      cells[adjacentCell(game.layout, target, event.key)].focus();
    }
  });
}

function redrawMatch() {
  if (playing()) render(stats.getSessionStats(), result);
}

function wirePanels() {
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", scheduleCPU);
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
  byId("close").onclick = () => byId("panel").close();
  byId("level").onclick = byId("trophies").onclick = () => {
    sounds.click();
    openRewards(currentProgress());
  };
  byId("names").onclick = byId("settingsBtn").onclick = () => {
    sounds.click();
    openSettings(names, skin, rankOf(progress));
  };
  byId("settings").onsubmit = event => {
    event.preventDefault();
    names.X = sanitizePlayerName(byId("nameX").value);
    names.O = sanitizePlayerName(byId("nameO").value);
    savePlayerNames(names.X, names.O);
    assignNames();
    if (byId("reduce").checked !== document.body.classList.contains("still")) reduced = byId("reduce").checked;
    game.soundEnabled = byId("sound").checked;
    if (!game.soundEnabled) sounds.mute();
    skin = Number(byId("skin").value);
    syncSettings();
    byId("panel").close();
    redrawMatch();
    sounds.click();
  };
  byId("statsBtn").onclick = () => {
    sounds.click();
    renderStats();
    showPanel("stats", "Statistics");
  };
  byId("resetStats").onclick = () => confirmAction("Reset scores?",
    "Clear this session’s scores and draws. All-time stats, history and XP will stay.", "Reset", () => {
      stats.resetSessionStats();
      renderStats();
      redrawMatch();
    });
  byId("clear").onclick = () => confirmAction("Clear history?",
    "Delete recent games from this browser. Scores and XP will stay.", "Clear", () => {
      history.clearHistory();
      renderStats();
    });
  byId("export").onclick = () => {
    if (!history.downloadHistoryAsJSON()) byId("export").textContent = "Export failed. Retry";
  };
}

restoreRound(game, unlockedLevel(progress));
assignNames();
initArt();
applySettings(reduced, skin);
showLevel(progress);
wireControls();
wirePanels();
showHome(progress, game);

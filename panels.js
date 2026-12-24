import { gameState as game } from "./gameState.js";
import { statisticsManager as stats } from "./statisticsManager.js";
import { gameHistoryManager as history } from "./gameHistoryManager.js";
import { byId } from "./domElements.js";
import { icon } from "./pixelArt.js";
import { skins } from "./characters.js";
import { quests, badges, rankOf } from "./progression.js";
import { showPanel } from "./uiController.js";
import { checkGameResult } from "./gameLogic.js";
import { findLayout, GAME_MODES, objective } from "./config.js";

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function entry(title, description, art, value) {
  const item = element("div");
  item.className = "entry";
  const text = element("div", title);
  text.append(element("small", description));
  if (art) item.append(art);
  item.append(text);
  if (value) item.append(element("span", value));
  return item;
}

function metrics(id, labels) {
  byId(id).replaceChildren(...Object.entries(labels).map(([label, count]) => {
    const group = element("div", count);
    group.append(element("small", label));
    return group;
  }));
}

export function renderStats() {
  const {session:s, allTime:a} = stats.getFormattedStats();
  metrics("session", { "X wins":s.wins, Draws:s.draws, "O wins":s.losses, Games:s.total });
  metrics("lifetime", { "X wins":a.wins, Draws:a.draws, "O wins":a.losses, Games:a.total,
    "Win rate":a.winPercentage+"%", Streak:a.currentStreak, Best:a.bestStreak });
  const games = history.getHistory();
  byId("clear").hidden = byId("export").hidden = !games.length;
  byId("resetStats").hidden = !s.total;
  const list = byId("history");
  list.replaceChildren();
  if (!games.length) list.append(element("p","Finish a round to see it here."));
  for (const match of games) {
    const layout = findLayout(match.level);
    const mini = element("div");
    mini.className = "mini";
    mini.style.setProperty("--size", layout.size);
    mini.setAttribute("aria-hidden", "true");
    for (const [i,mark] of (match.board || []).entries()) {
      const tile = element("i");
      if (mark === null) tile.className = "gap";
      if (layout.gold.includes(i)) tile.classList.add("gold");
      if (mark) {
        const image = element("span");
        icon(image, mark);
        tile.append(image);
      }
      mini.append(tile);
    }
    const title = match.result === "draw" ? "Draw" : match.winnerName + " won";
    const stage = match.mode === GAME_MODES.AI ? "Level " + match.level + " · " : "";
    const item = entry(title, stage + layout.name + " · " + match.playerX+" vs "+match.playerO+" · "+match.date+" "+match.time, mini);
    if (match.moves) {
      const replay = element("button", "Replay");
      replay.className = "minor";
      replay.onclick = () => replayRound(match);
      item.append(replay);
    }
    list.append(item);
  }
}

function replayRound(match) {
  const modal = byId("replay");
  const play = byId("playback");
  const length = match.moves.length;
  const layout = findLayout(match.level);
  const line = checkGameResult(match.board,layout).combination;
  let step = 1;
  let running = !document.body.classList.contains("still");
  let timer;

  function draw() {
    clearTimeout(timer);
    const done = step === length;
    if (done) running = false;
    const grid = byId("replayBoard");
    grid.style.setProperty("--size", layout.size);
    const tiles = layout.initial.map((tile,i) => {
      const square = element("i");
      if (tile === null) square.className = "gap";
      if (layout.gold.includes(i)) square.classList.add("gold");
      return square;
    });
    for (let i = 0; i < step; i++) {
      const tile = tiles[match.moves[i]];
      const art = element("span");
      icon(art, i % 2 ? "O" : "X");
      tile.append(art);
      if (i === step - 1) tile.classList.add("latest");
    }
    if (done && line) line.forEach(index => tiles[index].classList.add("winner"));
    grid.replaceChildren(...tiles);
    const last = match.moves[step-1];
    const mark = step % 2 ? "X" : "O";
    byId("replayStep").textContent = done ? match.winner ? match.winnerName + " won" : "Draw" :
      `Move ${step} of ${length} · ${mark} in square ${last+1}`;
    byId("previous").disabled = step === 1;
    byId("next").disabled = done;
    play.textContent = done ? "Replay" : running ? "Pause" : "Play";
    if (running) timer = setTimeout(() => { step++; draw(); }, 720);
  }

  byId("replayPlayers").textContent = match.playerX + " vs " + match.playerO + " · " +
    objective(layout) + (layout.goldRequired ? " with " + (layout.goldRequired === 1 ? "gold" : "2+ gold tiles") : "");
  byId("previous").onclick = () => { running = false; step--; draw(); };
  byId("next").onclick = () => { running = false; step++; draw(); };
  play.onclick = () => {
    if (step === length) step = 1;
    running = !running;
    draw();
  };
  byId("closeReplay").onclick = () => modal.close();
  modal.onclose = () => clearTimeout(timer);
  draw();
  modal.showModal();
}

export function openRewards(progress) {
  const level = rankOf(progress);
  const next = skins.find(s => s.level > level);
  const details = byId("levelDetails");
  details.textContent = "Rank " + level + "   •   " + progress.xp%100 + " / 100 XP";
  details.append(element("p", "Earn 10 XP per round, another 10 for beating the CPU and 20 extra the first time you clear each level."));
  details.append(element("p", next ? "Unlock " + next.name + " character colors at rank " + next.level + ". Change colors in Settings." : "All character colors unlocked! Pick a set in Settings."));
  byId("daily").replaceChildren(...quests.map(q => {
    const done = progress.daily[q.id] === q.goal;
    return entry(q.title, done ? "Complete" : progress.daily[q.id] + " / " + q.goal, null, "+" + q.bonus + " XP");
  }));
  byId("trophyCount").textContent = "Badges  " + progress.earned.length + " / " + badges.length;
  byId("badges").replaceChildren(...badges.map(b => {
    const art = element("span");
    icon(art, "cup");
    const unlocked = progress.earned.includes(b.id);
    const item = entry(b.title, b.text, art, unlocked ? "Earned" : "Locked");
    item.classList.toggle("locked", !unlocked);
    return item;
  }));
  showPanel("rewards", "Achievements");
}

export function openSettings(names, skin, level) {
  byId("nameX").value = names.X;
  byId("nameO").value = names.O;
  byId("nameX").placeholder = !byId("match").hidden && game.gameMode === "ai" ? "You" : "Player X";
  byId("sound").checked = game.soundEnabled;
  byId("reduce").checked = document.body.classList.contains("still");
  byId("skin").replaceChildren(...skins.map((s, i) => {
    const locked = s.level > level;
    const option = new Option(s.name + (locked ? " • Rank " + s.level : ""), i);
    option.disabled = locked;
    return option;
  }));
  byId("skin").value = skin;
  showPanel("settings", "Settings");
}

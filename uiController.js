import { gameState as game } from "./gameState.js";
import { byId, players, board, cells } from "./domElements.js";
import { icon, drawLogo } from "./pixelArt.js";
import { setupLandscape } from "./landscape.js";
import { initCharacters } from "./characters.js";
import { rankOf } from "./progression.js";
import { LEVELS, goldRule, localName, objective, positionLabel, WORLD_SIZE, WORLDS } from "./config.js";
import { starRow } from "./menu.js";

let characters;
let toastTimer, rewardTimer;
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const panel = byId("panel");

export function initArt() {
  setupLandscape();
  drawLogo();
  document.querySelectorAll("[data-icon]").forEach(el => icon(el, el.dataset.icon));
  document.querySelector('link[rel="icon"]').href = byId("level").querySelector("canvas").toDataURL();
  characters = initCharacters();
}

export function applySettings(reduced, skin) {
  const update = () => document.body.classList.toggle("still", reduced ?? motion.matches);
  motion.onchange = update;
  update();
  characters.setSkin(skin);
  icon(byId("soundToggle").firstElementChild, game.soundEnabled ? "sound" : "muted");
  byId("soundToggle").setAttribute("aria-pressed", game.soundEnabled);
  byId("soundToggle").title = game.soundEnabled ? "Mute sound (M)" : "Enable sound (M)";
}

export function syncControls() {
  const solo = game.gameMode === "ai";
  document.body.dataset.world = solo ? game.layout.world : 0;
  byId("match").classList.toggle("local", !solo);
  byId("modeLabel").textContent = solo ? "VS CPU" : "In person";
  icon(byId("modeIcon"), solo ? "cpu" : "players");
  byId("boardLabel").textContent = solo ? "Level " + game.layout.number : localName(game.layout);
  byId("changeBoard").title = solo ? "Campaign levels" : "Change difficulty";
  byId("objective").textContent = objective(game.layout);
  const rule = goldRule(game.layout);
  byId("goldKey").hidden = !rule;
  byId("goldKey").classList.toggle("pair", game.layout.goldRequired === 2);
  byId("rulesBtn").title = rule ? rule + " · How to play" : "How to play";
  byId("rulesBtn").setAttribute("aria-label", objective(game.layout) + ". " + byId("rulesBtn").title);
}

export function showLevel(progress) {
  byId("levelNumber").textContent = "Rank " + rankOf(progress);
  byId("xp").textContent = progress.xp % 100 + "/100 XP";
  byId("progress").style.width = progress.xp % 100 + "%";
}

function status(result) {
  const turn = game.currentPlayer;
  const solo = game.gameMode === "ai";
  const fullName = game["playerName" + turn];
  const name = [...fullName].length > 8 ? [...fullName].slice(0,7).join("") + "…" : fullName;
  const label = byId("turnText");
  const marker = byId("turnMark");
  marker.hidden = result?.type === "draw";
  icon(marker, turn);
  label.parentElement.classList.toggle("thinking", game.isAiTurn());
  const won = solo && result?.player === "X";
  const final = game.layout.number === LEVELS.length;
  byId("earnedStars").hidden = !won;
  if (won) {
    label.textContent = final ? "All clear!" : "Level clear!";
    starRow(byId("earnedStars"),result.stars);
  } else if (result) {
    label.textContent = !result.player ? "Draw!" : name + " wins!";
  } else {
    label.textContent = solo ? game.isAiTurn() ? "CPU thinking..." : "Your turn" : name + "’s turn";
  }
  const button = byId("restart");
  const action = !result ? "Restart" : !solo ? "Play again" : !won ? "Retry" : final ? "Levels" : "Next level";
  button.lastElementChild.textContent = action;
  icon(button.firstElementChild, won ? "play" : "restart");
  label.title = label.textContent.replace(name, () => fullName);
}

export function render(scores, result, lastMove) {
  byId("message").hidden = true;
  characters.setOutcome(result?.player || result?.type, game.gameMode !== "ai");
  status(result);
  const locked = game.isAiTurn() || !game.isGameActive;
  for (const [mark, player] of Object.entries(players)) {
    player.classList.toggle("active", !result && game.currentPlayer === mark);
    const label = player.querySelector(".name");
    label.title = game["playerName" + mark];
    label.textContent = label.title === "Player " + mark ? (mark === "X" ? "P1" : "P2") : label.title;
    label.classList.toggle("compact", label.textContent.length > 4);
    const points = mark === "X" ? scores.sessionWins : scores.sessionLosses;
    player.querySelector("strong").textContent = points;
    player.setAttribute("aria-label", label.title + " (" + mark + "), " + points + " wins");
  }
  cells.forEach((cell,i) => {
    const mark = game.board[i];
    if (mark === null) return;
    const image = cell.firstElementChild;
    const preview = mark || game.currentPlayer;
    if (image.dataset.icon !== preview) icon(image, preview);
    cell.classList.toggle("empty", !mark);
    cell.classList.toggle("placed", i === lastMove);
    cell.classList.toggle("winner", Boolean(result?.combination?.includes(i)));
    cell.classList.remove("hinted");
    cell.setAttribute("aria-disabled", locked || Boolean(mark));
    const gold = game.layout.gold.includes(i) ? ", gold tile" : "";
    cell.setAttribute("aria-label", positionLabel(i,game.layout) + gold + ", " + (mark || "empty"));
  });
  board.parentElement.classList.toggle("finished", Boolean(result?.player));
  byId("undo").disabled = !game.isGameActive || !game.moves.length;
  byId("hint").disabled = locked;
  if (!result) {
    byId("reward").hidden = true;
    byId("particles").replaceChildren();
  }
}

function animate(node, frames, duration) {
  if (!document.body.classList.contains("still")) {
    node.animate(frames, {duration, easing: "ease-out"});
  }
}

export function react(mark) {
  animate(players[mark].querySelector(".hero"), [
    {transform: "translateY(0)"}, {transform: "translateY(-12%) rotate(-4deg)"}, {transform: "translateY(0)"},
  ], 310);
}

function confetti() {
  if (document.body.classList.contains("still")) return;
  const layer = byId("particles");
  const bounds = board.getBoundingClientRect();
  const colors = ["#ffdd55","#56f1d6","#ff83aa","#ebdfff","#b68aff"];
  for (let i=0; i<64; i++) {
    const part = document.createElement("i");
    const x = (Math.random()-.5)*Math.min(innerWidth,960);
    const y = 100 + Math.random()*bounds.height*.58;
    const spin = Math.floor(Math.random()*450);
    part.style.cssText = "width:7px;height:10px;background:" + colors[i%colors.length] + ";left:" +
      (bounds.left + bounds.width/2) + "px;top:" + (bounds.top + bounds.height*.6) + "px";
    layer.append(part);
    const frames = Array.from({length:21}, (_,step) => {
      const t=step/20;
      return { transform: `translate(${x*t}px,${y*4*t*(t-1)+400*t*t*t}px) rotate(${spin*t}deg)`, opacity: Math.min(1, (1-t)*4) };
    });
    part.animate(frames, 900+Math.random()*800).onfinish = () => part.remove();
  }
}

export function finishEffects(result, reward, progress) {
  const {player, combination} = result;
  if (player) {
    const line = byId("strike").firstElementChild;
    // Use tile centers in the SVG's 300-unit viewBox. Runs can start or
    // end inside a board, and gaps between tiles vary by board size.
    const start = cells[combination[0]];
    const end = cells[combination.at(-1)];
    for (const [n, tile, sign] of [[1,start,-1], [2,end,1]]) {
      const dx = Math.sign(end.offsetLeft - start.offsetLeft);
      const dy = Math.sign(end.offsetTop - start.offsetTop);
      const x = tile.offsetLeft + tile.offsetWidth * (.5 + sign*dx*.24);
      const y = tile.offsetTop + tile.offsetHeight * (.47 + sign*dy*.24);
      line.setAttribute("x"+n, 300*x/board.clientWidth);
      line.setAttribute("y"+n, 300*y/board.clientHeight);
    }
    const winner = players[player];
    animate(winner.querySelector("strong"), [{scale:1},{scale:1.6},{scale:1}], 540);
    animate(winner.querySelector(".hero"), [0,-19,0,-11,0].map(y => ({transform: "translateY("+y+"%)"})), 760);
    const loser = players[player === "X" ? "O" : "X"];
    animate(loser.querySelector(".hero"), [0,5,-5,4,-3,0].map(x => ({transform:"translateX("+x+"%)"})), 500);
    if (player === "X" || game.gameMode !== "ai") confetti();
  }
  const label = byId("reward");
  const bonus = reward.firstClear && game.layout.number === LEVELS.length ? "Campaign complete!" :
    reward.firstClear && game.layout.number % WORLD_SIZE === 0 ? WORLDS[game.layout.world+1] + " unlocked!" :
    reward.firstClear ? "Level " + (game.layout.number+1) + " unlocked!" :
    reward.rankUp ? "Rank " + rankOf(progress) + "!" :
    reward.completed.length ? "Quest complete!" : reward.unlocked.length ? "Badge earned!" : "";
  if (bonus) animate(byId("trophies").firstElementChild,
    [{transform:"scale(1)"}, {transform:"scale(1.4) rotate(-12deg)"}, {transform:"scale(1)"}], 620);
  label.textContent = "+" + reward.points + " XP" + (bonus ? "  •  " + bonus : "");
  label.hidden = false;
  clearTimeout(rewardTimer);
  rewardTimer = setTimeout(() => { label.hidden = true; }, 2300);
}

export function toast(text) {
  const box = byId("message");
  box.textContent = text;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 1900);
}

export function showPanel(id, title) {
  for (const child of panel.querySelector(".scroll").children) child.hidden = child.id !== id;
  byId("heading").textContent = title;
  panel.showModal();
  panel.scrollTop = 0;
}

export function confirmAction(question, detail, action, proceed) {
  const dialog = byId("confirm");
  byId("question").textContent = question;
  byId("detail").textContent = detail;
  byId("accept").textContent = action;
  dialog.returnValue = "";
  dialog.onclose = () => { if (dialog.returnValue === "ok") proceed(); };
  dialog.showModal();
}

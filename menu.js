import { byId } from "./domElements.js";
import { GAME_MODES, LEVELS, LOCAL_BOARDS, localName, MAX_STARS, WORLDS, WORLD_SIZE, goldRule } from "./config.js";
import { icon } from "./pixelArt.js";
import { unlockedLevel } from "./progression.js";
import { sounds } from "./soundManager.js";

export function showScreen(screen, focusId) {
  for (const id of ["home","setup","match"]) byId(id).hidden = id !== screen;
  byId("arcade").dataset.screen = screen;
  if (screen === "home") document.body.dataset.world = "0";
  byId("message").hidden = byId("reward").hidden = true;
  byId("particles").replaceChildren();
  if (focusId) byId(focusId).focus({preventScroll:true});
  window.scrollTo(0,0);
}

export function showHome(progress, game, focus = false) {
  const count = progress.stars.filter(Boolean).length;
  byId("campaignCaption").textContent = count ? count + " / " + LEVELS.length + " cleared" : LEVELS.length + "-level campaign";
  const resume = byId("resume");
  resume.hidden = !game.moves.length || !game.isGameActive;
  resume.textContent = "Resume · " + (game.gameMode === GAME_MODES.AI ?
    "CPU level " + game.layout.number : "In person · " + localName(game.layout));
  showScreen("home", focus ? "cpuMode" : null);
}

export function starRow(node, amount) {
  node.replaceChildren();
  node.setAttribute("aria-label", amount + " of 3 stars");
  for (let i=0; i<3; i++) {
    const art = document.createElement("span");
    if (i >= amount) art.className = "unearned";
    icon(art, "star");
    node.append(art);
  }
}

export function guide(node, layout, solo) {
  const {name, target, size, tip, lines, gold, rule} = layout;
  const demo = document.createElement("div");
  demo.className = "diagram";
  demo.style.setProperty("--size", size);
  demo.setAttribute("aria-hidden","true");
  const diagonals = lines.filter(run => run[1] - run[0] === size+1);
  const example = diagonals[Math.floor((diagonals.length-1)/2)] ?? lines[0];
  layout.initial.forEach((tile, i) => {
    const square = document.createElement("i");
    if (tile === null) square.className = "gap";
    if (gold.includes(i)) square.classList.add("gold");
    const step = example.indexOf(i);
    if (step !== -1) {
      const mark = document.createElement("span");
      icon(mark,"X");
      mark.style.animationDelay = step * .24 + "s";
      square.append(mark);
      square.classList.add("example");
    }
    demo.append(square);
  });

  const instructions = document.createElement("div");
  const title = document.createElement("div");
  title.className = "board-name";
  title.textContent = name + " · " + size + "×" + size;
  const targetText = document.createElement("h3");
  targetText.textContent = rule === "axis" ? target + " across or down" :
    rule === "diagonal" ? target + " diagonally" : "Connect " + target + " to win";
  const text = document.createElement("p");
  const directions = {
    any:"Make an unbroken line across, down or diagonally.",
    axis:"Only unbroken rows and columns count. Diagonals don’t score.",
    diagonal:"Only unbroken diagonals count. Both slopes work.",
  };
  text.textContent = (solo ? "You’re X. Go first." : "X starts. Take turns on this device.") +
    " Tap an empty tile. " + directions[rule];
  if (gold.length) {
    const special = document.createElement("strong");
    special.textContent = " " + goldRule(layout) + " in your line.";
    text.append(special);
  }
  const note = document.createElement("p");
  note.className = "board-tip";
  note.textContent = tip;
  instructions.append(title, targetText, text, note);
  node.className = "brief";
  node.replaceChildren(demo, instructions);
}

export function goalText(solo, layout, progress) {
  if (!solo) return "The first player to connect " + layout.target + " wins. A full board without a winner is a draw.";
  const best = progress.stars[layout.number-1];
  if (best === 3) return "All 3 stars earned. Replay this board or choose another level.";
  if (best) return "Best " + best + " / 3 stars. Win without hints or undo for all 3.";
  const prize = layout.number === LEVELS.length ? "finish the campaign" : "unlock level " + (layout.number+1);
  return "Win to " + prize + ". Get 1 star for a win, 1 for no hints and 1 for no undo.";
}

function option(label) {
  const button = document.createElement("button");
  button.className = "key";
  button.setAttribute("aria-label",label);
  return button;
}

export function showSetup(mode, initial, progress, game, onStart) {
  const solo = mode === GAME_MODES.AI;
  const frontier = unlockedLevel(progress);
  byId("setupTitle").textContent = solo ? "CPU campaign" : "Choose difficulty";
  byId("names").hidden = solo;
  byId("starCount").hidden = !solo;
  byId("starCount").lastElementChild.textContent = progress.stars.reduce((sum,n) => sum+n,0) + " / " + MAX_STARS;
  byId("campaign").hidden = !solo;
  byId("difficulty").hidden = solo;
  const options = byId(solo ? "levels" : "difficulty");
  const start = byId("start");
  options.replaceChildren();
  let world;

  function select(layout) {
    world = layout.world;
    document.body.dataset.world = solo ? world : 0;
    if (solo) {
      byId("worldNumber").textContent = "World " + (world+1) + " / " + WORLDS.length;
      byId("worldName").textContent = WORLDS[world];
      byId("prevWorld").disabled = world === 0;
      byId("nextWorld").disabled = world === WORLDS.length - 1;
    }
    for (const button of options.children) {
      button.hidden = solo && Number(button.dataset.world) !== world;
      button.setAttribute("aria-pressed", Number(button.dataset.level) === layout.number);
    }
    guide(byId("briefing"), layout, solo);
    if (solo && layout.number > frontier) {
      byId("goal").textContent = "Level " + layout.number + " preview · Win level " + (layout.number-1) + " to unlock.";
      start.lastElementChild.textContent = "Back to level " + frontier;
      start.onclick = () => { sounds.click(); select(LEVELS[frontier-1]); };
      return;
    }
    byId("goal").textContent = goalText(solo, layout, progress);
    const resume = game.isGameActive && game.moves.length && game.gameMode === mode && game.layout === layout;
    start.lastElementChild.textContent = resume ? "Resume round" : solo ?
      (progress.stars[layout.number-1] ? "Replay level " : "Play level ") + layout.number : "Start match";
    start.onclick = () => onStart(mode, layout, resume);
  }

  if (solo) {
    function turnPage(delta) {
      sounds.click();
      const first = (world+delta) * WORLD_SIZE;
      select(LEVELS[frontier-1].world === world+delta ? LEVELS[frontier-1] : LEVELS[first]);
    }
    byId("prevWorld").onclick = () => turnPage(-1);
    byId("nextWorld").onclick = () => turnPage(1);
    for (const layout of LEVELS) {
      const n = layout.number;
      const locked = n > frontier;
      const stars = progress.stars[n-1];
      const label = "Level " + n + " · " + layout.name;
      const button = option(label + (locked ? " · locked preview" : " · " + stars + " stars"));
      button.dataset.level = n;
      button.dataset.world = layout.world;
      button.title = locked ? "Preview · Win level " + (n-1) + " to unlock" : label;
      button.classList.toggle("locked",locked);
      const digit = document.createElement("span");
      digit.textContent = n;
      const rating = document.createElement("span");
      if (locked) icon(rating, "lock");
      else starRow(rating, stars);
      button.append(digit, rating);
      button.onclick = () => { sounds.click(); select(layout); };
      options.append(button);
    }
  } else {
    for (const {name,layout} of LOCAL_BOARDS) {
      const button = option(name);
      button.dataset.level = layout.number;
      const detail = document.createElement("span");
      detail.textContent = layout.size + "×" + layout.size + " · Connect " + layout.target;
      button.append(name, detail);
      button.onclick = () => { sounds.click(); select(layout); };
      options.append(button);
    }
  }
  const fallback = solo ? LEVELS[frontier-1] : LOCAL_BOARDS[0].layout;
  select(initial ?? fallback);
  showScreen("setup", "start");
}

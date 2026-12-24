import { GAME_MODES, LEVELS, MAX_STARS } from "./config.js";
import { loadProgress, saveProgress } from "./storage.js";

export const quests = [
  { id: "rounds", title: "Play 3 rounds", goal: 3, bonus: 20, test: () => true },
  { id: "solo", title: "Beat the CPU without hints or undo", goal: 1, bonus: 25, test: r => r.stars === 3 },
  { id: "big", title: "Win on a 5×5 or larger board", goal: 1, bonus: 30, test: r => r.humanWin && r.size >= 5 },
];

export const badges = [
  { id: "start", title: "Player one", text: "Finish your first round.", test: () => true },
  { id: "win", title: "Bot buster", text: "Beat the CPU.", test: r => r.soloWin },
  { id: "local", title: "Couch rivals", text: "Finish a two-player game.", test: r => !r.solo },
  { id: "speed", title: "Quick draw", text: "Beat the CPU in five moves total.", test: r => r.soloWin && r.moves === 5 },
  { id: "line", title: "On the diagonal", text: "Win with a diagonal against the CPU.", test: r => r.soloWin && r.diagonal },
  { id: "streak", title: "Hot streak", text: "Win three rounds in a row as X.", test: r => r.streak >= 3 },
  { id: "expert", title: "Unshakable", text: "Earn three stars in one CPU round.", test: r => r.stars === 3 },
  { id: "regular", title: "Arcade regular", text: "Complete 25 rounds.", test: r => r.total >= 25 },
  { id: "champion", title: "Sky champion", text: "Clear the original six CPU levels.", test: r => r.soloWin && r.level === 6 },
  { id: "allstars", title: "Stargazer", text: "Earn all 18 stars on levels 1–6.", test: r => r.firstStars },
  { id: "gold", title: "Gold rush", text: "Win a round with a gold tile rule.", test: r => r.soloWin && r.gold },
  { id: "five", title: "High five", text: "Connect five against the CPU.", test: r => r.soloWin && r.target === 5 },
  { id: "summit", title: "Star climber", text: "Reach the top of Star Summit by clearing level 25.", test: r => r.soloWin && r.level === 25 },
  { id: "pearls", title: "Twin pearls", text: "Win a round that requires two gold tiles.", test: r => r.soloWin && r.gold === 2 },
  { id: "dawn", title: "World champion", text: "Clear all " + LEVELS.length + " CPU levels.", test: r => r.soloWin && r.level === LEVELS.length },
  { id: "constellation", title: "Constellation", text: "Earn all " + MAX_STARS + " campaign stars.", test: r => r.allStars },
];

function count(n) {
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

export function progressToday(date = new Date()) {
  const raw = loadProgress();
  const today = date.toDateString();
  const daily = {};
  for (const {id, goal} of quests) {
    daily[id] = today === raw.date ? Math.min(goal, count(raw.daily?.[id])) : 0;
  }
  const earned = badges.filter(b => Array.isArray(raw.earned) && raw.earned.includes(b.id)).map(b => b.id);
  const stars = LEVELS.map((_,i) => Math.min(3, count(raw.stars?.[i])));
  return { xp: count(raw.xp), date: today, daily, earned, stars };
}

export const rankOf = progress => 1 + Math.floor(progress.xp / 100);

export function unlockedLevel(progress) {
  const next = progress.stars.indexOf(0);
  return next < 0 ? LEVELS.length : next + 1;
}

export function award(progress, game, result, stats) {
  const {size, number} = game.layout;
  const solo = game.gameMode === GAME_MODES.AI;
  const soloWin = solo && result.player === "X";
  const stars = soloWin ? 3 - Number(game.usedHint) - Number(game.usedUndo) : 0;
  const firstClear = soloWin && !progress.stars[number-1];
  if (soloWin) progress.stars[number-1] = Math.max(stars, progress.stars[number-1]);

  const step = result.combination && Math.abs(result.combination[1] - result.combination[0]);
  const round = {
    solo, soloWin, size, stars, humanWin: soloWin || (!solo && !!result.player),
    moves: game.moves.length, diagonal: step === size+1 || step === size-1,
    level: number, gold: game.layout.goldRequired, target: game.layout.target,
    firstStars: progress.stars.slice(0,6).every(value => value === 3),
    allStars: progress.stars.every(value => value === 3),
    streak: stats.currentStreak, total: stats.gamesPlayed,
  };
  const before = rankOf(progress);
  let points = 10 + (soloWin ? 10 : 0) + (firstClear ? 20 : 0);
  const completed = [];
  for (const quest of quests) {
    if (progress.daily[quest.id] >= quest.goal || !quest.test(round)) continue;
    if (++progress.daily[quest.id] === quest.goal) {
      points += quest.bonus;
      completed.push(quest);
    }
  }
  const unlocked = badges.filter(b => !progress.earned.includes(b.id) && b.test(round));
  progress.earned.push(...unlocked.map(b => b.id));
  progress.xp += points;
  saveProgress(progress);
  return { points, completed, unlocked, stars, firstClear, rankUp: rankOf(progress) > before };
}

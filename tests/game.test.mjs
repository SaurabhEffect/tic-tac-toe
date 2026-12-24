import test from "node:test";
import assert from "node:assert/strict";
import { gameState as game } from "../gameState.js";
import { LEVELS, LOCAL_BOARDS, GAME_MODES, WORLD_SIZE, WORLDS, MAX_STARS } from "../config.js";
import { checkGameResult, replayMoves, adjacentCell } from "../gameLogic.js";
import { bestMove, getAIMove } from "../aiLogic.js";
import { restoreRound, saveGameState, loadSettings } from "../storage.js";
import { award, rankOf, progressToday, unlockedLevel } from "../progression.js";
import { GameHistoryManager } from "../gameHistoryManager.js";

const data = new Map();
globalThis.localStorage = {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
  removeItem: key => data.delete(key),
};

function start(moves, layout = LEVELS[0], mode = GAME_MODES.AI) {
  game.reset(layout, mode);
  for (const index of moves) {
    assert.ok(game.makeMove(index));
    game.switchPlayer();
  }
}

test("every winning run is playable, straight, consecutive and long enough", () => {
  assert.equal(LEVELS.length,35);
  assert.equal(WORLDS.length * WORLD_SIZE,LEVELS.length);
  assert.equal(MAX_STARS,105);
  assert.deepEqual(LEVELS.slice(0,6).map(l => l.lines.length), [8,24,16,16,36,54]);
  assert.deepEqual(LEVELS.slice(0,6).map(l => l.initial.filter(t => t === "").length), [9,16,13,21,32,36]);
  const variants = LEVELS.map(l => JSON.stringify([l.initial,l.lines,l.gold]));
  assert.equal(new Set(variants).size,LEVELS.length);
  for (const layout of LEVELS) {
    const { lines, size, target, initial } = layout;
    assert.equal(layout.number,LEVELS.indexOf(layout)+1);
    assert.equal(initial.length, size*size);
    assert.ok(WORLDS[layout.world]);
    assert.ok(lines.length);
    assert.ok(initial.every((t,i) => t === null || lines.some(l => l.includes(i))), layout.name);
    assert.equal(new Set(lines.map(line => line.join())).size,lines.length);
    for (const line of lines) {
      assert.equal(line.length,target);
      const dx = line.map(i => i % size);
      const dy = line.map(i => Math.floor(i / size));
      const diagonal = dx[1] !== dx[0] && dy[1] !== dy[0];
      if (layout.rule !== "any") assert.equal(diagonal,layout.rule === "diagonal");
      assert.ok(line.filter(i => layout.gold.includes(i)).length >= layout.goldRequired);
      for (const axis of [dx,dy]) {
        const step = axis[1]-axis[0];
        assert.ok(Math.abs(step)<=1);
        axis.forEach((value,i) => assert.equal(value, axis[0]+i*step));
      }
      for (const mark of ["X","O"]) {
        const board = initial.slice();
        for (const i of line) {
          assert.equal(board[i],"");
          assert.equal(checkGameResult(board,layout),null);
          board[i] = mark;
        }
        assert.deepEqual(checkGameResult(board,layout),{type:"win",player:mark,combination:line});
      }
    }
  }
});

test("draws ignore gaps, and a winning last move beats a draw", () => {
  assert.equal(checkGameResult([..."XOXOOXXXO"]).type,"draw");
  assert.equal(checkGameResult([..."OXOOXOXXX"]).player,"X");
  const diamond = LEVELS[2];
  const filled = [..."..O...XXO.XOOXX.XXO...O.."].map(mark => mark === "." ? null : mark);
  assert.equal(checkGameResult(filled,diamond).type,"draw");
});

test("moves cannot bridge holes, wrap rows, replace marks or enter gaps", () => {
  const layout = LEVELS[4];
  for (const run of [[5,6,7,8],[6,8,9,11],[1,7,13,19]]) {
    const board = layout.initial.slice();
    run.forEach(i => { if (board[i] === "") board[i] = "O"; });
    assert.equal(checkGameResult(board, layout), null);
  }
  start([6],layout);
  assert.equal(adjacentCell(layout,6,"ArrowRight"),8);
  for (const index of [7,6,-1,36,null,"0",4.5]) assert.equal(game.makeMove(index),false);
  game.isGameActive = false;
  assert.equal(game.makeMove(9),false);
  assert.equal(game.undo(),false);
});

test("undo handles a pending CPU, a finished CPU turn and a local turn", () => {
  for (const moves of [[12,6,2],[12,6,2,8]]) {
    start(moves,LEVELS[2]);
    assert.ok(game.undo());
    assert.deepEqual(game.moves,[12,6]);
    assert.equal(game.currentPlayer,"X");
    assert.ok(game.usedUndo);
  }
  start([0,35],LEVELS[5],GAME_MODES.TWO_PLAYER);
  game.undo();
  assert.equal(game.currentPlayer,"O");
  assert.deepEqual(game.moves,[0]);
  game.undo();
  assert.equal(game.undo(),false);
});

test("hints find winning moves for both sides and the CPU plays legal tiles", () => {
  for (const layout of LEVELS) {
    const line = layout.lines.at(-1);
    for (const mark of ["X","O"]) {
      const board = layout.initial.slice();
      for (const i of line.slice(0,-1)) board[i] = mark;
      const before = board.slice();
      const hint = bestMove(board,mark,layout);
      assert.deepEqual(board,before);
      assert.equal(board[hint],"");
      board[hint] = mark;
      assert.equal(checkGameResult(board,layout).player,mark);
    }
    start([],layout);
    const move = getAIMove(game);
    assert.equal(layout.initial[move],"");
    assert.deepEqual(game.board,layout.initial);
  }
  start([0,4,1]);
  assert.equal(bestMove(game.board,"O"),2);
});

test("direction and gold restrictions reject otherwise complete lines for both players", () => {
  for (const [level,wrong,right] of [
    [8,[1,7,13],[1,2,3]],
    [13,[0,1,2],[0,7,14]],
    [11,[0,1,2],[0,6,12]],
    [22,[22,23,24,25],[21,22,23,24]],
    [23,[0,1,2,3],[0,8,16,24]],
    [25,[0,1,2,3,4],[0,8,16,24,32]],
    [28,[6,7,8,9],[1,7,13,19]],
    [32,[1,9,17,25],[2,9,16,23]],
    [35,[7,8,9,10,11],[0,1,2,3,4]],
  ]) {
    const layout = LEVELS[level-1];
    for (const mark of ["X","O"]) {
      const result = indices => checkGameResult(layout.initial.map((t,i) => indices.includes(i) ? mark : t),layout);
      assert.equal(result(wrong),null);
      assert.equal(result(right).player,mark);
    }
  }
});

test("all 35 CPU boards can be cleared in sequence and retain best stars", t => {
  data.clear();
  t.mock.method(Math, "random", () => .75);
  const progress = progressToday();
  for (const layout of LEVELS) {
    assert.equal(unlockedLevel(progress),layout.number);
    start([],layout);
    let result;
    while (!result) {
      const move = game.isAiTurn() ? getAIMove(game) : bestMove(game.board,"X",layout);
      assert.ok(game.makeMove(move));
      result = checkGameResult(game.board,layout);
      if (!result) game.switchPlayer();
    }
    assert.equal(result.player,"X",layout.name);
    game.usedHint = true;
    const reward = award(progress,game,result,{});
    assert.ok(reward.firstClear);
    assert.equal(reward.stars,2);
    game.usedHint = false;
    assert.equal(award(progress,game,result,{}).stars,3);
    game.usedUndo = game.usedHint = true;
    assert.equal(award(progress,game,result,{}).stars,1);
    assert.equal(progress.stars[layout.number-1],3);
  }
  assert.equal(unlockedLevel(progress),35);
  assert.ok(progress.earned.includes("champion") && progress.earned.includes("allstars"));
  assert.ok(progress.earned.includes("summit") && progress.earned.includes("constellation"));
  assert.ok(progress.earned.includes("pearls") && progress.earned.includes("dawn"));
  assert.equal(progress.stars.reduce((a,b) => a+b),MAX_STARS);
  assert.deepEqual(progressToday(),progress);
});

test("original campaign saves keep their progress, badges and next level", () => {
  data.clear();
  const original = {xp:450, stars:[3,3,3,3,3,3], earned:["champion","allstars"]};
  data.set("tictactoe_progress",JSON.stringify(original));
  const progress = progressToday();
  assert.equal(unlockedLevel(progress),7);
  assert.deepEqual(progress.stars,original.stars.concat(Array(29).fill(0)));
  assert.deepEqual(progress.earned,original.earned);
  assert.equal(progress.xp,450);
  start([0,8,16],LEVELS[34]);
  saveGameState(game);
  game.reset();
  assert.equal(restoreRound(game,7),false);
  assert.ok(restoreRound(game,35));
  assert.equal(game.layout.number,35);
  assert.deepEqual(game.moves,[0,8,16]);
});

test("losses, draws and in-person play cannot unlock CPU levels", () => {
  data.clear();
  const progress = progressToday();
  start([]);
  award(progress,game,{type:"draw"},{});
  award(progress,game,{type:"win",player:"O"},{});
  for (const {layout} of LOCAL_BOARDS) {
    start([],layout,GAME_MODES.TWO_PLAYER);
    award(progress,game,{type:"win",player:"X",combination:layout.lines[0]},{});
  }
  assert.equal(progress.stars.reduce((a,b)=>a+b),0);
  assert.equal(unlockedLevel(progress),1);
  assert.equal(progress.daily.solo,0);
  assert.equal(progress.xp,100);
  assert.equal(rankOf(progress),2);
});

test("daily quests roll over independently of CPU stars, rank and badges", () => {
  data.clear();
  const progress = progressToday();
  start([0,1,4,3,8]);
  const win = checkGameResult(game.board);
  assert.equal(award(progress,game,win,{}).points,65);
  assert.equal(award(progress,game,win,{}).points,20);
  assert.equal(award(progress,game,win,{}).points,40);
  assert.ok(progress.earned.includes("line"));
  const tomorrow = progressToday(new Date(Date.now()+86400000));
  assert.deepEqual(tomorrow.daily,{rounds:0,solo:0,big:0});
  assert.deepEqual(tomorrow.earned,progress.earned);
  assert.deepEqual(tomorrow.stars,progress.stars);
  assert.equal(tomorrow.xp,125);
});

test("resume validates locks and gaps and restores the pending turn and hint flags", () => {
  start([2,6,12],LEVELS[2]);
  game.usedHint = true;
  saveGameState(game);
  game.reset();
  assert.equal(restoreRound(game,1),false);
  assert.ok(restoreRound(game,3));
  assert.ok(game.isAiTurn() && game.usedHint && !game.usedUndo);
  assert.deepEqual(game.moves,[2,6,12]);
  for (const moves of [[2,2],["2"],[6,2,12,11,18],[0],[-1]]) {
    data.set("tictactoe_gameState",JSON.stringify({moves,gameMode:"ai",level:3}));
    game.reset();
    assert.equal(restoreRound(game,3),false);
    assert.deepEqual(game.moves,[]);
  }
  data.set("tictactoe_gameState",JSON.stringify({moves:[4,0],gameMode:"ai",assisted:true}));
  assert.ok(restoreRound(game,1));
  assert.equal(game.layout.number,1);
  assert.ok(game.usedHint && game.usedUndo);
  data.set("tictactoe_playerPrefs","invalid");
  assert.equal(loadSettings().skin,0);
});

test("replays persist custom boards and legacy games, rejecting illegal recorded moves", () => {
  data.clear();
  const history = new GameHistoryManager();
  const classic = [0,1,4,2,8];
  start(classic);
  const add = moves => history.addGameToHistory("win","X","Sam","Alex",game.board,moves);
  add();
  add([0,1,4,1,8]);
  add([0,1,4,2,7]);
  add(classic);
  const restored = new GameHistoryManager();
  assert.deepEqual(restored.getHistory().map(g => g.moves),[classic,null,null,null]);
  assert.deepEqual(restored.getHistory()[3].board,game.board);
  for (let i=0; i<12; i++) add(classic);
  for (const layout of LEVELS) {
    const line = layout.lines[0];
    const others = layout.initial.flatMap((m,i) => m === "" && !line.includes(i) ? [i] : []);
    const moves = line.flatMap((i,n) => [i,others[n]]).slice(0,-1);
    const replay = replayMoves(layout,moves);
    assert.equal(replay.result.player,"X");
    history.addGameToHistory("win","X","Sam","CPU",replay.board,moves,layout,"ai");
    const newest = new GameHistoryManager().getHistory()[0];
    assert.deepEqual(newest.moves,moves);
    assert.equal(newest.level,layout.number);
  }
  const exported = JSON.parse(new GameHistoryManager().exportHistoryAsJSON());
  assert.equal(exported.totalGames,10);
  for (const layout of LEVELS.slice(-10)) {
    const entry = exported.games.find(record => record.level === layout.number);
    assert.equal(entry.target,layout.target);
    assert.equal(entry.direction,layout.rule);
    assert.deepEqual(entry.goldTiles,layout.gold);
    assert.equal(entry.goldRequired,layout.goldRequired);
    assert.deepEqual(replayMoves(layout,entry.moves).board,entry.board);
  }
});

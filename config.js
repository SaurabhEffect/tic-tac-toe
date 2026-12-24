export const GAME_MODES = { TWO_PLAYER: "2-player", AI: "ai" };

export const WORLDS = [
  "Sky Isles", "Ember Ridge", "Crystal Lake", "Aurora Bay", "Star Summit", "Sunken City", "Golden Dawn",
];
export const WORLD_SIZE = 5;

function level(number, name, shape, target, tip, rule = "any", minGold = 1) {
  const size = shape.length;
  const cells = [...shape.join("")];
  const initial = cells.map(c => c === " " ? null : "");
  const gold = cells.flatMap((c, i) => c === "*" ? [i] : []);
  const goldRequired = gold.length ? minGold : 0;
  const world = Math.floor((number - 1) / WORLD_SIZE);
  const axis = [[0,1],[1,0]];
  const diagonals = [[1,1],[1,-1]];
  const directions = rule === "axis" ? axis : rule === "diagonal" ? diagonals : [...axis,...diagonals];
  const lines = [];
  for (const [rowStep, colStep] of directions) {
    for (let start = 0; start < initial.length; start++) {
      const run = [];
      for (let n = 0; n < target; n++) {
        const row = Math.floor(start / size) + n * rowStep;
        const col = start % size + n * colStep;
        const i = row * size + col;
        if (col < 0 || col >= size || initial[i] !== "") break;
        run.push(i);
      }
      if (run.length !== target) continue;
      if (goldRequired && run.filter(i => gold.includes(i)).length < goldRequired) continue;
      lines.push(run);
    }
  }
  return { number, name, size, initial, target, lines, tip, world, rule, gold, goldRequired };
}

export const LEVELS = [
  level(1, "First light", [
    "...",
    "...",
    "...",
  ], 3, "Take the center to play along four different lines."),
  level(2, "Open meadow", [
    "....",
    "....",
    "....",
    "....",
  ], 3, "Three is enough here. Your line can start anywhere in a row of four."),
  level(3, "Moon diamond", [
    "  .  ",
    " ... ",
    ".....",
    " ... ",
    "  .  ",
  ], 3, "Only the diamond has tiles. Watch the short diagonals along its edges."),
  level(4, "Cloud pass", [
    " ... ",
    ".....",
    ".....",
    ".....",
    " ... ",
  ], 4, "The corners are missing. Look for longer lines through the middle."),
  level(5, "Hollow peak", [
    "......",
    ". .. .",
    "......",
    "......",
    ". .. .",
    "......",
  ], 4, "The four gaps break your line. You can’t jump across them."),
  level(6, "Sky crown", [
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
  ], 4, "Look for a line of three with both ends open. You’ll have two ways to win."),
  level(7, "Fireflies", [
    ". . .",
    " . . ",
    ". . .",
    " . . ",
    ". . .",
  ], 3, "Start at a crossing to threaten both diagonals.", "diagonal"),
  level(8, "Forge", [
    " ... ",
    ".....",
    ".....",
    ".....",
    " ... ",
  ], 3, "Build a pair in the middle of a long row. Leave both ends free.", "axis"),
  level(9, "Hourglass", [
    "......",
    " .... ",
    "  ..  ",
    "  ..  ",
    " .... ",
    "......",
  ], 4, "Try a diagonal through the narrow waist of the hourglass."),
  level(10, "Ember heart", [
    "   .   ",
    "  ...  ",
    " ..... ",
    ".......",
    " ..... ",
    "  ...  ",
    "   .   ",
  ], 4, "The longest row and column meet at the center of the diamond."),
  level(11, "Gold rush", [
    ".....",
    ".*.*.",
    ".....",
    ".*.*.",
    ".....",
  ], 3, "Claim a gold tile early. It can anchor several winning lines."),
  level(12, "Twin shores", [
    "......",
    "......",
    "..  ..",
    "..  ..",
    "......",
    "......",
  ], 4, "Use the two outer rows or columns. The lake blocks the middle.", "axis"),
  level(13, "Reflections", [
    "......",
    "......",
    "......",
    "......",
    "......",
    "......",
  ], 3, "Follow the diagonals through your last mark before you move.", "diagonal"),
  level(14, "Treasure reef", [
    " .... ",
    "..*...",
    "....*.",
    ".*....",
    "...*..",
    " .... ",
  ], 4, "A gold tile can be at the start, middle or end of your line."),
  level(15, "Glass bridge", [
    "... ...",
    "... ...",
    ".......",
    ".......",
    ".......",
    "... ...",
    "... ...",
  ], 4, "Cross the bridge in the middle or race down either side."),
  level(16, "North wind", [
    "  ...  ",
    "  ...  ",
    ".......",
    ".......",
    ".......",
    "  ...  ",
    "  ...  ",
  ], 4, "Use the long arms of the cross to make two threats at once.", "axis"),
  level(17, "Polar lights", [
    ". . . .",
    " . . . ",
    ". . . .",
    " . . . ",
    ". . . .",
    " . . . ",
    ". . . .",
  ], 4, "Count four tiles along a slant. Both diagonal directions work.", "diagonal"),
  level(18, "Northern star", [
    ".. . ..",
    ".*...*.",
    " ..... ",
    "...*...",
    " ..... ",
    ".*...*.",
    ".. . ..",
  ], 4, "If the CPU takes the center, try one of the four outer gold tiles."),
  level(19, "Snowdrift", [
    ".....  ",
    "...... ",
    ".......",
    ".......",
    ".......",
    " ......",
    "  .....",
  ], 5, "The target is five now. Leave room on both ends of your line."),
  level(20, "Frozen crown", [
    ".......",
    ".......",
    ".......",
    ".......",
    ".......",
    ".......",
    ".......",
  ], 5, "Four marks with both ends open give you two ways to finish."),
  level(21, "Meteor belt", [
    ".......",
    ".. . ..",
    ".......",
    ". ... .",
    ".......",
    ".. . ..",
    ".......",
  ], 4, "Look for a path through the gaps. The two long diagonals are clear."),
  level(22, "Compass rose", [
    "...*...",
    ".*...*.",
    "..*.*..",
    "*.....*",
    "..*.*..",
    ".*...*.",
    "...*...",
  ], 4, "Plan a horizontal and vertical threat from the same gold tile.", "axis"),
  level(23, "Starlight", [
    ".......",
    " .*.*. ",
    "..*.*..",
    "...*...",
    "..*.*..",
    " .*.*. ",
    ".......",
  ], 4, "Trace a diagonal through a gold tile before you commit.", "diagonal"),
  level(24, "Eclipse", [
    " ..... ",
    ".......",
    ".......",
    "... ...",
    ".......",
    ".......",
    " ..... ",
  ], 5, "The center is missing. Build along the long rows just above or below it."),
  level(25, "Star summit", [
    ".......",
    ".*...*.",
    "..*.*..",
    "...*...",
    "..*.*..",
    ".*...*.",
    ".......",
  ], 5, "Race to five. Protect a gold tile and keep a second route open."),
  level(26, "Sea gate", [
    "... ...",
    "... ...",
    ".......",
    ".......",
    ".......",
    "..   ..",
    "..   ..",
  ], 4, "The pillars are long enough for a vertical win. Guard both sides.", "axis"),
  level(27, "Whirlpool", [
    " ..... ",
    ".......",
    "..   ..",
    "..   ..",
    "..   ..",
    ".......",
    " ..... ",
  ], 4, "The center is gone. Keep two options open along the rim."),
  level(28, "Twin pearls", [
    "......",
    ".*..*.",
    ".****.",
    ".****.",
    ".*..*.",
    "......",
  ], 4, "Start with two gold tiles on the same line.", "any", 2),
  level(29, "Coral reef", [
    " .. .. ",
    " .*.*. ",
    "..*.*..",
    ".**.**.",
    "..*.*..",
    " .*.*. ",
    " .. .. ",
  ], 4, "A gold tile can connect two different pairs. Follow each path.", "any", 2),
  level(30, "Sunken city", [
    "  . .  ",
    ".**.**.",
    " .*.*. ",
    "  . .  ",
    " .*.*. ",
    ".**.**.",
    "  . .  ",
  ], 4, "Each cluster of gold tiles offers a few different paths.", "any", 2),
  level(31, "First rays", [
    "..   ..",
    "... ...",
    " ..... ",
    "  ...  ",
    " ..... ",
    "... ...",
    "..   ..",
  ], 4, "Follow the rays from the outer edges back to the center.", "diagonal"),
  level(32, "Twin suns", [
    " .*.*. ",
    " .*.*. ",
    ".**.**.",
    "*..*..*",
    ".**.**.",
    " .*.*. ",
    " .*.*. ",
  ], 4, "Find two gold tiles with an empty space on either side.", "axis", 2),
  level(33, "Sundial", [
    " ..*.. ",
    "..*.*..",
    ".*...*.",
    "*..*..*",
    ".*...*.",
    "..*.*..",
    " ..*.. ",
  ], 5, "If the CPU takes the center, try a line along the gold rim."),
  level(34, "Daybreak", [
    "... ...",
    ".......",
    ".......",
    " ..... ",
    ".......",
    ".......",
    "... ...",
  ], 5, "Start beside the center. Leave space for five on a diagonal."),
  level(35, "Golden dawn", [
    "..*.*..",
    ".*...*.",
    "*.*.*.*",
    "...*...",
    "*.*.*.*",
    ".*...*.",
    "..*.*..",
  ], 5, "Look for two paths to five that share a gold tile.", "any", 2),
];

export const MAX_STARS = LEVELS.length * 3;

export function goldRule(layout) {
  if (!layout.goldRequired) return "";
  return layout.goldRequired === 1 ? "Include a gold tile" : "Include at least two gold tiles";
}

export function objective(layout) {
  const direction = {any:"Connect", axis:"Rows/cols", diagonal:"Diagonal"}[layout.rule];
  return direction + " " + layout.target;
}

export const LOCAL_BOARDS = [
  { name: "Easy", layout: LEVELS[0] },
  { name: "Medium", layout: LEVELS[2] },
  { name: "Hard", layout: LEVELS[5] },
];

export function localName(layout) {
  return LOCAL_BOARDS.find(option => option.layout === layout)?.name;
}

export function findLayout(number) {
  return LEVELS.find(layout => layout.number === number);
}

export function positionLabel(index, layout) {
  return "row " + (1 + Math.floor(index / layout.size)) + ", column " + (1 + index % layout.size);
}

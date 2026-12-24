// Each character is one pixel. These small bitmaps are also used for the
// hover preview, the score plates and the active turn indicator.
const ink = "#160f30";
const palette = {
  "#": ink, w: "#fffae5", a: "#ece9ff", b: "#ada4ea", c: "#7366b3",
  p: "#ff6eaa", r: "#c3397b", l: "#ffc5d8", y: "#ffdb53", g: "#ff9b32",
  t: "#52f8df", s: "#16b9bc", h: "#acfff1", m: "#8465ec",
};

export function prepare(canvas, width, height) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

export function stamp(ctx, pattern, x, y, colors = palette) {
  pattern.forEach((line, dy) => {
    for (let i = 0; i < line.length; i++) {
      if (!colors[line[i]]) continue;
      ctx.fillStyle = colors[line[i]];
      ctx.fillRect(x + i, y + dy, 1, 1);
    }
  });
}

const icons = {
  play: ["##......","###.....","#####...","#######.","########","#######.","#####...","###.....","##......"],
  back: ["....aa.....","...aa......","..aa.......",".aa........","aaaaaaaaaaa","aaaaaaaaaaa",".aa........","..aa.......","...aa......","....aa....."],
  lock: ["...bbbb...","..baaaab..",".ba....ab.",".ba....ab.",".ba....ab.","baaaaaaaab","baaa##aaab","bbaa##aabb","bbbb##bbbb","bbbbbbbbbb",".cccccccc."],
  help: [".yyyyy.","yy...yy",".....yy","....yy.","...yy..","...yy..",".......","...yy..","...yy.."],
  star: [
    ".......###.......",
    "......#www#......",
    "......#wyy#......",
    ".....#wwyyy#.....",
    ".####wwyyyyy####.",
    "#wwwwwyyyyyyyyyg#",
    "#wyyyyyyyyyyyyyg#",
    ".#yyyy#yyy#yyyg#.",
    "..#yyy#yyy#yyg#..",
    "...#yy#yyy#yg#...",
    "...#yyypyyyyg#...",
    "...#yyyyyyyyg#...",
    "..#yyyggggyygg#..",
    "..#yggg###gggg#..",
    "..#gg##...##gg#..",
    "...##.......##...",
  ],
  cup: [
    "..yyyyyyyy..",
    "yyywwyyyyyyy",
    "y.yywygygy.y",
    "y.yywygygy.y",
    ".yyyyyyggyy.",
    "...yyyygg...",
    "....yggg....",
    ".....yg.....",
    ".....yg.....",
    "...yyyyyy...",
    "..gggggggg..",
  ],
  chart: [
    "........ppp","........ppp","........ppp","....yyy.ppp",
    "....yyy.ppp","....yyy.ppp","ttt.yyy.ppp","ttt.yyy.ppp",
    "ttt.yyy.ppp","sss.ggg.rrr",
  ],
  sound: [
    ".....a......","....aa...a..","...aaa....a.","aaaaaa..a..a",
    "aaaaaa...a.a","aaaaaa...a.a","aaaaaa..a..a","...aaa....a.",
    "....aa...a..",".....a......",
  ],
  muted: [
    ".....a......","....aa......","...aaa......","aaaaaa..p..p",
    "aaaaaa...pp.","aaaaaa...pp.","aaaaaa..p..p","...aaa......",
    "....aa......",".....a......",
  ],
  gear: [
    "....aaaa....",".aa.aaaa.aa.",".aaaaaaaaaa.","..aaa..aaa..",
    "aaaa....aaaa","aaa......aaa","aaa......aaa","aaaa....aaaa",
    "..aaa..aaa..",".aaaaaaaaaa.",".aa.aaaa.aa.","....aaaa....",
  ],
  undo: [
    "...aa.......","..aaa.......",".aaa........","aaaaaaaaaa..",
    "aaaaaaaaaaa.",".aaa.....aaa","..aaa.....aa","...aa.....aa",
    ".........aaa",".....aaaaaa.",".....aaaaa..",
  ],
  restart: [
    "....####...#","..########.#",".###....####",".##......###",
    "##......####","##..........","##........##","##........##",
    ".##......##.",".###....###.","..########..","....####....",
  ],
  bulb: [
    "...yyyy...","..ywwyyy..",".ywwyyyyy.",".ywyyyyyy.",".yyyyyyyg.",
    ".yyyyyyyg.","..yyyygg..","...yggg...","..........","...wwww...",
    "...bbbb...","....bb....",
  ],
  pointer: ["###########","#wwwwwwwww#",".#yyyyyyy#.","..#yyyyy#..","...#ygy#...","....#g#....",".....#....."],
  cpu: [
    ".....tt.....",".....tt.....","..tttttttt..",".tttttttttt.",
    "tt........tt","tt..t..t..tt","tt..t..t..tt","tt........tt",
    ".tttttttttt.","..ssssssss..",
  ],
  players: ["..tt....pp..",".tttt..pppp.",".tttt..pppp.","..tt....pp..","............",".tttt..pppp.","ttttttpppppp","ttttttpppppp"],
  bars: ["........yy","........yy","........yy","....yy..yy","....yy..yy","....yy..yy","yy..yy..yy","yy..yy..yy","yy..yy..yy"],
  chevron: ["aa......aa",".aa....aa.","..aa..aa..","...aaaa...","....aa...."],
  close: ["aa.....aa","aaa...aaa",".aaa.aaa.","..aaaaa..","...aaa...","..aaaaa..",".aaa.aaa.","aaa...aaa","aa.....aa"],
  edit: [".......aa.","......aaaa",".....aaaa.","....aaaa..","...aaaa...","..aaaa....",".aaaa.....","aaaa......","aaa.......","aa........"],
  X: [
    ".hh.......hh.","httth...httth","ttttth.httttt",".ttttthttttt.",
    "..ttttttttt..","...ttttttt...","....ttttt....","...ttttttt...",
    "..ttttttttt..",".tttttsttttt.","ttttts.sttttt","sttts...sttts",".sss.....sss.",
  ],
  O: [
    "....lllll....","..llpppppll..",".lpppppppppl.",".lppp...pppp.",
    "lppp.....pppp","ppp.......ppp","ppp.......ppp","ppp.......ppp",
    "pppp.....pppr",".pppp...pppr.",".rpppppppppr.","..rrppppprr..","....rrrrr....",
  ],
};

export function icon(element, name, colors = {}) {
  const pattern = icons[name];
  const canvas = document.createElement("canvas");
  const ctx = prepare(canvas, Math.max(...pattern.map(row => row.length)), pattern.length);
  stamp(ctx, pattern, 0, 0, { ...palette, ...colors });
  canvas.setAttribute("aria-hidden", "true");
  element.dataset.icon = name;
  element.replaceChildren(canvas);
}

const letters = {
  T: ["#########","#########","#########","...###...","...###...","...###...","...###...","...###...","...###...","...###...","...###..."],
  I: ["#####","#####",".###.",".###.",".###.",".###.",".###.",".###.",".###.","#####","#####"],
  C: ["..######.",".########","#########","###...###","###......","###......","###......","###...###","#########",".########","..######."],
  A: ["..#####..",".#######.","#########","###...###","###...###","#########","#########","#########","###...###","###...###","###...###"],
  O: ["..#####..",".#######.","#########","###...###","###...###","###...###","###...###","###...###","#########",".#######.","..#####.."],
  E: ["########","########","########","###.....","#######.","#######.","#######.","###.....","########","########","########"],
};

export function drawLogo() {
  // Draw silhouettes first so adjacent outlines merge into one wordmark.
  const pixels = [];
  let left = 0;
  ["TIC", "TAC", "TOE"].forEach((word, index) => {
    for (const letter of word) {
      const glyph = letters[letter];
      glyph.forEach((line, y) => {
        for (let x = 0; x < line.length; x++) {
          if (line[x] !== "#") continue;
          const tone = glyph[y-1]?.[x] !== "#" ? 0 : glyph[y+1]?.[x] !== "#" ? 3 :
            glyph[y+2]?.[x] !== "#" ? 2 : 1;
          pixels.push([left + x + 1, y + 1, index, tone]);
        }
      });
      left += glyph[0].length + 2;
    }
    left += 3;
  });
  const ctx = prepare(document.querySelector("#logo"), left - 3, 15);
  const colors = [
    ["#c6fff5", "#57f9de", "#2cdccf", "#1bb2c4", "#126199"],
    ["#ffffda", "#ffea86", "#ffce56", "#ffa33d", "#b94f49"],
    ["#ffe0ee", "#ff8cb9", "#ff669f", "#eb4988", "#962967"],
  ];
  ctx.fillStyle = ink;
  for (const [x,y] of pixels) ctx.fillRect(x-1,y-1,3,5);
  for (const [x,y,i] of pixels) {
    ctx.fillStyle = colors[i][4];
    ctx.fillRect(x,y+2,1,1);
  }
  for (const [x,y,i,tone] of pixels) {
    ctx.fillStyle = colors[i][tone];
    ctx.fillRect(x,y,1,1);
  }
}

import { prepare, stamp } from "./pixelArt.js";

const common = {
  "#": "#130f2e", Y: "#ffb228", y: "#ffe866", W: "#fff9e6",
  R: "#d74743", r: "#fe6a37", B: "#ff8693", b: "#eb4a70",
  D: "#2b214c", v: "#59447e", e: "#83fdfa", z: "#e9ffff",
};

export const skins = [
  { name: "Classic", level: 1, X: ["#b0ffec","#4cf3cf","#20cbbd","#1081a0"], O: ["#ffd4e5","#ff8fba","#f55594","#ad326e"] },
  { name: "Sunrise", level: 2, X: ["#fff7cb","#ffe77d","#ffa53c","#de5d36"], O: ["#eee1ff","#bf9aff","#9653ea","#6238ad"] },
  { name: "Bubblegum", level: 3, X: ["#ffe1ff","#ff99ce","#ee66b6","#b63983"], O: ["#e1fcff","#6be8ff","#30a5f9","#3a4fb2"] },
  { name: "Frost", level: 5, X: ["#ffffff","#e1f6ff","#95cff8","#5678cd"], O: ["#fffedc","#ffd855","#ffa534","#ab5238"] },
];

const tail = [
  "..#####......",
  ".#hhhaa#.....",
  "#hhhaaaa#....",
  "#haaasss#....",
  "#aassssd#....",
  "#ssaaadd#....",
  "#saaaas#.....",
  "#daaaas#.....",
  ".#saadd######",
  ".#daaaaaasss#",
  "..#dsaaaaaaa#",
  "...##ddsssss#",
  ".....########",
];
const cat = [
  "...###................###...",
  "..#hhh##............##hhh#..",
  "..#haaaa##........##aaaah#..",
  "..#haYYaaa########aaaYYah#..",
  "..#hayYYaahhhhhhhhhaYyyas#..",
  "..#hayYahhhassassahhaYyas#..",
  "..#haYahhaaassassaaahaYas#..",
  ".#hhaahaaaaaaaaaaaaaahaas#..",
  ".#haaaaaaaaaaaaaaaaaaaaas#..",
  ".#haaaaaaaaaaaaaaaaaaaaaas#.",
  "#hhaaaaaaaaaaaaaaaaaaaaaas#.",
  "#haaaaaaaaaaaaaaaaaaaaaaaas#",
  "#haaaaaaaaaaaaaaaaaaaaaaaas#",
  "#aaaaaaaaaaaaaaaaaaaaaaaaas#",
  "#aaaaaaaahhWWWaaaaaWWWhhaas#",
  "#saaaaaaWWWWWWWWWWWWWWWWWs#.",
  ".#saaaWWWWWWWW##W##WWWWWW#..",
  ".#dsaaWWWWWWWWW###WWWWWWs#..",
  "..#dsaWWWWWWWWWWWWWWWWWs#...",
  "...##dsWWWWWWWWWWWWWWss#....",
  ".....###sssssssssssss##.....",
  "....#RrrYYYYYYYYYYYYYr#.....",
  "...#RYyyyyyyyyyyyyyyYR#.....",
  "...#RRrrrYYYrrrrrrrRR#......",
  "....#hsaa#RY#######as#......",
  "...#haaaas#r#WWWWWaaas#.....",
  "...#haaaas#aWWWWWWsaaas#....",
  "...#saassd#aWWWWWWdsass#....",
  "...#dssdd#saWWWWWWs#ddd#....",
  "....#dd##aaaaWWWWWaa###.....",
  "....#saaaaaaassssssaas#.....",
  "...#saWWWaasd####saWWWa#....",
  "...#dsWWWWsd#....#sWWWs#....",
  "....########......#####.....",
];
const visor = [
  "............####............",
  "...........#WyyY#...........",
  "..........#WyyyYY#..........",
  "..........#yyyYYr#..........",
  "...........#YYrr#...........",
  "............####............",
  "............#vD#............",
  ".......##############.......",
  ".....##hhhhhhhhhaaass##.....",
  "....#hhhaaaaaaaaaaaaass#....",
  "...#hWWaaaaahhhhaaaaaass#...",
  "..#hWWaaaaaahhhhaaaaaaass#..",
  "..#haaaaaaaaaaaaaaaaaaass#..",
  ".#haaa##############aaaass#.",
  ".#haa#vvvvvvvvvvvvvD#aaass#.",
  "##aa#vDDDDDDDDDDDDDDD#aaas##",
  "#sa#vDDDDDDDDDDDDDDDD#asssd#",
  "#sa#DDDDDDDDDDDDDDDDD#s###d#",
  "#sa#DDDDDDDDDDDDDDDDD##haas#",
  "#sa#DDDDDDDDDDDDDDDDD##aass#",
  "#sa#DDDDDDDDDDDDDDDDD##assd#",
  "#ds#DDDDDDDDDDDDDDDDD##assd#",
  "##s#DDDDDDDDDDDDDDDDD#s###d#",
  ".#ss#DDDDDDDDDDDDDDD#ssssd#.",
  "..#ss###############ssssd#..",
  "...#ssshhhhhhhhaaaassssd#...",
  "....##ssssssssssssdddd##....",
  "......################......",
  ".........#vvvDDDDD#.........",
  ".......##############.......",
  "......#hhhaaaaaaaasss#......",
  "......#haa######aaass#......",
  "......#aaa#yyyy#aaass#......",
  "......#saa######aassd#......",
  ".......#ssaaaaaassdd#.......",
  "........############........",
  "..........#vDDDDv#..........",
  "...........######...........",
];

function eyes(face, normal, color) {
  const patterns = {
    win: ["....",".XX.","XXXX","X..X","...."],
    loss: ["....","X..X",".XX.","X..X","...."],
    draw: ["....","....","XXXX","XXXX","...."],
    blink: ["....","....","XXXX","....","...."],
  };
  return patterns[face]?.map(row => row.replaceAll("X",color)) ?? normal;
}

function drawCat(ctx, colors, face) {
  stamp(ctx, tail, 0, 22, colors);
  stamp(ctx, ["...#####..","###yyyYY##","#yYYrrYYR#",".##rrrRR#.","..######.."], 4, 23, colors);
  stamp(ctx, cat, 9, 5, colors);
  const eye = eyes(face, ["####","#WW#","#WW#","####",".##."], "#");
  for (const x of [18, 29]) stamp(ctx, eye, x, 15, colors);
  stamp(ctx, ["BBB...............BBB","BBB...............BBB"], 15, 19, colors);
  const mouth = face === "loss" ? ["WW####W","W#WWWW#"] : face === "draw" ? ["WW###WW","WWWWWWW"] : ["#WW#WW#","W##W##W"];
  stamp(ctx, mouth, 23, 21, colors);
  stamp(ctx, ["###","...","##."], 8, 18, colors);
  stamp(ctx, ["###","...",".##"], 35, 18, colors);
}

function drawBot(ctx, colors, face) {
  stamp(ctx, visor, 6, 0, colors);
  const eye = eyes(face, [".ee.","ezze","ezze","eeee",".ee."], "e");
  for (const x of [12, 21]) stamp(ctx, eye, x, 16, colors);
  stamp(ctx, ["bb.............bb"], 10, 21, colors);
  stamp(ctx, face === "loss" ? [".eee.","e...e"] : face === "draw" ? [".eee."] : ["e...e",".eee."], 16, 21, colors);
  stamp(ctx, ["..#####..",".#hhaaa#.","#hWaaaas#","#haaaaass#","#aaaasssd#",".#ssssd##.","..#####..."], 1, 27, colors);
  stamp(ctx, ["...####..","..#hhaa#.",".#hWaaas#","#haaaaas#","#aaasssd#","#sssssdd#",".#ddd###.","..###...."], 28, 28, colors);
  stamp(ctx, ["eyWWye",".yyyy.","..YY.."], 17, 38, colors);
}

function drawIsland(canvas, flip) {
  const ctx = prepare(canvas, 64, 24);
  if (flip) {
    ctx.translate(64, 0);
    ctx.scale(-1, 1);
  }
  const earth = {
    ...common, k:"#231937", n:"#382356", p:"#543282", m:"#8451ab",
    t:"#e82b72", u:"#19817e", g:"#50cc84", i:"#b3f979", c:"#2b575c",
  };
  stamp(ctx, [
    ".....######################################################.....",
    "...##ggiiiiigggiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiigg##...",
    "..#ggiggggggggggggggggggggggggggggggggggggggggggggggggggggggg#..",
    ".#igggguugggiigggguuuuuuuuuuuuuuuuuuuuuuuuggggggiigggguuggggig#.",
    "#igggguuggggggggggggggggggggggggggggggggggggggggggggggggggggggg#",
    "#gggggggggggggggggggiiiiiiiggggggiiiggggggggggggiiggggggggggggu#",
    ".#uugggggguugggggggggggggggggggggggggggggggggggggguugggggguuuc#.",
    "..#cuuuggucuuuggggguuuggugguugggggggguuggugggggguuccuggggucnc#..",
    "...#pcuucnpppcuggucunpucncucncuuggucunpucncuggucnnppncggucpp#...",
    "....#mpnpmmppncuccnppnpppnppmmnpucnpmmppnmncuucnpnppncuucnn#....",
    "....#ppnnppnppncnpmpnnnnnpnpppnncnnpnppppnpncnpnmnnpnnucpn#.....",
    ".....#nnpppnnpnppppmnpnppnpppnnppnppppnnpknnppnppnnnpncpn#......",
    ".......##nnnnknppnnnnpppnnnkkppnnppnnnnkknnpppnnknnnn###........",
    ".........##knnnpnnnknnpnnkknnnnnnppnknnnppnnnnknnkk##...........",
    "...........#####kkknnpnnnnnnkknnnnnnnknnpnnkkk####..............",
    "..................##knnknnkkknknnnnkkkknnk##....................",
    "....................####knknnnnknnkk######......................",
    "........................####kkknk##.............................",
    "............................#####...............................",
  ], 0, 5, earth);
  stamp(ctx, ["..B.....","..yB..i.","..t..ig.",".gu.gug.","i.gggu.g",".iguugi."], 5, 1, earth);
  stamp(ctx, ["...i..y.",".i.g.yyY","..uguug.","iguggg.."], 49, 3, earth);
  stamp(ctx, ["..g.g...","..u..u..","..g..u..",".ug..g..","..u...g.","..g....."], 10, 17, earth);
  stamp(ctx, ["g.g...","ug.g..",".u..g.",".g....","u....."], 48, 17, earth);
}

export function initCharacters() {
  let skin = 0;
  let outcome;
  let local = false;
  function paintHero(canvas, mark, cat, face) {
    const [h,a,s,d] = skins[skin][mark];
    (cat ? drawCat : drawBot)(prepare(canvas, 40, 41), { ...common, h, a, s, d }, face);
  }
  function redraw(blink) {
    const face = blink ? "blink" : "idle";
    paintHero(document.querySelector("#homeCat"), "X", true, face);
    paintHero(document.querySelector("#homeFriend"), "O", true, face);
    paintHero(document.querySelector("#homeBot"), "O", false, face);
    for (const mark of ["X", "O"]) {
      const canvas = document.querySelector("#player" + mark + " .hero");
      const mood = outcome === "draw" ? "draw" : mark === outcome ? "win" : "loss";
      paintHero(canvas, mark, mark === "X" || local, outcome ? mood : face);
    }
  }
  document.querySelectorAll(".island").forEach((canvas, i) => drawIsland(canvas, i % 2));
  setInterval(() => {
    if (document.hidden || document.body.classList.contains("still")) return;
    redraw(true);
    setTimeout(() => redraw(false), 130);
  }, 4200);
  return {
    setSkin(value) {
      skin = value;
      redraw(false);
    },
    setOutcome(value, twoPlayers) {
      if (value === outcome && local === twoPlayers) return;
      local = twoPlayers;
      outcome = value;
      redraw(false);
    },
  };
}

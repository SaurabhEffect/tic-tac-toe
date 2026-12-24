import { prepare, stamp } from "./pixelArt.js";

// Each world has its own horizon, cloud highlights and mountain reflections.
const palettes = [
  {
    sky: ["#101032","#242061","#54399c","#9252be","#ed7cae","#ffac83","#ffe292"],
    clouds: [["#a76bce","#8457bd","#6944aa"],["#f691c3","#d472be","#a958b1"],["#ffc697","#ff9eab","#eb7cae"]],
    hills: ["#ad579e","#e780a1","#704092","#9253a6"],
    lake: ["#ffae98","#c56daa","#65439c"],
  },
  {
    sky: ["#160f32","#451e54","#933568","#da586a","#ff9263","#ffbb56","#fff190"],
    clouds: [["#ff9a7d","#d35c75","#b3416f"],["#ffac73","#ff816b","#de5072"],["#ffe396","#ffac69","#fe8d60"]],
    hills: ["#b74463","#fd8162","#792953","#a43c5d"],
    lake: ["#ffbd6d","#ec686b","#a73b71"],
  },
  {
    sky: ["#071432","#122d70","#2357ad","#3686cd","#5dd1e8","#afeaf2","#fffed7"],
    clouds: [["#7db7f6","#518ad4","#3a6ec4"],["#99f7ed","#67c3e9","#4c99d3"],["#dcfff9","#a0edf9","#72deeb"]],
    hills: ["#438bc9","#91d5ed","#3756a6","#577eca"],
    lake: ["#8dfbf3","#46abdb","#3a69c7"],
  },
  {
    sky: ["#091127","#153359","#1e656f","#289c8e","#7ce1aa","#b7efa7","#ffdfa0"],
    clouds: [["#6adfba","#38b7a7","#258595"],["#a3f9c9","#57cbad","#3a9a99"],["#e0ffba","#a7e9be","#6ed7af"]],
    hills: ["#298e95","#6bc5af","#1d5977","#30829b"],
    lake: ["#a2fcca","#4abdb1","#2e788c"],
  },
  {
    sky: ["#0a082b","#28105a","#552791","#a44bca","#ef71ed","#ff96b8","#ffdcab"],
    clouds: [["#d695fa","#a761ca","#7537b5"],["#fea8fc","#d179f2","#b045d2"],["#ffcebf","#fc8bd9","#e572d1"]],
    hills: ["#9d43b6","#ed84d9","#642e90","#8e4bb8"],
    lake: ["#ffc0e2","#ea74da","#8143b7"],
  },
  {
    sky: ["#040b26","#12174c","#253a8a","#275f96","#22a8bb","#75e3d0","#e9ffb4"],
    clouds: [["#7498e0","#4c6dbe","#3057a0"],["#5cdded","#229cbe","#2184a6"],["#b1ffe3","#69dac5","#45c0b6"]],
    hills: ["#2499ac","#51dece","#285699","#3e80c2"],
    lake: ["#8bffdd","#33aabd","#265098"],
  },
  {
    sky: ["#19133c","#4e255d","#a4557a","#e48264","#ffba65","#fff098","#fffad6"],
    clouds: [["#ffc398","#f68e6c","#d36168"],["#ffed9f","#ffbe71","#f2946c"],["#fffdd1","#ffe598","#ffc676"]],
    hills: ["#da7459","#ffb573","#933866","#c65b65"],
    lake: ["#fff8ad","#ffb568","#a3507e"],
  },
];

function paint(canvas, world) {
  const H = 336;
  const W = Math.round(H * canvas.clientWidth / canvas.clientHeight);
  const ctx = prepare(canvas, W, H);
  const { sky, clouds, hills, lake } = palettes[world];
  let seed = 789 + world*351;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = values => values[Math.floor(random() * values.length)];
  function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function gradient(y, end, colors) {
    const fill = ctx.createLinearGradient(0, y, 0, end);
    for (const [at, color] of colors) fill.addColorStop(at, color);
    rect(0, y, W, end - y, fill);
  }
  gradient(0, 257, [0,.25,.46,.61,.73,.84,1].map((at,i) => [at,sky[i]]));
  function glow(x, y, radius, color) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
    fill.addColorStop(0, color);
    fill.addColorStop(1, color.slice(0,7) + "00");
    rect(x-radius, y-radius, radius*2, radius*2, fill);
  }
  for (let i = 0; i < W * .68; i++) {
    const x = Math.floor(random()*W);
    const y = Math.floor(random()*179);
    const color = pick(["#7e73c6","#fff4bf","#b4b3ff","#a38ee9","#fff0ff"]);
    if (i % 17 === 0) {
      glow(x,y,5,"#9c8aff60");
      stamp(ctx, [".+.","+w+",".+."], x-1,y-1, {"+": color, w:"#fffed9"});
    } else {
      ctx.globalAlpha = .32 + random()*.68;
      rect(x,y,1,1,color);
      ctx.globalAlpha = 1;
    }
  }

  // Change the celestial bodies with each world.
  const moonX = Math.round(W * (W > 355 ? .135 : W < 210 ? .057 : .09));
  const moonY = W > 355 ? 77 : W < 210 ? 41 : 80;
  const radius = W > 355 ? 14 : W < 210 ? 6 : 8;
  glow(moonX,moonY,radius*3.7,"#efa89048");
  glow(moonX,moonY,radius*1.65,"#ffca7666");
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const d = Math.hypot(x,y);
      const cut = Math.hypot(x - radius*.49,y + radius*.32);
      if (d > radius) continue;
      if (world === 1) {
        if (y < 0 || y%4) rect(moonX+x,moonY+y,1,1,y<0 ? "#fff89b" : "#ffbf5d");
      } else if (world === 2) {
        rect(moonX+x,moonY+y,1,1,cut<radius*.9 ? "#a0e5ff" : "#eaffff");
      } else if (world === 4) {
        rect(moonX+x,moonY+y,1,1,y<0 ? "#fcb3d5" : "#d872d0");
      } else if (world === 5) {
        rect(moonX+x,moonY+y,1,1,d>radius-2 ? "#97ffec" : "#213577");
      } else if (world === 6) {
        rect(moonX+x,moonY+y,1,1,d>radius-2 ? "#ffbc4a" : y<0 ? "#fffbd9" : "#ffef93");
      } else if (cut >= radius*.87) {
        rect(moonX+x,moonY+y,1,1,d>radius-1 || cut<radius*.94 ? "#ffd285" : "#fff4b3");
      }
    }
  }
  if (world === 6) {
    for (let i=0; i<8; i++) {
      const angle = Math.PI * i / 4;
      for (let l=radius+3; l<radius*1.7; l++) {
        rect(moonX+Math.cos(angle)*l,moonY+Math.sin(angle)*l,2,2,"#ffda77");
      }
    }
  }
  if (world === 4) {
    for (let x=-2*radius; x<=2*radius; x++) {
      const depth = Math.sqrt(1 - (x/(2*radius))**2)*radius*.35;
      const y = moonY - x*.35;
      if (Math.abs(x)>radius*.92) rect(moonX+x,y-depth,1,2,"#cd8ce3");
      rect(moonX+x,y+depth,1,2,"#ffdf98");
    }
  }
  for (const [x,y,l] of [[.76,70,32],[.24,35,17],[.925,106,15]]) {
    for (let i = 0; i < l; i++) {
      ctx.globalAlpha = Math.pow(1-i / l,2)*.9;
      rect(x*W+i,y-i*.42,1,1,"#e3d6ff");
    }
    ctx.globalAlpha = 1;
    glow(x*W,y,4,"#cac3ff80");
  }

  function cloud(center, y, size, colors) {
    const puffs = [[-.32,.11],[-.19,.16],[0,.22],[.18,.125],[.34,.075]];
    const heights = puffs.map(() => .5 + random() * .6);
    for (let i = -size/2; i <= size/2; i++) {
      const t = i / size;
      const height = Math.max(0, ...puffs.map(([cx,r],n) =>
        Math.sqrt(Math.max(0, r*r - (t-cx)**2))*heights[n]*size));
      if (!height) continue;
      const h = Math.floor(height);
      rect(center+i,y-h,1,h+1,colors[0]);
      rect(center+i,y-h+2,1,Math.max(0,h-1),colors[1]);
      const shade = Math.max(0, Math.floor(h*.68 + Math.sin(t*16)*size*.028));
      rect(center+i,y-shade,1,shade+1,colors[2]);
    }
    for (let i = 0; i < 12; i++) {
      const dx = (random()-.5)*size*1.3;
      rect(center+dx,y+random()*7-4,3+random()*size*.25,pick([1,1,2]),pick(colors.slice(1)));
    }
  }
  const [high,mid,low] = clouds;
  cloud(.04*W,137,129,high);
  cloud(.94*W,129,148,high);
  cloud(.78*W,143,55,high);
  cloud(.18*W,150,54,high);
  cloud(.09*W,167,120,mid);
  cloud(.92*W,164,123,mid);
  cloud(.30*W,170,106,mid);
  cloud(.69*W,171,84,mid);
  for (let i = 0; i < 7; i++) cloud(i*W/6,186+random()*8,80+random()*45,low);
  for (let i = 0; i < W*.15; i++) {
    rect(random()*W,183+random()*37,random()*33,1,"#ffcf9a88");
  }

  // Mountain ridges, with stepped bands of light on the inward faces.
  function range(peaks, colors) {
    let start = 0;
    for (let i = 1; i < peaks.length; i++) {
      const end = Math.round(peaks[i][0]*W);
      let noise = 0;
      for (let x = start; x < end; x++) {
        const f = (x-start)/(end-start);
        const slope = peaks[i][1] - peaks[i-1][1];
        noise = noise*.82 + random()*2 - 1;
        const top = Math.round(peaks[i-1][1] + f*slope + noise);
        rect(x,top,1,257-top,colors[0]);
        if (slope * (x < W/2 ? 1 : -1) > 0) {
          const depth = Math.floor((1 - Math.abs(f-.5)*2) * 14 + noise + 1);
          rect(x,top,1,Math.max(0,depth),colors[1]);
        }
      }
      start = end;
    }
  }
  range([[0,190],[.06,169],[.12,194],[.20,175],[.26,201],[.30,186],[.38,213],[.5,223],[.57,198],[.60,206],[.67,185],[.75,208],[.81,188],[.84,193],[.9,164],[1,194]],hills);
  range([[0,175],[.12,214],[.16,201],[.21,211],[.25,199],[.33,221],[.39,209],[.48,238],[.6,224],[.68,202],[.73,216],[.85,193],[.89,202],[1,179]],hills.slice(2));

  function pine(x, base, height, color, light) {
    const half = Math.max(1,Math.round(height*.17));
    const trunk = Math.ceil(height*.035);
    rect(x-Math.floor(trunk/2),base-height,trunk,height,color);
    for (let n=2; n<height*.91; n++) {
      const row = n / height;
      const branch = (row*6) % 1;
      const reach = half*(.21 + row)*(.32 + branch*.72);
      const left = Math.round(reach*(.68+random()*.52));
      const right = Math.round(reach*(.68+random()*.5));
      rect(x-left,base-height+n,left+right+1,Math.ceil(height*.04),color);
      if (light && branch < .92 && random()>.45) {
        rect(x<W/2 ? x+right-1 : x-left,base-height+n,Math.ceil(height*.022),1,light);
      }
    }
  }
  function forest(top, color, height, thickness) {
    for (let x = 0; x < W; x++) {
      const y = Math.floor(top(x,x/W)+random()*2);
      rect(x,y,1,257-y,color);
      if (random() < thickness) pine(x,y+1,Math.ceil(height*(.32+random()*.68)),color);
    }
  }
  const edge = t => 2*Math.abs(t-.5);
  forest((x,t) => 251 - edge(t)*39 + 4*Math.sin(x*.055), "#462e79",10,.6);
  forest((x,t) => 258 - edge(t)**2*34 + 3*Math.sin(x*.072), "#2c2158",18,.45);

  gradient(257,H,[[0,lake[0]],[.12,lake[1]],[.40,lake[2]],[.76,"#322769"],[1,"#1b173f"]]);
  for (let i=0; i<W*1.2; i++) {
    const x=random()*W, y=257+random()*50;
    rect(x,y,2+random()*14,1,Math.abs(x/W-.5)<random()*.34 ? "#ffce996e" : "#54217844");
  }
  for (let x=0; x<W; x++) {
    const t = x/W;
    const y = 310 - 56*edge(t)**1.6 + 3*Math.sin(x*.062);
    rect(x,y,1,H-y,"#1d1948");
    if (random() < .26) pine(x,y+4,Math.floor((random()*.72+.28)*43*edge(t))+5,"#1d1948");
  }

  for (const side of [-1,1]) {
    for (const [pos,h] of [[.145,42],[.103,65],[.064,85],[.012,129],[.036,98],[.188,33]]) {
      pine((side===1 ? 1-pos : pos)*W,300,h*(.88+random()*.25),"#130f33","#30205b");
    }
  }
  const bank = t => 337 - 64*edge(t)**1.8 + 4*Math.cos(t*30);
  for (let x=0; x<W; x++) {
    const y = Math.floor(bank(x/W));
    rect(x,y,1,H-y,"#100d2a");
    const grass = pick(["#211747","#100d2a","#100d2a","#402164"]);
    const h = Math.floor(random()*9);
    for (let j=0; j<h; j++) rect(x+(x%3-1)*j/2,y-j,2,2,grass);
    if (random()<.13) {
      const color = pick(["#bb4b99","#8551dd","#58358f","#da558e"]);
      stamp(ctx, [".f.f.","..y..",".fff.","..g..","g.g..",".gg.g","..gg."], x,y-7,{g:"#302060",f:color,y:"#ffb85b"});
    }
  }
  for (let i=0; i<W*.08; i++) {
    const x=random()*W;
    const y=bank(x/W)+random()*41;
    stamp(ctx, ["..ppp","ppp..","mm..."], x,y,{p:"#201441",m:"#1b1439"});
  }
}

export function setupLandscape() {
  const canvas = document.querySelector("#landscape");
  let scheduled;
  let world = 0;
  function redraw() {
    cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(() => paint(canvas,world));
  }
  new ResizeObserver(redraw).observe(canvas);
  new MutationObserver(() => {
    const selected = Number(document.body.dataset.world);
    if (selected === world) return;
    world = selected;
    redraw();
  }).observe(document.body, {attributes:true, attributeFilter:["data-world"]});
  const lights = document.querySelector("#lights");
  for (let i = 0; i < 55; i++) {
    const node = document.createElement("i");
    node.className = i<26 ? "spark" : "firefly";
    node.style.left = (i%2 ? 1 : 0)*100 + (i%2 ? -1 : 1)*Math.random()*39 + "%";
    node.style.top = (i<26 ? Math.random()*47 : 73+Math.random()*26) + "%";
    node.style.animationDelay = -Math.random()*8 + "s";
    node.style.animationDuration = 2 + Math.random()*5 + "s";
    lights.append(node);
  }
}

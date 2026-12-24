// Build a single, self-contained file. npm is only needed for packaging.
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

process.chdir(import.meta.dirname);
const read = file => readFileSync(file, "utf8");
const font = "fonts/files/jersey-10-latin-400-normal.woff2";
const source = execSync("npm exec --yes --package=esbuild@0.27.3 -- esbuild script.js --bundle --minify", {
  encoding: "utf8",
});
const style = read("style.css").replace(font, "data:font/woff2;base64," + readFileSync(font).toString("base64"));
const offline = read("index.html")
  .replace(/<link rel="preload"[^>]*>/, "")
  .replace('href="game.png"', 'href="data:,"')
  .replace('<link rel="stylesheet" href="style.css">', () => "<style>" + style + "</style>")
  .replace('<script type="module" src="script.js"></script>', "")
  .replace("</body>", () => "<script>" + source + "</script>\n</body>")
  .replace("</head>", () => "<!-- Tic Tac Toe by Saurabh Chauhan\nJersey 10 font license\n" + read("fonts/LICENSE") + "\n-->\n</head>");
writeFileSync("TicTacToe.html", offline);
console.log("Built TicTacToe.html");

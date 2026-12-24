# Tic Tac Toe • Pixel Arcade

A pixel-art Tic Tac Toe game by Saurabh Chauhan. Play against the CPU or pass the device to a friend. The game runs in the browser, including its artwork and sound effects.

**Double-click [TicTacToe.html](TicTacToe.html) to play offline.** It includes the font, graphics, scripts and styles. This file works on its own.

![Choose the CPU campaign or play in person](preview.png)

## Play a match

Choose **VS CPU** for a 35-level campaign across seven worlds or **In person** to take turns on one device. If you left a game unfinished, use **Resume** on the opening screen.

X always starts. Tap an empty tile to place your mark. Connect three, four or five marks in an unbroken line. Missing tiles break a line. A full board with no winner is a draw. Each level shows an animated example and a tip. Tap the goal above the board to see the rules again during play.

## CPU campaign

Use the arrows to switch worlds. Select any level to preview its board and rules. Win a round to unlock the next level, or retry after a loss or draw. If you already cleared the first six levels, your saved stars carry over and you can start at level 7.

| World | Levels | Highlights |
| --- | --- | --- |
| Sky Isles | 1–5 | Start with a classic 3×3 square, then try a diamond and boards with gaps. |
| Ember Ridge | 6–10 | Play on a checkerboard, an hourglass and a 7×7 diamond. Watch for direction restrictions. |
| Crystal Lake | 11–15 | Claim gold tiles and find paths around a lake or across a bridge. |
| Aurora Bay | 16–20 | Play on a cross and a star, then connect five for the first time. |
| Star Summit | 21–25 | Combine gold tiles with direction restrictions, then finish with five in a row through gold. |
| Sunken City | 26–30 | Work around a whirlpool and connect two gold tiles in a single line. |
| Golden Dawn | 31–35 | Follow diagonal rays and finish with five in a row through at least two gold tiles. |

**Connect** allows horizontal, vertical and diagonal lines. **Rows/cols** allows only horizontal and vertical lines. **Diagonal** allows either diagonal direction. One gold square beside the goal means the winning line must include at least one gold tile. Two squares mean it needs at least two. These rules apply to both players.

Each victory earns one star. Skip hints for a second star and avoid undo for another. Replay any unlocked level to improve your best result and collect up to **105 stars**.

![Level 35 in Golden Dawn with an example of a five-tile winning line](campaign.png)

## In-person play and controls

- **In person** offers Easy (3×3 square, connect three), Medium (5×5 diamond, connect three) and Hard (6×6 square, connect four). Use the pencil to change names. Local games earn XP and leave the campaign unchanged.
- **Hint** highlights a suggested move for the current player. **Undo** takes back the last decision, including the CPU response in solo play.
- **Restart** clears the board. Only finished rounds count toward scores and XP.

| Key | Action |
| --- | --- |
| 1–9 | Play a classic 3×3 square, numbered left to right from the top row |
| Arrow keys | Move focus between squares |
| Space or Enter | Play the focused square |
| H | Show a hint |
| U | Undo |
| M | Toggle sound |
| Escape | Close a dialog or return to the opening screen |

## Progress and replays

Open the trophy or star to see daily quests, badges and progress toward the next rank. Every round earns 10 XP. Beating the CPU earns 10 more XP plus a 20 XP bonus the first time you clear each level. Daily quests award their bonuses automatically and reset at local midnight.

Each 100 XP brings another rank. Choose new character colors in Settings at ranks 2, 3 and 5. Settings also controls sound and reduced motion. The game follows the system motion preference until you override it.

The chart opens session scores, all-time stats and the ten most recent games. Select **Replay** to watch a new match again or step through it. Older records without a move order show their final board. **Export JSON** saves a copy of recent games.

The scores on the board count X and O wins in the current tab across both modes. Streaks and win rate follow X. Settings, progress, statistics, history and unfinished rounds use browser storage. Opening the offline file and visiting a web server can use separate saves. Clearing site data removes saved progress.

## Development

Serve the source files from the project directory to work on the JavaScript modules.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local development server](http://127.0.0.1:8000/). Refresh to try source changes.

Run the tests with Node.js 24.

```sh
node --test tests/game.test.mjs
```

Rebuild the offline copy after editing the source.

```sh
node build.mjs
```

The build runs esbuild through npm and may download it the first time. Playing the game requires no install.

## License

Personal Project — Free to Use

Personal use, educational use and modification are allowed. Commercial redistribution and removal of attribution are prohibited.

Game by Saurabh Chauhan. Jersey 10 by The Soft Type Project Authors is bundled under the [SIL Open Font License](fonts/LICENSE).

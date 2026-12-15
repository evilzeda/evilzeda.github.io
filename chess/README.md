# Royal Gambit

(Formerly "Master Plan".)

Learn the plan behind the move: annotated master games, a "find the moves" drill, openings explained as plans, and a coach to play against. It shares the look of `../ml-llm` (Notion palette, light and dark) and is plain HTML/JS with no build step. It also works when `index.html` is opened straight from disk.

- `index.html`: layout and styles
- `js/core.js`: data loading, move codec, position keys, storage, icons, theme
- `js/board.js`: the board and the hand-drawn SVG pieces (drag, tap, arrows, promotion)
- `js/engine.js`: Stockfish in a Web Worker, started from a Blob so no server is needed
- `js/explain.js`: turns board facts and engine lines into sentences. Rules only, no language model
- `js/coach.js`: the coach (stops on mistakes, three-step hints, threats, review)
- `js/app.js`: router, home page, game viewer and drill, player libraries, openings, explorer
- `js/games.js`: 19 annotated games. `js/evals.js`: precomputed engine scores for their graphs
- `js/openings.js`: 23 openings with the reason for each move and plans for both sides
- `data/*.js`: one file per player, loaded on demand. Each line is `White|Black|year|event|round|result|ECO|moves`, with two characters per half-move. `explorer.js` holds move statistics for the first 12 moves, `names.js` the opening names

Links: `#/play` · `#/games` · `#/games/kasparov` · `#/games/matches` · `#/game/rubinstein-1907` · `#/game/rubinstein-1907?drill=1` · `#/openings` · `#/opening/najdorf` · `#/explorer`. Keys: ← → move · Space play · F flip · H hint (coach) · T theme.

## Sources and licences

- Games: 30,088 unique games from PGN Mentor (to August 2022), plus the 2023 and 2024 title matches from The Week in Chess. Rapid, blitz, online and simultaneous games are filtered out by event name, so a few may remain and a few serious games may be missing.
- Engine: stockfish.js 10.0.2, GPL-3.0, see `js/vendor/STOCKFISH-COPYING.txt`. Source: https://github.com/niklasf/stockfish.js. The only change is that the .wasm file is embedded as base64.
- Rules: chess.js 1.4.0, BSD-2-Clause, see `js/vendor/CHESSJS-LICENSE.txt`.
- Opening names: lichess-org/chess-openings, CC0.
- Pieces, annotations and opening notes were made for this project.

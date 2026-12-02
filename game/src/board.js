// Wordweave: the board. A grid of letters and the crossword rules that
// decide where a typed word may go: it must cross a word already on the
// board at a matching letter, never clash with one, and every short word
// it creates across its path must be a real word too.
import { GRID_SIZE, POINTS_PER_LETTER, POINTS_PER_CROSSING, POINTS_PER_SIDE_WORD } from './config.js';
import { isWord } from './words.js';

/** An empty board: GRID_SIZE rows of nulls. */
export function emptyBoard() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

/** How many letters are on the board. */
export function letterCount(board) {
  let n = 0;
  for (const row of board) for (const cell of row) if (cell) n++;
  return n;
}

function inGrid(r, c) {
  return r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE;
}

/** The vertical run of letters through (r, c), with `letter` placed there. */
function verticalRun(board, r, c, letter) {
  let top = r;
  while (top - 1 >= 0 && board[top - 1][c]) top--;
  let bottom = r;
  while (bottom + 1 < GRID_SIZE && board[bottom + 1][c]) bottom++;
  let word = '';
  for (let i = top; i <= bottom; i++) word += i === r ? letter : board[i][c];
  return word;
}

/** The horizontal run of letters through (r, c), with `letter` placed there. */
function horizontalRun(board, r, c, letter) {
  let left = c;
  while (left - 1 >= 0 && board[r][left - 1]) left--;
  let right = c;
  while (right + 1 < GRID_SIZE && board[r][right + 1]) right++;
  let word = '';
  for (let i = left; i <= right; i++) word += i === c ? letter : board[r][i];
  return word;
}

/**
 * Every legal placement of `word` on `board`, best first.
 * `dirPref` is 'auto' | 'h' | 'v'; `anchor` is {r, c} or null: when set,
 * the word must pass through that cell.
 * Each placement: {r, c, dir, crossings, sideWords, newLetters, points}.
 */
export function findPlacements(word, board, dirPref = 'auto', anchor = null) {
  const letters = word.toLowerCase().split('');
  const n = letters.length;
  const first = letterCount(board) === 0;
  const out = [];

  const dirs = dirPref === 'h' ? ['h'] : dirPref === 'v' ? ['v'] : ['h', 'v'];
  for (const dir of dirs) {
    const dr = dir === 'v' ? 1 : 0;
    const dc = dir === 'h' ? 1 : 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const endR = r + dr * (n - 1);
        const endC = c + dc * (n - 1);
        if (!inGrid(endR, endC)) continue;
        // The cells just before and after the word must be empty, so a
        // word is never stretched into a longer non-word.
        const beforeR = r - dr;
        const beforeC = c - dc;
        const afterR = endR + dr;
        const afterC = endC + dc;
        if (inGrid(beforeR, beforeC) && board[beforeR][beforeC]) continue;
        if (inGrid(afterR, afterC) && board[afterR][afterC]) continue;
        if (anchor) {
          const ar = anchor.r - r;
          const ac = anchor.c - c;
          const along = dir === 'h' ? ac : ar;
          const across = dir === 'h' ? ar : ac;
          if (across !== 0 || along < 0 || along >= n) continue;
          if (board[anchor.r][anchor.c] && board[anchor.r][anchor.c] !== letters[along]) continue;
        }
        let crossings = 0;
        let newLetters = 0;
        let sideWords = 0;
        let ok = true;
        for (let i = 0; i < n; i++) {
          const cr = r + dr * i;
          const cc = c + dc * i;
          const cell = board[cr][cc];
          if (cell) {
            if (cell !== letters[i]) { ok = false; break; }
            crossings++;
          } else {
            newLetters++;
            // A letter placed beside existing letters across its path
            // must complete a real word in that direction.
            const run = dir === 'h'
              ? verticalRun(board, cr, cc, letters[i])
              : horizontalRun(board, cr, cc, letters[i]);
            if (run.length >= 2) {
              if (!isWord(run)) { ok = false; break; }
              sideWords++;
            }
          }
        }
        if (!ok) continue;
        if (first) {
          // The first word goes across the middle row, centred.
          if (dir !== 'h' || r !== Math.floor(GRID_SIZE / 2)) continue;
          if (c !== Math.floor((GRID_SIZE - n) / 2)) continue;
        } else {
          if (crossings === 0) continue;
        }
        if (newLetters === 0) continue;
        const points = newLetters * POINTS_PER_LETTER
          + crossings * POINTS_PER_CROSSING
          + sideWords * POINTS_PER_SIDE_WORD;
        const centre = Math.abs(r + dr * (n - 1) / 2 - (GRID_SIZE - 1) / 2)
          + Math.abs(c + dc * (n - 1) / 2 - (GRID_SIZE - 1) / 2);
        out.push({ r, c, dir, crossings, sideWords, newLetters, points, centre });
      }
    }
  }
  out.sort((a, b) =>
    b.points - a.points
    || b.crossings - a.crossings
    || b.sideWords - a.sideWords
    || a.centre - b.centre);
  return out;
}

/**
 * Write `word` onto `board` at `placement`. Returns the placed cells and
 * the points earned, before any featured-letter doubling.
 */
export function placeWord(board, word, placement) {
  const letters = word.toLowerCase().split('');
  const dr = placement.dir === 'v' ? 1 : 0;
  const dc = placement.dir === 'h' ? 1 : 0;
  const cells = [];
  for (let i = 0; i < letters.length; i++) {
    const r = placement.r + dr * i;
    const c = placement.c + dc * i;
    const isNew = !board[r][c];
    if (isNew) board[r][c] = letters[i];
    cells.push({ r, c, letter: letters[i], isNew });
  }
  return {
    cells,
    points: placement.points,
    crossings: placement.crossings,
    sideWords: placement.sideWords,
    newLetters: placement.newLetters,
  };
}

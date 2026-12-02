// Wordweave: everything the player sees. The board is plain DOM tiles
// (crisp letters, easy ghost previews), the side panel carries the word
// input, the live preview of where a word would land, and the words
// already woven in.
import { GRID_SIZE } from './config.js';

let cells = [];
let boardEl = null;

export function buildBoard(el) {
  boardEl = el;
  el.innerHTML = '';
  cells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    const row = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = String(r);
      cell.dataset.c = String(c);
      el.appendChild(cell);
      row.push(cell);
    }
    cells.push(row);
  }
}

/** Paint the board: letters, a ghost preview, fresh-tile pops, the anchor. */
export function drawBoard(board, ghost = null, fresh = null, anchor = null) {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = cells[r][c];
      const letter = board[r][c];
      cell.textContent = letter ? letter.toUpperCase() : '';
      cell.classList.toggle('filled', !!letter);
      cell.classList.remove('ghost', 'fresh', 'anchor');
      cell.style.setProperty('--pop', '0ms');
    }
  }
  if (ghost) {
    ghost.cells.forEach((g, i) => {
      if (board[g.r][g.c]) return;
      const cell = cells[g.r][g.c];
      cell.textContent = g.letter.toUpperCase();
      cell.classList.add('ghost');
    });
  }
  if (fresh) {
    fresh.forEach((f, i) => {
      const cell = cells[f.r][f.c];
      cell.classList.add('fresh');
      cell.style.setProperty('--pop', `${i * 45}ms`);
    });
  }
  if (anchor) {
    cells[anchor.r][anchor.c].classList.add('anchor');
  }
}

/** The board element, for click handling in main.js. */
export function boardElement() {
  return boardEl;
}

/** A floating "+120" over the board, above the given cell. */
export function floatPoints(r, c, text) {
  const cell = cells[r][c];
  const pop = document.createElement('div');
  pop.className = 'float-points';
  pop.textContent = text;
  const rect = cell.getBoundingClientRect();
  const boardRect = boardEl.getBoundingClientRect();
  pop.style.left = `${rect.left - boardRect.left + rect.width / 2}px`;
  pop.style.top = `${rect.top - boardRect.top}px`;
  boardEl.appendChild(pop);
  setTimeout(() => pop.remove(), 1400);
}

/** Shake the board once: the game's "no" for a word that cannot be placed. */
export function shakeBoard() {
  boardEl.classList.remove('shake');
  void boardEl.offsetWidth;
  boardEl.classList.add('shake');
}

export function setMessage(text, kind = '') {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = `message ${kind}`;
}

/** The one-line preview under the input: where the word would land. */
export function setPreview(text) {
  document.getElementById('preview').textContent = text;
}

export function setScore(score) {
  document.getElementById('score').textContent = String(score);
}

export function setWordsPlaced(n) {
  document.getElementById('words-count').textContent = String(n);
}

export function setBestWord(word, points) {
  document.getElementById('best-word').textContent = word ? `${word} · ${points}` : '—';
}

export function setFeatured(letter) {
  document.getElementById('featured-letter').textContent = letter.toUpperCase();
}

export function setTimer(seconds) {
  const el = document.getElementById('timer');
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  el.textContent = `${m}:${String(s).padStart(2, '0')}`;
  el.classList.toggle('urgent', seconds <= 10);
  document.getElementById('timer-bar').style.width = `${(seconds / 120) * 100}%`;
  document.getElementById('timer-bar').classList.toggle('urgent', seconds <= 10);
}

/** The list of words woven so far, newest first, with their points. */
export function renderPlacedList(placed) {
  const el = document.getElementById('placed-list');
  el.innerHTML = '';
  for (const p of placed.slice().reverse()) {
    const row = document.createElement('div');
    row.className = 'placed-row';
    const word = document.createElement('span');
    word.className = 'placed-word';
    word.textContent = p.word.toUpperCase();
    const pts = document.createElement('span');
    pts.className = 'placed-points';
    pts.textContent = `+${p.points}${p.doubled ? ' ×2' : ''}`;
    row.append(word, pts);
    el.appendChild(row);
  }
  if (placed.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'placed-empty';
    empty.textContent = 'No words yet — type one below.';
    el.appendChild(empty);
  }
}

export function setDirectionButton(dirPref) {
  const label = dirPref === 'auto' ? 'Direction: Auto' : dirPref === 'h' ? 'Direction: Across' : 'Direction: Down';
  document.getElementById('dir-btn').textContent = label;
}

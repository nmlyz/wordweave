// Wordweave: the round. A 120-second round of weaving words into a
// crossword: type a word, the game finds its best crossing, Enter places
// it. Words with the featured letter score double.
import {
  GRID_SIZE, ROUND_SECONDS, MIN_WORD, MAX_WORD, FEATURED_LETTERS,
} from './config.js';
import { mulberry32, pickFrom } from './random.js';
import { loadWords, isWord, allWords } from './words.js';
import { emptyBoard, findPlacements, placeWord, letterCount } from './board.js';
import * as render from './render.js';
import { playPlace, playError, playTick, playEnd } from './sound.js';
import {
  SHOT_SEED, SHOT_WORD_POOL, SHOT_PLAY_TARGET, SHOT_END_TARGET,
  SHOT_TYPED_CANDIDATES,
} from './shots.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || String(SHOT_SEED)) || SHOT_SEED;

const input = document.getElementById('word-input');
const boardEl = document.getElementById('board');

let board = emptyBoard();
let score = 0;
let placed = [];
let best = null;
let featured = 'E';
let timeLeft = ROUND_SECONDS;
let phase = 'howto'; // howto | playing | over
let dirPref = 'auto';
let anchor = null;
let timerId = null;
let paused = false;
let ghost = null;

function draw(fresh = null) {
  render.drawBoard(board, ghost, fresh, anchor);
}

function resetRound() {
  board = emptyBoard();
  score = 0;
  placed = [];
  best = null;
  timeLeft = ROUND_SECONDS;
  dirPref = 'auto';
  anchor = null;
  ghost = null;
  input.value = '';
  render.setScore(0);
  render.setWordsPlaced(0);
  render.setBestWord('', 0);
  render.renderPlacedList([]);
  render.setTimer(ROUND_SECONDS);
  render.setMessage('');
  render.setPreview('Type a word to see where it would land.');
  render.setDirectionButton(dirPref);
  draw();
}

function drawFeatured(rng) {
  featured = pickFrom(rng, FEATURED_LETTERS);
  render.setFeatured(featured);
}

function startRound() {
  stopTimer();
  resetRound();
  document.getElementById('overlay-end').classList.remove('docked');
  drawFeatured(mulberry32((Date.now() % 2147483647) >>> 0));
  document.getElementById('overlay-howto').hidden = true;
  document.getElementById('overlay-end').hidden = true;
  phase = 'playing';
  paused = false;
  timerId = setInterval(tick, 1000);
  input.focus();
  render.setMessage('First word goes across the middle — any word will do.', 'good');
}

function stopTimer() {
  if (timerId !== null) clearInterval(timerId);
  timerId = null;
}

function tick() {
  if (phase !== 'playing' || paused) return;
  timeLeft--;
  render.setTimer(timeLeft);
  if (timeLeft <= 10 && timeLeft > 0) playTick();
  if (timeLeft <= 0) endRound();
}

function endRound() {
  stopTimer();
  phase = 'over';
  playEnd();
  const longest = placed.reduce((a, p) => (p.word.length > a.word.length ? p : a), { word: '—', points: 0 });
  const stats = document.getElementById('end-stats');
  stats.innerHTML = '';
  const rows = [
    ['Final score', String(score)],
    ['Words woven', String(placed.length)],
    ['Longest word', `${longest.word.toUpperCase()} · ${longest.points}`],
    ['Best word', best ? `${best.word.toUpperCase()} · ${best.points}` : '—'],
    ['Featured letter', `${featured.toUpperCase()} (×2)`],
    ['Letters on the board', String(letterCount(board))],
  ];
  for (const [label, value] of rows) {
    const div = document.createElement('div');
    div.className = 'end-stat';
    const l = document.createElement('span');
    l.className = 'stat-label';
    l.textContent = label;
    const v = document.createElement('span');
    v.className = 'stat-value';
    v.textContent = value;
    div.append(l, v);
    stats.appendChild(div);
  }
  document.getElementById('overlay-end').hidden = false;
}

function currentWord() {
  return input.value.trim().toLowerCase();
}

/** The best placement for the word now typed, or null. */
function bestPlacement(word) {
  if (!word) return null;
  const list = findPlacements(word, board, dirPref, anchor);
  return list.length ? list[0] : null;
}

function placementPoints(word, placement) {
  const doubled = word.includes(featured.toLowerCase());
  return { points: placement.points * (doubled ? 2 : 1), doubled };
}

/** Refresh the ghost preview and the one-line preview under the input. */
function refreshPreview() {
  const word = currentWord();
  ghost = null;
  if (!word) {
    render.setPreview('Type a word to see where it would land.');
    draw();
    return;
  }
  if (word.length < MIN_WORD) {
    render.setPreview(`“${word.toUpperCase()}” — ${MIN_WORD} letters or more.`);
    draw();
    return;
  }
  if (!isWord(word)) {
    render.setPreview(`“${word.toUpperCase()}” is not in the word list — try another word.`);
    draw();
    return;
  }
  if (placed.some((p) => p.word === word)) {
    render.setPreview(`“${word.toUpperCase()}” is already woven — try a different word.`);
    draw();
    return;
  }
  const placement = bestPlacement(word);
  if (!placement) {
    const shares = [...word].some((ch) => board.flat().includes(ch));
    render.setPreview(shares
      ? `“${word.toUpperCase()}” doesn't fit anywhere — its letters clash with the board.`
      : `“${word.toUpperCase()}” must share a letter with a word on the board.`);
    draw();
    return;
  }
  const { points, doubled } = placementPoints(word, placement);
  const bits = [`${points} pts`, `crosses ${placement.crossings}`];
  if (placement.sideWords) bits.push(`+${placement.sideWords} side word${placement.sideWords > 1 ? 's' : ''}`);
  if (doubled) bits.push(`with ${featured} ×2`);
  render.setPreview(`“${word.toUpperCase()}” → ${bits.join(' · ')}.`);
  ghost = {
    cells: placementCells(word, placement),
  };
  draw();
}

function placementCells(word, placement) {
  const letters = word.split('');
  const dr = placement.dir === 'v' ? 1 : 0;
  const dc = placement.dir === 'h' ? 1 : 0;
  return letters.map((letter, i) => ({
    r: placement.r + dr * i, c: placement.c + dc * i, letter,
  }));
}

/** A hint: a word from the list that fits the board right now. */
function showHint() {
  if (phase !== 'playing') return;
  const pool = allWords().filter((w) => w.length >= MIN_WORD && w.length <= 8);
  const woven = new Set(placed.map((p) => p.word));
  for (let tries = 0; tries < 300; tries++) {
    const word = pool[Math.floor(Math.random() * pool.length)];
    if (woven.has(word)) continue;
    if (bestPlacement(word)) {
      input.value = word;
      refreshPreview();
      render.setMessage(`Hint: “${word.toUpperCase()}” fits — press Enter to weave it in.`, 'good');
      input.focus();
      return;
    }
  }
  render.setMessage('No hint right now — try a short word using a letter on the board.', 'error');
}

/** Place the typed word, silently (no sound, no message): for screenshots. */
function placeSilently(word) {
  if (placed.some((p) => p.word === word)) return false;
  const placement = bestPlacement(word);
  if (!placement) return false;
  const result = placeWord(board, word, placement);
  const { points, doubled } = placementPoints(word, placement);
  score += points;
  placed.push({ word, points, doubled });
  if (!best || points > best.points) best = { word, points };
  return true;
}

function tryPlace() {
  if (phase !== 'playing') return;
  const word = currentWord();
  if (!word) return;
  if (word.length < MIN_WORD) {
    render.setMessage(`“${word.toUpperCase()}” is too short — ${MIN_WORD} letters or more.`, 'error');
    render.shakeBoard();
    playError();
    return;
  }
  if (!isWord(word)) {
    render.setMessage(`“${word.toUpperCase()}” is not in the word list — try another word.`, 'error');
    render.shakeBoard();
    playError();
    return;
  }
  if (placed.some((p) => p.word === word)) {
    render.setMessage(`“${word.toUpperCase()}” is already on the board — weave a different word.`, 'error');
    render.shakeBoard();
    playError();
    return;
  }
  const placement = bestPlacement(word);
  if (!placement) {
    const shares = [...word].some((ch) => board.flat().includes(ch));
    render.setMessage(shares
      ? `“${word.toUpperCase()}” doesn't fit anywhere — its letters clash with the board.`
      : `“${word.toUpperCase()}” must share a letter with a word on the board.`, 'error');
    render.shakeBoard();
    playError();
    return;
  }
  const result = placeWord(board, word, placement);
  const { points, doubled } = placementPoints(word, placement);
  score += points;
  placed.push({ word, points, doubled });
  if (!best || points > best.points) best = { word, points };
  ghost = null;
  input.value = '';
  render.setScore(score);
  render.setWordsPlaced(placed.length);
  render.setBestWord(best.word.toUpperCase(), best.points);
  render.renderPlacedList(placed);
  const detail = [
    `${placement.crossings} crossing${placement.crossings > 1 ? 's' : ''}`,
    placement.sideWords ? `${placement.sideWords} side word${placement.sideWords > 1 ? 's' : ''}` : null,
    doubled ? `featured letter ${featured} ×2` : null,
  ].filter(Boolean).join(' · ');
  render.setMessage(`“${word.toUpperCase()}” woven in — +${points} pts (${detail}).`, 'good');
  playPlace();
  draw(result.cells.filter((c) => c.isNew));
  if (result.cells.length) {
    const first = result.cells.find((c) => c.isNew) ?? result.cells[0];
    render.floatPoints(first.r, first.c, `+${points}`);
  }
  refreshPreview();
  input.focus();
}

/** Drive the game into a screenshot state (?shot=start|play|end). */
function applyShot(name) {
  const rng = mulberry32(seed);
  resetRound();
  featured = 'E';
  render.setFeatured(featured);
  if (name === 'start') {
    phase = 'howto';
    document.getElementById('overlay-howto').hidden = false;
    render.setTimer(ROUND_SECONDS);
    draw();
    return;
  }
  const target = name === 'end' ? SHOT_END_TARGET : SHOT_PLAY_TARGET;
  let woven = 0;
  // Several passes: a word that cannot cross yet may fit once the board
  // has grown more letters.
  for (let pass = 0; pass < 3 && woven < target; pass++) {
    for (const w of SHOT_WORD_POOL) {
      if (woven >= target) break;
      if (placeSilently(w)) woven++;
    }
  }
  render.setScore(score);
  render.setWordsPlaced(placed.length);
  if (best) render.setBestWord(best.word.toUpperCase(), best.points);
  render.renderPlacedList(placed);
  draw();
  if (name === 'play') {
    phase = 'playing';
    timeLeft = 67;
    render.setTimer(timeLeft);
    for (const candidate of SHOT_TYPED_CANDIDATES) {
      if (placed.some((p) => p.word === candidate)) continue;
      if (isWord(candidate) && bestPlacement(candidate)) {
        input.value = candidate;
        break;
      }
    }
    render.setMessage('A crossing is waiting — press Enter to weave it in.', 'good');
    refreshPreview();
    input.focus();
    return;
  }
  // end
  phase = 'over';
  timeLeft = 0;
  render.setTimer(0);
  // Dock the card to the right for the screenshot, so the final woven
  // board stays visible beside the stats.
  document.getElementById('overlay-end').classList.add('docked');
  endRound();
}

function wireEvents() {
  render.buildBoard(boardEl);
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^a-zA-Z]/g, '').slice(0, MAX_WORD);
    refreshPreview();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') tryPlace();
    if (e.key === 'Escape') { input.value = ''; refreshPreview(); }
  });
  document.getElementById('place-btn').addEventListener('click', tryPlace);
  document.getElementById('hint-btn').addEventListener('click', showHint);
  document.getElementById('clear-btn').addEventListener('click', () => {
    input.value = '';
    refreshPreview();
    input.focus();
  });
  document.getElementById('dir-btn').addEventListener('click', () => {
    dirPref = dirPref === 'auto' ? 'h' : dirPref === 'h' ? 'v' : 'auto';
    render.setDirectionButton(dirPref);
    refreshPreview();
    input.focus();
  });
  boardEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    const r = Number(cell.dataset.r);
    const c = Number(cell.dataset.c);
    anchor = anchor && anchor.r === r && anchor.c === c ? null : { r, c };
    refreshPreview();
    input.focus();
  });
  document.getElementById('howto-btn').addEventListener('click', () => {
    if (phase === 'playing') paused = true;
    document.getElementById('overlay-howto').hidden = false;
  });
  document.getElementById('start-btn').addEventListener('click', () => {
    if (phase === 'playing') {
      paused = false;
      document.getElementById('overlay-howto').hidden = true;
      input.focus();
    } else {
      startRound();
    }
  });
  document.getElementById('new-btn').addEventListener('click', startRound);
  document.getElementById('again-btn').addEventListener('click', startRound);
}

async function init() {
  wireEvents();
  await loadWords();
  if (shot === 'start' || shot === 'play' || shot === 'end') {
    applyShot(shot);
  } else {
    resetRound();
    document.getElementById('overlay-howto').hidden = false;
  }
}

init();

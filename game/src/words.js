// Wordweave: the word list. The full list (2,959 common English words)
// lives in game/words.txt and is fetched over the same static server that
// serves the game; a small built-in list keeps the game working even if
// that fetch fails (for example when the page is opened from disk).
const FALLBACK_WORDS = [
  'weave', 'words', 'puzzle', 'cross', 'board', 'letter', 'game', 'play',
  'score', 'chain', 'tile', 'grid', 'brain', 'quick', 'thread', 'craft',
  'story', 'music', 'garden', 'planet', 'rocket', 'silver', 'golden',
  'happy', 'brave', 'cloud', 'dream', 'light', 'stone', 'river', 'ocean',
  'forest', 'candle', 'bridge', 'castle', 'dragon', 'wizard', 'pocket',
  'button', 'needle', 'mirror', 'window', 'summer', 'winter', 'spring',
  'autumn', 'monkey', 'tiger', 'eagle', 'shark', 'whale', 'snake', 'mouse',
  'horse', 'sheep', 'goat', 'wolf', 'bear', 'frog', 'duck', 'fox', 'ant',
  'bee', 'tree', 'word', 'love', 'time', 'book', 'star', 'moon', 'sun',
  'rain', 'snow', 'fire', 'wind', 'song', 'king', 'queen', 'road', 'home',
];

let wordSet = null;
let wordList = null;

/** Load words.txt; fall back to the built-in list when it cannot be read. */
export async function loadWords() {
  if (wordSet) return wordSet;
  try {
    const response = await fetch('words.txt');
    if (!response.ok) throw new Error('words.txt not found');
    const text = await response.text();
    wordList = text.split('\n').map((w) => w.trim()).filter(Boolean);
  } catch {
    wordList = FALLBACK_WORDS.slice();
  }
  wordSet = new Set(wordList);
  return wordSet;
}

/** True when the word is in the list (case-insensitive). */
export function isWord(word) {
  return !!wordSet && wordSet.has(word.toLowerCase());
}

/** All loaded words, for the featured-letter draw and suggestions. */
export function allWords() {
  return wordList ?? FALLBACK_WORDS;
}

/** A random word of the given length, or null when none matches. */
export function randomWordOfLength(rng, length) {
  const pool = allWords().filter((w) => w.length === length);
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)];
}

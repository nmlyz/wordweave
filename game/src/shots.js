// Wordweave: the scripted states for screenshots (?shot=start|play|end).
// The game is shown exactly as a player would reach it: words are placed
// through the same placement rules, greedily, in pool order, skipping any
// word that cannot be placed, until the target count is reached. A fixed
// seed keeps the states identical every time they are rendered.
export const SHOT_SEED = 7;

// How many words the mid-game and end-of-round screenshots weave.
export const SHOT_PLAY_TARGET = 12;
export const SHOT_END_TARGET = 18;

// A pool of everyday words to weave from, in order. Short, common words
// cross easily; the driver stops at the target, so the exact set is
// whatever fits the board first.
export const SHOT_WORD_POOL = [
  'weave', 'words', 'puzzle', 'cross', 'letter', 'garden', 'planet',
  'silver', 'bridge', 'castle', 'music', 'story', 'dream', 'light',
  'stone', 'river', 'forest', 'candle', 'window', 'summer', 'dragon',
  'wizard', 'pocket', 'button', 'needle', 'mirror', 'rocket', 'happy',
  'brave', 'cloud', 'ocean', 'meadow', 'ribbon', 'lantern', 'pirate',
  'captain', 'compass', 'treasure', 'knight', 'crown', 'jewel', 'anchor',
  'harbor', 'island', 'mermaid', 'phoenix', 'unicorn', 'rainbow',
  'moonlight', 'starlight', 'snowflake', 'seashell', 'feather', 'tapestry',
  'patchwork', 'riddle', 'maze', 'quest', 'spell', 'potion', 'thread',
  'craft', 'sun', 'fun', 'joy', 'sky', 'day', 'way', 'new', 'old', 'big',
  'red', 'top', 'cup', 'box', 'key', 'map', 'pen', 'car', 'bus', 'egg',
  'ice', 'jam', 'leg', 'net', 'owl', 'pig', 'rat', 'hen', 'fox', 'ant',
  'bee', 'oak', 'elm', 'ash', 'ivy', 'ink', 'gem', 'bow', 'cap', 'hat',
  'bag', 'bed', 'pie', 'tea', 'web', 'log', 'mud', 'hut', 'den', 'pit',
  'tan', 'fan', 'rug', 'mug', 'jug', 'lip', 'hip', 'rib', 'rod', 'sod',
  'pod', 'cod', 'fog', 'bog', 'jog', 'hog', 'cob', 'sob', 'rob', 'mob',
  'bib', 'fib', 'jib', 'kid', 'lid', 'hid', 'bid', 'did', 'rid', 'wit',
  'sit', 'hit', 'fit', 'kit', 'lit', 'bit', 'nit', 'fig', 'wig', 'dig',
  'rig', 'cog', 'hug', 'bug', 'tug', 'run', 'gun', 'bun', 'pun', 'nun',
  'pup', 'sup', 'hub', 'rub', 'tub', 'sub', 'gum', 'sum', 'hum', 'mum',
  'nut', 'cut', 'gut', 'put', 'but', 'rut', 'art', 'sea', 'web', 'sun',
];

// Candidate words typed into the input for the mid-game screenshot; the
// first one that has a legal placement on the woven board is shown, with
// its ghost preview.
export const SHOT_TYPED_CANDIDATES = [
  'lantern', 'rainbow', 'treasure', 'harbor', 'meadow', 'feather',
  'garden', 'planet', 'silver', 'bridge', 'castle', 'music', 'story',
  'dream', 'light', 'stone', 'river', 'forest', 'candle', 'window',
  'summer', 'dragon', 'wizard', 'pocket', 'button', 'needle', 'mirror',
  'rocket', 'happy', 'brave', 'cloud', 'ocean', 'ribbon', 'pirate',
  'captain', 'compass', 'knight', 'crown', 'jewel', 'anchor', 'island',
  'mermaid', 'phoenix', 'unicorn', 'tapestry', 'riddle', 'quest', 'spell',
  'potion', 'thread', 'craft',
];

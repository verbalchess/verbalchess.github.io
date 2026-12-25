// The Pawn Game of the kids' version (Fun Screen): pawns only, and no kings, so there is no check to
// explain. The first pawn across wins; when nobody can move it's a tie. (First Steps has its own,
// with kings: composables/pawnGame.js.)
// A position is a string of 64 (a1, b1 ... h8): w, p (Penny, a white pawn too), b, or a dot.
export const START = '.'.repeat(8) + 'wwwwpwww' + '.'.repeat(32) + 'bbbbbbbb' + '.'.repeat(8);
export const white = (c) => c == 'w' || c == 'p';
export function movesOf(pos, side) {
  const out = [], up = side == 'w' ? 8 : -8, home = side == 'w' ? 1 : 6;
  for (let i = 0; i < 64; i++) {
    const c = pos[i]; if (c == '.' || white(c) != (side == 'w')) continue;
    const f = i % 8, r = i >> 3, a = i + up; if (a < 0 || a > 63) continue;
    if (pos[a] == '.') { out.push([i, a]); if (r == home && pos[a + up] == '.') out.push([i, a + up]); }
    if (f > 0 && pos[a - 1] != '.' && white(pos[a - 1]) != white(c)) out.push([i, a - 1]);
    if (f < 7 && pos[a + 1] != '.' && white(pos[a + 1]) != white(c)) out.push([i, a + 1]);
  }
  return out;
}
export const play = (pos, [a, b]) => { const x = pos.split(''); x[b] = x[a]; x[a] = '.'; return x.join(''); };
export const across = (m) => m[1] > 55 || m[1] < 8;
const WORTH = [0, 0, 4, 12, 28, 60, 140];
function judge(pos, side) {
  let sum = 0;
  for (let i = 0; i < 64; i++) {
    const c = pos[i]; if (c == '.') continue;
    const w = white(c), f = i % 8, r = i >> 3, come = w ? r - 1 : 6 - r; let v = 100 + WORTH[come + 1 > 6 ? 6 : come + 1], free = true;
    for (let q = w ? r + 1 : r - 1; q > 0 && q < 7 && free; q += w ? 1 : -1) for (const g of [f - 1, f, f + 1]) if (g >= 0 && g < 8 && pos[q * 8 + g] != '.' && white(pos[q * 8 + g]) != w) free = false;
    if (free) v += 60 + 40 * come;
    sum += w ? v : -v;
  }
  return side == 'w' ? sum : -sum;
}
const flip = (side) => side == 'w' ? 'b' : 'w';
function look(pos, side, depth, alpha, beta) {
  const list = movesOf(pos, side);
  if (!list.length) return 0;
  if (list.some(across)) return 9000 + depth;
  if (!depth) return judge(pos, side);
  list.sort((x, y) => (pos[y[1]] != '.') - (pos[x[1]] != '.'));
  for (const m of list) { const v = -look(play(pos, m), flip(side), depth - 1, -beta, -alpha); if (v >= beta) return beta; if (v > alpha) alpha = v; }
  return alpha;
}
export const scored = (pos, side, depth) => movesOf(pos, side).map((m) => ({ m, v: across(m) ? 9999 : -look(play(pos, m), flip(side), depth, -99999, 99999) })).sort((x, y) => y.v - x.v);
// Snooze (0) often makes just any move, and seldom sees you about to win. Waddle (1) sees your answer,
// with slips. Gulp (2) looks one move further, with a slip now and then. Out of 100 games against a player
// who thinks one move ahead, they lose about 99, 89 and 66 (Henry: 3 was no fun)
export function choose(pos, side, level) {
  const list = movesOf(pos, side), any = (l) => l[Math.floor(Math.random() * l.length)], win = list.find(across);
  if (level == 0) { if (win && Math.random() < 0.5) return win; if (Math.random() < 0.8) return any(list); return scored(pos, side, Math.random() < 0.2 ? 1 : 0).map((x) => ({ m: x.m, v: x.v + Math.random() * 120 })).sort((x, y) => y.v - x.v)[0].m; }
  if (win) return win;
  if (level == 1) { if (Math.random() < 0.3) return any(list); return scored(pos, side, 1).map((x) => ({ m: x.m, v: x.v + Math.random() * 60 })).sort((x, y) => y.v - x.v)[0].m; }
  if (Math.random() < 0.1) return any(list); return scored(pos, side, 2).map((x) => ({ m: x.m, v: x.v + Math.random() * 20 })).sort((x, y) => y.v - x.v)[0].m;
}

// who to race, and what they say
export const RIVALS = [
  { kind: 'turtle', name: 'Snooze', about: 'Easy. He falls asleep a lot.',
    hi: 'Zzz... huh? Oh! You go first.', think: ['Zzz... my turn?', 'Yaaawn.', 'Hmm... Zzz...', 'Wait. Which way do I go?'], move: ['There. Nap time!', 'Your turn. Zzz...', 'Was that a good one?', 'I dreamed about that move.'],
    munch: 'Mmm! A snack in my sleep!', ouch: 'Hey! I was using that!', lose: 'You won? I must have been asleep!', win: 'I won? I can not believe it!' },
  { kind: 'duck', name: 'Waddle', about: 'Medium. She peeks before she steps.',
    hi: 'Quack! You go first.', think: ['Quack... let me see...', 'Waddle, waddle...', 'Hmm. Quack.'], move: ['Quack! Your turn.', 'Waddle this way!', 'Did you see that?'],
    munch: 'Quack! Yummy!', ouch: 'Quack! My pawn!', lose: 'Quack! You are fast!', win: 'Quack, quack! I got there!' },
  { kind: 'fish', name: 'Gulp', about: 'Hard. He grabs every snack.',
    hi: 'Glub. I am hungry. You go first.', think: ['Glub, glub...', 'I smell a snack...', 'Hmm. Glub.'], move: ['Your turn. Be careful!', 'Glub! Watch your snacks.', 'I am watching you.'],
    munch: 'GULP! Got one!', ouch: 'Glub! That was MY snack.', lose: 'You beat Gulp? Nobody beats Gulp!', win: 'Glub! I win. Try me again!' }];

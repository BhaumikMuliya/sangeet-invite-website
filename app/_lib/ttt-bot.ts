/**
 * Tic-tac-toe bot. "P" = guest (moves first), "B" = bot.
 * Difficulty: always takes a win, always blocks, otherwise plays the
 * minimax-best move MISTAKE_RATE of the time less often. Against careless play it wins
 * most games; a sharp guest can still beat it now and then.
 */
export type Cell = "P" | "B" | null;

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Chance the bot plays a merely "reasonable" move instead of the perfect one. */
export const MISTAKE_RATE = 0.15;

export function winner(b: Cell[]) {
  for (const l of LINES) {
    const [a, c, d] = l;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a] as "P" | "B", line: l };
  }
  if (b.every(Boolean)) return { who: "draw" as const, line: [] as number[] };
  return null;
}

function finishing(b: Cell[], who: "P" | "B") {
  for (const [a, c, d] of LINES) {
    const trio = [b[a], b[c], b[d]];
    if (trio.filter((x) => x === who).length === 2 && trio.includes(null)) return [a, c, d][trio.indexOf(null)];
  }
  return -1;
}

function minimax(b: Cell[], turn: "P" | "B", depth: number): number {
  const w = winner(b);
  if (w) return w.who === "B" ? 10 - depth : w.who === "P" ? depth - 10 : 0;
  let best = turn === "B" ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = turn;
    const s = minimax(b, turn === "B" ? "P" : "B", depth + 1);
    b[i] = null;
    best = turn === "B" ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}

export function botMove(b: Cell[], rand: () => number = Math.random) {
  const empty = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const win = finishing(b, "B");
  if (win >= 0) return win;
  const block = finishing(b, "P");
  if (block >= 0) return block;

  if (rand() < MISTAKE_RATE) {
    // a human-ish slip: prefer centre/corners, but not necessarily the best one
    const pool = empty.filter((i) => i !== 1 && i !== 3 && i !== 5 && i !== 7);
    const from = pool.length ? pool : empty;
    return from[Math.floor(rand() * from.length)];
  }

  let bestScore = -Infinity;
  let best: number[] = [];
  const work = [...b];
  for (const i of empty) {
    work[i] = "B";
    const s = minimax(work, "P", 1);
    work[i] = null;
    if (s > bestScore) {
      bestScore = s;
      best = [i];
    } else if (s === bestScore) best.push(i);
  }
  return best[Math.floor(rand() * best.length)];
}

/* Krampus's perfect play on small positions: a plain win/loss search with memory.
   A game module supplies key(state) and moves(state, player) -> [{move, next}].
   player is "L" (you) or "R" (Krampus). Whoever cannot move loses. */

export class Krampus {
  constructor(game, limit = 400000) {
    this.game = game;
    this.memo = new Map();
    this.limit = limit;
  }

  wins(state, player) {
    const k = player + this.game.key(state);
    const hit = this.memo.get(k);
    if (hit !== undefined) return hit;
    if (this.memo.size > this.limit) this.memo.clear();
    let r = false;
    const other = player === "L" ? "R" : "L";
    for (const { next } of this.game.moves(state, player)) {
      if (!this.wins(next, other)) { r = true; break; }
    }
    this.memo.set(k, r);
    return r;
  }

  /* who wins with each player to move: { you: bool, krampus: bool } (true = that starter wins) */
  outcome(state) {
    return { youFirst: this.wins(state, "L"), krampusFirst: this.wins(state, "R") };
  }

  /* Krampus's move: a winning one if he has it, otherwise the move that keeps the game longest. */
  choose(state) {
    const ms = this.game.moves(state, "R");
    if (!ms.length) return null;
    const good = ms.filter(({ next }) => !this.wins(next, "L"));
    if (good.length) return good[Math.floor(Math.random() * good.length)];
    // losing: pick a move with the most replies for you to get wrong
    let best = ms[0], bestScore = -1;
    for (const m of ms) {
      const replies = this.game.moves(m.next, "L");
      const winning = replies.filter(({ next }) => !this.wins(next, "R")).length;
      const score = replies.length ? 1 - winning / replies.length : 0;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    return best;
  }
}

/* Size guard: rough count of positions the search may need. */
export function tooBig(n, cap) { return n > cap; }

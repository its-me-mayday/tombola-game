const assert = require('node:assert');
const T = require('../docs/rules.js');

// Ogni serie di sei cartelle contiene i 90 numeri una volta sola, cinque per riga
for (let i = 0; i < 2000; i++) {
  const s = T.series(), all = s.flat(2).filter(Boolean);
  assert.equal(all.length, 90);
  assert.equal(new Set(all).size, 90);
  for (const card of s) {
    for (const row of card) assert.equal(row.filter(Boolean).length, 5);
    for (let j = 0; j < 9; j++) {
      const v = card.map(r => r[j]).filter(Boolean);
      assert(v.length >= 1);
      v.forEach((n, k) => {
        assert.equal(Math.min(8, Math.floor(n / 10)), j);
        if (k) assert(n > v[k - 1]);
      });
    }
  }
}
assert.equal(new Set(T.BOARD.flat(2)).size, 90);

// Il montepremi viene distribuito per intero
for (let i = 0; i < 2000; i++) {
  const G = T.newGame({ n: i % 13, board: i % 2 === 0, riv: 2 + (i % 4), bis: i % 3 === 0, price: 5 });
  // Chi tiene il cartellone non ha cartelle
  for (const p of G.pl) assert.equal(p.cards.length === 0, p.board || (p.id === 'tu' && G.cfg.n === 0));
  const pot = G.pot;
  let paid = 0;
  while (G.step < G.prz.length) {
    const w = T.winners(G);
    if (w.length) paid += T.award(G, w).win.reduce((a, x) => a + x.val, 0);
    else G.out.push(G.bag.pop());
  }
  assert.equal(paid, pot);
  assert.equal(G.pot, 0);
}
console.log('ok');

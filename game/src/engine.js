// Run engine: seeded RNG, branching map, turn-based combat with Debt.
import { CARDS, STARTER_DECK, cardById } from './data-cards.js';
import { ENEMIES, RELICS, EVENTS, enemyById } from './data-enemies.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const shuffle = (rng, a) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newRun(seed = 20261213) {
  const rng = makeRng(seed);
  const rows = [];
  const kinds = ['fight','fight','event','fight','rest','fight','elite','shop','fight','event','rest','boss'];
  for (let r = 0; r < kinds.length; r++) {
    const n = r === kinds.length - 1 ? 1 : 2 + ((rng() * 2) | 0);
    const row = [];
    for (let i = 0; i < n; i++) {
      let kind = kinds[r];
      if (r > 0 && r < kinds.length - 1 && rng() < 0.22) kind = ['fight','event','rest','shop'][(rng() * 4) | 0];
      row.push({ kind, row: r, col: i, done: false, x: 0, y: 0 });
    }
    rows.push(row);
  }
  return {
    rng, seed, screen: 'map', rows, atRow: -1,
    hp: 92, maxHp: 92, gold: 99, deck: [...STARTER_DECK], relics: [],
    combat: null, reward: null, event: null, log: ['The ledger opens. The sea collects.'],
    kills: 0, debtPaid: 0, turns: 0,
  };
}
export const hasRelic = (run, id) => run.relics.includes(id);
function say(run, text) { run.log.push(text); if (run.log.length > 7) run.log.shift(); }

export function startCombat(run, kind) {
  const depth = Math.max(0, run.atRow);
  let ids;
  if (kind === 'boss') ids = ['admiral'];
  else if (kind === 'elite') ids = [ENEMIES[7 + ((run.rng() * 4) | 0)].id];
  else {
    const pool = ENEMIES.slice(0, Math.min(4 + depth, 10));
    ids = [pool[(run.rng() * pool.length) | 0].id];
    if (depth >= 3 && run.rng() < 0.55) ids.push(pool[(run.rng() * pool.length) | 0].id);
  }
  const scale = 0.68 + depth * 0.04 + (kind === 'elite' ? 0.25 : 0);
  const enemies = ids.map(id => {
    const base = enemyById(id);
    return { ...base, maxHp: Math.round(base.hp * scale), hp: Math.round(base.hp * scale),
      block: 0, strength: 0, step: (run.rng() * base.pattern.length) | 0 };
  });
  run.combat = {
    kind, enemies, drawPile: shuffle(run.rng, [...run.deck]), hand: [], discard: [],
    energy: 3, block: hasRelic(run, 'compass') ? 6 : 0, debt: hasRelic(run, 'key') ? 2 : 0,
    turn: 1, freeNext: false, over: false,
  };
  if (hasRelic(run, 'lantern')) run.combat.energy += 1;
  if (hasRelic(run, 'key')) run.combat.energy += 1;
  drawCards(run, 5 + (hasRelic(run, 'quill') ? 1 : 0));
  run.screen = 'combat';
  say(run, enemies.map(e => e.name).join(' + ') + ' — read the intents!');
}
export function intentOf(e) {
  const [kind, v] = e.pattern[e.step % e.pattern.length];
  return { kind, value: kind === 'attack' ? v + e.strength : v };
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = shuffle(run.rng, c.discard); c.discard = []; }
    if (c.drawPile.length && c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function hurtEnemy(run, e, dmg) {
  const through = Math.max(0, dmg - e.block);
  e.block = Math.max(0, e.block - dmg);
  e.hp -= through;
  if (e.hp <= 0 && !e.dead) { e.dead = true; run.kills++; say(run, e.name + ' is settled — permanently.'); }
}
function hurtPlayer(run, dmg) {
  const c = run.combat;
  const through = Math.max(0, dmg - c.block);
  c.block = Math.max(0, c.block - dmg);
  run.hp -= through;
  if (through) say(run, 'You take ' + through + ' damage.');
}
function payDebt(run) {
  const c = run.combat, paid = c.debt;
  c.debt = 0; run.debtPaid += paid;
  if (hasRelic(run, 'bell') && paid >= 10) run.hp = Math.min(run.maxHp, run.hp + 5);
  return paid;
}
export function playCard(run, handIndex, targetIndex = 0) {
  const c = run.combat;
  if (!c || c.over) return false;
  const id = c.hand[handIndex], card = cardById(id);
  const cost = c.freeNext ? 0 : card.cost;
  if (cost > c.energy) { say(run, 'Not enough Energy for ' + card.name + '.'); return false; }
  c.energy -= cost; c.freeNext = false;
  c.hand.splice(handIndex, 1); c.discard.push(id);
  const alive = c.enemies.filter(e => !e.dead);
  const target = alive[Math.min(targetIndex, alive.length - 1)] || alive[0];
  const payBonus = hasRelic(run, 'pearl') ? 1 : 0;
  if (card.debt) c.debt = Math.max(0, c.debt + card.debt);
  if (card.doubleDebt) c.debt *= 2;
  if (card.clearDebt) payDebt(run);
  if (card.energy) c.energy += card.energy;
  if (card.block) c.block += card.block;
  if (card.blockPerDebt) c.block += c.debt * card.blockPerDebt;
  if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
  if (card.gold) run.gold += card.gold;
  if (card.freeNext) c.freeNext = true;
  if (card.dmg && target) for (let h = 0; h < (card.hits || 1); h++) hurtEnemy(run, target, card.dmg);
  if (card.dmgIfDebt && target && c.debt > 0) hurtEnemy(run, target, card.dmgIfDebt);
  if (card.dmgAll) for (const e of alive) hurtEnemy(run, e, card.dmgAll);
  if (card.payDmg && target) hurtEnemy(run, target, payDebt(run) * (card.payDmg + payBonus));
  if (card.payDmgAll) { const p = payDebt(run); for (const e of alive) hurtEnemy(run, e, p * (card.payDmgAll + payBonus)); }
  if (card.payBlock) c.block += payDebt(run) * card.payBlock;
  if (card.defaultBlast) { const p = payDebt(run); hurtPlayer(run, p); for (const e of alive) hurtEnemy(run, e, p * card.defaultBlast); }
  if (card.weaken && target) target.strength -= card.weaken;
  if (card.weakenAll) for (const e of alive) e.strength -= card.weakenAll;
  if (card.mutiny && alive.length > 1 && target) hurtEnemy(run, alive.find(e => e !== target), card.mutiny);
  if (card.draw) drawCards(run, card.draw);
  if (card.drawPerDebt) drawCards(run, Math.max(1, Math.floor(c.debt / card.drawPerDebt)));
  say(run, card.glyph + ' ' + card.name + ' played. Debt ' + c.debt + '.');
  checkCombatEnd(run);
  return true;
}
export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.dead) continue;
    const intent = intentOf(e); e.step++;
    if (intent.kind === 'attack') hurtPlayer(run, intent.value);
    else if (intent.kind === 'debt') { c.debt += intent.value; say(run, e.name + ' adds ' + intent.value + ' Debt to your ledger.'); }
    else if (intent.kind === 'block') e.block += intent.value;
    else if (intent.kind === 'buff') e.strength += intent.value;
    if (run.hp <= 0) break;
  }
  c.turn++; run.turns++;
  const interest = Math.max(0, Math.floor(c.debt / 3) - (hasRelic(run, 'anchor') ? 1 : 0));
  if (interest > 0) { say(run, 'Interest due: ' + interest + ' damage from ' + c.debt + ' Debt.'); hurtPlayer(run, interest); }
  c.block = 0; c.energy = 3;
  drawCards(run, 5);
  checkCombatEnd(run);
}
function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return;
  if (run.hp <= 0) { c.over = true; run.screen = 'defeat'; say(run, 'The ledger closes on you.'); return; }
  if (c.enemies.every(e => e.dead)) {
    c.over = true;
    run.hp = Math.min(run.maxHp, run.hp + 6 + (hasRelic(run, 'shell') ? 4 : 0));
    if (c.kind === 'boss') { run.screen = 'victory'; say(run, 'THE ADMIRAL IS PAID IN FULL.'); return; }
    const gold = Math.round((18 + run.rng() * 22 + (c.kind === 'elite' ? 30 : 0)) * (hasRelic(run, 'coin') ? 1.25 : 1));
    run.gold += gold;
    const pool = CARDS.filter(x => x.rarity !== 'starter');
    const picks = [];
    const n = hasRelic(run, 'map') ? 4 : 3;
    while (picks.length < n) { const x = pool[(run.rng() * pool.length) | 0]; if (!picks.includes(x.id)) picks.push(x.id); }
    run.reward = { gold, picks, relic: c.kind === 'elite' ? RELICS[(run.rng() * RELICS.length) | 0].id : null };
    run.screen = 'reward';
    say(run, 'Victory! +' + gold + ' Gold. Choose a card.');
  }
}
export function chooseReward(run, index) {
  if (run.reward && index >= 0) run.deck.push(run.reward.picks[index]);
  if (run.reward?.relic && !run.relics.includes(run.reward.relic)) run.relics.push(run.reward.relic);
  run.reward = null; run.combat = null; run.screen = 'map';
}
export function enterNode(run, node) {
  node.done = true; run.atRow = node.row;
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') startCombat(run, node.kind);
  else if (node.kind === 'rest') { run.screen = 'rest'; }
  else if (node.kind === 'shop') { run.screen = 'shop'; run.shop = shuffle(run.rng, CARDS.filter(c => c.rarity !== 'starter').map(c => c.id)).slice(0, 4); }
  else { run.event = EVENTS[(run.rng() * EVENTS.length) | 0]; run.screen = 'event'; }
}
export function resolveChoice(run, action) {
  if (action === 'heal') run.hp = Math.min(run.maxHp, run.hp + 14);
  else if (action === 'goldDebt') { run.gold += 60; run.deck.push('loan'); }
  else if (action === 'remove' && run.deck.length > 8) run.deck.splice((run.rng() * run.deck.length) | 0, 1);
  else if (action === 'buyRelic' && run.gold >= 40) { run.gold -= 40; const r = RELICS[(run.rng() * RELICS.length) | 0]; if (!run.relics.includes(r.id)) run.relics.push(r.id); }
  else if (action === 'bet' && run.gold >= 30) { run.gold += run.rng() < 0.45 ? 30 : -30; }
  else if (action === 'restHeal') run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
  else if (action === 'restUpgrade') run.maxHp += 6, run.hp += 6;
  run.event = null; run.screen = 'map';
}
export function buyCard(run, index) {
  const id = run.shop?.[index], price = 45 + index * 15;
  if (id && run.gold >= price) { run.gold -= price; run.deck.push(id); run.shop[index] = null; say(run, 'Bought ' + cardById(id).name + '.'); }
}

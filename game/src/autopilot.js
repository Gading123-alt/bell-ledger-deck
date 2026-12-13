// Cold-play autopilot: plays a whole run through the same public
// actions a mouse player uses. Used by ?auto=1 verification.
import { cardById } from './data-cards.js';
import { playCard, endTurn, chooseReward, enterNode, resolveChoice } from './engine.js';

function cardValue(run, id) {
  const c = cardById(id), combat = run.combat;
  let v = (c.dmg || 0) + (c.dmgAll || 0) * 1.6 + (c.block || 0) * 1.15 + (c.draw || 0) * 4
    + (c.energy || 0) * 5 + (c.heal || 0) - (c.debt || 0) * 1.5;
  if (c.payDmg || c.payDmgAll || c.payBlock) v += combat.debt * 2.2;
  if (combat.debt >= 9 && (c.payDmg || c.payDmgAll || c.payBlock || c.clearDebt)) v += 30;
  if (run.hp < 25 && c.block) v += 12;
  return v - c.cost * 2;
}
export function autopilotStep(run) {
  if (run.screen === 'map') {
    const row = run.rows[run.atRow + 1];
    if (!row) return false;
    const node = row.find(n => n.kind === 'rest' && run.hp < 34) || row[0];
    enterNode(run, node);
    return true;
  }
  if (run.screen === 'combat') {
    const c = run.combat;
    let best = -1, bestV = 0.5;
    c.hand.forEach((id, i) => {
      const card = cardById(id);
      if ((c.freeNext ? 0 : card.cost) <= c.energy) {
        const v = cardValue(run, id);
        if (v > bestV) { bestV = v; best = i; }
      }
    });
    if (best >= 0) {
      const alive = c.enemies.filter(e => !e.dead);
      const target = alive.indexOf(alive.reduce((a, b) => (a.hp < b.hp ? a : b)));
      return playCard(run, best, Math.max(0, target));
    }
    endTurn(run);
    return true;
  }
  if (run.screen === 'reward') {
    let best = 0, bestV = -1e9;
    run.reward.picks.forEach((id, i) => { const v = cardValue({ ...run, combat: { debt: 6 } }, id); if (v > bestV) { bestV = v; best = i; } });
    chooseReward(run, best);
    return true;
  }
  if (run.screen === 'rest') { resolveChoice(run, run.hp < run.maxHp * 0.75 ? 'restHeal' : 'restUpgrade'); return true; }
  if (run.screen === 'shop') { resolveChoice(run, 'leave'); return true; }
  if (run.screen === 'event') { resolveChoice(run, run.event.choices[0][1]); return true; }
  return false;
}
export function autopilotRun(run, maxSteps = 4000) {
  let steps = 0;
  while (steps < maxSteps && run.screen !== 'victory' && run.screen !== 'defeat') {
    if (!autopilotStep(run)) break;
    steps++;
  }
  return { screen: run.screen, hp: run.hp, kills: run.kills, debtPaid: run.debtPaid, steps, deck: run.deck.length };
}

// TIDELEDGER — a roguelike deckbuilder where borrowed power bills you.
// Click cards to play them, click an enemy to aim, End Turn when ready.
// ?auto=1 cold-plays a full run; ?shot=combat|map|reward|boss stages
// deterministic scenes for screenshots.
import { newRun, playCard, endTurn, chooseReward, enterNode, resolveChoice, buyCard, startCombat } from './engine.js';
import { render } from './render.js';
import { autopilotRun, autopilotStep } from './autopilot.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed')) || 20261213);
let regions = [], hover = -1, aimTarget = 0;

function stageShot(name) {
  if (name === 'combat' || name === 'boss') {
    run.atRow = name === 'boss' ? 11 : 5;
    run.relics = ['compass', 'pearl', 'lantern'];
    run.deck.push('kraken', 'bell', 'storm', 'shark', 'foreclose');
    startCombat(run, name === 'boss' ? 'boss' : 'elite');
    run.combat.debt = 8;
    run.combat.hand = ['kraken', 'bell', 'loan', 'foreclose', 'gale'];
    run.combat.energy = 4;
    run.hp = 54;
  } else if (name === 'reward') {
    run.atRow = 4;
    run.screen = 'reward';
    run.reward = { gold: 47, picks: ['kraken', 'bell', 'amnesty'], relic: 'pearl' };
  } else if (name === 'map') {
    run.atRow = 3;
    run.rows.forEach((row, r) => row.forEach(n => { n.done = r <= 3; }));
    run.relics = ['compass', 'coin'];
  }
}
if (params.get('shot')) stageShot(params.get('shot'));

function draw() {
  regions = render(ctx, run, hover);
  status.textContent = `Tideledger ${run.screen} hp ${run.hp} gold ${run.gold}`;
}
function canvasPoint(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width, y: (ev.clientY - r.top) * 800 / r.height };
}
canvas.addEventListener('mousemove', ev => {
  const p = canvasPoint(ev);
  const hit = regions.find(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  hover = hit && (hit.kind === 'card' || hit.kind === 'reward' || hit.kind === 'buy') ? hit.index : -1;
  draw();
});
canvas.addEventListener('click', ev => {
  const p = canvasPoint(ev);
  const hit = regions.find(r => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  if (!hit) return;
  if (hit.kind === 'enemy') { aimTarget = hit.index; sfx.card(); }
  else if (hit.kind === 'card') { if (playCard(run, hit.index, aimTarget)) { sfx.bell(); } }
  else if (hit.kind === 'endTurn') { endTurn(run); sfx.hit(); }
  else if (hit.kind === 'node') { enterNode(run, hit.node); sfx.coin(); }
  else if (hit.kind === 'reward') { chooseReward(run, hit.index); sfx.coin(); }
  else if (hit.kind === 'choice') { resolveChoice(run, hit.action); sfx.bell(); }
  else if (hit.kind === 'buy') { buyCard(run, hit.index); sfx.coin(); }
  else if (hit.kind === 'restart') { run = newRun((Math.random() * 1e9) | 0); }
  if (run.screen === 'victory') sfx.win();
  draw();
});
document.addEventListener('keydown', ev => {
  if (ev.key >= '1' && ev.key <= '9') { playCard(run, Number(ev.key) - 1, aimTarget); draw(); }
  if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (run.screen === 'combat') endTurn(run); draw(); }
});
draw();

if (params.get('auto') === '1') {
  const result = autopilotRun(run);
  window.__result = result;
  document.title = 'TIDELEDGER AUTO ' + JSON.stringify(result);
  status.textContent = 'AUTO ' + JSON.stringify(result);
  draw();
}
window.__tideledger = { get run() { return run; }, autopilotStep, draw };

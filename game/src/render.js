// Canvas renderer: painted sea, big readable cards, intent bubbles,
// branching map, reward/shop/event panels. Returns click regions.
import { cardById, RARITY_COLOR } from './data-cards.js';
import { RELICS, EVENTS } from './data-enemies.js';
import { intentOf, makeRng } from './engine.js';

export const W = 1280, H = 800;
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function text(x, s, a, b, size = 20, color = '#f4e9d4', align = 'left', font = 'Georgia') {
  x.fillStyle = color; x.font = `bold ${size}px ${font}, serif`; x.textAlign = align; x.fillText(s, a, b);
}
function wrap(x, s, a, b, w, size = 17, color = '#e8dcc2', lh = 22) {
  x.font = `${size}px Georgia, serif`; x.fillStyle = color; x.textAlign = 'left';
  let line = '', y = b;
  for (const word of s.split(' ')) {
    if (x.measureText(line + word).width > w && line) { x.fillText(line, a, y); line = ''; y += lh; }
    line += word + ' ';
  }
  if (line) x.fillText(line, a, y);
  return y;
}
export function paintSea(x, seed = 7, mood = 0) {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mood ? '#2a1230' : '#0d2f47'); g.addColorStop(0.45, mood ? '#571f3d' : '#11607c');
  g.addColorStop(0.72, '#0a3d55'); g.addColorStop(1, '#051a29');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const rng = makeRng(seed);
  // moon + halo
  const halo = x.createRadialGradient(1080, 110, 10, 1080, 110, 260);
  halo.addColorStop(0, 'rgba(255,236,180,0.85)'); halo.addColorStop(0.25, 'rgba(255,220,150,0.25)'); halo.addColorStop(1, 'rgba(255,220,150,0)');
  x.fillStyle = halo; x.fillRect(760, 0, 520, 420);
  x.fillStyle = '#ffeec2'; x.beginPath(); x.arc(1080, 110, 52, 0, 7); x.fill();
  x.fillStyle = 'rgba(210,180,120,0.5)';
  for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(1050 + rng() * 60, 80 + rng() * 60, 4 + rng() * 9, 0, 7); x.fill(); }
  // stars, spray, wave bands
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,240,${0.25 + rng() * 0.7})`; x.fillRect(rng() * W, rng() * 330, 2, 2); }
  for (let band = 0; band < 9; band++) {
    x.beginPath();
    const y0 = 330 + band * 54;
    for (let px = 0; px <= W; px += 16) x.lineTo(px, y0 + Math.sin(px / 90 + band * 1.7) * 13 + Math.sin(px / 31 + band) * 4);
    x.lineTo(W, H); x.lineTo(0, H); x.closePath();
    x.fillStyle = `rgba(${8 + band * 4},${58 + band * 7},${86 + band * 6},${0.34 + band * 0.055})`; x.fill();
    x.strokeStyle = `rgba(190,240,255,${0.16 + band * 0.035})`; x.lineWidth = 2; x.stroke();
  }
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(220,245,255,${rng() * 0.35})`;
    x.fillRect(rng() * W, 340 + rng() * 440, 2 + rng() * 5, 1.4);
  }
  // distant wreck + lighthouse silhouettes
  x.fillStyle = 'rgba(4,18,28,0.82)';
  x.beginPath(); x.moveTo(60, 360); x.lineTo(230, 360); x.lineTo(195, 392); x.lineTo(95, 392); x.closePath(); x.fill();
  x.fillRect(138, 268, 9, 96); x.beginPath(); x.moveTo(142, 268); x.lineTo(205, 330); x.lineTo(142, 330); x.closePath(); x.fill();
  x.fillRect(1186, 210, 26, 170); x.fillStyle = '#ffd98a'; x.fillRect(1190, 222, 18, 20);
  const beam = x.createLinearGradient(1199, 232, 760, 330);
  beam.addColorStop(0, 'rgba(255,220,140,0.34)'); beam.addColorStop(1, 'rgba(255,220,140,0)');
  x.fillStyle = beam; x.beginPath(); x.moveTo(1199, 224); x.lineTo(740, 300); x.lineTo(760, 372); x.lineTo(1199, 244); x.closePath(); x.fill();
}
function hud(x, run) {
  x.fillStyle = 'rgba(4,20,32,0.88)'; rr(x, 18, 14, 1244, 62, 16); x.fill();
  x.strokeStyle = '#c9a45c'; x.lineWidth = 2; x.stroke();
  text(x, '🔔 TIDELEDGER', 38, 56, 30, '#ffd98a');
  text(x, '“The sea collects.”', 330, 54, 19, '#bfe3f2');
  text(x, `❤ ${run.hp}/${run.maxHp}`, 650, 54, 24, '#ff9d9d');
  text(x, `🪙 ${run.gold}`, 810, 54, 24, '#ffd98a');
  text(x, `🂠 Deck ${run.deck.length}`, 930, 54, 22, '#e8dcc2');
  const relics = run.relics.map(id => RELICS.find(r => r.id === id)?.glyph || '').join(' ');
  text(x, relics || 'no relics yet', 1100, 54, 22, '#bfe3f2', 'center');
}
function drawCard(x, id, a, b, w, h, opts = {}) {
  const c = cardById(id);
  const g = x.createLinearGradient(a, b, a, b + h);
  g.addColorStop(0, `hsl(${c.hue} 55% 30%)`); g.addColorStop(0.55, `hsl(${c.hue} 62% 18%)`); g.addColorStop(1, '#0a1c2a');
  x.save();
  if (opts.tilt) { x.translate(a + w / 2, b + h); x.rotate(opts.tilt); x.translate(-a - w / 2, -b - h); }
  x.shadowColor = 'rgba(0,0,0,0.65)'; x.shadowBlur = 18; x.shadowOffsetY = 8;
  x.fillStyle = g; rr(x, a, b, w, h, 16); x.fill();
  x.shadowBlur = 0; x.shadowOffsetY = 0; x.shadowColor = 'transparent';
  x.strokeStyle = opts.playable === false ? '#5a6a72' : RARITY_COLOR[c.rarity]; x.lineWidth = opts.hover ? 5 : 3; x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.13)'; rr(x, a + 8, b + 44, w - 16, h * 0.34, 12); x.fill();
  text(x, c.glyph, a + w / 2, b + 44 + h * 0.27, h * 0.24, '#fff', 'center');
  let nameSize = Math.min(19, w / 8.6);
  x.font = `bold ${nameSize}px Georgia, serif`;
  while (x.measureText(c.name).width > w - 54 && nameSize > 11) { nameSize -= 1; x.font = `bold ${nameSize}px Georgia, serif`; }
  text(x, c.name, a + w / 2 + 14, b + 34, nameSize, '#ffeec2', 'center');
  // cost orb
  x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(a + 24, b + 24, 19, 0, 7); x.fill();
  x.strokeStyle = '#7a5510'; x.lineWidth = 3; x.stroke();
  text(x, String(c.cost), a + 24, b + 32, 24, '#3a2703', 'center');
  text(x, c.rarity.toUpperCase(), a + w / 2, b + h * 0.52, 13, RARITY_COLOR[c.rarity], 'center');
  wrap(x, c.text, a + 14, b + h * 0.62, w - 28, Math.max(14, w / 10), '#f4e9d4', 20);
  x.restore();
}
function drawEnemy(x, e, cx, cy, scale = 1) {
  const intent = intentOf(e);
  // intent bubble
  x.fillStyle = 'rgba(10,10,18,0.92)'; rr(x, cx - 92 * scale, cy - 178 * scale, 184 * scale, 52 * scale, 14); x.fill();
  x.strokeStyle = intent.kind === 'attack' ? '#ff7b6b' : intent.kind === 'debt' ? '#f2c14e' : '#7fd4a8'; x.lineWidth = 3; x.stroke();
  const label = { attack: '⚔ ATTACK ' + intent.value, debt: '🪙 +DEBT ' + intent.value, block: '🛡 BLOCK ' + intent.value, buff: '⬆ STRENGTH +' + intent.value }[intent.kind];
  text(x, label, cx, cy - 143 * scale, 21 * scale, '#ffeec2', 'center');
  // body glow + glyph creature
  const glow = x.createRadialGradient(cx, cy, 10, cx, cy, 150 * scale);
  glow.addColorStop(0, `hsla(${e.hue} 85% 65% / 0.55)`); glow.addColorStop(1, 'transparent');
  x.fillStyle = glow; x.fillRect(cx - 160 * scale, cy - 160 * scale, 320 * scale, 320 * scale);
  x.fillStyle = `hsl(${e.hue} 48% 26%)`;
  x.beginPath(); x.ellipse(cx, cy + 62 * scale, 104 * scale, 66 * scale, 0, 0, 7); x.fill();
  x.strokeStyle = `hsl(${e.hue} 80% 70%)`; x.lineWidth = 4; x.stroke();
  text(x, e.glyph, cx, cy + 58 * scale, 132 * scale, '#fff', 'center');
  text(x, e.name, cx, cy + 150 * scale, 24 * scale, '#ffeec2', 'center');
  // hp bar
  const w = 220 * scale;
  x.fillStyle = 'rgba(0,0,0,0.75)'; rr(x, cx - w / 2, cy + 162 * scale, w, 26 * scale, 8); x.fill();
  x.fillStyle = e.hp / e.maxHp > 0.35 ? '#e5484d' : '#ff8a3d';
  rr(x, cx - w / 2 + 3, cy + 165 * scale, (w - 6) * Math.max(0, e.hp / e.maxHp), 20 * scale, 6); x.fill();
  text(x, `${Math.max(0, e.hp)} / ${e.maxHp}` + (e.block ? `  🛡${e.block}` : '') + (e.strength ? `  ⬆${e.strength}` : ''),
    cx, cy + 181 * scale, 18 * scale, '#fff', 'center');
}
export function render(x, run, hover = -1) {
  const regions = [];
  paintSea(x, run.seed % 997, run.combat?.kind === 'boss' ? 1 : 0);
  hud(x, run);
  if (run.screen === 'combat' && run.combat) {
    const c = run.combat;
    const alive = c.enemies;
    alive.forEach((e, i) => {
      const cx = alive.length === 1 ? 860 : 650 + i * 420;
      drawEnemy(x, e, cx, e.boss ? 282 : 298, e.boss ? 1.12 : 0.96);
      regions.push({ kind: 'enemy', index: i, x: cx - 130, y: 150, w: 260, h: 330 });
    });
    // hero panel
    x.fillStyle = 'rgba(6,26,40,0.92)'; rr(x, 36, 150, 300, 330, 20); x.fill();
    x.strokeStyle = '#c9a45c'; x.lineWidth = 3; x.stroke();
    text(x, '🧭', 186, 300, 120, '#fff', 'center');
    text(x, 'THE LEDGER KEEPER', 186, 356, 23, '#ffeec2', 'center');
    text(x, `❤ ${run.hp}/${run.maxHp}   🛡 Block ${c.block}`, 186, 396, 24, '#ff9d9d', 'center');
    text(x, `⚡ Energy ${c.energy}/3`, 186, 434, 27, '#ffd98a', 'center');
    x.fillStyle = c.debt >= 9 ? 'rgba(120,20,20,0.92)' : 'rgba(90,64,8,0.92)';
    rr(x, 66, 448, 240, 24 + 22, 12); x.fill();
    text(x, `🪙 DEBT ${c.debt} · interest ${Math.floor(c.debt / 3)}`, 186, 479, 20, '#ffeec2', 'center');
    // piles + log
    text(x, `🂠 Draw ${c.drawPile.length} · Discard ${c.discard.length} · Turn ${c.turn}`, 860, 112, 20, '#bfe3f2', 'center');
    x.fillStyle = 'rgba(4,18,28,0.82)'; rr(x, 380, 500, 520, 34, 12); x.fill();
    text(x, run.log[run.log.length - 1] || '', 640, 523, 18, '#f4e9d4', 'center');
    // hand
    const n = c.hand.length, cw = 164, ch = 238;
    c.hand.forEach((id, i) => {
      const a = 640 - (n * (cw + 6)) / 2 + i * (cw + 6), b = 548 + (i === hover ? -26 : 0);
      const card = cardById(id);
      drawCard(x, id, a, b, cw, ch, { tilt: (i - (n - 1) / 2) * 0.018, hover: i === hover, playable: card.cost <= c.energy || c.freeNext });
      regions.push({ kind: 'card', index: i, x: a, y: b, w: cw, h: ch });
    });
    // end turn
    x.fillStyle = '#b7791f'; rr(x, 1086, 600, 164, 76, 18); x.fill();
    x.strokeStyle = '#ffeec2'; x.lineWidth = 3; x.stroke();
    text(x, 'END TURN', 1168, 638, 25, '#fff7dd', 'center');
    text(x, 'interest comes due', 1168, 664, 15, '#ffe9b0', 'center');
    regions.push({ kind: 'endTurn', x: 1086, y: 600, w: 164, h: 76 });
  } else if (run.screen === 'map') {
    text(x, 'CHOOSE YOUR NEXT HARBOR', 640, 128, 38, '#ffeec2', 'center');
    text(x, '⚔ fight   👑 elite/boss   ❓ event   🏕 rest   🛒 shop — the Admiral waits at the top', 640, 162, 20, '#bfe3f2', 'center');
    const icons = { fight: '⚔', elite: '👑', boss: '👑', event: '❓', rest: '🏕', shop: '🛒' };
    run.rows.forEach((row, r) => {
      const y = 720 - r * 46;
      row.forEach((node, i) => {
        node.x = 640 + (i - (row.length - 1) / 2) * 250; node.y = y;
      });
    });
    x.strokeStyle = 'rgba(255,238,194,0.4)'; x.lineWidth = 3; x.setLineDash([8, 8]);
    run.rows.forEach((row, r) => {
      if (!r) return;
      for (const node of row) for (const prev of run.rows[r - 1]) {
        x.beginPath(); x.moveTo(prev.x, prev.y); x.lineTo(node.x, node.y); x.stroke();
      }
    });
    x.setLineDash([]);
    run.rows.forEach((row, r) => row.forEach(node => {
      const open = r === run.atRow + 1;
      x.fillStyle = node.done ? '#274b3a' : open ? '#b7791f' : 'rgba(10,34,50,0.92)';
      x.beginPath(); x.arc(node.x, node.y, node.kind === 'boss' ? 30 : 23, 0, 7); x.fill();
      x.strokeStyle = open ? '#ffeec2' : '#7fa6b8'; x.lineWidth = open ? 4 : 2; x.stroke();
      text(x, icons[node.kind], node.x, node.y + 8, 24, '#fff', 'center');
      if (open) regions.push({ kind: 'node', node, x: node.x - 34, y: node.y - 34, w: 68, h: 68 });
    }));
    text(x, run.log[run.log.length - 1] || '', 640, 782, 20, '#f4e9d4', 'center');
  } else if (run.screen === 'reward' && run.reward) {
    text(x, 'VICTORY — CHOOSE A CARD', 640, 150, 44, '#ffd98a', 'center');
    text(x, `+${run.reward.gold} Gold` + (run.reward.relic ? '  ·  Relic: ' + RELICS.find(r => r.id === run.reward.relic).name : ''), 640, 192, 24, '#bfe3f2', 'center');
    run.reward.picks.forEach((id, i) => {
      const a = 640 - run.reward.picks.length * 115 + i * 230;
      drawCard(x, id, a, 240, 205, 300, { hover: i === hover });
      regions.push({ kind: 'reward', index: i, x: a, y: 240, w: 205, h: 300 });
    });
    x.fillStyle = 'rgba(10,34,50,0.92)'; rr(x, 540, 600, 200, 58, 14); x.fill();
    text(x, 'SKIP', 640, 638, 24, '#e8dcc2', 'center');
    regions.push({ kind: 'reward', index: -1, x: 540, y: 600, w: 200, h: 58 });
  } else if (run.screen === 'shop' || run.screen === 'rest' || run.screen === 'event') {
    const ev = run.screen === 'event' ? run.event : null;
    const title = ev ? ev.title : run.screen === 'shop' ? '🛒 THE FLOATING MARKET' : '🏕 REST AT LOW TIDE';
    text(x, title, 640, 150, 42, '#ffeec2', 'center');
    if (ev) { text(x, ev.glyph, 640, 300, 130, '#fff', 'center'); text(x, ev.body, 640, 360, 24, '#e8dcc2', 'center'); }
    if (run.screen === 'shop') {
      (run.shop || []).forEach((id, i) => {
        if (!id) return;
        const a = 150 + i * 260;
        drawCard(x, id, a, 220, 205, 300, { hover: i === hover });
        text(x, `🪙 ${45 + i * 15}`, a + 102, 566, 26, '#ffd98a', 'center');
        regions.push({ kind: 'buy', index: i, x: a, y: 220, w: 205, h: 330 });
      });
    }
    const choices = ev ? ev.choices : run.screen === 'rest'
      ? [['Heal 30% of max HP', 'restHeal'], ['+6 Max HP (train with the tide)', 'restUpgrade']]
      : [['Leave the market', 'leave']];
    choices.forEach(([label, action], i) => {
      const y = 440 + i * 78;
      x.fillStyle = 'rgba(10,34,50,0.94)'; rr(x, 390, y, 500, 62, 16); x.fill();
      x.strokeStyle = '#c9a45c'; x.lineWidth = 2; x.stroke();
      text(x, label, 640, y + 40, 23, '#ffeec2', 'center');
      regions.push({ kind: 'choice', action, x: 390, y, w: 500, h: 62 });
    });
  } else {
    const win = run.screen === 'victory';
    text(x, win ? '👑 PAID IN FULL' : '🌊 THE SEA COLLECTED', 640, 300, 58, win ? '#ffd98a' : '#ff9d9d', 'center');
    text(x, win ? 'The Admiral of Debts stamps your ledger: SETTLED.' : 'Your ledger sinks. The tide keeps the change.', 640, 356, 26, '#e8dcc2', 'center');
    text(x, `Kills ${run.kills} · Debt paid ${run.debtPaid} · Turns ${run.turns} · Gold ${run.gold} · Deck ${run.deck.length}`, 640, 420, 26, '#bfe3f2', 'center');
    x.fillStyle = '#b7791f'; rr(x, 520, 480, 240, 70, 18); x.fill();
    text(x, 'NEW RUN', 640, 525, 28, '#fff7dd', 'center');
    regions.push({ kind: 'restart', x: 520, y: 480, w: 240, h: 70 });
  }
  return regions;
}

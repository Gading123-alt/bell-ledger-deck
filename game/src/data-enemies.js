// Enemy catalogue: intent patterns the player can read before the hit.
// Debtors collect: several enemies add Debt instead of dealing damage,
// which makes the ledger itself a second health bar to manage.
export const ENEMIES = [
  { id:'crab', name:'Tax Crab', glyph:'🦀', hue:12, hp:34, pattern:[['attack',7],['debt',2],['attack',9],['block',8]] },
  { id:'gull', name:'Audit Gull', glyph:'🕊', hue:200, hp:28, pattern:[['attack',6],['attack',6],['debt',3]] },
  { id:'eel', name:'Interest Eel', glyph:'🐍', hue:150, hp:40, pattern:[['debt',3],['attack',8],['buff',2],['attack',10]] },
  { id:'urchin', name:'Spike Urchin', glyph:'🦔', hue:280, hp:30, pattern:[['block',10],['attack',8],['attack',8]] },
  { id:'squid', name:'Ink Collector', glyph:'🦑', hue:265, hp:46, pattern:[['attack',9],['debt',4],['attack',12]] },
  { id:'turtle', name:'Vault Turtle', glyph:'🐢', hue:120, hp:58, pattern:[['block',14],['attack',10],['debt',2],['attack',13]] },
  { id:'shark', name:'Repo Shark', glyph:'🦈', hue:205, hp:52, pattern:[['attack',11],['attack',7],['buff',3],['attack',14]] },
  { id:'ghost', name:'Drowned Clerk', glyph:'👻', hue:190, hp:44, pattern:[['debt',5],['attack',9],['debt',3],['attack',12]] },
  { id:'octopus', name:'Eight-Handed Auditor', glyph:'🐙', hue:300, hp:64, pattern:[['attack',8],['debt',4],['attack',8],['block',12]] },
  { id:'whale', name:'Collateral Whale', glyph:'🐋', hue:215, hp:78, pattern:[['attack',13],['block',16],['debt',5],['attack',16]] },
  { id:'siren', name:'Siren of Terms', glyph:'🧜', hue:320, hp:56, pattern:[['debt',6],['attack',10],['buff',2],['attack',13]] },
  { id:'admiral', name:'THE ADMIRAL OF DEBTS', glyph:'👑', hue:45, hp:150, boss:true,
    pattern:[['debt',6],['attack',14],['block',20],['attack',18],['buff',3],['attack',22]] },
];
export const enemyById = id => ENEMIES.find(e => e.id === id);
export const RELICS = [
  { id:'compass', name:'Brass Compass', glyph:'🧭', text:'Start each fight with 6 Block.' },
  { id:'quill', name:'Golden Quill', glyph:'🪶', text:'Draw 1 extra card on turn 1.' },
  { id:'anchor', name:'Pocket Anchor', glyph:'⚓', text:'Interest is reduced by 1 (min 0).' },
  { id:'pearl', name:'Black Pearl', glyph:'⚫', text:'Pay cards deal +1 damage per Debt.' },
  { id:'lantern', name:'Storm Lantern', glyph:'🏮', text:'+1 Energy on the first turn of each fight.' },
  { id:'map', name:'Tide Map', glyph:'🗺', text:'See one extra reward card.' },
  { id:'coin', name:'Lucky Doubloon', glyph:'🪙', text:'Gain 25% more Gold.' },
  { id:'shell', name:'Echo Shell', glyph:'🐚', text:'Heal 4 after every fight.' },
  { id:'key', name:'Vault Key', glyph:'🗝', text:'Start each fight with 2 Debt and 1 Energy.' },
  { id:'bell', name:'Hand Bell', glyph:'🔔', text:'Ringing: every 10 Debt paid heals 5.' },
];
export const EVENTS = [
  { id:'wreck', title:'The Wreck of the Interest', glyph:'🚢',
    body:'A hull full of ledgers. The tide offers three bargains.',
    choices:[['Take 60 Gold, add a Debt card', 'goldDebt'], ['Heal 14', 'heal'], ['Remove a card from your deck', 'remove']] },
  { id:'shrine', title:'Shrine of the Settled', glyph:'⛩',
    body:'Every name carved here is paid in full.',
    choices:[['Pay 40 Gold: gain a relic', 'buyRelic'], ['Pray: heal 10', 'heal'], ['Leave', 'leave']] },
  { id:'gambler', title:'The Gambler Eel', glyph:'🎲',
    body:'Double or nothing, sailor. The eel always smiles.',
    choices:[['Bet 30 Gold', 'bet'], ['Walk away', 'leave']] },
];

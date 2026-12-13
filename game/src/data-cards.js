// Card catalogue: every card names its cost, rarity, art glyph and effect.
// Debt is the core resource: borrow power now, pay interest each turn,
// or convert the whole ledger into damage and block with Pay cards.
export const CARDS = [
  { id:'strike', name:'Harpoon Strike', cost:1, rarity:'starter', glyph:'⚓', hue:205, text:'Deal 7 damage.', dmg:7 },
  { id:'guard', name:'Barnacle Guard', cost:1, rarity:'starter', glyph:'🐚', hue:160, text:'Gain 6 Block.', block:6 },
  { id:'loan', name:'Take the Loan', cost:0, rarity:'starter', glyph:'🪙', hue:45, text:'Gain 1 Energy. Add 3 Debt.', energy:1, debt:3 },
  { id:'pay', name:'Settle Accounts', cost:1, rarity:'starter', glyph:'🔔', hue:35, text:'Pay all Debt: deal 2 damage per Debt paid.', payDmg:2 },
  { id:'gale', name:'Gale Slash', cost:1, rarity:'common', glyph:'🌊', hue:190, text:'Deal 5 damage to ALL enemies.', dmgAll:5 },
  { id:'reef', name:'Reef Wall', cost:2, rarity:'common', glyph:'🪸', hue:330, text:'Gain 13 Block.', block:13 },
  { id:'ink', name:'Ink Veil', cost:1, rarity:'common', glyph:'🦑', hue:270, text:'Gain 5 Block. Draw 1 card.', block:5, draw:1 },
  { id:'current', name:'Riding Current', cost:0, rarity:'common', glyph:'🌀', hue:180, text:'Draw 2 cards. Add 1 Debt.', draw:2, debt:1 },
  { id:'interest', name:'Compound Interest', cost:1, rarity:'uncommon', glyph:'📈', hue:50, text:'Double your Debt. Gain 2 Energy.', doubleDebt:true, energy:2 },
  { id:'foreclose', name:'Foreclosure', cost:2, rarity:'uncommon', glyph:'🏚', hue:20, text:'Pay all Debt: deal 3 damage per Debt to ALL.', payDmgAll:3 },
  { id:'siren', name:'Siren Clause', cost:1, rarity:'uncommon', glyph:'🧜', hue:300, text:'Enemy loses 4 Strength this fight.', weaken:4 },
  { id:'anchor', name:'Drop Anchor', cost:2, rarity:'uncommon', glyph:'⚓', hue:220, text:'Deal 14 damage. Gain 6 Block.', dmg:14, block:6 },
  { id:'tithe', name:'Tithe of Salt', cost:1, rarity:'common', glyph:'🧂', hue:90, text:'Heal 4. Add 2 Debt.', heal:4, debt:2 },
  { id:'ledger', name:'Open Ledger', cost:1, rarity:'uncommon', glyph:'📖', hue:40, text:'Draw 1 card per 3 Debt (min 1).', drawPerDebt:3 },
  { id:'storm', name:'Storm Collateral', cost:3, rarity:'rare', glyph:'⛈', hue:250, text:'Deal 11 damage to ALL. Add 4 Debt.', dmgAll:11, debt:4 },
  { id:'bell', name:'Ring the Bell', cost:2, rarity:'rare', glyph:'🔔', hue:45, text:'Pay all Debt: gain 2 Block per Debt, draw 2.', payBlock:2, draw:2 },
  { id:'shark', name:'Loan Shark', cost:2, rarity:'rare', glyph:'🦈', hue:200, text:'Deal 9 damage. If you have Debt, deal 9 more.', dmg:9, dmgIfDebt:9 },
  { id:'pearl', name:'Pearl Reserve', cost:0, rarity:'common', glyph:'🦪', hue:320, text:'Gain 4 Block. Remove 2 Debt.', block:4, debt:-2 },
  { id:'kraken', name:'Kraken Signature', cost:3, rarity:'rare', glyph:'🐙', hue:280, text:'Deal 24 damage. Add 6 Debt.', dmg:24, debt:6 },
  { id:'ebb', name:'Ebb and Flow', cost:1, rarity:'common', glyph:'🌙', hue:230, text:'Gain 3 Block. Next card costs 0.', block:3, freeNext:true },
  { id:'harbor', name:'Safe Harbor', cost:2, rarity:'uncommon', glyph:'🏝', hue:140, text:'Gain 10 Block. Heal 3.', block:10, heal:3 },
  { id:'mutiny', name:'Mutiny Clause', cost:1, rarity:'uncommon', glyph:'🏴', hue:0, text:'Deal 6 damage. Enemy attacks its ally for 6.', dmg:6, mutiny:6 },
  { id:'ballast', name:'Iron Ballast', cost:1, rarity:'common', glyph:'🧲', hue:210, text:'Gain Block equal to your Debt + 4.', blockPerDebt:1, block:4 },
  { id:'windfall', name:'Windfall', cost:0, rarity:'uncommon', glyph:'💨', hue:170, text:'Gain 1 Energy. Draw 1. Add 2 Debt.', energy:1, draw:1, debt:2 },
  { id:'undertow', name:'Undertow', cost:2, rarity:'uncommon', glyph:'🌊', hue:195, text:'Deal 8 to ALL. Enemies lose 2 Strength.', dmgAll:8, weakenAll:2 },
  { id:'amnesty', name:'Debt Amnesty', cost:2, rarity:'rare', glyph:'🕊', hue:60, text:'Remove ALL Debt. Heal 6.', clearDebt:true, heal:6 },
  { id:'vault', name:'Sunken Vault', cost:1, rarity:'rare', glyph:'🗝', hue:45, text:'Gain 30 Gold. Add 3 Debt.', gold:30, debt:3 },
  { id:'riptide', name:'Riptide Combo', cost:1, rarity:'common', glyph:'🌀', hue:185, text:'Deal 4 damage twice.', dmg:4, hits:2 },
  { id:'lighthouse', name:'Lighthouse Oath', cost:2, rarity:'uncommon', glyph:'🗼', hue:55, text:'Gain 8 Block. Draw 2 cards.', block:8, draw:2 },
  { id:'default', name:'Strategic Default', cost:0, rarity:'rare', glyph:'💥', hue:10, text:'Take damage equal to Debt. Deal triple to ALL.', defaultBlast:3 },
];
export const cardById = id => CARDS.find(c => c.id === id);
export const STARTER_DECK = ['strike','strike','strike','strike','guard','guard','guard','loan','loan','pay','pay','gale'];
export const RARITY_COLOR = { starter:'#9db8c8', common:'#7fd4a8', uncommon:'#6db3f2', rare:'#f2c14e' };

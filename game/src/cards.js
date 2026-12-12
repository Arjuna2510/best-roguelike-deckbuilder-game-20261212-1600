// cards.js — every card, relic, potion and foe of the Drowned Stair.
// Cards are data: battle.js reads the effect fields (dmg, block, burn…)
// and applies them, so a new card is one line here, never new logic.
// `up` is the upgraded version's effect patch, applied over the base.

const C = (id, name, cost, type, rarity, target, text, fx, up, upText, glyph) =>
  ({ id, name, cost, type, rarity, target, text, fx, up: up || {}, upText: upText || text, glyph });

export const CARDS = [
  // ---- starter deck ----
  C('spark', 'Lantern Spark', 1, 'attack', 'starter', 'enemy', 'Deal 6 damage.', { dmg: 6 }, { dmg: 9 }, 'Deal 9 damage.', '✦'),
  C('ward', 'Tide Ward', 1, 'skill', 'starter', 'self', 'Gain 5 Block.', { block: 5 }, { block: 8 }, 'Gain 8 Block.', '◈'),
  C('kindle', 'Kindle', 0, 'skill', 'starter', 'self', 'Draw 1 card. Exhaust.', { draw: 1, exhaust: 1 }, { draw: 2 }, 'Draw 2 cards. Exhaust.', '♨'),
  // ---- common attacks ----
  C('harpoon', 'Rust Harpoon', 1, 'attack', 'common', 'enemy', 'Deal 8 damage.', { dmg: 8 }, { dmg: 11 }, 'Deal 11 damage.', '†'),
  C('doublewake', 'Double Wake', 1, 'attack', 'common', 'enemy', 'Deal 4 damage twice.', { dmg: 4, hits: 2 }, { dmg: 6 }, 'Deal 6 damage twice.', '≈'),
  C('embertoss', 'Ember Toss', 1, 'attack', 'common', 'enemy', 'Deal 5 damage. Apply 2 Burn.', { dmg: 5, burn: 2 }, { dmg: 7, burn: 3 }, 'Deal 7 damage. Apply 3 Burn.', '♨'),
  C('netcast', 'Net Cast', 1, 'attack', 'common', 'enemy', 'Deal 4 damage. Apply 1 Weak.', { dmg: 4, weak: 1 }, { dmg: 6, weak: 2 }, 'Deal 6 damage. Apply 2 Weak.', '⌗'),
  C('gulldive', 'Gull Dive', 0, 'attack', 'common', 'enemy', 'Deal 3 damage. Draw 1 card.', { dmg: 3, draw: 1 }, { dmg: 5 }, 'Deal 5 damage. Draw 1 card.', '⌒'),
  C('breakwater', 'Breakwater Blow', 2, 'attack', 'common', 'enemy', 'Deal 13 damage.', { dmg: 13 }, { dmg: 17 }, 'Deal 17 damage.', '▲'),
  C('saltsting', 'Salt Sting', 1, 'attack', 'common', 'enemy', 'Deal 6 damage. Apply 1 Vulnerable.', { dmg: 6, vuln: 1 }, { dmg: 8, vuln: 2 }, 'Deal 8 damage. Apply 2 Vulnerable.', '✧'),
  C('oarswing', 'Oar Swing', 1, 'attack', 'common', 'all', 'Deal 5 damage to ALL foes.', { dmg: 5 }, { dmg: 7 }, 'Deal 7 damage to ALL foes.', '—'),
  // ---- common skills ----
  C('oilskin', 'Oilskin Coat', 1, 'skill', 'common', 'self', 'Gain 8 Block.', { block: 8 }, { block: 11 }, 'Gain 11 Block.', '⬢'),
  C('trimwick', 'Trim the Wick', 1, 'skill', 'common', 'self', 'Gain 5 Block. Draw 1 card.', { block: 5, draw: 1 }, { block: 7, draw: 2 }, 'Gain 7 Block. Draw 2 cards.', '✂'),
  C('deepbreath', 'Deep Breath', 0, 'skill', 'common', 'self', 'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: 1 }, { energy: 2 }, 'Gain 2 Energy. Exhaust.', '○'),
  C('buoybell', 'Buoy Bell', 1, 'skill', 'common', 'all', 'Apply 1 Weak to ALL foes.', { weak: 1 }, { weak: 2 }, 'Apply 2 Weak to ALL foes.', '♪'),
  C('lanternveil', 'Lantern Veil', 2, 'skill', 'common', 'self', 'Gain 13 Block.', { block: 13 }, { block: 17 }, 'Gain 17 Block.', '◐'),
  C('secondwind', 'Second Wind', 1, 'skill', 'common', 'self', 'Heal 4 HP. Exhaust.', { heal: 4, exhaust: 1 }, { heal: 7 }, 'Heal 7 HP. Exhaust.', '✚'),
  C('chartcourse', 'Chart a Course', 1, 'skill', 'common', 'self', 'Draw 2 cards.', { draw: 2 }, { draw: 3 }, 'Draw 3 cards.', '✎'),
  C('tarbrush', 'Tar Brush', 1, 'skill', 'common', 'enemy', 'Apply 3 Burn.', { burn: 3 }, { burn: 5 }, 'Apply 5 Burn.', '▦'),
  // ---- uncommon ----
  C('stormlash', 'Storm Lash', 2, 'attack', 'uncommon', 'enemy', 'Deal 7 damage. Apply 2 Vulnerable and 2 Weak.', { dmg: 7, vuln: 2, weak: 2 }, { dmg: 10, vuln: 3, weak: 3 }, 'Deal 10 damage. Apply 3 Vulnerable and 3 Weak.', 'ϟ'),
  C('undertow', 'Undertow', 1, 'attack', 'uncommon', 'enemy', 'Deal 4 damage. Gain 1 Energy if it kills.', { dmg: 4, killEnergy: 1 }, { dmg: 7 }, 'Deal 7 damage. Gain 1 Energy if it kills.', '↺'),
  C('pyreheart', 'Pyre Heart', 2, 'attack', 'uncommon', 'enemy', 'Deal 10 damage. Double its Burn.', { dmg: 10, doubleBurn: 1 }, { dmg: 14 }, 'Deal 14 damage. Double its Burn.', '♥'),
  C('riptide', 'Riptide', 2, 'attack', 'uncommon', 'all', 'Deal 8 damage to ALL foes. Apply 1 Vulnerable.', { dmg: 8, vuln: 1 }, { dmg: 11, vuln: 2 }, 'Deal 11 damage to ALL foes. Apply 2 Vulnerable.', '≋'),
  C('glassfloat', 'Glass Float', 1, 'skill', 'uncommon', 'self', 'Gain 6 Block. Gain 1 Energy next turn.', { block: 6, nextEnergy: 1 }, { block: 9 }, 'Gain 9 Block. Gain 1 Energy next turn.', '◎'),
  C('mendinglight', 'Mending Light', 2, 'skill', 'uncommon', 'self', 'Heal 8 HP. Gain 6 Block. Exhaust.', { heal: 8, block: 6, exhaust: 1 }, { heal: 12, block: 9 }, 'Heal 12 HP. Gain 9 Block. Exhaust.', '☀'),
  C('flareshot', 'Flare Shot', 1, 'attack', 'uncommon', 'enemy', 'Deal 9 damage. Exhaust.', { dmg: 9, exhaust: 1 }, { dmg: 13 }, 'Deal 13 damage. Exhaust.', '✺'),
  C('anchorchain', 'Anchor Chain', 2, 'attack', 'uncommon', 'enemy', 'Deal 11 damage. Gain 6 Block.', { dmg: 11, block: 6 }, { dmg: 14, block: 9 }, 'Deal 14 damage. Gain 9 Block.', '⚓'),
  C('fogbank', 'Fog Bank', 1, 'skill', 'uncommon', 'self', 'Gain 4 Block. Apply 2 Weak to ALL foes.', { block: 4, weakAll: 2 }, { block: 6, weakAll: 3 }, 'Gain 6 Block. Apply 3 Weak to ALL foes.', '☁'),
  C('bloodtide', 'Bloodtide', 0, 'attack', 'uncommon', 'enemy', 'Lose 3 HP. Deal 12 damage.', { dmg: 12, selfDmg: 3 }, { dmg: 16 }, 'Lose 3 HP. Deal 16 damage.', '♦'),
  C('keelhauling', 'Keelhauling', 2, 'attack', 'uncommon', 'enemy', 'Deal 6 damage 3 times.', { dmg: 6, hits: 3 }, { dmg: 8 }, 'Deal 8 damage 3 times.', '≣'),
  // ---- powers ----
  C('brightwick', 'Bright Wick', 1, 'power', 'uncommon', 'self', 'Power: +1 Strength.', { strength: 1 }, { strength: 2 }, 'Power: +2 Strength.', '♆'),
  C('ironhull', 'Iron Hull', 2, 'power', 'uncommon', 'self', 'Power: gain 3 Block each turn.', { plating: 3 }, { plating: 5 }, 'Power: gain 5 Block each turn.', '⬣'),
  C('emberaura', 'Ember Aura', 1, 'power', 'rare', 'self', 'Power: apply 2 Burn to ALL foes each turn.', { auraBurn: 2 }, { auraBurn: 3 }, 'Power: apply 3 Burn to ALL foes each turn.', '✹'),
  C('tideclock', 'Tide Clock', 2, 'power', 'rare', 'self', 'Power: draw 1 extra card each turn.', { extraDraw: 1 }, { cost: 1 }, 'Power: draw 1 extra card each turn.', '◷'),
  C('stormglass', 'Storm Glass', 1, 'power', 'rare', 'self', 'Power: +1 Energy each turn. Lose 2 HP each turn.', { energyPerTurn: 1, hpPerTurn: 2 }, { hpPerTurn: 1 }, 'Power: +1 Energy each turn. Lose 1 HP each turn.', '⌛'),
  // ---- rare ----
  C('dawnbreaker', 'Dawnbreaker', 3, 'attack', 'rare', 'all', 'Deal 18 damage to ALL foes. Apply 2 Burn.', { dmg: 18, burn: 2 }, { dmg: 24, burn: 3 }, 'Deal 24 damage to ALL foes. Apply 3 Burn.', '☀'),
  C('leviathansigh', 'Leviathan Sigh', 3, 'attack', 'rare', 'enemy', 'Deal 26 damage. Exhaust.', { dmg: 26, exhaust: 1 }, { dmg: 34 }, 'Deal 34 damage. Exhaust.', '∿'),
  C('secondlantern', 'Second Lantern', 1, 'skill', 'rare', 'self', 'Gain 2 Energy. Draw 2 cards. Exhaust.', { energy: 2, draw: 2, exhaust: 1 }, { energy: 3 }, 'Gain 3 Energy. Draw 2 cards. Exhaust.', '✦'),
  C('keepersoath', "Keeper's Oath", 2, 'skill', 'rare', 'self', 'Gain 10 Block. Heal 6 HP. +1 Strength.', { block: 10, heal: 6, strength: 1 }, { block: 14, heal: 9 }, 'Gain 14 Block. Heal 9 HP. +1 Strength.', '♜'),
  C('wildfireoil', 'Wildfire Oil', 1, 'skill', 'rare', 'all', 'Apply 4 Burn to ALL foes. Exhaust.', { burn: 4, exhaust: 1 }, { burn: 6 }, 'Apply 6 Burn to ALL foes. Exhaust.', '♨'),
  C('mirrorcalm', 'Mirror Calm', 1, 'skill', 'rare', 'self', 'Double your Block.', { doubleBlock: 1 }, { cost: 0 }, 'Double your Block.', '◍'),
  C('galeforce', 'Gale Force', 2, 'attack', 'rare', 'enemy', 'Deal 5 damage for each card in hand.', { dmgPerHand: 5 }, { dmgPerHand: 7 }, 'Deal 7 damage for each card in hand.', '≫'),
  C('sunkenbell', 'Sunken Bell Toll', 2, 'skill', 'rare', 'all', 'Apply 3 Vulnerable and 3 Weak to ALL foes.', { vuln: 3, weak: 3 }, { vuln: 4, weak: 4 }, 'Apply 4 Vulnerable and 4 Weak to ALL foes.', '♪'),
  // ---- curses & statuses (foes shuffle these in) ----
  C('waterlogged', 'Waterlogged', 1, 'curse', 'curse', 'self', 'Unplayable. Soggy and heavy.', { unplayable: 1 }, {}, 'Unplayable. Soggy and heavy.', '≋'),
  C('barnacle', 'Barnacle', 1, 'curse', 'curse', 'self', 'Unplayable. It clings.', { unplayable: 1 }, {}, 'Unplayable. It clings.', '◉'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const DRAFT_POOL = CARDS.filter((c) => !['starter', 'curse'].includes(c.rarity));

export function cardFx(card) {
  return card.upgraded ? { ...card.def.fx, ...card.def.up } : card.def.fx;
}
export function cardCost(card) {
  const fx = cardFx(card);
  return fx.cost !== undefined ? fx.cost : card.def.cost;
}
export function cardText(card) {
  return card.upgraded ? card.def.upText : card.def.text;
}
export function makeCard(id, upgraded) {
  return { uid: Math.random().toString(36).slice(2, 9), def: CARD_BY_ID[id], upgraded: !!upgraded };
}
export function starterDeck() {
  const ids = ['spark', 'spark', 'spark', 'spark', 'ward', 'ward', 'ward', 'ward', 'kindle', 'harpoon'];
  return ids.map((id) => makeCard(id));
}

// Relics: passive treasures. battle.js / state.js check these ids.
export const RELICS = [
  { id: 'brasskey', name: 'Brass Stair Key', glyph: '⚿', text: 'Start each battle with 6 Block.' },
  { id: 'mothjar', name: 'Jar of Moths', glyph: '✿', text: 'Draw 1 extra card on turn 1.' },
  { id: 'copperbell', name: 'Copper Bell', glyph: '♪', text: 'Gain 2 Energy on turn 1.' },
  { id: 'saltcake', name: 'Salt Cake', glyph: '▣', text: 'Heal 4 HP after each battle.' },
  { id: 'ironhook', name: 'Iron Hook', glyph: '†', text: '+1 Strength in every battle.' },
  { id: 'glassheart', name: 'Glass Heart', glyph: '♥', text: '+12 Max HP. Heal 12 now.' },
  { id: 'tidecoin', name: 'Tide Coin', glyph: '◍', text: 'Foes drop 40% more gold.' },
  { id: 'emberbox', name: 'Ember Box', glyph: '♨', text: 'ALL foes start with 3 Burn.' },
  { id: 'sailcloth', name: 'Sailcloth Charm', glyph: '▲', text: 'Shop prices are 25% lower.' },
  { id: 'pearl', name: 'Drowned Pearl', glyph: '○', text: 'Gain 1 Energy when a foe dies.' },
  { id: 'anchor', name: 'Pocket Anchor', glyph: '⚓', text: 'Block no longer expires at turn end (keeps half).' },
  { id: 'lens', name: 'Fresnel Lens', glyph: '◎', text: 'Your first Attack each battle deals +6.' },
  { id: 'gullfeather', name: 'Gull Feather', glyph: '⌒', text: 'Rest sites heal 12 more HP.' },
  { id: 'stormvial', name: 'Storm Vial', glyph: 'ϟ', text: 'Start each battle: apply 1 Vulnerable to ALL foes.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'emberflask', name: 'Ember Flask', glyph: '♨', text: 'Deal 15 damage to a foe.', target: 'enemy', fx: { dmg: 15 } },
  { id: 'wardtonic', name: 'Ward Tonic', glyph: '◈', text: 'Gain 12 Block.', target: 'self', fx: { block: 12 } },
  { id: 'swifttea', name: 'Swift Tea', glyph: '⌒', text: 'Gain 2 Energy. Draw 2 cards.', target: 'self', fx: { energy: 2, draw: 2 } },
  { id: 'menddraught', name: 'Mending Draught', glyph: '✚', text: 'Heal 12 HP.', target: 'self', fx: { heal: 12 } },
  { id: 'tarflask', name: 'Tar Flask', glyph: '▦', text: 'Apply 6 Burn to a foe.', target: 'enemy', fx: { burn: 6 } },
  { id: 'galeflask', name: 'Gale Flask', glyph: '≫', text: 'Deal 8 damage to ALL foes.', target: 'all', fx: { dmg: 8 } },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Foes of the stair. `moves` is the intent cycle the keeper can read:
// atk = damage, blk = block, str = strength, weak/vuln/frail = debuffs
// on the keeper, curse = shuffles a curse into the discard, burn = Burn
// on the keeper. hp scales a little with the floor.
export const FOES = {
  crab:    { name: 'Lantern Crab', kind: 'crab', hp: [24, 30], moves: [{ atk: 6 }, { blk: 8 }, { atk: 9 }] },
  gull:    { name: 'Screech Gull', kind: 'gull', hp: [18, 24], moves: [{ atk: 5, hits: 2 }, { weak: 1 }, { atk: 8 }] },
  eel:     { name: 'Glass Eel', kind: 'eel', hp: [22, 28], moves: [{ atk: 7 }, { vuln: 1 }, { atk: 11 }] },
  moth:    { name: 'Dusk Moth', kind: 'moth', hp: [20, 26], moves: [{ burn: 2 }, { atk: 6 }, { str: 2 }] },
  hermit:  { name: 'Hermit of Shells', kind: 'hermit', hp: [34, 42], moves: [{ blk: 10 }, { atk: 10 }, { atk: 6, blk: 6 }] },
  wisp:    { name: 'Bilge Wisp', kind: 'wisp', hp: [16, 22], moves: [{ atk: 4, hits: 3 }, { frail: 1 }, { atk: 9 }] },
  angler:  { name: 'Angler Saint', kind: 'angler', hp: [40, 50], moves: [{ atk: 12 }, { curse: 'waterlogged' }, { atk: 8, hits: 2 }, { blk: 12 }] },
  golem:   { name: 'Ballast Golem', kind: 'golem', hp: [55, 68], moves: [{ str: 3 }, { atk: 14 }, { blk: 14 }, { atk: 18 }] },
  siren:   { name: 'Reef Siren', kind: 'siren', hp: [44, 54], moves: [{ weak: 2 }, { atk: 13 }, { vuln: 2 }, { atk: 9, hits: 2 }] },
  keeper:  { name: 'The Drowned Keeper', kind: 'boss', hp: [150, 150], moves: [{ atk: 14 }, { curse: 'barnacle', blk: 12 }, { atk: 9, hits: 3 }, { str: 3 }, { atk: 22 }, { weak: 2, vuln: 1 }] },
};
export const ELITE_FOES = ['angler', 'golem', 'siren'];
export const NORMAL_FOES = ['crab', 'gull', 'eel', 'moth', 'hermit', 'wisp'];

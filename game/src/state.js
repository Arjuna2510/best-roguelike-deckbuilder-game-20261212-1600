// state.js — a whole run: the keeper, her deck, the branching stair map,
// shops, events and rewards. Battle state lives in battle.js.

import { Rng } from './rng.js';
import { DRAFT_POOL, RELICS, POTIONS, makeCard, starterDeck } from './cards.js';

export const FLOORS = 15;
export const ACT_NAMES = ['The Flooded Steps', 'The Gallery of Bells', 'The Lamp Room'];

export function actOf(floor) { return Math.min(2, Math.floor((floor - 1) / 5)); }

export function newRun(seedText) {
  const rng = new Rng(seedText);
  const run = {
    seedText: String(seedText),
    rng,
    screen: 'title',
    floor: 0,
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: [null, null, null],
    map: generateMap(rng),
    at: null,            // current map node id
    battle: null,
    reward: null,        // {gold, cards:[card], relic, potion, next}
    shop: null,
    event: null,
    message: '',
    stats: { battles: 0, elites: 0, cardsTaken: 0, goldEarned: 0, turns: 0, damageDealt: 0 },
    overlay: null,       // 'help' | 'deck' | 'remove' | 'upgrade' | null
    overlayReturn: null,
    log: [],
  };
  return run;
}

// The stair: FLOORS rows of rooms, edges to the row above, boss on top.
// Floor 1 is always a battle, floor 8 a treasure, floor 14 a rest.
export function generateMap(rng) {
  const rows = [];
  for (let f = 1; f <= FLOORS; f++) {
    if (f === FLOORS) { rows.push([{ id: 'f15n0', floor: f, col: 1, kind: 'boss', next: [] }]); continue; }
    const count = f === 1 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let kind;
      if (f === 1) kind = 'battle';
      else if (f === 8) kind = 'treasure';
      else if (f === 14) kind = 'rest';
      else kind = rng.weighted([
        ['battle', 46], ['event', 18], ['elite', f >= 4 ? 13 : 0],
        ['rest', 12], ['shop', 9], ['treasure', 4],
      ]);
      row.push({ id: `f${f}n${i}`, floor: f, col: i, kind, next: [] });
    }
    rows.push(row);
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const row = rows[f], above = rows[f + 1];
    const gridX = (node, len) => node.col - (len - 1) / 2;
    for (const node of row) {
      const centre = gridX(node, row.length);
      let near = above.filter((n) => Math.abs(gridX(n, above.length) - centre) <= 1.01);
      if (!near.length) near = above; // the lone boss room is reachable from everywhere
      const picks = new Set();
      picks.add(rng.pick(near).id);
      if (rng.chance(0.55) && near.length > 1) picks.add(rng.pick(near).id);
      node.next = [...picks];
    }
    // every room above must be reachable from somewhere below
    for (const up of above) {
      if (!row.some((n) => n.next.includes(up.id))) {
        const centre = gridX(up, above.length);
        const from = row.reduce((a, b) =>
          (Math.abs(gridX(b, row.length) - centre) < Math.abs(gridX(a, row.length) - centre) ? b : a));
        from.next.push(up.id);
      }
    }
  }
  return rows;
}

export function nodeById(run, id) {
  for (const row of run.map) for (const n of row) if (n.id === id) return n;
  return null;
}

// Rooms the keeper may enter next: floor 1 at the start, then the
// current room's upward edges.
export function reachableNodes(run) {
  if (!run.at) return run.map[0];
  const here = nodeById(run, run.at);
  return here ? here.next.map((id) => nodeById(run, id)).filter(Boolean) : [];
}

export function hasRelic(run, id) { return run.relics.some((r) => r.id === id); }

export function gainRelic(run, relic) {
  run.relics.push(relic);
  if (relic.id === 'glassheart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

export function randomRelic(run) {
  const owned = new Set(run.relics.map((r) => r.id));
  const pool = RELICS.filter((r) => !owned.has(r.id));
  return pool.length ? run.rng.pick(pool) : null;
}

export function randomPotion(run) { return run.rng.pick(POTIONS); }

export function gainPotion(run, potion) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = potion;
  return true;
}

// Draft choices weighted by rarity; elites and the boss skew rarer.
export function draftChoices(run, elite) {
  const weights = elite
    ? { common: 40, uncommon: 42, rare: 18 }
    : { common: 62, uncommon: 30, rare: 8 };
  const chosen = [];
  let guard = 0;
  while (chosen.length < 3 && guard++ < 60) {
    const rarity = run.rng.weighted(Object.entries(weights));
    const pool = DRAFT_POOL.filter((c) => c.rarity === rarity && !chosen.includes(c.id));
    if (pool.length) chosen.push(run.rng.pick(pool).id);
  }
  return chosen.map((id) => makeCard(id));
}

export function cardPrice(run, card) {
  const base = { common: 48, uncommon: 78, rare: 145 }[card.def.rarity] || 60;
  const jitter = run.rng.int(-8, 12);
  const discount = hasRelic(run, 'sailcloth') ? 0.75 : 1;
  return Math.max(20, Math.round((base + jitter) * discount));
}

export function makeShop(run) {
  const cards = draftChoices(run, true).concat(draftChoices(run, false)).slice(0, 5)
    .map((card) => ({ card, price: cardPrice(run, card), sold: false }));
  const relic = randomRelic(run);
  const potions = [randomPotion(run), randomPotion(run)]
    .map((potion) => ({ potion, price: Math.round(run.rng.int(42, 62) * (hasRelic(run, 'sailcloth') ? 0.75 : 1)), sold: false }));
  return {
    cards, potions,
    relic: relic ? { relic, price: Math.round(150 * (hasRelic(run, 'sailcloth') ? 0.75 : 1)), sold: false } : null,
    removePrice: Math.round(75 * (hasRelic(run, 'sailcloth') ? 0.75 : 1)),
    removed: false,
  };
}

// Mystery rooms: a short scene, two or three choices, honest trade-offs.
// apply(run, choiceIndex) returns the outcome text shown to the player.
export const EVENTS = [
  {
    id: 'drownedshrine', title: 'The Drowned Shrine',
    text: 'A shrine to a forgotten tide-god stands knee-deep in black water. Coins glint in its offering bowl; its stone eyes seem to follow your lantern.',
    choices: [
      { label: 'Take the offering (+85 gold, gain a Barnacle curse)', apply(run) { run.gold += 85; run.stats.goldEarned += 85; run.deck.push(makeCard('barnacle')); return 'The coins are cold and heavy. Something small and hard fastens itself to your pack.'; } },
      { label: 'Leave an offering (-40 gold, heal 18 HP)', apply(run) { if (run.gold < 40) return 'Your purse is too light; the shrine stays silent.'; run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warmth spreads up your arm from the water. The stair feels kinder.'; } },
      { label: 'Walk on', apply() { return 'You climb past, lantern high. The eyes watch you go.'; } },
    ],
  },
  {
    id: 'mothswarm', title: 'A Parliament of Moths',
    text: 'Hundreds of pale moths orbit a dead keeper\'s lantern, still burning after all these years. They part for you, curious.',
    choices: [
      { label: 'Take the old lantern (gain a random relic, lose 8 HP)', apply(run) { run.hp = Math.max(1, run.hp - 8); const r = randomRelic(run); if (r) gainRelic(run, r); return r ? `The moths sting as you lift it — but the ${r.name} is yours.` : 'The moths sting, and the lantern crumbles to ash.'; } },
      { label: 'Feed them lamp oil (upgrade a random card)', apply(run) { const c = run.rng.pick(run.deck.filter((x) => !x.upgraded && x.def.rarity !== 'curse')); if (c) c.upgraded = true; return c ? `Your ${c.def.name} glows brighter in their light. It is upgraded.` : 'Nothing changes, but the moths seem pleased.'; } },
      { label: 'Walk on', apply() { return 'Their wings sound like distant rain as you climb.'; } },
    ],
  },
  {
    id: 'floodedlibrary', title: 'The Flooded Library',
    text: 'Logbooks of keepers past float in a flooded reading room. One page, impossibly dry, describes a technique in a familiar hand.',
    choices: [
      { label: 'Study the page (add a random rare card)', apply(run) { const rare = DRAFT_POOL.filter((c) => c.rarity === 'rare'); const card = makeCard(run.rng.pick(rare).id); run.deck.push(card); run.stats.cardsTaken++; return `You memorise the ${card.def.name} technique before the page dissolves.`; } },
      { label: 'Dry your gear (heal 14 HP, remove a card)', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14); return 'You rest among the shelves, lighter in body and pack. (Choose a card to remove.)'; }, remove: true },
      { label: 'Walk on', apply() { return 'The logbooks bob gently behind you.'; } },
    ],
  },
  {
    id: 'gamblinggull', title: 'The Gambling Gull',
    text: 'A one-eyed gull runs a shell game on a barrel. Three shells, one pearl, and a crowd of crabs placing bets with bottle caps.',
    choices: [
      { label: 'Bet 50 gold on the middle shell', apply(run) { if (run.gold < 50) return 'The gull laughs at your empty purse.'; run.gold -= 50; if (run.rng.chance(0.5)) { run.gold += 130; run.stats.goldEarned += 130; return 'The pearl! The crabs applaud with their claws. +130 gold.'; } return 'Empty. The gull bows, somehow smugger than before.'; } },
      { label: 'Buy a round for the crabs (-30 gold, gain a potion)', apply(run) { if (run.gold < 30) return 'Not enough gold for crab hospitality.'; run.gold -= 30; const p = randomPotion(run); return gainPotion(run, p) ? `The crabs press a ${p.name} into your hand.` : 'Your potion belt is full; the crabs drink anyway.'; } },
      { label: 'Walk on', apply() { return 'Never gamble with a gull. You climb on.'; } },
    ],
  },
  {
    id: 'crackedbell', title: 'The Cracked Bell',
    text: 'A great harbour bell hangs cracked above the stair, humming faintly though nothing touches it. The rope is within reach.',
    choices: [
      { label: 'Ring it (+2 Max HP, the next foes are stirred)', apply(run) { run.maxHp += 2; run.hp += 2; return 'The note rolls down the stair like a wave. You feel rooted — and noticed.'; } },
      { label: 'Melt a fitting for shot (gain 60 gold, lose 5 HP)', apply(run) { run.hp = Math.max(1, run.hp - 5); run.gold += 60; run.stats.goldEarned += 60; return 'Hot metal, singed fingers, honest gold.'; } },
      { label: 'Walk on', apply() { return 'The humming fades behind you.'; } },
    ],
  },
];

// main.js — boot, input and the run's flow: title → map → rooms →
// battles → drafts → the boss. render.js draws, battle.js fights,
// state.js remembers. Screenshot scenes (?shot=1..4) and a scripted
// self-test (?autotest=1) live at the bottom.

import { newRun, nodeById, draftChoices, makeShop, gainRelic, randomRelic,
  randomPotion, gainPotion, hasRelic, EVENTS } from './state.js';
import { startBattle, playCard, usePotion, endTurn, canPlay } from './battle.js';
import { makeCard, RELIC_BY_ID, POTION_BY_ID } from './cards.js';
import { sfx } from './audio.js';
import * as view from './render.js';

const app = document.getElementById('app');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let run = newRun(params.get('seed') || 'lantern-1');
run.armedPotion = null;
run.muted = false;
let toastTimer = null;

function render() {
  const screens = {
    title: view.titleHtml, map: view.mapHtml, battle: view.battleHtml,
    reward: view.rewardHtml, shop: view.shopHtml, rest: view.restHtml,
    event: view.eventHtml, treasure: view.treasureHtml,
    victory: view.victoryHtml, defeat: view.defeatHtml,
  };
  app.innerHTML = (screens[run.screen] || view.titleHtml)(run) + view.overlayHtml(run) +
    (run.toast ? `<div class="toast">${view.esc(run.toast)}</div>` : '');
  status.textContent = `${run.screen}, floor ${run.floor}, HP ${run.hp}/${run.maxHp}, gold ${run.gold}`;
  run.shake = false;
}

function toast(text) {
  run.toast = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { run.toast = ''; render(); }, 2400);
}

function toMap(message) {
  run.screen = 'map';
  run.battle = null;
  run.armedPotion = null;
  if (message) toast(message);
  render();
}

function enterNode(node) {
  run.at = node.id;
  run.floor = node.floor;
  sfx.bell();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startBattle(run, node.kind);
    run.screen = 'battle';
    sfx.draw();
  } else if (node.kind === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
    sfx.gold();
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'event') {
    run.event = { def: run.rng.pick(EVENTS), outcome: null };
    run.screen = 'event';
  } else if (node.kind === 'treasure') {
    const relic = randomRelic(run);
    const gold = run.rng.int(25, 60);
    run.treasure = { relic, gold };
    if (relic) gainRelic(run, relic);
    run.gold += gold;
    run.stats.goldEarned += gold;
    run.screen = 'treasure';
    sfx.relic();
  }
  render();
}

function battleReward(kind) {
  const elite = kind === 'elite';
  let gold = elite ? run.rng.int(45, 75) : run.rng.int(14, 32);
  if (hasRelic(run, 'tidecoin')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.stats.battles++;
  if (elite) run.stats.elites++;
  let healed = 0;
  if (hasRelic(run, 'saltcake')) {
    healed = Math.min(4, run.maxHp - run.hp);
    run.hp += healed;
  }
  const relic = elite ? randomRelic(run) : null;
  if (relic) gainRelic(run, relic);
  let potion = null;
  if (run.rng.chance(elite ? 0.7 : 0.35)) {
    potion = randomPotion(run);
    if (!gainPotion(run, potion)) potion = null;
  }
  run.reward = {
    gold, relic, potion, healed,
    cards: draftChoices(run, elite),
    title: elite ? 'ELITE FELLED' : 'THE WATER SETTLES',
    sub: 'Choose <b>one card</b> to add to your deck — or climb on without. A lean deck draws its best cards more often.',
  };
  run.screen = 'reward';
  sfx.victory();
  render();
}

function afterBattle() {
  const kind = run.battle.kind;
  if (!run.battle.won) {
    run.screen = 'defeat';
    sfx.death();
    render();
    return;
  }
  if (kind === 'boss') {
    run.stats.battles++;
    run.screen = 'victory';
    sfx.victory();
    render();
    return;
  }
  battleReward(kind);
}

function checkBattleOver() {
  if (run.battle && run.battle.over) {
    render();
    setTimeout(afterBattle, 950);
    return true;
  }
  return false;
}

function tryPlayCard(index, targetUid) {
  const card = run.battle.hand[index];
  if (!card) return;
  if (!canPlay(run, card)) {
    sfx.error();
    toast(card.def.fx.unplayable ? 'That card is unplayable — it only clogs your hand.' : 'Not enough energy for that card.');
    render();
    return;
  }
  const result = playCard(run, index, targetUid);
  if (!result.ok && result.reason === 'target') {
    run.battle.selected = index;
    run.armedPotion = null;
    sfx.click();
    render();
    return;
  }
  if (result.ok) {
    const type = result.card.def.type;
    if (type === 'attack') { sfx.hit(); run.shake = true; }
    else if (type === 'power') sfx.relic();
    else sfx.play();
    if (!checkBattleOver()) render();
  }
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    const seed = (input && input.value.trim()) || run.seedText;
    run = newRun(seed);
    run.armedPotion = null;
    run.muted = sfx.isMuted();
    run.screen = 'map';
    sfx.unlock(); sfx.bell();
    render();
  },
  again() {
    const seed = `${run.seedText.split('-run')[0]}-run${run.rng.int(2, 999)}`;
    run = newRun(seed);
    run.armedPotion = null;
    run.muted = sfx.isMuted();
    run.screen = 'map';
    sfx.bell();
    render();
  },
  help() { run.overlay = 'help'; sfx.click(); render(); },
  deck() { run.overlay = 'deck'; sfx.click(); render(); },
  pile(el) { run.overlay = el.dataset.pile; sfx.click(); render(); },
  mute() { run.muted = sfx.toggleMute(); render(); },
  'close-overlay'(el, event) {
    if (event.target.closest('.overlay-card') && !event.target.closest('[data-act="close-overlay"]')) return;
    run.overlay = null;
    if (run.overlayReturn) { const back = run.overlayReturn; run.overlayReturn = null; back(); return; }
    render();
  },
  node(el) {
    const node = nodeById(run, el.dataset.id);
    if (node) enterNode(node);
  },
  card(el) { tryPlayCard(Number(el.dataset.i)); },
  foe(el) {
    if (run.armedPotion !== null && run.armedPotion !== undefined) {
      const result = usePotion(run, run.armedPotion, el.dataset.id);
      if (result.ok) { run.armedPotion = null; sfx.hit(); run.shake = true; if (!checkBattleOver()) render(); }
      return;
    }
    if (run.battle.selected >= 0) tryPlayCard(run.battle.selected, el.dataset.id);
  },
  potion(el) {
    if (run.screen !== 'battle' || !run.battle || run.battle.over) return;
    const slot = Number(el.dataset.i);
    const result = usePotion(run, slot);
    if (result.ok) { run.armedPotion = null; sfx.heal(); if (!checkBattleOver()) render(); }
    else if (result.reason === 'target') {
      run.armedPotion = run.armedPotion === slot ? null : slot;
      run.battle.selected = -1;
      sfx.click(); render();
    }
  },
  endturn() {
    if (run.screen !== 'battle' || run.battle.over) return;
    const hpBefore = run.hp;
    endTurn(run);
    if (run.hp < hpBefore) { sfx.hurt(); run.shake = true; } else sfx.draw();
    if (!checkBattleOver()) render();
  },
  draft(el) {
    const card = run.reward.cards[Number(el.dataset.i)];
    if (card) {
      run.deck.push(card);
      run.stats.cardsTaken++;
      sfx.play();
      toMap(`${card.def.name} added to your deck (${run.deck.length} cards).`);
    }
  },
  'skip-draft'() { sfx.click(); toMap('You climb on, deck unchanged.'); },
  leave() { sfx.click(); toMap(); },
  'buy-card'(el) {
    const item = run.shop.cards[Number(el.dataset.i)];
    if (!item || item.sold) return;
    if (run.gold < item.price) { sfx.error(); toast('Not enough gold.'); render(); return; }
    run.gold -= item.price; item.sold = true;
    run.deck.push(item.card); run.stats.cardsTaken++;
    sfx.gold(); toast(`${item.card.def.name} added to your deck.`); render();
  },
  'buy-relic'() {
    const item = run.shop.relic;
    if (!item || item.sold) return;
    if (run.gold < item.price) { sfx.error(); toast('Not enough gold.'); render(); return; }
    run.gold -= item.price; item.sold = true;
    gainRelic(run, item.relic);
    sfx.relic(); toast(`${item.relic.name} is yours.`); render();
  },
  'buy-potion'(el) {
    const item = run.shop.potions[Number(el.dataset.i)];
    if (!item || item.sold) return;
    if (run.gold < item.price) { sfx.error(); toast('Not enough gold.'); render(); return; }
    if (!gainPotion(run, item.potion)) { sfx.error(); toast('Your potion belt is full.'); render(); return; }
    run.gold -= item.price; item.sold = true;
    sfx.gold(); toast(`${item.potion.name} on your belt.`); render();
  },
  'shop-remove'() { run.overlay = 'remove'; render(); },
  'rest-heal'() {
    const heal = Math.round(run.maxHp * 0.3) + (hasRelic(run, 'gullfeather') ? 12 : 0);
    const gained = Math.min(heal, run.maxHp - run.hp);
    run.hp += gained;
    sfx.heal();
    toMap(`You rest by the brazier. +${gained} HP.`);
  },
  'rest-upgrade'() { run.overlay = 'upgrade'; render(); },
  'event-choice'(el) {
    const choice = run.event.def.choices[Number(el.dataset.i)];
    run.event.outcome = choice.apply(run);
    sfx.click();
    if (choice.remove) {
      run.overlay = 'remove';
      run.overlayReturn = () => { run.screen = 'event'; render(); };
    }
    if (run.hp <= 0) { run.hp = 1; }
    render();
  },
  'overlay-pick'(el) {
    const card = run.deck[Number(el.dataset.i)];
    if (!card) return;
    if (run.overlay === 'remove') {
      run.deck.splice(run.deck.indexOf(card), 1);
      if (run.screen === 'shop') { run.gold -= run.shop.removePrice; run.shop.removed = true; }
      sfx.play();
      toast(`${card.def.name} removed from your deck.`);
    } else if (run.overlay === 'upgrade') {
      card.upgraded = true;
      sfx.relic();
      run.overlay = null;
      toMap(`${card.def.name}+ — the lantern burns brighter.`);
      return;
    }
    run.overlay = null;
    if (run.overlayReturn) { const back = run.overlayReturn; run.overlayReturn = null; back(); return; }
    render();
  },
};

app.addEventListener('click', (event) => {
  sfx.unlock();
  const el = event.target.closest('[data-act]');
  if (!el) {
    if (run.screen === 'battle' && run.battle && run.battle.selected >= 0) {
      run.battle.selected = -1; run.armedPotion = null; render();
    }
    return;
  }
  const action = actions[el.dataset.act];
  if (action) action(el, event);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { actions.mute(); return; }
  if (key === 'h') { run.overlay = run.overlay === 'help' ? null : 'help'; render(); return; }
  if (key === 'escape') { run.overlay = null; run.armedPotion = null; if (run.battle) run.battle.selected = -1; render(); return; }
  if (run.overlay) return;
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); return; }
  if ((run.screen === 'victory' || run.screen === 'defeat') && key === 'enter') { actions.again(); return; }
  if (run.screen === 'battle') {
    if (key === 'e' || key === 'enter') { actions.endturn(); return; }
    const n = Number(key);
    if (n >= 1 && n <= 9 && run.battle.hand[n - 1]) tryPlayCard(n - 1);
    return;
  }
  if (run.screen === 'reward') {
    const n = Number(key);
    if (n >= 1 && n <= 3) actions.draft({ dataset: { i: n - 1 } });
    if (key === 's') actions['skip-draft']();
    return;
  }
  if (run.screen === 'rest') {
    if (key === '1') actions['rest-heal']();
    if (key === '2') actions['rest-upgrade']();
    return;
  }
  if (run.screen === 'event' && !run.event.outcome) {
    const n = Number(key);
    if (n >= 1 && n <= run.event.def.choices.length) actions['event-choice']({ dataset: { i: n - 1 } });
  }
});

// ---- screenshot scenes: deterministic, rich, mid-run moments ----
function shotSetup(n) {
  run = newRun(params.get('seed') || 'lantern-1');
  run.armedPotion = null;
  run.muted = true;
  // a believable mid-run keeper: drafted cards, relics, potions, gold
  run.deck.push(makeCard('embertoss'), makeCard('stormlash', true), makeCard('brightwick'),
    makeCard('riptide'), makeCard('trimwick', true), makeCard('pyreheart'));
  gainRelic(run, RELIC_BY_ID.brasskey);
  gainRelic(run, RELIC_BY_ID.emberbox);
  gainRelic(run, RELIC_BY_ID.ironhook);
  run.potions = [POTION_BY_ID.emberflask, POTION_BY_ID.wardtonic, null];
  run.gold = 186;
  run.hp = 54;
  if (n === 1) {
    run.floor = 6; run.at = run.map[5][1].id;
    // hand-pick a readable three-foe fight with varied intents
    run.screen = 'battle';
    scriptedBattle(['crab', 'moth', 'eel'], ['stormlash', 'embertoss', 'ward', 'pyreheart', 'kindle']);
  } else if (n === 2) {
    run.floor = 5; run.at = run.map[4][1].id;
    run.screen = 'map';
  } else if (n === 3) {
    run.floor = 7; run.at = run.map[6][0].id;
    run.shop = makeShop(run);
    run.screen = 'shop';
  } else if (n === 4) {
    run.floor = 15; run.at = run.map[14][0].id;
    run.hp = 61;
    gainRelic(run, RELIC_BY_ID.lens);
    scriptedBattle(['keeper'], ['dawnbreaker', 'secondlantern', 'anchorchain', 'brightwick', 'ward']);
    run.battle.foes[0].hp = 96;
    run.battle.foes[0].burn = 5;
    run.battle.foes[0].vuln = 2;
    run.battle.log = ['The Drowned Keeper raises its dead lantern…', 'You play Anchor Chain.', 'Its intent: a crushing blow. Block or burn it down!'];
    run.screen = 'battle';
  }
  render();
}

// Build a battle with chosen foes and a chosen opening hand (shots only).
import { FOES } from './cards.js';
function scriptedBattle(foeIds, handIds) {
  startBattle(run, foeIds.includes('keeper') ? 'boss' : 'battle');
  const b = run.battle;
  b.foes = foeIds.map((id, i) => {
    const def = FOES[id];
    const hp = Math.round((def.hp[0] + def.hp[1]) / 2 * (id === 'keeper' ? 1 : 1.25));
    return { uid: `${id}-${i}`, def, hp, maxHp: hp, block: i === 0 ? 6 : 0,
      burn: id === 'moth' ? 3 : 0, vuln: id === 'eel' ? 2 : 0, weak: 0,
      strength: 0, moveIndex: i % def.moves.length, flash: 0, dead: false };
  });
  b.hand = handIds.map((id) => makeCard(id, id === 'stormlash'));
  b.drawPile = run.deck.slice(0, 8).map((c) => ({ ...c }));
  b.discardPile = [makeCard('spark'), makeCard('ward')];
  b.energy = 3; b.block = 8; b.turn = 3; b.strength = 2;
  b.log = ['Lantern Crab fortifies.', 'You play Storm Lash+.', 'Glass Eel weaves a hex — read its intent!'];
}

// ---- scripted self-test (?autotest=1): plays the real game logic ----
function autotest() {
  const out = [];
  const check = (name, ok) => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  // real DOM clicks: title → map → battle → card → end turn
  run = newRun('click-seed'); run.armedPotion = null; render();
  document.querySelector('[data-act="start"]').click();
  check('click: start opens the map', run.screen === 'map');
  document.querySelector('.map-node.open').click();
  check('click: map node starts a battle', run.screen === 'battle' && run.battle.hand.length >= 5);
  const energyBefore = run.battle.energy;
  const playable = [...document.querySelectorAll('.hand .card')]
    .find((el) => canPlay(run, run.battle.hand[Number(el.dataset.i)]));
  if (playable) playable.click();
  const foeEl = document.querySelector('.foe.targetable');
  if (foeEl) foeEl.click();
  check('click: card plays and spends energy',
    run.battle.energy < energyBefore || run.battle.discardPile.length > 0 || run.battle.exhaustPile.length > 0);
  const turnBefore = run.battle.turn;
  document.querySelector('[data-act="endturn"]').click();
  check('click: end turn advances the battle', run.battle.turn > turnBefore || run.battle.over);
  run = newRun('autotest-seed');
  run.armedPotion = null;
  check('map has 15 floors, boss on top', run.map.length === 15 && run.map[14][0].kind === 'boss');
  check('every room reachable', run.map.slice(1).every((row) => row.every((n) =>
    run.map[n.floor - 2].some((below) => below.next.includes(n.id)))));
  run.screen = 'map';
  enterNode(run.map[0][0]);
  check('battle starts with hand of 5 and 3 energy', run.battle.hand.length >= 5 && run.battle.energy >= 3);
  check('foes show intents', run.battle.foes.every((f) => f.def.moves.length > 0));
  const foeHp = run.battle.foes.reduce((s, f) => s + f.hp, 0);
  let played = 0, guard = 0;
  while (!run.battle.over && guard++ < 200) {
    const idx = run.battle.hand.findIndex((c) => canPlay(run, c));
    if (idx === -1) { endTurn(run); continue; }
    const target = run.battle.foes.find((f) => !f.dead);
    const res = playCard(run, idx, target && target.uid);
    if (res.ok) played++; else endTurn(run);
  }
  check('cards were played', played > 0);
  check('battle ended', run.battle.over);
  check('damage was dealt', run.stats.damageDealt > 0 || foeHp === 0);
  if (run.battle.won) {
    battleReward('battle');
    check('draft offers 3 cards', run.reward.cards.length === 3);
    const deckBefore = run.deck.length;
    actions.draft({ dataset: { i: 0 } });
    check('draft adds a card and returns to map', run.deck.length === deckBefore + 1 && run.screen === 'map');
  }
  // boss + victory path
  run.floor = 15; run.hp = run.maxHp;
  startBattle(run, 'boss');
  run.battle.foes[0].hp = 1;
  run.battle.hand = [makeCard('leviathansigh')];
  run.battle.energy = 3;
  playCard(run, 0, run.battle.foes[0].uid);
  check('boss can be killed', run.battle.over && run.battle.won);
  afterBattle();
  check('victory screen reached', run.screen === 'victory');
  // defeat path
  run = newRun('autotest-seed-2'); run.armedPotion = null;
  run.floor = 3; startBattle(run, 'battle');
  run.hp = 1; run.battle.block = 0;
  for (const f of run.battle.foes) { f.moveIndex = f.def.moves.findIndex((m) => m.atk >= 6); if (f.moveIndex < 0) f.moveIndex = 0; }
  endTurn(run);
  check('defeat is possible', run.battle.over && !run.battle.won);
  clearTimeout(toastTimer);
  const passed = out.filter((l) => l.startsWith('PASS')).length;
  document.title = `AUTOTEST ${passed}/${out.length}`;
  app.innerHTML = `<pre id="autotest" style="padding:30px;font-size:17px;line-height:1.7">${out.join('\n')}\nAUTOTEST ${passed}/${out.length}</pre>`;
}

const shot = Number(params.get('shot'));
if (params.get('autotest')) autotest();
else if (shot >= 1 && shot <= 4) shotSetup(shot);
else render();

window.__tidewarden = { get run() { return run; }, actions, enterNode, render };

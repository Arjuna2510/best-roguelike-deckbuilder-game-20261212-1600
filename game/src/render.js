// render.js — draws every screen as HTML: title, the branching stair
// map, card battles with readable intents, drafts, shop, rest, events,
// victory and defeat. Pure string building; main.js owns the events.

import { cardCost, cardText } from './cards.js';
import { intentOf, incomingDamage, canPlay } from './battle.js';
import { ACT_NAMES, FLOORS, actOf, nodeById, reachableNodes } from './state.js';
import { keeperArt, foeArt, NODE_STYLE } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function cardHtml(card, opts = {}) {
  const d = card.def;
  const cls = ['card', d.type, `rarity-${d.rarity}`, opts.cls || ''].join(' ');
  const key = opts.key ? `<span class="keyhint">${opts.key}</span>` : '';
  return `<div class="${cls}" ${opts.attrs || ''} title="${esc(d.name)} — ${esc(cardText(card))}">
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${esc(d.name)}${card.upgraded ? '<span class="plus">+</span>' : ''}</div>
    <div class="cart">${d.glyph}</div>
    <div class="ctype">${d.type} · ${d.rarity}</div>
    <div class="ctext">${esc(cardText(card))}</div>
    <span class="raritydot"></span>${key}
  </div>`;
}

function statusChips(list) {
  return list.filter(([, n]) => n > 0)
    .map(([cls, n, label]) => `<span class="status ${cls}">${label} ${n}</span>`).join('');
}

export function topbarHtml(run) {
  const relics = run.relics.map((r) =>
    `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`).join('');
  const inBattle = run.screen === 'battle' && run.battle && !run.battle.over;
  const potions = run.potions.map((p, i) => p
    ? `<button class="potion ${inBattle ? 'usable' : ''} ${run.armedPotion === i ? 'armed' : ''}" data-act="potion" data-i="${i}" title="${esc(p.name)} — ${esc(p.text)}${inBattle ? ' (click to use)' : ''}">${p.glyph}</button>`
    : `<span class="potion empty" title="Empty potion slot">○</span>`).join('');
  return `<div class="topbar">
    <div class="brand">TIDEWARDEN<small>LANTERNS OF THE DROWNED STAIR</small></div>
    <span class="pill hp" title="Health">♥ <b>${run.hp}/${run.maxHp}</b></span>
    <span class="pill gold" title="Gold">◍ <b>${run.gold}</b></span>
    <span class="pill floor" title="Floor of the stair">Floor <b>${Math.max(1, run.floor)}/${FLOORS}</b></span>
    <span class="pill" title="Your deck — click to view" data-act="deck" style="cursor:pointer">Deck <b>${run.deck.length}</b></span>
    <div class="relicrow">${relics}</div>
    <div class="spacer"></div>
    <div class="potionrow">${potions}</div>
    <span class="pill" title="Run seed">Seed <b>${esc(run.seedText)}</b></span>
    <button class="iconbtn" data-act="mute" title="Sound on/off (M)">${run.muted ? '✕' : '♪'}</button>
    <button class="iconbtn" data-act="help" title="How to play (H)">?</button>
  </div>`;
}

export function titleHtml(run) {
  return `<div class="screen title-screen">
    <div class="title-keeper">${keeperArt(118)}</div>
    <h1>TIDEWARDEN</h1>
    <h2>LANTERNS OF THE DROWNED STAIR</h2>
    <p class="title-blurb">The sea took the lighthouse stair, floor by floor, and something
      down there is <b>blowing out the lamps</b>. You are the last keeper. Climb
      <b>${FLOORS} flooded floors</b> with a deck of lantern-craft: read each foe's
      <b>intent</b>, spend your <b>energy</b> wisely, draft new cards, gather relics —
      and relight the Lamp Room before the Drowned Keeper snuffs you out.</p>
    <div class="title-actions">
      <button class="bigbtn" data-act="start">⚑ &nbsp;BEGIN THE CLIMB</button>
      <button class="ghostbtn" data-act="help">How to play</button>
    </div>
    <div class="seedline">Run seed <input id="seed-input" value="${esc(run.seedText)}" maxlength="24" aria-label="Run seed">
      — same seed, same stair, same foes.</div>
    <div class="keys-hint"><b>Mouse</b> click cards &amp; rooms · <b>1–9</b> play a card ·
      <b>E</b> end turn · <b>H</b> help · <b>M</b> mute</div>
  </div>`;
}

export function mapHtml(run) {
  const open = new Set(reachableNodes(run).map((n) => n.id));
  const W = 100, H = 100;
  const pos = (node) => {
    const row = run.map[node.floor - 1];
    // align every row to a shared 4-column grid so paths stay short
    const x = row.length === 1 ? 50 : 50 + (node.col - (row.length - 1) / 2) * 15.5;
    const y = 97 - ((node.floor - 1) / (FLOORS - 1)) * 94;
    return { x, y };
  };
  let edges = '';
  for (const row of run.map) for (const node of row) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(run, nextId));
      const live = open.has(nextId) && (run.at === node.id || !run.at);
      const walked = node.floor < run.floor || node.id === run.at;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${live ? '#ffd76a' : walked ? '#5d8a94' : '#33505e'}"
        stroke-width="${live ? 0.55 : 0.32}" stroke-dasharray="${live ? '0' : '1.1 0.9'}" opacity="${live ? 1 : 0.75}"/>`;
    }
  }
  let nodes = '';
  for (const row of run.map) for (const node of row) {
    const p = pos(node);
    const style = NODE_STYLE[node.kind];
    const isOpen = open.has(node.id);
    const isHere = run.at === node.id;
    const done = node.floor < run.floor || (node.floor === run.floor && !isHere && run.at);
    nodes += `<div class="map-node ${node.kind} ${isOpen ? 'open' : ''} ${isHere ? 'here' : ''} ${done ? 'done' : ''}"
      style="left:${p.x}%;top:${p.y}%;color:${style.color}"
      ${isOpen ? `data-act="node" data-id="${node.id}"` : ''}
      title="Floor ${node.floor} — ${style.label}${isOpen ? ' (click to enter)' : ''}">${style.glyph}
      ${node.kind === 'boss' || isOpen ? `<span class="nlabel">${style.label}</span>` : ''}</div>`;
  }
  const act = actOf(Math.max(1, run.floor + (run.at ? 1 : 0)));
  return `<div class="screen map-screen">
    ${topbarHtml(run)}
    <div class="map-head"><h2>${ACT_NAMES[act].toUpperCase()}</h2>
      <p>${run.at ? 'Choose your next room — the lit paths are open. The Drowned Keeper waits at the top.' :
        'Choose your first room. Every path climbs to the Drowned Keeper on floor 15.'}
      &nbsp;·&nbsp; <span style="color:#e07856">⚔ battle</span> <span style="color:#e04d6b">♜ elite</span>
      <span style="color:#7fc97f">♨ rest</span> <span style="color:#ffd76a">◍ shop</span>
      <span style="color:#b49ae0">? mystery</span> <span style="color:#ffb35c">▣ treasure</span>
      <span style="color:#8ef0d2">☠ boss</span></p></div>
    <div class="map-wrap">
      <svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
  </div>`;
}

function foeHtml(run, foe, targetable) {
  const intent = foe.dead ? { parts: [] } : intentOf(foe);
  const chips = intent.parts.map((p) =>
    `<span class="chip ${p.kind}" title="${esc(p.title)}">${p.icon} ${p.label}</span>`).join('');
  const statuses = statusChips([
    ['burn', foe.burn, '♨ Burn'], ['vuln', foe.vuln, '✧ Vulnerable'],
    ['weak', foe.weak, '▽ Weak'], ['str', foe.strength, '♆ Strength'],
  ]);
  const recent = Date.now() - foe.flash < 450;
  return `<div class="foe ${foe.dead ? 'dead' : ''} ${targetable && !foe.dead ? 'targetable' : ''} ${recent ? 'hitflash' : ''}"
      data-act="foe" data-id="${foe.uid}" title="${esc(foe.def.name)}">
    <div class="intent">${chips}</div>
    <div class="art">${foeArt(foe.def.kind, foe.def.kind === 'boss' ? 168 : 132)}</div>
    <div class="foe-name">${esc(foe.def.name)}</div>
    <div class="hpbar"><div class="fill" style="width:${Math.max(0, (foe.hp / foe.maxHp) * 100)}%"></div>
      <div class="hptext">♥ ${foe.hp} / ${foe.maxHp}</div></div>
    ${foe.block > 0 ? `<span class="blockbadge">◈ Block ${foe.block}</span>` : ''}
    <div class="statusrow">${statuses}</div>
  </div>`;
}

export function battleHtml(run) {
  const b = run.battle;
  const selectedCard = b.selected >= 0 ? b.hand[b.selected] : null;
  const needsTarget = (selectedCard && selectedCard.def.target === 'enemy') ||
    (run.armedPotion !== undefined && run.armedPotion !== null && run.potions[run.armedPotion]?.target === 'enemy');
  const keeperStatuses = statusChips([
    ['burn', b.burn, '♨ Burn'], ['vuln', b.vuln, '✧ Vulnerable'], ['weak', b.weak, '▽ Weak'],
    ['frail', b.frail, '◌ Frail'], ['str', b.strength, '♆ Strength'],
    ['power', b.powers.plating, '⬣ Plating'], ['power', b.powers.auraBurn, '✹ Ember Aura'],
    ['power', b.powers.extraDraw, '◷ Tide Clock'], ['power', b.powers.energyPerTurn, '⌛ Storm Glass'],
  ]);
  const hand = b.hand.map((card, i) => {
    const rot = (i - (b.hand.length - 1) / 2) * 3.4;
    const lift = Math.abs(i - (b.hand.length - 1) / 2) * 5;
    return cardHtml(card, {
      key: i + 1,
      cls: `${canPlay(run, card) ? '' : 'unaffordable'} ${b.selected === i ? 'selected' : ''}`,
      attrs: `data-act="card" data-i="${i}" style="transform:rotate(${rot}deg) translateY(${lift}px)"`,
    });
  }).join('');
  const floats = b.floats.map((f) => {
    let left = 16, top = 34;
    if (f.where !== 'keeper') {
      const idx = b.foes.findIndex((x) => x.uid === f.where);
      left = 46 + idx * 19 + (b.foes.length === 1 ? 12 : 0);
      top = 30;
    }
    return `<div class="float ${f.cls}" style="left:${left}%;top:${top}%">${esc(f.text)}</div>`;
  }).join('');
  const incoming = incomingDamage(run);
  return `<div class="screen battle-screen ${run.shake ? 'shake' : ''}">
    ${topbarHtml(run)}
    <div class="battle-log">${b.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="incoming">Turn ${b.turn} · Floor ${run.floor}<br>
      ${incoming > 0 ? `Incoming <b>⚔ ${incoming}</b>${b.block ? ` · your Block ${b.block}` : ''}` : 'No attack incoming'}
      ${needsTarget ? '<br><b style="color:#ffd76a">Choose a target ▸</b>' : ''}</div>
    <div class="arena">
      <div class="keeper-side">
        <div class="art">${keeperArt(128)}</div>
        <div class="foe-name">You — the Tidewarden</div>
        <div class="hpbar keeper"><div class="fill" style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
          <div class="hptext">♥ ${run.hp} / ${run.maxHp}</div></div>
        ${b.block > 0 ? `<span class="blockbadge">◈ Block ${b.block}</span>` : ''}
        <div class="statusrow">${keeperStatuses}</div>
      </div>
      <div class="foes-side">${b.foes.map((f) => foeHtml(run, f, needsTarget)).join('')}</div>
    </div>
    <div class="floats">${floats}</div>
    <div class="handbar">
      <div class="energy-orb" title="Energy — spend it on cards; it refills each turn">
        <div><div class="num">${b.energy}</div><div class="lab">ENERGY</div></div>
      </div>
      <div class="pile" data-act="pile" data-pile="draw" title="Draw pile — click to view">
        <div class="stack">✦</div><div class="plab">DECK <b>${b.drawPile.length}</b></div>
      </div>
      <div class="hand">${hand || '<div style="color:#7fa5ad;font-size:16px;padding-bottom:70px">Your hand is empty — end the turn.</div>'}</div>
      <div class="pile discard" data-act="pile" data-pile="discard" title="Discard pile — click to view">
        <div class="stack">≋</div><div class="plab">DISCARD <b>${b.discardPile.length}</b></div>
      </div>
      <div class="endturn">
        <button data-act="endturn">END TURN ▸</button>
        <div class="hint">press E</div>
      </div>
    </div>
  </div>`;
}

export function rewardHtml(run) {
  const r = run.reward;
  const chips = [];
  if (r.gold) chips.push(`<span class="reward-chip">◍ +${r.gold} gold</span>`);
  if (r.relic) chips.push(`<span class="reward-chip">${r.relic.glyph} ${esc(r.relic.name)} — ${esc(r.relic.text)}</span>`);
  if (r.potion) chips.push(`<span class="reward-chip">${r.potion.glyph} ${esc(r.potion.name)} potion</span>`);
  if (r.healed) chips.push(`<span class="reward-chip">✚ Healed ${r.healed} HP</span>`);
  return `<div class="screen panel-screen">${topbarHtml(run)}
    <div class="panel">
      <h2>${r.title || 'VICTORY'}</h2>
      <p class="sub">${r.sub || 'The floodwater settles. Choose <b>one card</b> to add to your deck — or climb on without.'}</p>
      <div class="reward-chips">${chips.join('')}</div>
      <div class="draft-row">${r.cards.map((card, i) =>
        cardHtml(card, { attrs: `data-act="draft" data-i="${i}"`, key: i + 1 })).join('')}</div>
      <button class="ghostbtn" data-act="skip-draft">Skip — keep the deck lean ▸</button>
    </div>
  </div>`;
}

export function shopHtml(run) {
  const s = run.shop;
  const item = (inner, price, sold, act, i) => `<div class="shop-item ${sold ? 'sold' : ''} ${!sold && run.gold >= price ? 'affordable' : ''}"
      ${!sold ? `data-act="${act}" data-i="${i}"` : ''}>${inner}
      <div class="price">${sold ? 'SOLD' : `◍ ${price}`}</div></div>`;
  const cards = s.cards.map((it, i) => item(cardHtml(it.card), it.price, it.sold, 'buy-card', i)).join('');
  const relic = s.relic ? item(`<div class="relicbox"><div class="glyph">${s.relic.relic.glyph}</div>
    <div class="iname">${esc(s.relic.relic.name)}</div><div class="itext">${esc(s.relic.relic.text)}</div></div>`,
    s.relic.price, s.relic.sold, 'buy-relic', 0) : '';
  const potions = s.potions.map((it, i) => item(`<div class="potionbox"><div class="glyph">${it.potion.glyph}</div>
    <div class="iname">${esc(it.potion.name)}</div><div class="itext">${esc(it.potion.text)}</div></div>`,
    it.price, it.sold, 'buy-potion', i)).join('');
  return `<div class="screen panel-screen">${topbarHtml(run)}
    <div class="panel">
      <h2>THE WRECKER'S STALL</h2>
      <p class="sub">“Everything washed up, keeper, everything priced fair.” You have <b>◍ ${run.gold} gold</b>.</p>
      <div class="shop-grid">${cards}${relic}${potions}</div>
      <div style="display:flex;gap:12px;justify-content:center;margin-top:8px">
        <button class="ghostbtn" data-act="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
          ✂ Remove a card from your deck — ◍ ${s.removePrice}${s.removed ? ' (done)' : ''}</button>
        <button class="bigbtn" data-act="leave">Climb on ▸</button>
      </div>
    </div>
  </div>`;
}

export function restHtml(run) {
  const heal = Math.round(run.maxHp * 0.3) + (run.relics.some((r) => r.id === 'gullfeather') ? 12 : 0);
  return `<div class="screen panel-screen">${topbarHtml(run)}
    <div class="panel">
      <div style="font-size:64px;color:#ffb35c;text-shadow:0 0 34px rgba(255,160,60,.7)">♨</div>
      <h2>A DRY LANDING</h2>
      <p class="sub">A brazier still burns here, above the waterline. Gulls sleep with their
        heads tucked in. For a moment, the stair is only a stair.</p>
      <div class="choice-list">
        <button class="choice" data-act="rest-heal"><b>Rest</b> — heal ${heal} HP (30% of max).<span class="key">1</span></button>
        <button class="choice" data-act="rest-upgrade"><b>Tend the lantern</b> — upgrade a card in your deck, permanently.<span class="key">2</span></button>
      </div>
    </div>
  </div>`;
}

export function eventHtml(run) {
  const ev = run.event;
  const body = ev.outcome
    ? `<p class="outcome">${esc(ev.outcome)}</p>
       <button class="bigbtn" data-act="leave">Climb on ▸</button>`
    : `<div class="choice-list">${ev.def.choices.map((c, i) =>
        `<button class="choice" data-act="event-choice" data-i="${i}">${esc(c.label)}<span class="key">${i + 1}</span></button>`).join('')}</div>`;
  return `<div class="screen panel-screen">${topbarHtml(run)}
    <div class="panel">
      <div style="font-size:54px;color:#b49ae0;text-shadow:0 0 30px rgba(180,154,224,.6)">?</div>
      <h2>${esc(ev.def.title).toUpperCase()}</h2>
      <p class="sub">${esc(ev.def.text)}</p>
      ${body}
    </div>
  </div>`;
}

export function treasureHtml(run) {
  const t = run.treasure;
  return `<div class="screen panel-screen">${topbarHtml(run)}
    <div class="panel">
      <div style="font-size:70px;color:#ffb35c;text-shadow:0 0 36px rgba(255,179,92,.7)">▣</div>
      <h2>A WATERPROOF CACHE</h2>
      <p class="sub">A keeper's cache, sealed with tar and hope. Inside:
        ${t.relic ? `<b>${t.relic.glyph} ${esc(t.relic.name)}</b> — ${esc(t.relic.text)}` : 'only silt and good intentions.'}
        ${t.gold ? ` And <b>◍ ${t.gold} gold</b>.` : ''}</p>
      <button class="bigbtn" data-act="leave">Take it and climb ▸</button>
    </div>
  </div>`;
}

function statGrid(run) {
  const s = run.stats;
  const box = (v, k) => `<div class="statbox"><div class="v">${v}</div><div class="k">${k}</div></div>`;
  return `<div class="statgrid">
    ${box(`${run.floor}/${FLOORS}`, 'Floor reached')}${box(s.battles, 'Battles won')}
    ${box(s.elites, 'Elites felled')}${box(run.deck.length, 'Cards in deck')}
    ${box(run.relics.length, 'Relics')}${box(s.damageDealt, 'Damage dealt')}
    ${box(s.turns, 'Turns taken')}${box(esc(run.seedText), 'Seed')}
  </div>`;
}

export function victoryHtml(run) {
  return `<div class="screen end-screen victory">
    <div class="title-keeper">${keeperArt(104)}</div>
    <h1>THE LAMP IS LIT</h1>
    <p class="sub">The Drowned Keeper folds back into the flood, and the great lens turns once,
      twice — then throws its beam across the black water. Ships you will never see
      turn safely for home. The stair is yours, Tidewarden.</p>
    ${statGrid(run)}
    <div style="display:flex;gap:14px;z-index:1">
      <button class="bigbtn" data-act="again">⚑ &nbsp;CLIMB AGAIN</button>
      <button class="ghostbtn" data-act="deck">View final deck</button>
    </div>
  </div>`;
}

export function defeatHtml(run) {
  return `<div class="screen end-screen defeat">
    <div style="font-size:76px;color:#5d8a94;z-index:1">≋</div>
    <h1>THE LIGHT GOES OUT</h1>
    <p class="sub">The water closes over the stair, gentle as a hand over a candle.
      Somewhere above, a lamp waits for the next keeper. Every run teaches the tide
      a new shape — draft leaner, read the intents, and climb again.</p>
    ${statGrid(run)}
    <div style="display:flex;gap:14px;z-index:1">
      <button class="bigbtn" data-act="again">⚑ &nbsp;CLIMB AGAIN</button>
      <button class="ghostbtn" data-act="deck">View final deck</button>
    </div>
  </div>`;
}

export function overlayHtml(run) {
  if (!run.overlay) return '';
  if (run.overlay === 'help') {
    return `<div class="overlay" data-act="close-overlay"><div class="overlay-card">
      <h2>HOW TO KEEP THE LIGHT</h2>
      <h3>THE CLIMB</h3>
      <p>Climb <b>${FLOORS} floors</b> of the drowned lighthouse. Each floor offers a choice of rooms —
      <b>⚔ battle</b>, <b>♜ elite</b> (harder, better loot), <b>♨ rest</b>, <b>◍ shop</b>,
      <b>? mystery</b>, <b>▣ treasure</b> — and the <b>☠ Drowned Keeper</b> waits on floor ${FLOORS}.
      Win battles to <b>draft new cards</b> into your deck; that growing deck is the whole game.</p>
      <h3>BATTLE</h3>
      <ul>
        <li>You have <b>3 Energy</b> (the gold orb) each turn. Cards cost energy; click a card, then a foe if it needs a target. Keys <b>1–9</b> select cards, <b>E</b> ends the turn.</li>
        <li>The chip above each foe is its <b>intent</b> — exactly what it will do when you end your turn. Plan around it: kill it, block it, or weaken it.</li>
        <li><b>◈ Block</b> absorbs damage and expires at your next turn. <b>♨ Burn</b> ticks every turn. <b>✧ Vulnerable</b> takes +50% damage. <b>▽ Weak</b> deals −25%. <b>♆ Strength</b> adds to every hit.</li>
        <li>Your <b>deck</b> (draw pile) feeds a hand of 5; played cards go to the <b>discard</b>, which shuffles back when the deck runs out. <b>Power</b> cards and Exhaust cards leave the battle once played.</li>
        <li><b>Potions</b> (top right) are free to use — click one, then its target. <b>Relics</b> are permanent passive treasures.</li>
      </ul>
      <h3>KEEPER'S WISDOM</h3>
      <p>A lean deck draws its best cards more often — skipping a draft is often right.
        Removing weak starter cards at shops is powerful. Rest when hurt, upgrade when safe.
        The same <b>seed</b> always builds the same stair.</p>
      <div style="text-align:center;margin-top:18px"><button class="bigbtn" data-act="close-overlay">Back to the stair</button></div>
    </div></div>`;
  }
  const titles = {
    deck: `YOUR DECK — ${run.deck.length} CARDS`,
    draw: `DRAW PILE — ${run.battle?.drawPile.length ?? 0} CARDS`,
    discard: `DISCARD PILE — ${run.battle?.discardPile.length ?? 0} CARDS`,
    remove: 'CHOOSE A CARD TO REMOVE',
    upgrade: 'CHOOSE A CARD TO UPGRADE',
  };
  let cards = run.deck;
  if (run.overlay === 'draw') cards = run.battle.drawPile;
  if (run.overlay === 'discard') cards = run.battle.discardPile;
  const sorted = cards.slice().sort((a, b) => a.def.cost - b.def.cost || a.def.name.localeCompare(b.def.name));
  const pickable = run.overlay === 'remove' || run.overlay === 'upgrade';
  const grid = sorted.map((card) => {
    const idx = run.deck.indexOf(card);
    const canPick = pickable && (run.overlay === 'remove' || !card.upgraded);
    return cardHtml(card, {
      cls: canPick ? 'pickable' : '',
      attrs: canPick ? `data-act="overlay-pick" data-i="${idx}"` : '',
    });
  }).join('');
  return `<div class="overlay" data-act="close-overlay"><div class="overlay-card">
    <h2>${titles[run.overlay] || 'DECK'}</h2>
    ${pickable ? '<p style="text-align:center">Click a card to choose it. This cannot be undone.</p>' : ''}
    <div class="deck-grid">${grid || '<p>Nothing here yet.</p>'}</div>
    <div style="text-align:center;margin-top:18px"><button class="ghostbtn" data-act="close-overlay">Close</button></div>
  </div></div>`;
}

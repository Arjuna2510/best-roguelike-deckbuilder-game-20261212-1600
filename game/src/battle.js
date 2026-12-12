// battle.js — turn-based card combat: energy, hand, Block, Burn, Weak,
// Vulnerable, readable enemy intents, powers, potions and relic hooks.
// Pure logic over the run object; render.js draws the result and main.js
// feeds it clicks and keys. Every number the player sees comes from here.

import { FOES, NORMAL_FOES, ELITE_FOES, cardFx, cardCost, makeCard } from './cards.js';
import { hasRelic } from './state.js';

export function foeGroupFor(run, kind) {
  const floor = run.floor;
  if (kind === 'boss') return ['keeper'];
  if (kind === 'elite') return [run.rng.pick(ELITE_FOES)];
  const count = floor <= 2 ? run.rng.int(1, 2) : run.rng.weighted([[1, 2], [2, 6], [3, 3]]);
  const pool = NORMAL_FOES.filter((id) => floor >= 3 || ['crab', 'gull', 'eel', 'wisp'].includes(id));
  return Array.from({ length: count }, () => run.rng.pick(pool));
}

export function startBattle(run, kind) {
  const foeIds = foeGroupFor(run, kind);
  const foes = foeIds.map((id, i) => {
    const def = FOES[id];
    const scale = kind === 'boss' ? 1 : 1 + (run.floor - 1) * 0.055 + (kind === 'elite' ? 0.25 : 0);
    const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
    return {
      uid: `${id}-${i}`, def, hp, maxHp: hp, block: 0,
      burn: 0, vuln: 0, weak: 0, strength: 0,
      moveIndex: run.rng.int(0, def.moves.length - 1),
      flash: 0, dead: false,
    };
  });
  const battle = {
    kind, foes, turn: 0,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0,
    strength: 0, frail: 0, weak: 0, vuln: 0, burn: 0,
    powers: { plating: 0, auraBurn: 0, extraDraw: 0, energyPerTurn: 0, hpPerTurn: 0 },
    nextEnergy: 0, firstAttackBonus: hasRelic(run, 'lens') ? 6 : 0,
    selected: -1, busy: false, over: false, won: false,
    floats: [], log: [],
  };
  run.battle = battle;
  if (hasRelic(run, 'brasskey')) battle.block += 6;
  if (hasRelic(run, 'ironhook')) battle.strength += 1;
  if (hasRelic(run, 'emberbox')) for (const f of foes) f.burn += 3;
  if (hasRelic(run, 'stormvial')) for (const f of foes) f.vuln += 1;
  logLine(run, kind === 'boss' ? 'The Drowned Keeper rises from the lamp oil…' :
    kind === 'elite' ? 'An elite horror blocks the stair!' : 'Foes surge from the floodwater!');
  startTurn(run, true);
  return battle;
}

export function logLine(run, text) {
  run.battle.log.push(text);
  if (run.battle.log.length > 6) run.battle.log.shift();
}

export function intentOf(foe) {
  const move = foe.def.moves[foe.moveIndex % foe.def.moves.length];
  const parts = [];
  if (move.atk) {
    const per = Math.max(0, Math.floor((move.atk + foe.strength) * (foe.weak > 0 ? 0.75 : 1)));
    parts.push({ icon: '⚔', label: move.hits > 1 ? `${per}×${move.hits}` : `${per}`, kind: 'atk', title: `Will attack for ${per}${move.hits > 1 ? `, ${move.hits} times` : ''}` });
  }
  if (move.blk) parts.push({ icon: '◈', label: `${move.blk}`, kind: 'blk', title: `Will gain ${move.blk} Block` });
  if (move.str) parts.push({ icon: '♆', label: `+${move.str}`, kind: 'buff', title: `Will gain ${move.str} Strength` });
  if (move.weak) parts.push({ icon: '▽', label: `${move.weak}`, kind: 'debuff', title: `Will apply ${move.weak} Weak to you` });
  if (move.vuln) parts.push({ icon: '✧', label: `${move.vuln}`, kind: 'debuff', title: `Will apply ${move.vuln} Vulnerable to you` });
  if (move.frail) parts.push({ icon: '◌', label: `${move.frail}`, kind: 'debuff', title: `Will apply ${move.frail} Frail to you` });
  if (move.burn) parts.push({ icon: '♨', label: `${move.burn}`, kind: 'debuff', title: `Will apply ${move.burn} Burn to you` });
  if (move.curse) parts.push({ icon: '≋', label: 'curse', kind: 'debuff', title: 'Will shuffle a curse into your discard' });
  return { move, parts };
}

export function incomingDamage(run) {
  let total = 0;
  for (const foe of run.battle.foes) {
    if (foe.dead) continue;
    const { move } = intentOf(foe);
    if (move.atk) {
      const per = Math.max(0, Math.floor((move.atk + foe.strength) * (foe.weak > 0 ? 0.75 : 1)));
      total += per * (move.hits || 1);
    }
  }
  if (run.battle.vuln > 0) total = Math.floor(total * 1.5);
  return total;
}

function floatText(run, where, text, cls) {
  run.battle.floats.push({ where, text, cls: cls || '', id: Math.random().toString(36).slice(2) });
}

export function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) break;
    if (!b.drawPile.length) {
      if (!b.discardPile.length) break;
      b.drawPile = run.rng.shuffle(b.discardPile);
      b.discardPile = [];
      logLine(run, 'Discard shuffled back into the deck.');
    }
    b.hand.push(b.drawPile.pop());
  }
}

export function startTurn(run, first) {
  const b = run.battle;
  b.turn++;
  run.stats.turns++;
  if (!first) {
    // Burn ticks at the start of the keeper's turn, then fades by 1.
    if (b.burn > 0) { hurtKeeper(run, b.burn, true); floatText(run, 'keeper', `-${b.burn} burn`, 'burn'); b.burn = Math.max(0, b.burn - 1); }
    if (b.powers.hpPerTurn) hurtKeeper(run, b.powers.hpPerTurn, true);
    if (b.powers.auraBurn) for (const f of b.foes) if (!f.dead) f.burn += b.powers.auraBurn;
  }
  if (checkEnd(run)) return;
  const keepBlock = hasRelic(run, 'anchor') ? Math.floor(b.block / 2) : 0;
  b.block = keepBlock + b.powers.plating;
  b.energy = b.maxEnergy + b.powers.energyPerTurn + b.nextEnergy;
  b.nextEnergy = 0;
  if (first && hasRelic(run, 'copperbell')) b.energy += 2;
  const draw = 5 + b.powers.extraDraw + (first && hasRelic(run, 'mothjar') ? 1 : 0);
  drawCards(run, draw);
  b.selected = -1;
}

export function canPlay(run, card) {
  const fx = cardFx(card);
  return !run.battle.over && !fx.unplayable && cardCost(card) <= run.battle.energy;
}

function damageFoe(run, foe, raw, isAttack) {
  const b = run.battle;
  let amount = raw + (isAttack ? b.strength : 0);
  if (isAttack && b.weak > 0) amount = Math.floor(amount * 0.75);
  if (foe.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(foe.block, amount);
  foe.block -= blocked;
  const dealt = amount - blocked;
  foe.hp -= dealt;
  foe.flash = Date.now();
  run.stats.damageDealt += dealt;
  floatText(run, foe.uid, dealt > 0 ? `-${dealt}` : 'blocked', dealt > 0 ? 'dmg' : 'blk');
  if (foe.hp <= 0 && !foe.dead) {
    foe.dead = true;
    foe.hp = 0;
    logLine(run, `${foe.def.name} is extinguished!`);
    if (hasRelic(run, 'pearl')) { b.energy += 1; floatText(run, 'keeper', '+1 energy', 'energy'); }
  }
  return foe.dead;
}

export function hurtKeeper(run, raw, ignoreBlock) {
  const b = run.battle;
  let amount = raw;
  if (!ignoreBlock && b.vuln > 0) amount = Math.floor(amount * 1.5);
  if (!ignoreBlock) {
    const blocked = Math.min(b.block, amount);
    b.block -= blocked;
    amount -= blocked;
    if (blocked > 0) floatText(run, 'keeper', `blocked ${blocked}`, 'blk');
  }
  if (amount > 0) {
    run.hp -= amount;
    floatText(run, 'keeper', `-${amount}`, 'hurt');
  }
  return amount;
}

function applyFx(run, fx, targetFoe, sourceName) {
  const b = run.battle;
  const targets = fx.targetAll ? b.foes.filter((f) => !f.dead) : targetFoe ? [targetFoe] : [];
  let killed = false;
  if (fx.selfDmg) hurtKeeper(run, fx.selfDmg, true);
  if (fx.block) {
    const gain = b.frail > 0 ? Math.floor(fx.block * 0.75) : fx.block;
    b.block += gain;
    floatText(run, 'keeper', `+${gain} block`, 'blk');
  }
  if (fx.doubleBlock) { b.block *= 2; floatText(run, 'keeper', `block ${b.block}`, 'blk'); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); floatText(run, 'keeper', `+${fx.heal} HP`, 'heal'); }
  if (fx.energy) b.energy += fx.energy;
  if (fx.nextEnergy) b.nextEnergy += fx.nextEnergy;
  if (fx.strength) { b.strength += fx.strength; floatText(run, 'keeper', `+${fx.strength} strength`, 'buff'); }
  if (fx.plating) b.powers.plating += fx.plating;
  if (fx.auraBurn) b.powers.auraBurn += fx.auraBurn;
  if (fx.extraDraw) b.powers.extraDraw += fx.extraDraw;
  if (fx.energyPerTurn) b.powers.energyPerTurn += fx.energyPerTurn;
  if (fx.hpPerTurn) b.powers.hpPerTurn += fx.hpPerTurn;
  for (const foe of targets) {
    if (fx.vuln) foe.vuln += fx.vuln;
    if (fx.weak) foe.weak += fx.weak;
    if (fx.burn) { foe.burn += fx.burn; floatText(run, foe.uid, `+${fx.burn} burn`, 'burn'); }
    if (fx.doubleBurn) foe.burn *= 2;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits && !foe.dead; h++) {
      let dmg = fx.dmg || 0;
      if (fx.dmgPerHand) dmg = fx.dmgPerHand * b.hand.length;
      if (dmg > 0) {
        if (b.firstAttackBonus > 0) { dmg += b.firstAttackBonus; b.firstAttackBonus = 0; }
        if (damageFoe(run, foe, dmg, true)) killed = true;
      }
    }
  }
  if (fx.weakAll) for (const foe of b.foes) if (!foe.dead) foe.weak += fx.weakAll;
  if (fx.draw) drawCards(run, fx.draw);
  if (killed && fx.killEnergy) b.energy += fx.killEnergy;
  if (sourceName) logLine(run, sourceName);
}

export function playCard(run, handIndex, targetUid) {
  const b = run.battle;
  const card = b.hand[handIndex];
  if (!card || !canPlay(run, card)) return { ok: false, reason: 'cannot' };
  const fx = { ...cardFx(card) };
  const living = b.foes.filter((f) => !f.dead);
  let target = null;
  if (card.def.target === 'enemy') {
    target = living.find((f) => f.uid === targetUid) || (living.length === 1 ? living[0] : null);
    if (!target) return { ok: false, reason: 'target' };
  }
  if (card.def.target === 'all') fx.targetAll = true;
  b.energy -= cardCost(card);
  b.hand.splice(handIndex, 1);
  b.selected = -1;
  applyFx(run, fx, target, `You play ${card.def.name}${card.upgraded ? '+' : ''}.`);
  if (fx.exhaust || card.def.type === 'power') b.exhaustPile.push(card);
  else b.discardPile.push(card);
  checkEnd(run);
  return { ok: true, card };
}

export function usePotion(run, slot, targetUid) {
  const b = run.battle;
  const potion = run.potions[slot];
  if (!potion || b.over) return { ok: false, reason: 'cannot' };
  const fx = { ...potion.fx };
  const living = b.foes.filter((f) => !f.dead);
  let target = null;
  if (potion.target === 'enemy') {
    target = living.find((f) => f.uid === targetUid) || (living.length === 1 ? living[0] : null);
    if (!target) return { ok: false, reason: 'target', potion };
  }
  if (potion.target === 'all') fx.targetAll = true;
  run.potions[slot] = null;
  applyFx(run, fx, target, `You quaff the ${potion.name}.`);
  checkEnd(run);
  return { ok: true, potion };
}

export function endTurn(run) {
  const b = run.battle;
  if (b.over) return;
  b.discardPile.push(...b.hand);
  b.hand = [];
  b.selected = -1;
  // Foes burn first, then act on the intent the keeper read.
  for (const foe of b.foes) {
    if (foe.dead) continue;
    if (foe.burn > 0) {
      const tick = foe.burn;
      foe.burn = Math.max(0, foe.burn - 1);
      foe.hp -= tick;
      foe.flash = Date.now();
      floatText(run, foe.uid, `-${tick} burn`, 'burn');
      run.stats.damageDealt += tick;
      if (foe.hp <= 0) { foe.dead = true; foe.hp = 0; logLine(run, `${foe.def.name} burns away!`); }
    }
  }
  if (checkEnd(run)) return;
  for (const foe of b.foes) {
    if (foe.dead) continue;
    foe.block = 0;
    const { move } = intentOf(foe);
    if (move.blk) foe.block += move.blk;
    if (move.str) foe.strength += move.str;
    if (move.weak) b.weak += move.weak;
    if (move.vuln) b.vuln += move.vuln;
    if (move.frail) b.frail += move.frail;
    if (move.burn) b.burn += move.burn;
    if (move.curse) { b.discardPile.push(makeCard(move.curse)); logLine(run, `${foe.def.name} curses your deck!`); }
    if (move.atk) {
      const per = Math.max(0, Math.floor((move.atk + foe.strength) * (foe.weak > 0 ? 0.75 : 1)));
      for (let h = 0; h < (move.hits || 1); h++) hurtKeeper(run, per, false);
      logLine(run, `${foe.def.name} strikes for ${per}${move.hits > 1 ? ` ×${move.hits}` : ''}.`);
    } else {
      logLine(run, `${foe.def.name} ${move.blk ? 'fortifies' : move.str ? 'grows stronger' : 'weaves a hex'}.`);
    }
    foe.moveIndex++;
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
    if (run.hp <= 0) break;
  }
  if (b.weak > 0) b.weak--;
  if (b.vuln > 0) b.vuln--;
  if (b.frail > 0) b.frail--;
  if (checkEnd(run)) return;
  startTurn(run, false);
}

export function checkEnd(run) {
  const b = run.battle;
  if (!b || b.over) return b ? b.over : false;
  if (run.hp <= 0) {
    run.hp = 0;
    b.over = true; b.won = false;
    return true;
  }
  if (b.foes.every((f) => f.dead)) {
    b.over = true; b.won = true;
    return true;
  }
  return false;
}

// Nine Bells — a card duel against the Keeper.
// Play cards with lamp oil, chain one suit for Resonance, and ring
// the Keeper down to zero before he does the same to you.

import { SUITS, buildDeck, cardValue } from './cards.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let seed = Number(params.get('seed') || 7) >>> 0;
function rng() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DIFFS = [
  { name: 'the Apprentice', face: '♙', life: 20, smart: 0.35 },
  { name: 'the Keeper', face: '♟', life: 24, smart: 0.75 },
  { name: 'the Grand Keeper', face: '♜', life: 28, smart: 1 },
];
let difficulty = 1;

let S = null;
function newGame() {
  const diff = DIFFS[difficulty];
  S = {
    round: 1,
    turn: 'you',
    busy: false,
    over: false,
    you: { life: 24, maxLife: 24, shield: 0, oil: 3, deck: buildDeck(rng), hand: [], discard: [] },
    opp: { life: diff.life, maxLife: diff.life, shield: 0, oil: 3, deck: buildDeck(rng), hand: [], discard: [] },
    lastSuit: null,
    discardedThisTurn: false,
    log: [],
    stats: { damage: 0, cards: 0, resonances: 0 },
    lastYou: null,
    lastOpp: null,
  };
  draw(S.you, 5);
  draw(S.opp, 5);
  log(`The first bell rings. ${cap(diff.name)} waits across the felt.`);
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function draw(side, n) {
  for (let i = 0; i < n; i++) {
    if (side.hand.length >= 7) return;
    if (side.deck.length === 0) {
      side.deck = side.discard.splice(0);
      for (let k = side.deck.length - 1; k > 0; k--) {
        const j = Math.floor(rng() * (k + 1));
        [side.deck[k], side.deck[j]] = [side.deck[j], side.deck[k]];
      }
      if (side.deck.length === 0) return;
    }
    side.hand.push(side.deck.pop());
  }
}

function log(text) {
  S.log.unshift(text);
  S.log = S.log.slice(0, 6);
}

function banner(text) {
  const el = $('banner');
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 1150);
}

function floatNum(anchorId, text, color) {
  const anchor = $(anchorId).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.color = color;
  el.style.left = `${anchor.left + anchor.width / 2 - 20}px`;
  el.style.top = `${anchor.top + 6}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function cardEl(card, { mini = false, index = -1 } = {}) {
  const el = document.createElement('div');
  el.className = `card suit-${card.suit}${mini ? ' mini' : ''}`;
  const suit = SUITS[card.suit];
  el.innerHTML = `
    <div class="top"><div class="cost">${card.cost}</div><div class="suit">${suit.glyph}</div></div>
    <div class="art">${suit.glyph}</div>
    <div class="cname">${card.name}</div>
    <div class="ctext">${card.text}</div>
    ${index >= 0 ? `<div class="key">${index + 1}</div>` : ''}`;
  el.title = `${card.name} (${suit.label}) — ${card.text}`;
  return el;
}

function render() {
  const { you, opp } = S;
  $('opp-name').textContent = cap(DIFFS[difficulty].name);
  $('opp-face').textContent = DIFFS[difficulty].face;
  $('opp-life').style.width = `${Math.max(0, (opp.life / opp.maxLife) * 100)}%`;
  $('opp-life-text').textContent = `${Math.max(0, opp.life)} / ${opp.maxLife} life`;
  $('you-life').style.width = `${Math.max(0, (you.life / you.maxLife) * 100)}%`;
  $('you-life-text').textContent = `${Math.max(0, you.life)} / ${you.maxLife} life`;
  $('opp-shield').textContent = opp.shield;
  $('you-shield').textContent = you.shield;
  $('opp-deck').textContent = opp.deck.length;
  $('you-oil').textContent = `${you.oil}`;
  $('round-num').textContent = S.round;
  $('resonance').textContent = S.lastSuit
    ? `resonance: play another ${SUITS[S.lastSuit].label} for +2`
    : 'no resonance yet';

  const oppHand = $('opp-hand');
  oppHand.innerHTML = '';
  opp.hand.forEach(() => {
    const back = document.createElement('div');
    back.className = 'back';
    back.textContent = '✦';
    oppHand.appendChild(back);
  });

  const slotYou = $('slot-you');
  slotYou.innerHTML = '';
  if (S.lastYou) { const c = cardEl(S.lastYou, { mini: true }); c.classList.add('slam'); slotYou.appendChild(c); }
  else slotYou.innerHTML = 'your card<br>lands here';
  const slotOpp = $('slot-opp');
  slotOpp.innerHTML = '';
  if (S.lastOpp) { const c = cardEl(S.lastOpp, { mini: true }); c.classList.add('slam'); slotOpp.appendChild(c); }
  else slotOpp.innerHTML = 'the Keeper<br>answers here';

  const hand = $('hand');
  hand.innerHTML = '';
  you.hand.forEach((card, i) => {
    const el = cardEl(card, { index: i });
    const playable = S.turn === 'you' && !S.busy && !S.over && card.cost <= you.oil;
    el.classList.add(playable ? 'playable' : 'dim');
    el.addEventListener('click', () => playFromHand(i));
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); discardFromHand(i); });
    hand.appendChild(el);
  });

  $('log-lines').innerHTML = S.log.map((l) => `<div>${l}</div>`).join('');
  $('end-turn').disabled = S.turn !== 'you' || S.busy || S.over;
  $('end-turn').textContent = S.turn === 'you' ? 'End turn ⏎' : `${cap(DIFFS[difficulty].name)} is playing…`;
}

// Apply one card's effects. `bonus` is the Resonance +2, spent on the
// card's main number: damage first, then heal, then shield.
function applyCard(attacker, defender, card, bonus, isYou) {
  let dmg = card.dmg || 0;
  let heal = card.heal || 0;
  let shield = card.shield || 0;
  if (bonus) {
    if (dmg) dmg += bonus;
    else if (heal) heal += bonus;
    else if (shield) shield += bonus;
  }
  const notes = [];
  if (dmg) {
    let through = dmg;
    if (!card.pierce && defender.shield > 0) {
      const soaked = Math.min(defender.shield, dmg);
      defender.shield -= soaked;
      through = dmg - soaked;
      if (soaked) notes.push(`${soaked} soaked by shield`);
    }
    defender.life -= through;
    if (isYou) S.stats.damage += through;
    notes.push(`${through} damage${card.pierce ? ' through shield' : ''}`);
    sfx.hit(dmg >= 7);
    floatNum(isYou ? 'opp-bar' : 'you-bar', `-${through}`, '#ff9d6b');
    $(isYou ? 'opp-bar' : 'you-bar').classList.remove('shake');
    void $(isYou ? 'opp-bar' : 'you-bar').offsetWidth;
    $(isYou ? 'opp-bar' : 'you-bar').classList.add('shake');
  }
  if (heal) {
    const healed = Math.min(attacker.maxLife - attacker.life, heal);
    attacker.life += healed;
    if (healed) { notes.push(`healed ${healed}`); sfx.heal(); floatNum(isYou ? 'you-bar' : 'opp-bar', `+${healed}`, '#9fe870'); }
  }
  if (shield) {
    attacker.shield += shield;
    notes.push(`+${shield} shield`);
    sfx.shield();
    floatNum(isYou ? 'you-bar' : 'opp-bar', `⛨${shield}`, '#ffe9b0');
  }
  if (card.oil) { attacker.oil += card.oil; notes.push(`+${card.oil} oil`); }
  if (card.draw) { draw(attacker, card.draw); notes.push(`drew ${card.draw}`); sfx.draw(); }
  return notes.join(', ');
}

function checkEnd() {
  if (S.opp.life <= 0) return endGame(true);
  if (S.you.life <= 0) return endGame(false);
  return false;
}

function endGame(won) {
  S.over = true;
  render();
  $('end-glyph').textContent = won ? '✦ ♜ ✦' : '♟';
  $('end-title').textContent = won ? 'SILENCE, AT LAST' : 'THE BELL TOLLS';
  $('end-tag').textContent = won
    ? `${cap(DIFFS[difficulty].name)} sets down the striker. The tower is yours, and every bell in it is quiet.`
    : `${cap(DIFFS[difficulty].name)} rings the ninth bell over you. The felt is swept, the deck reshuffled.`;
  $('end-rounds').textContent = S.round;
  $('end-damage').textContent = S.stats.damage;
  $('end-cards').textContent = S.stats.cards;
  $('end-res').textContent = S.stats.resonances;
  setTimeout(() => {
    $('end-screen').classList.add('show');
    if (won) sfx.win(); else sfx.lose();
  }, 900);
  return true;
}

async function playFromHand(i) {
  if (S.turn !== 'you' || S.busy || S.over) return;
  const card = S.you.hand[i];
  if (!card) return;
  if (card.cost > S.you.oil) { sfx.denied(); banner('Not enough lamp oil'); return; }
  S.busy = true;
  S.you.hand.splice(i, 1);
  S.you.oil -= card.cost;
  S.you.discard.push(card);
  const resonance = S.lastSuit === card.suit;
  if (resonance) { S.stats.resonances++; sfx.resonance(); banner('Resonance! +2'); }
  S.lastSuit = card.suit;
  S.lastYou = card;
  S.stats.cards++;
  sfx.play(card.suit);
  const notes = applyCard(S.you, S.opp, card, resonance ? 2 : 0, true);
  log(`You play <b>${card.name}</b>${resonance ? ' (resonance)' : ''} — ${notes || 'a quiet note'}.`);
  render();
  await sleep(420);
  S.busy = false;
  render();
  checkEnd();
}

function discardFromHand(i) {
  if (S.turn !== 'you' || S.busy || S.over || S.discardedThisTurn) return;
  const card = S.you.hand[i];
  if (!card) return;
  S.you.hand.splice(i, 1);
  S.you.discard.push(card);
  S.you.oil += 1;
  S.discardedThisTurn = true;
  sfx.draw();
  log(`You discard <b>${card.name}</b> for +1 oil. The lamp flares.`);
  render();
}

// The Keeper's brain: value every affordable card in context, play
// the best, repeat while oil lasts. Lower difficulties sometimes
// play the second-best card instead, like a person would.
function oppChoice() {
  const { opp, you } = S;
  const scored = opp.hand
    .map((card, i) => {
      if (card.cost > opp.oil) return null;
      let v = cardValue(card);
      if (card.dmg && card.dmg >= you.life + (card.pierce ? 0 : you.shield)) v += 100; // lethal
      if (card.heal && opp.life > opp.maxLife - 3) v -= card.heal * 0.8; // don't waste a heal
      if (card.shield && opp.shield > 8) v -= 2;
      if (S.oppLastSuit === card.suit) v += 2.2; // resonance
      v -= card.cost * 0.4;
      return { i, card, v };
    })
    .filter(Boolean)
    .sort((a, b) => b.v - a.v);
  if (!scored.length) return null;
  const smart = DIFFS[difficulty].smart;
  if (scored.length > 1 && rng() > smart) return scored[1];
  if (scored[0].v < 1.2 && opp.hand.length > 3) return null; // hold a weak hand
  return scored[0];
}

async function oppTurn() {
  S.turn = 'opp';
  S.oppLastSuit = null;
  render();
  await sleep(750);
  for (;;) {
    if (S.over) return;
    const choice = oppChoice();
    if (!choice) break;
    const { card } = choice;
    S.opp.hand.splice(choice.i, 1);
    S.opp.oil -= card.cost;
    S.opp.discard.push(card);
    const resonance = S.oppLastSuit === card.suit;
    if (resonance) { sfx.resonance(); banner('The Keeper resonates!'); }
    S.oppLastSuit = card.suit;
    S.lastOpp = card;
    sfx.play(card.suit);
    const notes = applyCard(S.opp, S.you, card, resonance ? 2 : 0, false);
    log(`${cap(DIFFS[difficulty].name)} plays <b>${card.name}</b>${resonance ? ' (resonance)' : ''} — ${notes || 'a quiet note'}.`);
    render();
    if (checkEnd()) return;
    await sleep(950);
  }
  // New round: oil refills and the lamp grows, shields thin, hands top up.
  S.round++;
  const oil = Math.min(3 + S.round - 1, 7);
  S.you.oil = oil;
  S.opp.oil = oil;
  S.you.shield = Math.floor(S.you.shield / 2);
  S.opp.shield = Math.floor(S.opp.shield / 2);
  draw(S.you, 2);
  draw(S.opp, 2);
  S.lastSuit = null;
  S.discardedThisTurn = false;
  S.turn = 'you';
  sfx.turn();
  banner(`Round ${S.round}`);
  log(`Round ${S.round}. The lamp holds ${oil} oil now.`);
  render();
}

async function endTurn() {
  if (S.turn !== 'you' || S.busy || S.over) return;
  sfx.turn();
  await oppTurn();
}

function start() {
  $('title-screen').classList.remove('show');
  $('end-screen').classList.remove('show');
  newGame();
  render();
  banner('Round 1');
}

$('start-btn').addEventListener('click', start);
$('again-btn').addEventListener('click', start);
$('end-turn').addEventListener('click', endTurn);
$('diff-row').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-diff]');
  if (!btn) return;
  difficulty = Number(btn.dataset.diff);
  document.querySelectorAll('#diff-row button').forEach((b) => b.classList.toggle('sel', b === btn));
  sfx.draw();
});
function toggleMute() {
  setMuted(!isMuted());
  $('mute-btn').textContent = `Sound: ${isMuted() ? 'off' : 'on'} (M)`;
}
$('mute-btn').addEventListener('click', toggleMute);

let discardArmed = false;
document.addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') return toggleMute();
  if (e.key === 'r' || e.key === 'R') return start();
  if (!$('title-screen').classList.contains('show') && !$('end-screen').classList.contains('show')) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return endTurn(); }
    if (e.key === 'd' || e.key === 'D') { discardArmed = true; banner('Discard which card? Press its number'); return; }
    const n = Number(e.key);
    if (n >= 1 && n <= 7) {
      if (discardArmed) { discardArmed = false; discardFromHand(n - 1); }
      else playFromHand(n - 1);
    }
  } else if (e.key === 'Enter' || e.key === ' ') {
    start();
  }
});

// Deterministic states for screenshots: ?shot=title|play|clash|win|loss&seed=7
function setupShot() {
  newGame();
  if (shot === 'title') {
    $('title-screen').classList.add('show');
    render();
    return;
  }
  // A duel already in motion: some life lost, shields up, cards on the felt.
  S.round = 4;
  S.you.life = 17; S.you.shield = 4; S.you.oil = 4;
  S.opp.life = 13; S.opp.shield = 3;
  S.lastSuit = 'ember';
  const byId = (id) => S.you.deck.find((c) => c.id === id) || S.opp.deck.find((c) => c.id === id);
  S.lastYou = byId('lantern-flare');
  S.lastOpp = byId('thornwall');
  S.log = [
    'You play <b>Lantern Flare</b> (resonance) — 4 damage, 3 soaked by shield.',
    'The Keeper plays <b>Thornwall</b> — +6 shield, 3 damage.',
    'You play <b>Cinder Jab</b> — 3 damage.',
    'Round 4. The lamp holds 6 oil now.',
  ];
  if (shot === 'win' || shot === 'loss') {
    S.opp.life = shot === 'win' ? 0 : 9;
    S.you.life = shot === 'win' ? 11 : 0;
    S.stats = { damage: 31, cards: 14, resonances: 3 };
    S.over = true;
    render();
    $('end-glyph').textContent = shot === 'win' ? '✦ ♜ ✦' : '♟';
    $('end-title').textContent = shot === 'win' ? 'SILENCE, AT LAST' : 'THE BELL TOLLS';
    $('end-tag').textContent = shot === 'win'
      ? 'The Keeper sets down the striker. The tower is yours, and every bell in it is quiet.'
      : 'The Keeper rings the ninth bell over you. The felt is swept, the deck reshuffled.';
    $('end-rounds').textContent = S.round;
    $('end-damage').textContent = S.stats.damage;
    $('end-cards').textContent = S.stats.cards;
    $('end-res').textContent = S.stats.resonances;
    $('end-screen').classList.add('show');
    return;
  }
  render();
  if (shot === 'clash') banner('Resonance! +2');
}

if (shot) setupShot();
else {
  newGame();
  render();
  $('title-screen').classList.add('show');
}

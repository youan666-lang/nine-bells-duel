// The twenty cards of Nine Bells: four suits, five tempers each.
// Ember burns, Tide mends, Leaf shields, Star schemes. A card may
// carry several effects; `pierce` ignores shield.

export const SUITS = {
  ember: { glyph: '▲', label: 'Ember' },
  tide: { glyph: '≈', label: 'Tide' },
  leaf: { glyph: '❧', label: 'Leaf' },
  star: { glyph: '✦', label: 'Star' },
};

export const CARDS = [
  // Ember — direct damage, some of it rude about shields.
  { id: 'cinder-jab', name: 'Cinder Jab', suit: 'ember', cost: 1, dmg: 3, text: 'Deal 3 damage.' },
  { id: 'lantern-flare', name: 'Lantern Flare', suit: 'ember', cost: 2, dmg: 5, text: 'Deal 5 damage.' },
  { id: 'kiln-heart', name: 'Kiln Heart', suit: 'ember', cost: 3, dmg: 7, pierce: true, text: 'Deal 7 damage through shield.' },
  { id: 'ash-waltz', name: 'Ash Waltz', suit: 'ember', cost: 2, dmg: 3, draw: 1, text: 'Deal 3 damage. Draw a card.' },
  { id: 'second-sunrise', name: 'Second Sunrise', suit: 'ember', cost: 4, dmg: 9, heal: 3, text: 'Deal 9 damage. Heal 3.' },

  // Tide — healing with a temper.
  { id: 'cold-sip', name: 'Cold Sip', suit: 'tide', cost: 1, heal: 4, text: 'Heal 4.' },
  { id: 'undertow', name: 'Undertow', suit: 'tide', cost: 2, dmg: 4, draw: 1, text: 'Deal 4 damage. Draw a card.' },
  { id: 'moonwell', name: 'Moonwell', suit: 'tide', cost: 3, heal: 8, text: 'Heal 8.' },
  { id: 'riptide', name: 'Riptide', suit: 'tide', cost: 3, dmg: 6, shield: 4, text: 'Deal 6 damage. Gain 4 shield.' },
  { id: 'drowned-choir', name: 'Drowned Choir', suit: 'tide', cost: 4, heal: 6, dmg: 5, text: 'Heal 6. Deal 5 damage.' },

  // Leaf — shield first, thorns second.
  { id: 'briar-snap', name: 'Briar Snap', suit: 'leaf', cost: 1, dmg: 2, shield: 3, text: 'Deal 2 damage. Gain 3 shield.' },
  { id: 'orchard-tithe', name: 'Orchard Tithe', suit: 'leaf', cost: 2, shield: 7, text: 'Gain 7 shield.' },
  { id: 'thornwall', name: 'Thornwall', suit: 'leaf', cost: 3, shield: 6, dmg: 3, text: 'Gain 6 shield. Deal 3 damage.' },
  { id: 'sapling-pact', name: 'Sapling Pact', suit: 'leaf', cost: 2, heal: 3, shield: 4, text: 'Heal 3. Gain 4 shield.' },
  { id: 'elder-canopy', name: 'Elder Canopy', suit: 'leaf', cost: 4, heal: 6, shield: 6, text: 'Heal 6. Gain 6 shield.' },

  // Star — oil, cards, and the bell itself.
  { id: 'spark-ledger', name: 'Spark Ledger', suit: 'star', cost: 1, draw: 2, text: 'Draw 2 cards.' },
  { id: 'comet-tax', name: 'Comet Tax', suit: 'star', cost: 2, dmg: 4, oil: 1, text: 'Deal 4 damage. Gain 1 oil.' },
  { id: 'star-chart', name: 'Star Chart', suit: 'star', cost: 2, oil: 2, draw: 1, text: 'Gain 2 oil. Draw a card.' },
  { id: 'falling-note', name: 'Falling Note', suit: 'star', cost: 3, dmg: 6, draw: 1, text: 'Deal 6 damage. Draw a card.' },
  { id: 'ninth-bell', name: 'The Ninth Bell', suit: 'star', cost: 4, dmg: 10, text: 'Deal 10 damage. It rings once.' },
];

// A 30-card deck: cheap cards twice, the great ones once.
export function buildDeck(rng) {
  const deck = [];
  for (const card of CARDS) {
    deck.push(card);
    if (card.cost <= 2) deck.push(card);
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function cardValue(card) {
  return (card.dmg || 0) * 1.15 + (card.heal || 0) * 0.85 + (card.shield || 0) * 0.7 +
    (card.draw || 0) * 2.2 + (card.oil || 0) * 1.8 + (card.pierce ? 1.5 : 0);
}

# nine-bells-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/youan666-lang/nine-bells-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/youan666-lang/nine-bells-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Nine Bells — a card duel against the Keeper of the tower.** Twenty original cards in four suits (Ember burns, Tide mends, Leaf shields, Star schemes), played with lamp oil that refills and grows every round. Chain two cards of one suit in a turn to strike a Resonance for +2, soak damage behind shield, discard once a turn for +1 oil when a hand runs dry, and ring the Keeper down to silence before he rings the ninth bell over you. Three difficulties, a Keeper who values lethal lines and holds weak hands, synthesized bell tones, and a duel log that narrates every exchange.

- **Play:** click a glowing card, or press 1–7
- **Resonance:** same suit twice in a turn, +2 to the second card
- **Discard:** right-click a card, or D then its number, for +1 oil (once a turn)
- **End turn:** Enter · **Mute:** M · **Restart:** R
- Plain static files and WebAudio synthesis — no library, no network, no build step

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in / grade locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code in its deterministic `?shot=play|title|clash|win&seed=7` states (see `shots.json`): a duel in round four with shields up and both last-played cards on the felt, the title, a Resonance landing, and the silence after victory.

---

<sub>Entered on [make.fun](https://make.fun/?ref=75k23xv8&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>

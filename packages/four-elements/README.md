English | [简体中文](README.zh-CN.md)

# Four Elements

A small card game against an AI. Every rule is a table on the sheet: change a score in the counter table and the game changes with it.

![A new game: cards and scores in the panel, the counter table on the sheet](images/en/new-game.jpg)

## Get started

1. Go to [logisheets.com](https://www.logisheets.com), then click **Advanced** → **Crafts**.
2. Pick **Four Elements** from the dropdown.
3. Click **New game**. The counter table, the shape table and the score table appear on the sheet.

## Your opponent

- With an AI provider set up, the AI plays its own side. Click **Set up AI**, enter your provider's key in the settings that open, then click **Done — check again**.
- Without an AI provider, you play both sides yourself.
- With an AI provider set up, you can also click **Ask the coach** to have the AI read the board for you.

## Rules

There are four cards: fire, wind, earth and water. By default they counter each other in a circle: fire beats wind, wind beats earth, earth beats water, and water beats fire.

**Draft**, 5 rounds. Each round turns up 3 cards. You take 1, your opponent takes 1, and the last one is discarded. The panel shows the 3 cards under "On offer this round"; click a card to take it.

**Play**. Your opponent goes first. You take turns placing your 5 cards into your 5 slots.

**Scoring**:

- Cards: in each slot, your card scores if it beats your opponent's card. The points come from the counter table on the sheet.
- Shapes: 3 neighbouring cards can form a shape.
  - triple (AAA): 6 points
  - chain (following the counter circle, such as fire–wind–earth): 4 points
  - split (ABA): 2 points
- Shapes also counter each other: triple beats chain, chain beats split, split beats triple. A beaten shape keeps only part of its points, set by the `cancelKeep` knob.

The bottom of the panel shows both sides' card points, shape points and total.

## Change the rules

The counter table, the shape table and the knob table are ordinary cells. Edit them directly:

- change the points for one pair, such as making `water>fire` worth 2;
- change what each shape is worth;
- change `cancelKeep`: 0 means a beaten shape scores nothing, 0.5 means it scores half.

Changes take effect at once, even in the middle of a game.

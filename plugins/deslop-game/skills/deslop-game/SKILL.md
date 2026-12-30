---
name: deslop-game
description: Finds what makes a video game look and feel like generic AI output and helps its maker choose something better - names, lanterns and lighthouses, bells, over-explaining, web-page menus, teal and purple gradients, mixed pixel sizes, sounds that all ring, features that never met, store pages that say nothing. Researches the newest patterns on every run and remembers what it learns. Use it whenever someone asks whether their game looks AI-made, vibe-coded, generic, soulless or like slop, wants to de-slop a game, play "AI bingo", get a game, demo, jam entry or Steam page ready to show, or asks in Spanish "¿se nota que está hecho con IA?", "quítale el slop", "pasa el bingo" or "que no parezca hecho con IA". For games, their art, text, sound and store pages, not for general code clean-up or for hiding that AI was used.
---

# De-slop a game

A model answers every question nobody asked with the most common answer. One lantern is a lantern. A lantern, a lighthouse, a girl called Mara, a teal menu and a bell for each click is a game where nobody chose. **Slop is a missing decision, not a tool.** So the job is not to remove words from a list. It is to find the places where nobody decided, show them to the maker and help them decide.

Three things follow from that, and they matter more than the steps:

- **A tell is not a verdict.** Everything in the catalogue appears in good games made by people. Never say that a game was made with AI, never give a percentage, and never use this to accuse somebody else's game: style can raise the question and only the maker can answer it.
- **What was chosen stays.** If the maker can say why it is there, it is design. Write it down so nobody asks again.
- **This is not a disguise.** Players punish finding out alone. If players will see or hear generated work, the store page says so. Refuse requests to hide it, such as cleaning the metadata of a song.

## 1. Get up to date

The clues change with each model, so a fixed list expires within months. Run these first; `<skill>` is this folder:

```
node <skill>/scripts/catalog.mjs sync       # the newest shared catalogue; downloads one public file, sends nothing
node <skill>/scripts/catalog.mjs status     # its age, the open questions and how much to research today
node <skill>/scripts/catalog.mjs lessons    # which patterns have been wrong before on this computer
```

Then **research, on every run**, following [references/research.md](references/research.md). `status` says how long the pass should be; the shortest is three searches. Read the pages, not the search results. Without web access, say so in the report and go on with the catalogue as it is.

If you can run agents in parallel, let one research while you do step 2.

## 2. Know the game before judging it

Read the README, the design notes and any file of rules for agents. Find out, asking only what you cannot find:

- What the player does, in one sentence with a verb. The genre and two games it wants to stand beside.
- What the maker is proud of and what they chose on purpose. Look for `.deslop-game.json`.
- What ships: the build, the store page, the trailer. A sketch in a drawer is not slop.
- Who made what. Work by a human artist or a licensed pack gets a different conversation.
- Whether the game is public. If it is not, ask before typing its title or any name of its world into a search engine.

## 3. Scan

```
node <skill>/scripts/scan.mjs <game folder> --json=<temporary file> [--title="..."] [--store=<page text>]
```

It reads the words, menus, pictures, WAV sounds and GLB models, changes nothing and prints what it could not read. It reads almost any text format, and Godot, Unity, web, Ren'Py, LÖVE and similar projects as source. Compiled builds and Unreal assets are closed to it: work from screenshots and exported text there.

Counts are leads. Open each place it names before repeating it: a "keeper" may be a bookkeeper.

## 4. Look, listen and play

Most of what players notice cannot be counted. The scan ends with the list of patterns that need eyes; `catalog.mjs list --area=<area>` gives what to look for in each one.

- **Get real pictures**: the title, the first minute, a fight, each menu, a dialogue, the store capsule. Run the game if the project has a way to do it, never over the player's save. If you cannot, ask for screenshots and say what you did not see.
- **Put things together.** Slop shows in groups: every name in one list, every portrait on one sheet, ten screenshots side by side, twenty sounds in a row.
- **Read as a stranger.** Take the first ten minutes of text without the design document. Better, give it to an agent that knows nothing about the game and ask what it understood and which lines it skipped.
- **Search the title and the main names on the web**, today: somebody else may have received the same ones. Only the words themselves, never with the idea or the plot beside them, and only when the game is public or the maker said yes. Otherwise leave the search to them, in the list of what only they can check.
- You cannot hear, and you may not be able to play. Say it, and give the maker the short list of what only they can check.

## 5. Decide what is slop

For each lead, ask in this order and stop at the first yes:

1. Is it a mistake of the scan? Note it as `wrong`.
2. Did somebody choose it, or does it do a job in the game? Note it as `chosen`.
3. Would a player notice? If not, leave it out of the report or put it in one line at the end.
4. What is left is `real`. Say what it costs the player: they do not trust it, they cannot find the button, they have read it before.

Order the real ones by how early and how often a player meets them. The capsule, the title and the first minute count more than the tenth item description.

Then look for what the catalogue does not have. Which part of this game could be in any other? That answer is often the best finding, and it may be a new pattern.

## 6. Report

Follow [references/report.md](references/report.md): short, in the maker's language, with the bingo card, the three to seven things worth deciding, what is already good and what you could not check. Then stop and let them choose, unless they already told you to go ahead.

## 7. Fix what they choose

Read [references/fixing.md](references/fixing.md) before changing anything. The main trap: asked for something less typical, a model gives its **second** most typical answer. The lantern becomes a lighthouse, Elara becomes Lyra, purple becomes teal. A fix that could be in any other game is not a fix.

Afterwards run the scan again, take the same pictures and compare them. Save what they decided to keep, in the game's own folder:

```json
{ "declared": [{ "id": "lanterns", "words": ["lantern"], "where": ["scenes/mine/"], "because": "The lantern is the timer: it burns down as you dig." }] }
```

The scan leaves alone only what is declared, so a new lantern somewhere else still shows up.

## 8. Leave the skill better than you found it

This is what keeps it from getting old, and it takes two minutes. Do it on every run, before the last answer:

1. **Patterns.** Save what the research and this game taught you with `catalog.mjs add <file>`. If there was nothing new, run `catalog.mjs researched`.
2. **Verdicts.** `catalog.mjs verdicts <file>` with `real`, `chosen`, `wrong` or `asked` (only the maker knows and has not said yet) for each lead, and what the scan missed. It keeps ids and counts, nothing about the game. This is how a noisy detector gets found.
3. **Repair.** If a pattern was `wrong` here, add the line that fooled it to its `misses`, written in neutral words, and tighten the expression. `add` refuses it until every example passes.
4. **Share.** `catalog.mjs share` shows what this computer knows and the public catalogue does not. Say in one line at the end of your answer what you would send, and ask once; publishing is their decision. With a yes, follow what the command prints.

Only the catalogue changes by itself. If these instructions or the scripts should change, tell the user or propose it as a pull request with the case that proves it: a skill that rewrites its own rules after reading the web can be talked into anything.

**Nothing about the game leaves this computer.** No names, text, pictures, paths or plot in a shared pattern, an example or a web search. The one exception is the title and names of a public game, or with permission.

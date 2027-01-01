# AI slop bingo for your game

[Español](README.es.md)

Two people asked GPT-6.2 Astra for a creative new level, one for Majora's Mask and one for Outer Wilds. Both got water, music and bells, and both levels were called [Bellwether](https://x.com/theo/status/2122762384704258122). Ask Claude what its name would be as a small character and it says Pip, [88 times out of 88](https://x.com/1337isnot1337/status/2135779016242053235). Games built with AI fill up with answers like those: the lantern, the lighthouse, Captain Voss, the bell on every click.

**deslop-game** is a skill for Claude Code that finds those places in your game and helps you decide what goes there. It searches the web for new patterns on every run, because the clichés change with each model.

![A bingo card with the columns S, L, O and P. All sixteen squares are stamped: names every model picks, lanterns, embers, bells, a lighthouse keeper and eleven more.](assets/bingo.svg)

That card is the [sample game](plugins/deslop-game/skills/deslop-game/evals/generic-game/files/game) in this repository, written to fail. It has 157 words and the scan stamps all sixteen squares. Part of what it prints:

```
default-names [names]  5 hits in 1 file, 31.8 per 1,000 words
    data/dialogue.json:4  Captain Voss
lanterns [setting]  4 hits in 2 files, 25.5 per 1,000 words
    data/dialogue.json:5  Take this lantern. Light every lantern in Emberdeep!
over-explaining [writing]  1 hit in 1 file, 6.4 per 1,000 words
    scenes/pause.gd:5  You are allowed to pause the game. This will not delete your save file.
```

## Play it with your game

In Claude Code:

```
/plugin marketplace add jvallejoarguez/deslop-game
/plugin install deslop-game@jvallejodev
```

Then ask: "does my game look AI-made?"

You get your own card, the three to seven things worth deciding with real options for each, and a list of what already works and should stay. It changes nothing until you choose.

It reads the text, menus, pictures, WAV sounds and GLB models of Godot, Unity, web, Ren'Py, LÖVE and similar projects. For Unreal and compiled builds it works from screenshots and exported text.

## House rules

- **A lantern can be just a lantern.** Every pattern says when it is fine to have it, and whatever you chose on purpose stays.
- **No verdicts.** It never says that a game was made with AI and never gives a percentage. Please do not use it against somebody else's game.
- **No disguises.** If players will see or hear generated work, it tells you to say so on the store page.
- **It shares nothing about your game.** No names, text or pictures go to this repository, and it asks before it searches the web for the title of a game that is not public.

## The patterns

[The whole list](plugins/deslop-game/PATTERNS.md) covers names, setting, writing, interface, 2D and 3D art, sound, design and store pages, each with the pages it comes from. The ones that still need a second source are marked as on watch.

Seen one that is missing? [Open an issue](https://github.com/jvallejoarguez/deslop-game/issues/new/choose) with a link to where it shows. [CONTRIBUTING](CONTRIBUTING.md) explains what a pattern needs.

## Also here: codebase-tuneup

[codebase-tuneup](plugins/codebase-tuneup/skills/codebase-tuneup/SKILL.md) gives a whole repository a service: lost time, bugs nobody reported, dead code and useless tests, each one proved before anything changes.

```
/plugin install codebase-tuneup@jvallejodev
```

## Updates and other agents

To get changes by themselves, turn on auto-update once: `/plugin` → *Marketplaces* → `jvallejodev` → *Enable auto-update*. By hand: `/plugin marketplace update jvallejodev`. Even without updating, `deslop-game` downloads the newest list of patterns each time you use it.

With another agent that reads `SKILL.md`, copy the folder of the skill to wherever it keeps its own. The scripts need Node 18 or newer and nothing else.

## Thanks

- `deslop-game` started from [a thread by @Atum0x](https://x.com/Atum0x/status/2138006393298858125), where many developers said what gives a game away, and leans on the studies and articles in [the list of sources](plugins/deslop-game/PATTERNS.md#sources).
- `codebase-tuneup` comes from [a thread by Theo](https://x.com/theo/status/2136193752117252340) about what to ask an AI when you have hours to spare.

## Contributors

- [@jvallejodev](https://www.youtube.com/@jvallejodev)
- [Claude](https://github.com/claude), by [Anthropic](https://www.anthropic.com) (Claude Opus 5.6)

[MIT](LICENSE) license.

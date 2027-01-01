# Contribuir · Contributing

**Lo más fácil / the easy way:** abre un [issue](https://github.com/jvallejoarguez/deslop-game/issues/new/choose) con el patrón y un enlace donde se vea.

**Desde la skill / from the skill:** when `deslop-game` learns something it offers to share it. With your yes, it writes the pattern into a clone of this repository, you review the diff and open a pull request.

**By hand:** edit `plugins/deslop-game/skills/deslop-game/catalog/patterns.json` and never `PATTERNS.md`, then:

```
node plugins/deslop-game/skills/deslop-game/scripts/catalog.mjs render plugins/deslop-game/PATTERNS.md
node --test tests/*.test.mjs
```

## What a pattern needs

- **A page you have read.** One source makes it `watch`. Two independent ones, or a study with counts, make it `active`.
- **A current frontier LLM** behind it, named with its version when the page says it. What older models or separate 3D generators did does not count.
- **"Fine when".** Every pattern has a good use. If you cannot name one, look again.
- **Examples** for each detector: what it must find and what looks similar and is fine. The checks run them.
- **Your own words**, with no links or commands outside `sources`. Agents read this file, so the checks refuse them.
- **Nothing about private games** and no naming of small developers to shame them.

Patterns get old. Retiring one that is no longer true is as useful as adding one.

Changes to `SKILL.md` or to the scripts are read line by line, because they run on other people's computers. Bring the case that shows why.

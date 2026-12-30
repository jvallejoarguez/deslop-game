# Skills de @jvallejodev

Dos skills que salieron de hacer mi videojuego con IA. Son gratis, funcionan en cualquier proyecto y cualquiera puede mejorarlas. *([English below](#english))*

| Skill | Qué hace |
| --- | --- |
| **[deslop-game](plugins/deslop-game/skills/deslop-game/SKILL.md)** | Pasa tu juego por el bingo de la IA: nombres, faroles, campanas, menús de página web, píxeles de distinto tamaño, sonidos que suenan todos igual, textos que sobran… Investiga qué hay de nuevo cada vez que la usas y te ayuda a decidir algo mejor. [Todos los patrones, con sus fuentes](plugins/deslop-game/PATTERNS.md). |
| **[codebase-tuneup](plugins/codebase-tuneup/skills/codebase-tuneup/SKILL.md)** | Una puesta a punto del proyecto entero: dónde se pierde el tiempo, fallos que nadie ha visto, código y tests que sobran. Todo demostrado antes de tocarlo. |

## Instalar

En Claude Code:

```
/plugin marketplace add jvallejoarguez/skills
/plugin install deslop-game@jvallejodev
/plugin install codebase-tuneup@jvallejodev
```

Después pídelo con tus palabras: «¿se nota que mi juego está hecho con IA?» o «hazle una puesta a punto a este proyecto».

**Para recibir los cambios solo**, activa la actualización automática una vez: `/plugin` → *Marketplaces* → `jvallejodev` → *Enable auto-update*. Si prefieres hacerlo a mano: `/plugin marketplace update jvallejodev`. Aunque no actualices el plugin, `deslop-game` descarga la última lista de patrones cada vez que la usas.

Con otro agente que lea `SKILL.md`, copia la carpeta de la skill donde guarde las suyas. Los programas necesitan Node 18 o más nuevo y nada más.

## Cómo aprende `deslop-game`

1. Descarga la lista compartida, busca qué se está diciendo ahora y mira qué patrones llevan más tiempo sin confirmarse.
2. Revisa tu juego y te pregunta qué fue a propósito. Lo que elegiste se queda.
3. Apunta en tu ordenador qué patrones acertaron y cuáles no, y lo que ha aprendido.
4. Te enseña lo nuevo y te pregunta si quieres mandarlo aquí. Si dices que sí, lo recibe todo el mundo.

**De tu juego no sale nada**: ni nombres, ni textos, ni imágenes. Tampoco sirve para esconder que has usado IA, ni para acusar al juego de otro: un patrón no demuestra nada.

¿Has visto uno que falta? [Cuéntalo aquí](https://github.com/jvallejoarguez/skills/issues/new/choose) o lee [cómo contribuir](CONTRIBUTING.md).

## Gracias

- `codebase-tuneup` sale de [un hilo de Theo](https://x.com/theo/status/2136193752117252340) sobre qué pedirle a una IA cuando te sobran horas.
- `deslop-game` nació de [un hilo abierto por @Atum0x](https://x.com/Atum0x/status/2138006393298858125), donde muchos desarrolladores contaron en qué se nota, y se apoya en los estudios y artículos citados en [la lista de patrones](plugins/deslop-game/PATTERNS.md#sources).

Las hizo [@jvallejodev](https://www.youtube.com/@jvallejodev) con Claude Opus 5.6. Licencia [MIT](LICENSE).

---

## English

Two skills that came out of building a game with AI. **deslop-game** finds what makes a game look like generic AI output, researches the newest patterns on every run and helps you choose something better ([all the patterns, with sources](plugins/deslop-game/PATTERNS.md)). **codebase-tuneup** gives a whole repository a proper service: lost time, bugs nobody reported, dead code and useless tests, each one proved before anything changes.

```
/plugin marketplace add jvallejoarguez/skills
/plugin install deslop-game@jvallejodev
/plugin install codebase-tuneup@jvallejodev
```

To get changes by themselves, turn on auto-update once: `/plugin` → *Marketplaces* → `jvallejodev` → *Enable auto-update*. Nothing about your game leaves your computer. New patterns are welcome: see [CONTRIBUTING](CONTRIBUTING.md).

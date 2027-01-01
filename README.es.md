# El bingo de la IA para tu juego

[English](README.md)

Dos personas le pidieron a GPT-6.2 Astra un nivel nuevo y creativo, una para Majora's Mask y otra para Outer Wilds. A las dos les salió agua, música y campanas, y los dos niveles se llamaban [Bellwether](https://x.com/theo/status/2122762384704258122). Pregúntale a Claude cómo se llamaría si fuera un personaje pequeño y te dirá Pip, [88 veces de 88](https://x.com/1337isnot1337/status/2135779016242053235). Los juegos hechos con IA se llenan de respuestas como esas: el farol, el faro, el capitán Voss, la campana en cada clic.

**deslop-game** es una skill para Claude Code que encuentra esos sitios en tu juego y te ayuda a decidir qué poner. Busca patrones nuevos en internet cada vez que la usas, porque los tópicos cambian con cada modelo.

![Un cartón de bingo con las columnas S, L, O y P. Las dieciséis casillas están marcadas: los nombres de siempre, faroles, brasas, campanas, un farero y once más.](assets/bingo.svg)

Ese cartón es el del [juego de ejemplo](plugins/deslop-game/skills/deslop-game/evals/generic-game/files/game) de este repositorio, escrito para fallar. Tiene 157 palabras y el análisis marca las dieciséis casillas. Esto es parte de lo que enseña:

```
default-names [names]  5 hits in 1 file, 31.8 per 1,000 words
    data/dialogue.json:4  Captain Voss
lanterns [setting]  4 hits in 2 files, 25.5 per 1,000 words
    data/dialogue.json:5  Take this lantern. Light every lantern in Emberdeep!
over-explaining [writing]  1 hit in 1 file, 6.4 per 1,000 words
    scenes/pause.gd:5  You are allowed to pause the game. This will not delete your save file.
```

## Juega con el tuyo

En Claude Code:

```
/plugin marketplace add jvallejoarguez/deslop-game
/plugin install deslop-game@jvallejodev
```

Después pídelo con tus palabras: «¿se nota que mi juego está hecho con IA?».

Te da tu cartón, de tres a siete cosas que merece la pena decidir, con opciones de verdad para cada una, y lo que ya funciona y conviene dejar. No cambia nada hasta que elijas.

Lee los textos, menús, imágenes, sonidos WAV y modelos GLB de proyectos de Godot, Unity, web, Ren'Py, LÖVE y parecidos. Con Unreal y con juegos ya compilados trabaja a partir de capturas y textos exportados.

## Las reglas de la casa

- **Un farol puede ser solo un farol.** Cada patrón dice cuándo está bien tenerlo, y lo que elegiste a propósito se queda.
- **Sin veredictos.** Nunca dice que un juego está hecho con IA ni da un porcentaje. No la uses contra el juego de otro.
- **Sin disfraces.** Si los jugadores van a ver u oír algo generado, te dice que lo cuentes en la página de la tienda.
- **No comparte nada de tu juego.** Ni nombres, ni textos, ni imágenes llegan a este repositorio, y te pregunta antes de buscar en internet el título de un juego que no es público.

## Cómo aprende

1. Descarga la lista compartida, busca qué se está diciendo ahora y mira qué patrones llevan más tiempo sin confirmarse.
2. Revisa tu juego y te pregunta qué fue a propósito.
3. Apunta en tu ordenador qué patrones acertaron y cuáles no.
4. Te enseña lo nuevo y te pregunta si quieres mandarlo aquí. Si dices que sí, lo recibe todo el mundo.

[La lista completa](plugins/deslop-game/PATTERNS.md) está en inglés y cada patrón enlaza las páginas de las que sale. ¿Has visto uno que falta? [Cuéntalo aquí](https://github.com/jvallejoarguez/deslop-game/issues/new/choose) o lee [cómo contribuir](CONTRIBUTING.md).

## También aquí: codebase-tuneup

[codebase-tuneup](plugins/codebase-tuneup/skills/codebase-tuneup/SKILL.md) le hace una puesta a punto al proyecto entero: dónde se pierde el tiempo, fallos que nadie ha visto, código y tests que sobran. Todo demostrado antes de tocarlo.

```
/plugin install codebase-tuneup@jvallejodev
```

## Actualizaciones y otros agentes

Para recibir los cambios solo, activa la actualización automática una vez: `/plugin` → *Marketplaces* → `jvallejodev` → *Enable auto-update*. A mano: `/plugin marketplace update jvallejodev`. Aunque no actualices el plugin, `deslop-game` descarga la última lista de patrones cada vez que la usas.

Con otro agente que lea `SKILL.md`, copia la carpeta de la skill donde guarde las suyas. Los programas necesitan Node 18 o más nuevo y nada más.

## Gracias

- `deslop-game` nació de [un hilo abierto por @Atum0x](https://x.com/Atum0x/status/2138006393298858125), donde muchos desarrolladores contaron en qué se nota, y se apoya en los estudios y artículos de [la lista de fuentes](plugins/deslop-game/PATTERNS.md#sources).
- `codebase-tuneup` sale de [un hilo de Theo](https://x.com/theo/status/2136193752117252340) sobre qué pedirle a una IA cuando te sobran horas.

## Contribuidores

- [@jvallejodev](https://www.youtube.com/@jvallejodev)
- [Claude](https://github.com/claude), de [Anthropic](https://www.anthropic.com) (Claude Opus 5.6)

Licencia [MIT](LICENSE).

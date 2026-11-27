# ART_GUIDE — el arte de «Becario al borde de un ataque de cierre»

No hay **ningún fichero de imagen**: cada píxel lo pinta el código sobre lienzos de baja resolución (320×200, escalados
sin suavizado). El estilo del juego es propio, inspirado en las aventuras de 16 colores de finales de los 80 (sin copiar
ninguno): **planos de color lisos**, una sola sombra por pieza, contorno oscuro en lo que se toca, pocos objetos y grandes,
y personajes de silueta y color dominante propios. El edificio es el periódico **elIncontable.es**, un viernes de
diciembre (el juego va de las 18:30 a las 21:00). Descripción de cada sala: la biblia, `docs/GUION_BIBLIA.md` §3.

> El contrato del rediseño (paquetes, núcleo de ascensor y escalera, zonas de la Redacción, nombres visibles
> —«Despachos», nunca «Pajarera»—, puesta en escena de los PNJ, reglas de texto y de estados) sigue en
> **`docs/GUIA_REDISENO.md`**; el kit común está en §6 de esta guía. Vista previa: `node tools/sala.mjs <sala>` y
> `node tools/capturas-arte.mjs --solo=<sala>`.

## 0. Your file and the rules
Each room is two files glued by ids (details: `docs/CONTENT_SCHEMA.md` §2):

| file | owner | contains |
|---|---|---|
| `content/rooms/art/<id>.art.js` | **you** (background artist) | width, scale, walkboxes, entries, `draw`/`animate`/`foreground`/`overlay`, `layout` |
| `content/rooms/<id>.js` | the room's writer | names, texts, handlers, states, NPC presence (`when`), dialogs, duels |

- **Never edit** shared files: `engine/*`, `content/lib/*`, `content/game.js`, `items.js`, `actors.js`, `duelo.js`,
  `flags.js`, `index.js`, the room logic files, or another artist's art file. A useful new helper goes **in your own
  art file**; if several rooms need it or you need an engine change, describe it in your final report.
- **Never rename, add or remove a `layout` key** on your own: the ids are the bible §3 hotspot ids and must match the
  logic file exactly (`buildRoom` warns, `node tools/check.mjs` fails). If the art needs a new hotspot, agree it with
  the room's writer (and mention it in your report).
- Characters (`content/actors.js`) and inventory icons (`content/items.js`) are already finished and shared. You draw
  rooms, props and the per-state looks of room objects (in the style of §2).
- **Redesign:** during the redesign each package owns its rooms' logic AND art files (table in `docs/GUIA_REDISENO.md`
  §1); `content/lib/kit.js` and `content/lib/edificio.js` are shared (import them, don't edit them).

## 0.1 The art file contract
```js
const layout = {
  // objects / hotspots / exits — geometry (required) + optional drawing
  fax: { rect: [86, 70, 24, 14],            // or poly: [[x, y], ...]   (room coordinates)
         walkTo: [98, 112], face: 'up',     // where Bruno stands to act on it, and where he looks
         priority: 0, walk: true,           // optional: overlap priority; false = act from where he is
         layer: 'back', zy: undefined,      // 'back' (behind actors) | 'sorted' (z-sorted by zy) | 'front'
         cache: true, cachePad: 16,         // render once per state (static props)
         sprites: {                         // one drawing per object STATE (the writer lists them in `states`)
           sin_papel: (g, view, t) => { ... },
           con_papel: (g, view, t) => { ... },
           default: (g, view, t) => { ... },
         },
         // or draw: (g, view, t) => { ... }   a single drawing; view.state / view.flag('x') are read-only
       },
  // NPCs — where they stand (feet) and where Bruno stands to talk
  teodoro_cuerpodoce: { at: [112, 104, 'down'], walkTo: [132, 114], face: 'left' },
  gervasio_acta: { at: [84, 106, 'right'], positions: { preside: { at: [84, 106, 'right'] }, rincon: { at: [296, 110, 'left'] } } },
};
const ART = {
  room: '<id>', width: 320,                 // pecera: 1270 (scrolls)
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  walkboxes: [{ id: 'suelo', poly: [...] }],
  entries: { office: [28, 118, 'right'] },  // one per room you can come FROM, named after it
  layout,
  draw(g, view, t) {}, animate(g, view, t) {}, foreground(g, view, t) {}, overlay(g, view, t) {},
  dynamic: false,                           // true if draw/foreground read flags
};
export default xxxLimpia(ART, { W, FL, … });   // the PAINTING lives in lib-<sala>-limpia.js (§3)
```
- Hotspots that are just part of the painted background need only `rect`/`poly` + `walkTo` + `face`.
- A drawing that changes with the story goes in `sprites` (by object state) or reads `view.flag(...)` in a `draw`.
  Flags you may read are the ones in `content/flags.js` (e.g. `cms_vivo` → the metrics screen goes dark). If the
  static `draw` reads flags, set `dynamic: true`.
- NPC positions: the people are drawn by the engine; you only give `at` (feet, direction) and, if the writer uses
  named positions (`pos`), the `positions` map. Gertrudis (coffee machine) and the cardboard Lector Medio are actors too:
  place them with `at` like a person (their feet = the base of the machine / the cut-out).
- Walkboxes the writer toggles (`api.setWalkbox(id, on)`) need the agreed `id`. A walkbox may also carry `when`
  (`{ id: 'paso_torno', when: 'torno_abierto', poly }`): the engine enables it only while the condition holds. Use it
  to make barriers physical (the vestíbulo turnstiles: `entrada` | `paso_torno` | `interior`).
- Barriers that run front-to-back (the turnstile line) must be split into `layer: 'sorted'` pieces with their own `zy`
  so people in front of / behind each piece are occluded correctly (see `torno`, `torno_bancada` in the vestíbulo).
- Talkable NPCs must stay readable: head, shoulders and torso visible (≥ 80 %, checked by `tools/play-mouse.mjs`):
  keep counters/desks low in front of them, and give dark-clad NPCs a lighter backdrop (Eutimio's partition in the CPD).

## 1. Canvas & coordinates
- Screen 320×200. The room viewport is **320×144** (y 0–143). Rooms can be wider (`width`), the camera scrolls.
- All helpers take **room coordinates**, integers, top-left origin. They use `fillRect` only — no anti-aliasing.
- `draw(g)` of a room is painted **once** into a cached layer. Things drawn every frame (`animate`, object `draw`
  without `cache: true`) should stay small.

## 2. El estilo
### 2.1 Reglas
| | regla |
|---|---|
| **fondo** | planos de color LISO: un tono por superficie y UNA franja de sombra (bajo el techo, al pie de la pared). Nada de `ditherPick`, `gradV`, `noise`, `glow`, `lightCone`, `vignette`, `fadeRows` ni `shadowEllipse` con trama. |
| **paleta** | corta y saturada por sala: 2-3 colores de arquitectura + 3-4 acentos. Ninguna pared o suelo VERDE vivo: el verde es de Bruno (debe recortarse sobre todo). |
| **patrón** | como mucho UNO grande por sala (juntas de tabla, baldosa grande, azulejo de 8 px). |
| **objetos** | pocos y GRANDES. Se quita el atrezo **mudo**; **nunca** un objeto con hotspot ni algo que un diálogo o un «Mirar» describe (búscalo en `content/rooms/<sala>.js` y en `docs/GUION.md`). La Navidad (espumillón, bola, roscón en su caja) se queda donde la mencione el guion. |
| **contorno** | 1 px oscuro (`L.ink`) en todo lo que se toca (`caja()`, `polyC()`); la arquitectura no lo lleva. Sustituye al `kit.cantoVivo`. |
| **sombra** | un solo tono (`caja(…, sombra)`: abajo y a la derecha); sombra de contacto = `sombra()` (elipse lisa translúcida). |
| **rótulos** | solo los que el juego necesita: placas de destino (`placaSala`), rótulos de zona (`rotuloZona`) y los carteles que un «Mirar» lee (`kit.texto` / `kit.micro`). Fuera felpudos con «BIENVENIDO», carteles redundantes, etc. |
| **personajes** | silueta y color dominante propios (tabla §5); contorno oscuro (lo pone `getFrame`); sombra plana (la pone el motor). |

## 3. Cómo se estructura una sala (en código)
Cada sala son dos ficheros de arte: la GEOMETRÍA y el DIBUJO.
1. `content/rooms/art/<sala>.art.js`: geometría pura (`const ART = { room, width, scale, walkboxes, entries, layout,
   penumbra… }` con hotspots, `walkTo`, `zy`, `layer`, `positions` y constantes que comparten dibujo y layout) y, al
   final, `export default xxxLimpia(ART, { W, FL, … })`. También exporta las piezas que usan las escenas (planos
   detalle, objetos en la mano).
2. `content/rooms/art/lib-<sala>-limpia.js` exporta `xxxLimpia(art, G)`: recibe la geometría y devuelve
   `{ ...art, layout, draw, foreground, animate, overlay }`.
3. **El layout NO se redefine**: se copia `art.layout` y solo se añade el dibujo de las entradas que pintan
   (`{ ...Lo[id], draw }` o `sprites` por estado, con los MISMOS estados que la lógica). En salas con dibujo corrido
   (pecera: `D`, `D2`), envuelve el dibujo con el mismo desplazamiento (`corrido`).
4. Piezas comunes en `content/rooms/art/lib-limpio.js`: `L` (tinta y materiales), `caja`, `polyC`, `plano`, `sombra`,
   `techo`, `pared`, `suelo` (con juntas en perspectiva), `ventana`, `puertaAbierta`, `nucleo` (escaleras y ascensor de
   `edificio.js`, sin trama), `mesa`, `silla`, `ordenador`, `planta`, `cartel`, `posit`, `rosconCaja`, `espumillon`,
   `bola`, `placa`/`placaSala`/`rotuloZona`/`umbral` (los del kit, sin trama; registran su caja para la auditoría).
5. Comprueba: `node tools/sala.mjs <sala>` (todos los actos, depuración, «ver hotspots» y el informe de PNJ →
   `tools/shots/sala/<sala>/`), `node tools/capturas-arte.mjs --solo=<sala>` (la sala entera en sus estados →
   `tools/shots/final-<sala>.png`), `node tools/test-arte.mjs` y `node tools/walkthrough.mjs`. Mira las capturas con
   ojo crítico: ¿se entiende en un segundo?, ¿lo usable se ve?, ¿ha quedado vacío en vez de limpio?, ¿el personaje
   destaca sobre el fondo?

## 4. Paleta
Tinta `#1c120e` · papel `#f3ead0` / `#cdbf9a` · madera `#8c5631` / `#623a1f` / `#a86c3e` · metal `#9a9ca4` / `#6a6c74` ·
rojo `#cc2c20` / `#8a1a14` · latón `#e2b444` / `#a37e1e` · pantalla `#1e3a5c` / `#8ec4ff` · hoja `#3a8a46` / `#24602e`.
Cada sala elige su arquitectura: Redacción de papel ocre `#c29a58` + zócalo verde oscuro + tablas; Vestíbulo mármol
crema `#d4cab4` + pizarra + nogal + moqueta roja; Vending amarillo pálido `#e6d88c` + azulejo blanco + linóleo; Redacción
un color de pared por departamento (Web `#2f7a74`, Economía `#3e6478`, Infografía `#8a7050`, Desarrollo `#4a4070`,
Diseño `#d8d8d0`, bisagra de papel `#6e4c2e`, vestíbulo de planta `#5a6072`).
Mesón: cal crema `#ecdfc0` + zócalo de azulejo blanco con cenefa azul + barro cocido `#a85a3a`; Despachos: nogal
`#6a4630` con junquillo de latón + parqué miel `#b07a48`; Administración: salvia pálida `#cdd3b6` + zócalo pizarra +
terrazo crema en baldosa grande, moqueta granate en Controlling; Eventos: ciruela claro `#6a4a86` + moqueta azul `#2e3a6a` (un salón de actos, no una cueva).

## 5. Personajes (`content/actors.js`, generador `engine/muneco-limpio.js`)
| personaje | silueta | color dominante |
|---|---|---|
| Bruno | flaco, remolino enorme, mochila, acreditación | **parka** cerrada **verde vivo** `#2ec44a` (el del cartel del título): cuello alzado, cremallera, mangas separadas del cuerpo (`parka: true`); en el epílogo, la bufanda del Ibex **roja** con rayas verdes |
| Celestino | bajo y redondo, gorra de plato, bigote, charreteras | uniforme **azul marino** con dorados; bufanda del Ibex **roja** con rayas verdes |
| Yoli | menuda, coleta disparada con mechón rosa, gafas de pasta | abrigo **rosa fucsia** |
| Teodoro | bajo y ancho, calvo, visera verde | manta **roja** de cuadros grandes |
| Aurora | bajita, moño alto con el boli rojo, gafas de leer, mitones | chaqueta **morada** |
| Gervasio | el más ancho, barriga, cortinilla, nariz grande | abrigo **mostaza** |
| Begoña | cardado en bola pelirrojo, gafas rojas, manguitos, sellos | abrigo **azul aciano lavanda** `#9a86ec` (lejos del celeste de Brais) |
| Pilar | atlética, cascos con micro, mazo de acreditaciones | **negro** técnico con cordones amarillos |
| Maripaz | melena rubia cardada el doble de ancha, mazo | traje **naranja** (sin abrigo) |
| Eutimio | grande, barbaza hasta el pecho, gafas con celo | camiseta **blanca** de manga corta |
| Íñigo | el más alto y estrecho, tupé, zapatillas blancas | traje **azul eléctrico** |
| Brais | flaco y caído, greñas, ojeras, cascos al cuello; piel pálida (sin verde) | sudadera **celeste** |
| Ramírez | ancho, calvo con bigote y gafas | americana **rosa salmón** `#f0968a` (las páginas de Bolsa; la chaqueta **beige** de la trama es la de su silla, la que se pone Bruno o el Lector Medio) |
| Leoncio | mediano, delantal de dibujante con manchas | delantal **turquesa** |
| Anselmo | cuadrado: chaleco acolchado muy ancho, cinta al cinto | chaleco **gris** sobre camisa **teja** |
| Evaristo | delgado, canas con raya, lupa al cuello, lápiz | chaqueta de punto **vainilla** |
| Valentín (cameo mudo) | el segundo más alto, gafas redondas, cascos blancos | americana **granate** |
| Fermín / Rogelio / Jacinto | barba corta / bajo y estrecho / alto con barriga, canas cortas, gafas y corbata roja | abrigo **marrón** / gabardina **caqui** / abrigo **azul petróleo** |
| DEV 1-3 (fondo de pecera) | tres espaldas iguales, capucha caída y cascos | sudadera **carbón** (casi negra) con capucha |
Gertrudis y el Lector Medio, a mano en planos (cromo liso; cartón con canto blanco y gorro de Papá Noel). Retratos del
móvil de Evaristo y la abuela, en planos (`retrato*Limpio`); el resto de retratos y las cabezas del marcador del duelo
salen del sprite (`sprite.cabeza`: dónde está la cara en el lienzo). Tadeo, Custodia (manos en su ventanilla), el coro y
Herminia (un objeto) no tienen muñeco.

Cada `doll` de `content/actors.js` es el diseño de su muñeco; `actors.js` genera el sprite (`def.sprite`) y el de cada
variante (`{ ...doll, ...variante.doll }`). Contrato del sprite: `w, h, ox, oy, headY, hipY, legLen, handY, handX`,
`anims` idle/walk/talk/reach, `dirs` down/up/right y `cabeza` (`duelo`: la cara 12×10 del marcador; `movil`: 24×18 para
el retrato del móvil). Altura a escala 1: unos 60-70 px con la cabeza grande; deja libres los ~45 px de arriba
(bocadillos y la ventana del duelo). Hoja de contactos: `node tools/actors.mjs`; el reparto en filas:
`node tools/capturas-arte.mjs --solo=reparto`. Cada personaje con nombre debe tener un color dominante distinto
(`tools/test-arte.mjs` lo mide: ΔE ≥ 20 entre cualquier par).

## 6. Planos detalle, insertos, iconos y pantallas
Mismo estilo que las salas: planos lisos con contorno oscuro y una sombra, sin `gradV`/`ditherOverlay`/`glow`.
- Planos detalle (`api.detalle({ draw })`, `engine/detalle.js`): el dibujo recibe el marco en coordenadas de pantalla.
  Los de cada sala se exportan desde su `*.art.js` (Mesón: foto, menú, haba; Sistemas: regletero, Brais, la Redacción
  a oscuras; Comercial: portada, anuncio, página 7…). Hoja de todos: `node tools/capturas-arte.mjs --solo=insertos`.
- Iconos del inventario (`content/items.js`, 28×18): colores planos; el contorno lo añade el motor.
- Retratos del móvil: los de quien no está en ninguna sala, en `content/lib/retratos.js`; el resto se recortan del
  sprite (`cabeza.movil`).
- Fuera de esta guía (no se tocan): la pantalla de título (`content/titulo.js`) y los créditos finales.

## 7. Kit común (`content/lib/kit.js`) y piezas (`content/rooms/art/lib-limpio.js`)
| | qué |
|---|---|
| `kit.PLANTA`, `kit.DEPTO`, `kit.INK`, `kit.PAPEL` | código de color: banda de placa por planta y acento por departamento |
| `kit.micro`, `kit.microW`, `kit.microLineas` | microfuente 3×5 (4 px por carácter, tildes y Ñ; sin «¿¡») |
| `kit.texto(g, txt, x, y, w, h, { color, align, fuente })` | texto ENTERO sobre su soporte (fuente del juego si cabe, si no 3×5); si no cabe, lo apunta `kit.registro` y la auditoría falla |
| `kit.placaW`, `kit.placaSalaW`, `kit.flechaPx`, `kit.miles` | medidas de las placas, flechas, cifras con punto de miles |
| `kit.registro` | caja de cada placa/rótulo/texto: la auditoría comprueba que estén enteros y dentro de la sala |
| `lib-limpio.js` | `L` (tinta y materiales), `caja`, `polyC`, `plano`, `sombra`, `techo`, `pared`, `suelo`, `ventana`, `puertaAbierta`, `nucleo` (escaleras y ascensor), `mesa`, `planta`, `cartel`, `rosconCaja`, `espumillon`, `bola`, `placa`/`placaSala`/`rotuloZona`/`umbral` |

Ejemplo completo (núcleo, zonas, placas, mesa con walkbox en U, PNJ sentado y tras la mesa, penumbra):
`tools/demo-rediseno.js`; plantilla: `content/rooms/art/_plantilla.art.js`.

## 8. Motor (lo que el arte puede pedir)
| qué | en el arte | notas |
|---|---|---|
| pose sentada | NPC `at: [x, y, dir], pose: 'sentado' \| 'tras_mesa'` (también en `positions`) | `y` = pies en el suelo; `tras_mesa` = de la cadera arriba, el mueble delante tapa el resto (objeto `layer: 'sorted'` con `zy` mayor, o `foreground`) |
| penumbra | `penumbra(view, t) → { color, alpha, spots: [[cx, cy, rx, ry], { rect }], actor, actores } \| null`; NPC `luz: 0..1` | se oscurece todo menos los focos; los actores, al 22 % |
| walkbox con forma | varios polígonos (unión); `scale` propia por walkbox | se puede estar detrás, delante y a la cabecera de un mueble; ordénalo con `layer: 'sorted'` + `zy` |
| oclusores | `foreground` · `layer: 'front'` · `layer: 'sorted'` + `zy` · `prop: true` | nunca tapan una cara ni > 20 % de cabeza+torso de quien habla |
| ver hotspots | — (automático) | lo interactivo debe verse sin él; con él, se resalta con el canto vivo y el nombre; los rótulos no se pisan (se apartan y llevan línea guía) |
| tamaño mínimo | — (automático: 12×10 ratón, 16×12 táctil) | aun así, dibuja lo interactivo ≥ 12×10 (regla R1 de la auditoría) |
| `rediseno: true` | en el `export default` del arte | activa las reglas estrictas de la auditoría para tu sala |

## 9. Vista previa, capturas y pruebas
- Navegador: `node tools/serve.mjs 8080` → `http://localhost:8080/?room=<id>` (`&debug=1`: walkboxes, hotspots e ids).
- `node tools/sala.mjs <sala>`: la sala en todos los actos (limpia, depuración y «ver hotspots») y el informe de PNJ.
- `node tools/capturas-arte.mjs [--solo=…]`: `tools/shots/final-*.png` (salas, reparto, duelo, móvil, clímax, epílogo,
  insertos y la hoja `final-resumen.png`).
- `node tools/test-arte.mjs`: todas las salas en todos sus estados sin errores, todo el reparto en todas sus
  animaciones y variantes, ni rastro de tramado en los fondos y colores dominantes distintos.
- `node tools/check.mjs` y `node tools/test-all.mjs --sala=<sala>` (todo lo que toca a tu sala).

## 10. Lista de comprobación para artistas de fondo
1. Lee la descripción de tu sala en la biblia §3 (y lo que dicen los «Mirar») y la tabla de estados por acto.
2. Geometría en `<sala>.art.js`; dibujo en `lib-<sala>-limpia.js`. No cambies ids ni claves de `layout` sin el autor
   de la lógica.
3. Pinta en planos (§2): 2-3 colores de arquitectura + 3-4 acentos; nada de verde vivo en paredes y suelos; un patrón
   grande como mucho; contorno oscuro solo en lo que se toca; carteles cortos, enteros y legibles.
4. Lo interactivo ≥ 12×10 px y a la vista sin «ver hotspots»; lo que cambia con la historia, con `sprites` por estado.
5. PNJ: `at` (pies), `walkTo` a un lado (≥ 24 px) y fondo que los recorte (cabeza y torso ≥ 80 % a la vista).
6. Comprueba (§9) y mira las capturas a 1×: ¿se lee en un segundo?

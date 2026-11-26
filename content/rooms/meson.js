// SALA `meson` — el reservado del Mesón La Bobina, pegado a la rotativa (NAVIDAD · tanda 4: [N14] [N17]). Solo sale en
// el epílogo (sábado, 0:50; content/escenas/final.js): no tiene salidas ni nada que se pueda tocar; la escena coloca al
// reparto y cambia los estados del atrezzo. Arte: content/rooms/art/meson.art.js.
// Estados: `roscon_cena`: entero | cortado; `jamon_ramirez`: mesa | cabecera (oculto hasta que llega Celestino);
// `puerta_calle`: cerrada | abierta. Ocultos hasta su momento: `fardo_periodicos`, `croquetas`; `foto_1998`, colgada hasta
// que la descuelga Íñigo.
// Partida guardada aquí (el autoguardado al entrar, o una ranura a mitad del epílogo): al cargarla, el epílogo vuelve a
// empezar desde el rótulo (`onEnter` con `api.restoring`); el clímax ya está hecho.
import { buildRoom } from '../lib/room.js';
import art from './art/meson.art.js';

export default buildRoom({
  id: 'meson',
  name: 'Mesón La Bobina',
  music: 'm_final',
  soloEscena: true,                       // (tools/check.mjs: ninguna salida lleva aquí, a propósito)
  flags: {},
  objects: [
    { id: 'mesa', name: 'mesa', hotspot: false },
    { id: 'menu_cena', name: 'menú', hotspot: false },
    { id: 'roscon_cena', name: 'roscón', hotspot: false, state: 'entero', states: ['entero', 'cortado'] },
    { id: 'jamon_ramirez', name: 'jamón', hotspot: false, visible: false, state: 'mesa', states: ['mesa', 'cabecera'] },
    { id: 'croquetas', name: 'croquetas', hotspot: false, visible: false },
    { id: 'fardo_periodicos', name: 'fardo de periódicos', hotspot: false, visible: false },
    { id: 'foto_1998', name: 'foto', hotspot: false },
    { id: 'puerta_calle', name: 'puerta', hotspot: false, state: 'cerrada', states: ['cerrada', 'abierta'] },
  ],
  actors: [],
  async onEnter(api) {
    // una partida guardada a mitad del epílogo (o tras él) vuelve a verlo entero; la vista previa de las herramientas
    // (enterRoom con restore en una partida sin clímax) no lo lanza
    // (sin esperar: la carga termina y el epílogo sigue como una escena más)
    if (api.restoring && api.flag('lector_derribado') && !api.game.cutscene) api.game.runScript((a) => a.scene('final'), { label: 'meson: epílogo' });
  },
}, art);

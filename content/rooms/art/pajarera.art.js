// SALA `pajarera` (en pantalla y en las placas: «DESPACHOS», antes «DIRECCIÓN»; el apodo no se enseña nunca, orden i) — ARTE Y GEOMETRÍA.
// Paquete P2 del rediseño (docs/GUIA_REDISENO.md §2, §4, §9-§12; propuesta §4.5). 320×144, planta 1, FL = 96.
// De izquierda a derecha:
//   · el TABIQUE DE CRISTAL hacia la Redacción (con la puerta: `pajarera_a_pecera`; placa «1 REDACCIÓN ◄ / REDACCIÓN WEB»):
//     a través se ve lo que hay de verdad al otro lado, el VESTÍBULO DE PLANTA de la Redacción (yeso gris azulado,
//     zócalo de piedra, linóleo con la franja guía, el tótem «PLANTA 1» y el ficus); persiana a media altura desde 2015
//     (`persiana`) en el cristal
//   · la ZONA DEL CONSULTOR: pared de pósits, la matriz 2×2 (COSTE entero), el pósit de Evaristo asomando por la esquina
//     de PRESCINDIBLE; el sofá blanco con Íñigo SENTADO; el Lector Medio aparcado como expositor de Marketing delante de
//     los pósits (nunca junto a una mesa de mando); el Titulator en su ATRIL propio, pantalla de 30×19 legible
//   · DIRECCIÓN: la mesa grande con su cartelito «RESERVADO», el cuenco y el informe en blanco; el ventanal a la ciudad
//     detrás; el perchero de latón; la mesa de Gervasio (sentado tras ella en el Acto II) con tres móviles; la puerta
//     de la Sala (ABIERTA con su cuña, como se ve desde dentro; cerrada solo en el Acto III hasta el clímax) con su
//     pantallita de estado y la placa «1 AMAZONAS / SALA DE REUNIONES»; la hoja de reservas.
// En esta planta no hay director de periódico: ni retrato, ni placa, ni alusión.
// Estados: pantalla_titulator (estado `ayudame` medio segundo en la 3.ª mirada; vacía en el Acto III), puerta_sala
// (EN CURSO / LIBRE / OCUPADO HASTA 2031), hoja_reservas (folio del Acto III), persiana (fija, a media altura).
import { pajareraLimpia } from './lib-pajarera-limpia.js';

const W = 320;
const FL = 96;

/** ¿Cerrada? Solo en el Acto III mientras Íñigo tiene la sala «OCUPADA hasta 2031» (se abre para el clímax). */
export const salaCerrada = (v) => !!v.flag('acto_3_iniciado') && !(v.flag('sala_abierta') && v.flag('ruben_libre'));

// ================================================================== OBJETOS
/** el Titulator en su atril: portátil plateado de cara a la sala, pegatina sonriente; la pantalla (30×19) rota titulares
 *  en 3 líneas de 3×5; estado `ayudame`: «AYÚDAME / ARMARIO / 27» en rojo. Acto III: el atril vacío. */
const TITULARES = [                       // 3 líneas de 8 caracteres como máximo (34 px): siempre enteras
  ['EL IBEX', 'ABRE', 'PLANO.'], ['UN TRUCO', 'SENCILLO', 'HEREDAR'], ['7 FALLOS', 'CON TU', 'PENSIÓN'],
  ['PAPEL:', 'MUERTO', '10 VECES'], ['LA PRIMA', 'SUBE. Y', 'TU PERRO'],
];

// ================================================================== GEOMETRÍA
const layout = {
  pajarera_a_pecera: { rect: [3, 42, 37, 54], walkTo: [24, 110], face: 'left' },
  persiana: { rect: [2, 14, 38, 26], walkTo: [24, 110], face: 'up' },
  postits: { rect: [44, 22, 46, 44], walkTo: [70, 114], face: 'up' },
  matriz_2x2: { rect: [90, 16, 64, 42], walkTo: [122, 110], face: 'up' },
  posit_evaristo: { rect: [154, 44, 13, 12], walkTo: [156, 110], face: 'up', priority: 2 },
  sofa: { rect: [60, 72, 62, 28], walkTo: [100, 116], face: 'up' },
  pantalla_titulator: { rect: [120, 55, 42, 32], walkTo: [140, 110], face: 'up', priority: 1,
    },
  mesa_direccion: { rect: [162, 64, 70, 36], walkTo: [196, 114], face: 'up', layer: 'sorted', zy: 101, prop: true, cache: true, cachePad: 12 },
  perchero: { rect: [232, 30, 16, 68], walkTo: [240, 110], face: 'up' },
  ordenador_gervasio: { rect: [268, 58, 20, 22], walkTo: [270, 112], face: 'up', layer: 'sorted', zy: 102, prop: true },
  hoja_reservas: { rect: [270, 38, 16, 22], walkTo: [282, 110], face: 'up', priority: 1 },
  puerta_sala: { rect: [286, 20, 34, 78], walkTo: [302, 108], face: 'right' },
  // PNJ (docs/GUIA_REDISENO.md §10)
  lector_medio: { at: [50, 106, 'right'], walkTo: [26, 124], face: 'right' },
  inigo_sinergia: { at: [92, 98, 'down'], pose: 'sentado', walkTo: [66, 126], face: 'right' },
  // Acto II, tras su mesa; Acto III (§5.10), de pie de guardia junto a la puerta de la Sala, sin taparla
  gervasio_acta: { at: [262, 97, 'down'], pose: 'tras_mesa', walkTo: [236, 126], face: 'right',
    positions: { mesa: { at: [262, 97, 'down'], pose: 'tras_mesa' }, puerta: { at: [276, 116, 'left'], walkTo: [248, 124], face: 'right' } } },
};

const ART = {
  room: 'pajarera',
  width: W,
  rediseno: true,
  scale: { yFar: 100, far: 0.9, yNear: 142, near: 1.02 },
  walkboxes: [{ id: 'suelo', poly: [[6, 104], [314, 104], [318, 142], [2, 142]] }],
  entries: { pecera: [30, 114, 'right'], sala_amazonas: [298, 114, 'left'] },
  layout,
};
export default pajareraLimpia(ART, { W, FL, TITULARES, salaCerrada });


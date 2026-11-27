// SALA `catacumba` — REDACCIÓN DE PAPEL / CIERRE (apodo, solo en boca de los personajes: la Catacumba). Arte y geometría
// (rediseño, docs/GUIA_REDISENO.md §8, §10). Biblia §3.4 + adenda §3.6. Planta 1, AL LADO de la Redacción web y al mismo
// nivel (orden de dirección 2): a la izquierda, la puerta doble abierta con el umbral de latón y la placa del kit
// «1 REDACCIÓN ◄ / REDACCIÓN WEB»; por ella se ve el azul de las pantallas. La placa esmaltada «TALLERES» (que antes
// colgaba en la puerta del Office) cuelga aquí dentro, sobre el camastro. Tres zonas con su suelo, filete y pilastra: la mesa de TEODORO (camastro tras
// la cortina, el fax y el teléfono rojo bajo su cartel «ROTATIVA», el tipómetro; Teodoro SENTADO frente al fax, de perfil,
// con la mesa por delante), la PARED DE CIERRE (reloj de las 20:59, galería de ex-jefes de cierre, cajonera
// de tipos; el fax enmarcado cuelga en la pared de Teodoro, crítica 3 · N3) y la mesa de AURORA (cartel, Libro de Estilo y tableta calzando la pata, bolis rojos). Galeradas colgadas como
// jamones, conductos viejos del aire en el techo (edificio de 1987), bombillas desnudas. Primer plano: bobinas de papel (oclusor que no tapa a nadie).
import { catacumbaLimpia } from './lib-catacumba-limpia.js';

const W = 320;

// ------------------------------------------------------------ geometría
const FL = 97;                       // línea pared / suelo
const FAX = { x: 103, y: 77 };       // el fax, sobre la mesa de Teodoro (a su derecha: Teodoro lo mira de perfil)
const DESK_Y = 91, DESK_ZY = 110;    // tablero de la mesa de Teodoro; z de su frente (quien está más abajo va delante)
const FAX_ENM = { x: 89, y: 40, w: 16, h: 22 };   // crítica 3 · N3: el fax enmarcado, en la pared de Teodoro (nadie delante)
const layout = {
  catacumba_a_pecera: { rect: [3, 26, 42, 72], walkTo: [30, 112], face: 'left' },
  galeradas: { rect: [74, 15, 98, 24], walkTo: [120, 112], face: 'up' },
  camastro: { rect: [44, 52, 34, 33],   // [N15] (hasta la papelera de Teodoro, que va debajo, a la derecha)
    walkTo: [62, 112], face: 'up' },
  mesa_teodoro: { rect: [98, DESK_Y, 72, 20], layer: 'sorted', zy: DESK_ZY, prop: true, cache: true, cachePad: 6 },
  fax: {
    rect: [FAX.x, FAX.y, 26, 17], walkTo: [148, 114], face: 'left',   // [P3] de lado: no tapa el fax ni a Teodoro
    layer: 'sorted', zy: DESK_ZY + 1,
  },
  telefono_rojo: {
    rect: [131, 79, 16, 15], walkTo: [139, 113], face: 'up', layer: 'sorted', zy: DESK_ZY + 1, cache: true, cachePad: 12,
  },
  tipometro: { rect: [134, 89, 28, 11], walkTo: [150, 113], face: 'up', layer: 'sorted', zy: DESK_ZY + 1, cache: true, cachePad: 4 },
  reloj_2147: { rect: [176, 29, 22, 22], walkTo: [187, 114], face: 'up' },
  fotos_jefes_cierre: { rect: [198, 27, 42, 26], walkTo: [214, 114], face: 'up' },
  fax_enmarcado: { rect: [FAX_ENM.x, FAX_ENM.y, FAX_ENM.w, FAX_ENM.h], walkTo: [72, 114], face: 'up' },
  // [N15] la factura de la devolución por la tecla 2 (0,40 €), grapada en la pared de Teodoro, sobre el fax
  factura_fax: { rect: [107, 56, 12, 13], walkTo: [116, 112], face: 'up' },
  // [N15] la papelera de Teodoro, junto a su mesa: tras el corte, con las ocho de abajo dentro
  papelera_teodoro: { rect: [63, 85, 15, 18], walkTo: [70, 116], face: 'up', priority: 2 },
  // [N-FAX] el montón de hojas del suelo, a los pies de Teodoro (crece toda la noche: 4 estados) y el cuadernillo
  // «PELLEJO, B.» en la estantería del archivo, desde la página 7 cerrada
  monton_hojas: { rect: [74, 96, 14, 10], walkTo: [112, 118], face: 'left', layer: 'sorted', zy: 105 },
  cuadernillo: { rect: [302, 62, 16, 10], walkTo: [290, 116], face: 'right' },
  cartel_aurora: { rect: [248, 36, 50, 30], walkTo: [266, 114], face: 'up' },
  libro_estilo: { rect: [244, 89, 28, 11], walkTo: [258, 114], face: 'up' },
  bolis_aurora: { rect: [284, 62, 14, 20], walkTo: [290, 114], face: 'up', priority: 1 },
  corrector_aurora: { rect: [275, 88, 14, 12], walkTo: [280, 116], face: 'up', priority: 2 },
  // Teodoro SENTADO frente al fax, de perfil (la mesa le tapa las rodillas). `telefono` = su sitio al teléfono rojo en la
  // escena 7.3a: de pie delante de la mesa, a la derecha del aparato, mirándolo. Bruno le habla desde la izquierda.
  teodoro_cuerpodoce: { at: [94, 104, 'right'], pose: 'sentado', walkTo: [66, 124], face: 'right', positions: { telefono: { at: [152, 113, 'left'] } } },
  aurora_galerada: { at: [232, 108, 'right'], walkTo: [206, 124], face: 'right' },
};

const ART = {
  room: 'catacumba',
  width: 320,
  rediseno: true,
  scale: { yFar: 100, far: 0.86, yNear: 142, near: 1.0 },
  // suelo con forma: la mesa de Teodoro (frente hasta y 110) y las bobinas del rincón quedan fuera del suelo
  walkboxes: [
    { id: 'izq', poly: [[8, 104], [100, 104], [100, 142], [30, 142], [30, 116], [8, 116]] },
    { id: 'centro', poly: [[98, 111], [312, 111], [318, 142], [98, 142]] },
    { id: 'fondo_der', poly: [[168, 104], [312, 104], [312, 112], [168, 112]] },
  ],
  entries: { pecera: [32, 116, 'right'] },
  layout,
};

export default catacumbaLimpia(ART, { W, FL, FAX, DESK_Y, DESK_ZY, FAX_ENM });

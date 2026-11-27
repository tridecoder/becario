// P4 · CLÍMAX (plan de comedia: §4.7 Celestino por la tele, §4.5 Begoña, §7.5 floja «siguientes pasos» con
// Gervasio escondido, §7.6 hurtByPair de Rubén —en content/duelo.js—, §7.7 derrota sin titular, §8.4 la hora).
// Antes: PAQUETE D · CLÍMAX (biblia §7.4, P16) con los insertos de la adenda §9.4, §9.5, §9.6 (A/B) y §9.7 (orden final),
// duelo D4 de Íñigo (biblia §6.4-6.5; mazo ampliado con R15/R16 al final, adenda §7.2). Lo importa ./../rooms/sala_amazonas.js.
// Al acabar, lanza la escena del FINAL 7.5 del paquete A: api.scene('final') (si no existe, el motor solo avisa).
// ENMIENDA E2 §5.5-5.6: Evaristo entra en el camino principal. Mazo D4 con R16 en el quinto puesto, PUNTOS_D4 = 5 y un
// TERCER REMATE (`correo_evaristo`, atScore 5): Bruno envía el correo «en el momento oportuno» y Evaristo llama a la sala
// por el teléfono de conferencias (CONTROLLING) y desmonta los 48.000 € (`heroeDeLaComa`). Tras el empujón, la factura
// de Begoña, con coma. Fuera la frase críptica de la coma (`correoQueSeEscapa`) y las coletillas de §7.2; `onWin` de
// Íñigo en una línea (fase B (14)). El Lector Medio sigue sin presidir: de pie junto a la pantalla, y su empujón, igual.
import { SFX, fundidoBlanco } from './planta_noble.js';
import artAdmin from '../rooms/art/administracion.art.js';
import artSala, { LECTOR_AT, detalleAtrezo } from '../rooms/art/sala_amazonas.art.js';
import { getFrame } from '../../engine/sprites.js';
import { rect, hline, label, ellipse, line, px } from '../../engine/draw.js';
import { auricularRojo, cableRizado } from '../actors.js';

const INIGO = 'inigo_sinergia', GERV = 'gervasio_acta', LECTOR = 'lector_medio', RUBEN = 'ruben', BEGONA = 'begona_triplicado';
const EV = 'evaristo_salvedad';
const sayI = (api, t) => api.sayAs(INIGO, t);
const sayG = (api, t) => api.sayAs(GERV, t);
const sayR = (api, t) => api.sayAs(RUBEN, t);
const sayBe = (api, t) => api.sayAs(BEGONA, t);

// staging (coordenadas de la sala rediseñada, docs/GUIA_REDISENO.md §5; la puerta es la entrada `pajarera` del arte).
// Mesa en el centro con la cabecera a la DERECHA (Gervasio, de vuelta del Vending [P14], de pie junto a su sillón vacío en [304, 112]); el Lector
// Medio, a la IZQUIERDA de la pantalla ([100, 120]); Íñigo presenta bajo la pantalla ([222, 122]). El Lector cae hacia
// la derecha, delante de la mesa (centro ≈ [137, 124]): nadie se pone delante del cartón caído ni de su pegatina.
const PUERTA = [30, 118];
const POR_DELANTE = [70, 138];       // los que entran por la puerta pasan por la franja delantera (no cruzan al Lector)
const SITIO_RUBEN = [276, 130];      // a la derecha del cartón caído, delante de Gervasio y de la cabecera
const SITIO_BEGONA = [250, 132];     // entre Íñigo y Rubén, frente a la pantalla; no tapa el cartón
const SITIO_TRAS_EMPUJON = [76, 128];    // Bruno, tras el ¡PLOF!: a la izquierda del Lector caído, sin taparlo
/** Entra por la puerta y va a su sitio por la franja delantera (sin pasar por encima del Lector Medio). */
async function entraPorDelante(api, id, [x, y]) {
  await api.walkActor(id, POR_DELANTE[0], POR_DELANTE[1]);
  await api.walkActor(id, x, y);
}

const SIGUIENTES_312 = 'Me alegra que lo preguntes. Diapositiva 312.';
export const DECK_D4 = ['R10', 'R12', 'R13', 'R05', 'R16', 'R01', 'R07', 'R15'];
export const PUNTOS_D4 = 5;          // 2 + remate A + 2 + remate B + 1 (R16) + remate C (E2 §5.5)

/** ¿Están puestas las condiciones de entrada al clímax (P16: «Usar puerta_sala con todo»)? */
export const climaxActivo = (api) => !!(api.flag('acto_3_iniciado') && api.flag('sala_abierta') && api.flag('ruben_libre'));
/** Réplicas del mazo D4 que Bruno conoce. */
export const replicasD4 = (api) => DECK_D4.filter(r => api.knowsReply(r)).length;
const enSala = (api, id) => { const p = api.actorPos(id); return !!(p && p.room === 'sala_amazonas' && api.isVisible(id)); };

// ---------------------------------------------------------------- duelo D4
export const duelInigo = {
  actor: INIGO,
  from: 'Íñigo Sinergia',
  to: 'Todos',
  cc: 'Toda la empresa',
  subject: 'Plan Cero Papel – Llamar a la rotativa para apagarla',
  assigned: 'Vacante (perfil ideal)',
  assignedWin: 'Íñigo Sinergia',
  // rediseño del duelo: lo que está en juego en el clímax (si gana Bruno, la rotativa no la apaga nadie)
  pregunta: '¿Quién apaga la rotativa?',
  veredicto: { verbo: 'APAGA', gana: 'NADIE', pierde: 'VACANTE' },
  // [simplificación] un escalón más en copia, para el fallo de más (aguanta cuatro: cinco réplicas bastan siempre)
  enCopia: ['Optimal', 'Mercados', 'la planta', 'toda la empresa'],
  sostener: 'movil',
  deck: DECK_D4,
  // [P9] Íñigo, con voz propia: van con sus réplicas nuevas R13, R05 y R07; las de R10, R12, R16, R01 y R15 son las
  // «opcionales» del guion (líneas extra). Las réplicas valen igual.
  attackText: {
    R10: 'Estamos analizando todas las opciones. Con un framework propio.',
    R12: 'El Plan Cero Papel hay que cerrarlo antes de fiestas. Es un quick win.',   // [N13]
    R13: 'Vacante, no es un despido: es una salida en valor.',
    R05: 'Esto, entre nosotros, es confidencial. Que no salga de esta sala.',
    R16: 'Eso es un detalle sin importancia, Vacante. No escala.',
    R01: 'Como ya expuse en mi anterior deck, que parece que nadie ha leído...',
    R07: 'Me consta que esto ya lo alineamos en el último comité.',
    R15: 'Lo he consultado con la IA y está de acuerdo conmigo. Al cien por cien.',
  },
  maxMisses: 4,                        // [simplificación] con 5 de 8 se gana siempre (con 3 fallos, no: ver duelo.js)
  intro: [],                          // la entrada la dice la escena (§7.4): «Perfecto. Te lo pongo por escrito.»
  hurt: ['Ese input no lo tenía en el framework.', 'Interesante. Lo pongo en azul.'],
  taunt: ['Ese input no escala.', 'Rosa. Emociones. Siguiente.'],
  finishers: [
    { atScore: 2, text: 'El Titulator es una inversión de 48.000 € al mes. Perfectamente auditada.', object: 'ticket_n1',
      wrongObject: { acta_reunion: 'Un acta. Muy analógico. Luego la leemos.', correo_evaristo: 'Controlling, en azul. Cuando haya algo firmado, lo leo.' },
      script: async (api, duel) => {
        await api.say('¿Auditada por quién? Para Sistemas, tu IA es un becario. Alta: julio.');
        if (!enSala(api, RUBEN)) {
          duel.hide();
          api.sfx('door');
          api.placeActor(RUBEN, 'sala_amazonas', PUERTA[0], PUERTA[1], 'right');
          api.show(RUBEN);
          await entraPorDelante(api, RUBEN, SITIO_RUBEN);
          api.faceActor(RUBEN, INIGO);
          duel.show();
        }
        await sayR(api, 'Hola. Soy la inversión.');
        await sayI(api, '...Eso es una alucinación.');
        // [C1] 1: fuera «No. Es un becario. Es más barato, pero se nota.»: Brais saluda con la mano, sin texto
        api.faceActor(RUBEN, 'down');
        await api.anim(RUBEN, 'reach', 650);
        await api.wait(250);
      } },
    { atScore: 4, text: 'Esto ya lo ha decidido la Reunión de Dirección.', object: 'acta_reunion',
      wrongObject: { ticket_n1: 'Eso ya me lo has enseñado. No escala dos veces.' },
      script: async (api) => {
        await api.say('Acta de la última reunión. Acuerdos: uno, pedir más café. Dos, ninguno más.');
        await sayG(api, 'Es la que hay. Las demás no las escribí.');
      } },
    // E2 §5.5 · remate C: el correo de Evaristo, «en el momento oportuno»
    { atScore: 5, text: 'Cuarenta y ocho mil al mes. Firmado. Fin del hilo.', object: 'correo_evaristo',
      wrongObject: { ticket_n1: 'Eso ya me lo has enseñado. No escala dos veces.',
        acta_reunion: 'Un acta de café. Ya la he leído.' },
      script: (api, duel) => heroeDeLaComa(api, duel) },
  ],
  // plan §7 (paquete común): CC que crece y derrota propia; sin titular (el Titulator es Rubén y está en la sala)
  cc1: 'Optimal Brains & Partners',
  defeatLine: 'RESPUESTA AUTOMÁTICA DE OPTIMAL BRAINS: «Gracias por su feedback.»',
  defeatLines: ['Asignado a Vacante. Llama tú a la rotativa.', ['player', 'Ni hablar.']],
  // §7.5: la floja «¿Y cuáles son los siguientes pasos?» (solo D4): Gervasio se agacha tras su sillón (se le ve la
  // cortinilla, arte) mientras Íñigo contesta con la 312. (Una sola cadena: el motor no admite aquí dos líneas.)
  weakAnswers: { '¿Y cuáles son los siguientes pasos?': SIGUIENTES_312 },
  say: async (api, line) => {
    if (line !== SIGUIENTES_312) { await sayI(api, line); return; }
    const esconde = enSala(api, GERV);
    if (esconde) { api.hide(GERV); api.setFlag('sala_amazonas_gervasio_agachado', true); api.sfx('whoosh'); await api.wait(300); }
    try { await sayI(api, [SIGUIENTES_312, '«Siguientes pasos de los siguientes pasos».']); }
    finally { if (esconde) { api.setFlag('sala_amazonas_gervasio_agachado', false); api.show(GERV); } }
  },
  onWin: async (api) => {
    api.setFlag('duelo_inigo_ganado', true);
    await sayI(api, 'Ni un gesto en contra. Ni una pregunta. El mejor lector que he tenido.');   // E2 fase B (14)
    // [PA] E5 §2.6.1: las caras, al cartón (0 líneas). El tambaleo y la megafonía, en sala_amazonas.js `update`.
    for (const id of [INIGO, GERV, 'maripaz_remitido', RUBEN]) if (enSala(api, id)) api.faceActor(id, LECTOR);
  },
  onLose: async (api) => {
    // «el duelo vuelve a empezar: Íñigo regresa a la diapositiva 247» (se reintenta Hablando con él, regla 6.2.6)
    // ([P11] fuera el gesto del pósit: Bruno ya está en «Prescindible» desde la FIRMA)
    await api.anim(INIGO, 'reach', 400);
    await sayI(api, 'Siguiente.');
    // [P7] si faltan réplicas, el motor dice «Me faltan réplicas. Están apuntadas en la libreta.» y, para que no se oigan
    // seguidas, Bruno no dice esta; si no faltan, sí
    if (!faltanApuntadas(api)) await api.say('Le vuelvo a hablar. Un consultor siempre tiene un hueco en la agenda.');
  },
};

/** [P7] ¿Le falta a Bruno alguna réplica del D4 con su pista apuntada en la libreta? (la misma cuenta que hace el
 *  motor, engine/duel.js, para decir `pistas.repaso` tras la derrota) */
function faltanApuntadas(api) {
  const D = api.game.content.duels, PL = D.pistas;
  if (!PL || !PL.repaso) return false;
  const orden = (D.pairs || []).map(p => p.id), bits = Number(api.flag(PL.flag)) || 0;
  return DECK_D4.some(id => { const p = (D.pairs || []).find(x => x.id === id); const b = orden.indexOf(id); return p && !api.flag(p.flag) && b >= 0 && (bits & (1 << b)); });
}

async function abrirDuelo(api) {
  await api.duel('inigo');
}

// ---------------------------------------------------------------- 7.4 · entrada (con el inserto 9.4)
export async function climaxEntrada(api) {
  api.music('m_climax', 1);
  const primera = !api.flag('sala_amazonas_climax_visto');
  if (!api.flag('climax_entrada')) api.setFlag('climax_entrada', true);   // §8.4: el móvil pasa a las 20:59
  await api.cutscene(async () => {
    if (primera) {
      await api.wait(600);
      await sayI(api, 'Siguiente.');
      await api.wait(700);
      await sayI(api, ['Siguiente.', 'Perfecto. La 247, como veis, tiene mucho recorrido.']);
      await sayI(api, ['...y en la fase 3, el papel pasa a ser un recuerdo de marca.',
        '¿Vacante? Esto es una Reunión de Dirección. Los becarios no tienen voz.']);
      await api.say('Pero tienen correo.');
      await api.anim('bruno', 'reach', 500);
      await api.say('Respondo a todos.');
      // [C1] 4: el «a un metro» de la casa, por fin en boca de Bruno (solo la primera vez)
      await sayI(api, 'Estoy a un metro, Vacante.');
      await api.say('Por eso.');
    } else {
      await sayI(api, 'Siguiente.');
      await api.anim('bruno', 'reach', 400);
      await api.say('Respondo a todos.');
    }
    await sayI(api, 'Perfecto. Te lo pongo por escrito.');
  });
  api.setFlag('sala_amazonas_climax_visto', true);
  await abrirDuelo(api);
}

/** Hablar a Íñigo en el clímax antes de ganar: el duelo vuelve a empezar desde 0. */
export async function climaxReintento(api) {
  await sayI(api, 'Siguiente.');
  await api.say('Respondo a todos. Otra vez.');
  await sayI(api, 'Perfecto. Te lo pongo por escrito.');
  await abrirDuelo(api);
}

// ---------------------------------------------------------------- 7.4 · Empujar al Lector Medio (orden de la adenda 9.7)
/** Dónde queda el actor del Lector Medio caído: el centro del cartón tumbado (sprite `caido` de actors.js, origen en el
 *  centro), con los pies donde estaba la base y la cabeza hacia la derecha, delante de la mesa. */
function posCaido(api) {
  const p = api.actorPos(LECTOR);
  const x0 = (p && p.room === 'sala_amazonas' && !api.flag('lector_derribado')) ? p.x : LECTOR_AT[0];
  return [Math.round(x0 + 8 + 31 * 0.95), LECTOR_AT[1] + 4];
}
/** El Lector Medio queda caído (idempotente). */
function caer(api) {
  if (api.flag('lector_derribado')) return;
  const [x, y] = posCaido(api);
  api.setFlag('lector_derribado', true);
  api.setFlag('sala_amazonas_lector_cae', 0);
  api.placeActor(LECTOR, 'sala_amazonas', x, y, 'down');
}
void artSala;
export async function climaxEmpujon(api) {
  await api.cutscene(async () => {
    // Bruno se acerca por la izquierda del Lector Medio (de perfil, mirándole) y le da un toquecito
    await api.walkTo(LECTOR);
    api.face('right');
    await api.wait(300);
    await api.anim('bruno', 'reach', 450);
    // «Se inclina. Se inclina más.» (tres fotogramas: la variante `caeN` de actors.js, por el flag local)
    api.sfx('whoosh');
    api.setFlag('sala_amazonas_lector_cae', 1); await api.wait(260);
    api.setFlag('sala_amazonas_lector_cae', 2); await api.wait(170);
    api.setFlag('sala_amazonas_lector_cae', 3); await api.wait(110);
    // ¡PLOF! de cara contra el suelo, delante de la mesa: rebota, tiembla la sala, vuelan los catorce botellines
    caer(api);
    api.sfx(SFX.plof); api.shake(500, 3);
    api.setState('botellines', 'volando');
    api.sfx(SFX.botellines);
    const [x, y] = posCaido(api);
    api.placeActor(LECTOR, 'sala_amazonas', x, y - 3, 'down'); await api.wait(90);      // rebote
    api.placeActor(LECTOR, 'sala_amazonas', x, y, 'down'); await api.wait(90);
    api.placeActor(LECTOR, 'sala_amazonas', x, y - 1, 'down'); await api.wait(70);
    api.placeActor(LECTOR, 'sala_amazonas', x, y, 'down');
    await api.wait(520);
    api.setState('botellines', 'tumbados');
    api.sfx(SFX.botellines);
    // Bruno da un paso atrás (sin tapar al Lector Medio caído ni la pegatina) y lo mira
    await api.walkTo(SITIO_TRAS_EMPUJON[0], SITIO_TRAS_EMPUJON[1]);
    api.face('right');
    // plano detalle (guía §13.3): el reverso del cartón caído, con su pegatina, mientras suena su grabación
    await api.detalle({ titulo: 'EL REVERSO DEL LECTOR MEDIO', texto: 'Atrezo – Focus group 2014', x: 98, y: 4, w: 150, h: 60, draw: detalleAtrezo }, async (api) => {
      await api.wait(700);
      await api.sayAs(LECTOR, 'A mí lo que me interesa es la economía. Y ahorrar.');
    });
    await sayG(api, 'Lo que diga el Lector Medio.');
    // §4.7 · la tele de videollamadas se enciende sola: «ENTRADA 1», Celestino retransmite desde el vestíbulo
    api.setState('tele_amazonas', 'entrada_1');
    api.sfx('beep');
    await api.wait(400);
    await api.megafonia('celestino', ['¡Al suelo el Lector Medio! ¡Penalti! ¡Penalti clarísimo!',
      '¡Que lo mire el árbitro! ¡Que lo mire!'], { blocking: true, etiqueta: 'ENTRADA 1', sfx: false });
    await api.wait(900);                                           // (silencio)
    await sayG(api, '...Lo que diga el árbitro.');
    api.setState('tele_amazonas', 'normal');
    api.sfx('click');
    await api.wait(1200);                                          // (silencio)
    await sayI(api, '...¿Y quién ha validado la fase 1?');
    await api.wait(1800);                                          // (silencio largo; alguien deja de teclear)
    await sayG(api, 'Diecinueve años y nadie lo había preguntado.');
    await sayI(api, 'Era toda mi muestra.');                       // [C1] 10
    await api.wait(700);                                           // saca su matriz 2x2. Se busca. Se encuentra.
    await sayI(api, ['«Prescindible. Caro.»', 'Es la primera vez que la matriz me pone en algún sitio.']);
    // adenda 9.5 · la diapositiva 248
    api.sfx('computer');
    api.setState('proyector', 'diapo_248');
    await api.wait(500);
    await api.sayFrom('proyector', 'EL VIAJE CONTINÚA');
    await sayI(api, '...Ahora no.');
    // [P12] [P14] en el cinturón de Íñigo chisporrotea el walkie de Eventos: Pilar cierra su noche (Íñigo no contesta)
    const ini = api.game.actors[INIGO];
    const walkie = ini ? { at: [ini.x, ini.y - 56] } : {};
    api.sfx('beep');
    await api.sayAs('pilar_escaleta', 'Ponente, aquí Eventos. Croquetas en posición. ¿Subes? Cambio.', walkie);
    api.faceActor(INIGO, 'down');                                  // Íñigo mira el walkie. No contesta.
    await api.wait(1100);
    await api.sayAs('pilar_escaleta', 'Recibido. Empezamos sin ponente. Cambio y corto.', walkie);
    // Begoña y la factura (Brais se la ha subido del armario). [P11] cuatro líneas: fuera el taxi, el recorte a 35,52,
    // el sello, «al lado del ministro» y la de Brais con el atún (con Evaristo ya ganador)
    api.sfx('door');
    api.placeActor(BEGONA, 'sala_amazonas', PUERTA[0], PUERTA[1], 'right');
    api.show(BEGONA);
    await entraPorDelante(api, BEGONA, SITIO_BEGONA);
    api.faceActor(BEGONA, INIGO);
    await sayBe(api, ['Factura de Optimal Brains. Cuarenta y ocho euros. Con coma.', 'Con lo que nos deben hay para un contrato.']);
    if (!enSala(api, RUBEN)) { api.placeActor(RUBEN, 'sala_amazonas', SITIO_RUBEN[0], SITIO_RUBEN[1], 'up'); api.show(RUBEN); }
    api.faceActor(RUBEN, BEGONA);
    await sayR(api, '¿Con táper?');
    await sayBe(api, 'Con ticket.');
    // «Benita. Tira.» (por los altavoces, la voz de Teodoro por el teléfono rojo): un inserto en la esquina enseña
    // la Catacumba, con Teodoro al aparato, el auricular en la oreja y el cable rizado hasta el teléfono descolgado.
    api.sfx('phone');
    api.game.relojInserto = '20:59'; api.game.relojInsertoTic = null;
    api.game.hud = insertoTeodoro(api.game); api.game.hudTop = 0;
    try {
      await api.wait(700);
      // [P11] [P14] Aurora, de pie al lado de Teodoro: la primera vez en la noche que le pide algo, y por su nombre
      INS.habla = 'aurora_galerada';
      await api.sayAs('aurora_galerada', 'Tira, Teodoro.', { at: [INSERTO.x + (INSERTO.w >> 1), INSERTO.y + INSERTO.h + 16] });
      INS.habla = 'teodoro_cuerpodoce';
      api.game.relojInserto = '21:00'; api.game.relojInsertoTic = api.game.time; api.sfx('click');   // [C1] 18: tic. Las 21:00
      await api.wait(650);                                          // el tic se ve antes de que hable Teodoro
      await api.sayAs('teodoro_cuerpodoce', 'Benita. Tira.', { at: [INSERTO.x + (INSERTO.w >> 1), INSERTO.y + INSERTO.h + 16] });
      await api.wait(300);
    } finally { api.game.hud = null; INS.habla = null; }
    api.sfx(SFX.rotativa); api.shake(1800, 1);
    api.sfx(SFX.botellines);
    await api.wait(1400);
    if (!enSala(api, RUBEN)) { api.placeActor(RUBEN, 'sala_amazonas', SITIO_RUBEN[0], SITIO_RUBEN[1], 'up'); api.show(RUBEN); }
    api.faceActor(RUBEN, 'up');
    await sayR(api, '¿Eso que suena es el papel?');
    await api.say('Eso es el papel.');
  });
  caer(api);
  // fundido a blanco → final 7.5 (paquete A)
  const quitarBlanco = await fundidoBlanco(api, 1000);
  const [bx, by, bd] = (artAdmin.layout && artAdmin.layout[BEGONA] && artAdmin.layout[BEGONA].at) || [214, 96, 'down'];
  api.placeActor(BEGONA, 'administracion', bx, by, bd);
  if (api.game.content.scenes.final) {
    await api.fadeOut(0);
    quitarBlanco();
    await api.scene('final');
  } else {
    quitarBlanco();
    await api.scene('final');                                      // aún no existe: el motor solo avisa
  }
}

// ---------------------------------------------------------------- inserto: Teodoro al teléfono rojo, en la Catacumba
const INSERTO = { x: 6, y: 6, w: 92, h: 60 };
const INS = { habla: null };                                       // [P11] quién habla en el inserto (anima su boca)
/** [C1] 18: el reloj de la Redacción de papel en el inserto. Parado en las 20:59 toda la noche; en «Benita. Tira.» da
 *  un tic: 21:00 (solo aquí: los demás relojes de la casa siguen en las 20:59). `game.relojInserto` lo leen las pruebas. */
function relojInserto(g, cx, cy, hora, ink) {
  ellipse(g, cx, cy, 9, 9, ink); ellipse(g, cx, cy, 8, 8, '#9a9488'); ellipse(g, cx, cy, 7, 7, '#ffffff');
  for (let i = 0; i < 12; i += 3) { const a = i / 12 * Math.PI * 2; px(g, Math.round(cx + Math.sin(a) * 6), Math.round(cy - Math.cos(a) * 6), ink); }
  if (hora === '21:00') { line(g, cx, cy, cx - 4, cy, ink, 2); line(g, cx, cy, cx, cy - 6, ink); }   // las nueve en punto
  else { line(g, cx, cy, cx - 4, cy - 1, ink, 2); line(g, cx, cy, cx - 1, cy - 6, ink); }            // las 20:59, como en la sala
  px(g, cx, cy, '#cc2c20');
}
export function insertoTeodoro(game) {
  const t0 = game.time;
  // planos de color de la Redacción de papel (content/rooms/art/lib-catacumba-limpia.js): pared ocre, zócalo verde
  // oscuro, la mesa de nogal; contorno oscuro en lo que se toca
  const K = { ink: '#1c120e', pared: '#c29a58', paredSh: '#a17c40', zocalo: '#2f5c42', madera: '#8c5631', maderaSh: '#623a1f',
    papel: '#f3ead0', rojo: '#cc2c20', rojoSh: '#8a1a14', marco: '#e2b444' };
  return (g) => {
    const { x, y, w, h } = INSERTO;
    const k = Math.min(1, (game.time - t0) / 180);                     // el inserto «se abre» de arriba abajo
    const hh = Math.max(2, Math.round(h * k));
    g.save();
    rect(g, x - 2, y - 2, w + 4, hh + 4, K.ink);
    rect(g, x - 1, y - 1, w + 2, hh + 2, K.marco);
    g.beginPath(); g.rect(x, y, w, hh); g.clip();
    rect(g, x, y, w, h, K.pared); rect(g, x, y, w, 3, K.paredSh);
    rect(g, x, y + 36, w, 10, K.zocalo); hline(g, x, y + 36, w, K.ink);
    rect(g, x, y + 46, w, h - 46, K.madera); rect(g, x, y + h - 4, w, 4, K.maderaSh); hline(g, x, y + 46, w, K.ink);   // la mesa
    // el cartel de la rotativa: «BENITA», entero, arriba a la derecha (nadie lo tapa)
    const cx0 = x + w - 40;
    rect(g, cx0, y + 5, 36, 13, K.ink); rect(g, cx0 + 1, y + 6, 34, 11, K.papel); rect(g, cx0 + 1, y + 6, 34, 2, K.rojo);
    label(g, 'BENITA', cx0 + 18, y + 6, K.rojoSh, { align: 'center' });
    // [C1] 18: el reloj de pared, entre el rótulo CIERRE y el cartel de la rotativa
    {                                                                // el tic: el reloj da un bote y se enciende un aro
      const dt = game.relojInsertoTic == null ? 1e9 : game.time - game.relojInsertoTic;
      const bote = dt < 120 ? -2 : dt < 240 ? -1 : 0;
      if (dt < 600) ellipse(g, x + 42, y + 15 + bote, 11, 11, '#f4d23c');
      relojInserto(g, x + 42, y + 15 + bote, game.relojInserto || '20:59', K.ink);
    }
    // el teléfono rojo, descolgado, sobre la mesa (a la derecha de Teodoro)
    const bx = x + 70, by = y + 47;
    rect(g, bx - 1, by - 1, 18, 8, K.ink); rect(g, bx, by, 16, 6, K.rojo); rect(g, bx, by + 4, 16, 2, K.rojoSh);
    rect(g, bx + 1, by - 3, 3, 2, K.rojoSh); rect(g, bx + 12, by - 3, 3, 2, K.rojoSh);
    // [P11] Aurora, de pie a la izquierda de Teodoro, mirándole
    const au = game.actors.aurora_galerada;
    if (au) {
      const sp = game.spriteOf(au);
      const habla = INS.habla === 'aurora_galerada';
      const { canvas } = getFrame(sp, habla ? 'talk' : 'idle', 'right', habla ? Math.floor(game.time / 160) % 3 : 0);
      const ax = x + 22, ay = y + h + 12;
      g.drawImage(canvas, Math.round(ax - (sp.ox + 1)), Math.round(ay - (sp.oy + 1)));
    }
    // Teodoro (sprite del juego, a escala 1), con el auricular en la oreja y el cable rizado hasta el teléfono
    const a = game.actors.teodoro_cuerpodoce;
    if (a) {
      const sp = game.spriteOf(a);
      const fr = Math.floor(game.time / 160) % 3;
      const { canvas } = getFrame(sp, INS.habla === 'aurora_galerada' ? 'idle' : 'talk', 'down', INS.habla === 'aurora_galerada' ? 0 : fr);
      const tx = x + 50, ty = y + h + 8;                             // pies (fuera del inserto: plano medio)
      g.drawImage(canvas, Math.round(tx - (sp.ox + 1)), Math.round(ty - (sp.oy + 1)));
      const top = ty - (sp.oy - (sp.headY || 0)) + 4;                // la frente (headY deja 4 px de pelo encima)
      auricularRojo(g, tx - 10, Math.round(top + 2));
      cableRizado(g, tx - 9, Math.round(top + 13), bx + 2, by + 1);
    }
    rect(g, x, y, 32, 9, K.ink); label(g, 'CIERRE', x + 2, y, '#f4e4b0');
    g.restore();
  };
}

// E2 §5.5 · remate C del duelo D4: el correo de Evaristo «en el momento oportuno». Se dice con el hilo oculto (la
// ventana del correo tapa el globo de arriba): Bruno pulsa «Enviar»; cuatro plins; suena el teléfono de conferencias y
// Evaristo habla por el altavoz (globo arriba con la etiqueta CONTROLLING; no entra en la sala).
const evTel = (api, t) => api.megafonia(EV, t, { blocking: true, etiqueta: 'CONTROLLING', sfx: false });
async function heroeDeLaComa(api, duel) {
  if (duel) duel.hide();
  try {
    await api.say('Momento oportuno.');
    await api.anim('bruno', 'reach', 450);                         // pulsa «Enviar»
    for (let i = 0; i < 4; i++) { api.sfx(SFX.plin); await api.wait(160); }
    api.notice('De: Evaristo Salvedad · Asunto: Una coma', { color: '#F0F0A8', ms: 2600 });
    await api.wait(700);
    api.sfx('phone');                                              // el teléfono de conferencias: CONTROLLING
    await api.wait(600);
    await evTel(api, 'Buenas noches. Una cosita. Muy pequeña.');
    await sayI(api, '¿Evaristo? ¿Otra vez?');                         // [P14] Íñigo ya le conoce ([C1] 10: sin Gervasio)
    await evTel(api, 'Cláusula 12: punto de miles y coma decimal. «48,000» son 48 euros.');
    await sayI(api, '¡Es formato internacional! ¡Lo entiende todo el mundo!');
    await evTel(api, ['Cláusula 13: ley española. Lo oscuro, contra quien lo escribe.',
      'Cuatro meses pagando mil veces de más. Nos deben 191.808 euros.',
      'Lo he revisado tres veces. Era solo eso. Buenas noches.']);
    api.sfx('click');
    await api.wait(600);
    await api.sayAs(LECTOR, '...Y ahorrar.');
  } finally { if (duel) duel.show(); }
}

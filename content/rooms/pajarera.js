// SALA `pajarera` (en pantalla: «Despachos») — LÓGICA. Paquete P2 del plan de comedia (docs/guion2/PLAN_COMEDIA.md §4.1,
// §4.3, §5.10, §5.11, §6.3, §7.4-7.7, §8.3; ENMIENDA E1.5) y de la ENMIENDA E2 (L15, paso 11, fase B (2) sin el eco viral
// de Íñigo, fase B (15) D3 sin R14, §7.6 Íñigo, §4.2.3 Gervasio y el adhesivo, §8). El arte, en ./art/pajarera.art.js.
// Actos I-II: Íñigo (sofá) y el Lector Medio (expositor junto a los pósits: nunca en una mesa de mando); Gervasio en su
// mesa tras la reunión (`reunion_terminada`). Acto III: Gervasio EN LA PUERTA de la Sala hasta ganarle el duelo D3 (que
// se define aquí: se muda desde office.js); luego se va al Vending.
// ENMIENDA E5 (PD): §5.4 el Lector Medio sin murmullo (M23) y asintiendo sin globo en la opción de Gervasio (M25; su
// frase entera se queda en la chaqueta y en Hablar); C27-C31, C89-C91, M28 y R3.
// ENMIENDA E6 (PD): §5.2 D3 (R03 segunda, ataque «para... para...», sigue a dos asaltos), §2.6 B4 y B5 (Bruno no
// explica), §4.1 (E146-E177, X4; E177: fuera la grabación comentada por Gervasio).
// `puerta_sala`: Actos I-II, libre. Acto III: exige sala_abierta + ruben_libre + acta_reunion + ticket_n1; entonces entra
// en la Sala Amazonas, cuyo onEnter (P4) lanza el clímax 7.4.
// Al entrar, el Titulator anuncia la hazaña más reciente sin anunciar (§8.3), sin bloquear.
import { buildRoom } from '../lib/room.js';
import art, { salaCerrada } from './art/pajarera.art.js';
import { talk, seq, here, num } from './pecera.voces.js';
import { rect, hline, label } from '../../engine/draw.js';
import { cenaLeida } from '../lib/movil.js';
import { avisoReplicas, AVISO_OPCIONES } from '../duelo.js';

const I = 'inigo_sinergia', G = 'gervasio_acta', LM = 'lector_medio';
const GRABACION = 'A mí lo que me interesa es la economía. Y ahorrar.';
const acto3 = (api) => !!api.flag('acto_3_iniciado');
const PRESCINDIBLE = 'Busco mi pósit para volver a «Ideal». No hay forma: ya he hecho algo.';   // [P11]
const gv = (api, lines) => api.sayAs(G, lines);

// ------------------------------------------------------------------ §8.3: el Titulator anuncia tus hazañas
// [clave, condición, titular]. Sale la más reciente sin anunciar (aproximamos «más reciente» con el orden de la tabla,
// que es el orden del recorrido). La clave se guarda en `pajarera_titulares_vistos`.
const HAZANAS = [
  ['torno_abierto', 'torno_abierto', 'BECARIO SE PEGA A UN ORGANIGRAMA. EL ORGANIGRAMA, EN SHOCK'],
  ['chaqueta_en_lector', 'chaqueta_en_lector', 'UN BECARIO VISTE AL LECTOR MEDIO: LA CHAQUETA QUE LO CAMBIÓ TODO'],
  ['gertrudis_saludada', 'gertrudis_saludada', 'UN JOVEN DA LAS BUENAS NOCHES A UNA CAFETERA. LA CAFETERA, VIRAL'],
  // [P11] fuera el tercer tirón («BLOQUEADO»): el titular cuenta el primer apagón (la clave se queda)
  ['apagon_3', (api) => num(api, 'apagon_n') >= 1 && !api.flag('cms_vivo'), 'ALGUIEN DESENCHUFA UNA PANTALLA. LA WEB PUBLICA A OSCURAS'],
  ['cms_vivo', 'cms_vivo', 'UN BECARIO APAGA LA REDACCIÓN DESDE EL SÓTANO. ARRIBA, NI SE ENTERAN'],
  ['reunion_terminada', 'reunion_terminada', 'UN BECARIO PREGUNTA POR LOS SIGUIENTES PASOS. HAY HERIDOS'],
  ['mercados_huido', 'mercados_huido', 'UN REDACTOR DE MERCADOS HUYE DEL VENDING. DEJA UN TÁPER Y UN VACÍO'],
  // E6 §4.3: «BECARIO LLAMA A UN COLCHÓN…» se queda solo en la Sala (titular de la derrota de D1)
  ['casilla_hueco', 'casilla_hueco', 'UNA COMERCIAL SE QUEDA SOLA EN UNA REUNIÓN. Y LA AMORTIZA'],
  ['nota_gasto_presentada', 'nota_gasto_presentada', 'ADMINISTRACIÓN, EN ALERTA: UN BECARIO JUSTIFICA CON AZÚCAR'],
  ['casilla_firma', 'casilla_firma', 'UN HOMBRE QUE SOLO HABLA POR FAX SE CONTESTA A SÍ MISMO. LLORA'],
  ['pieza_recortada', 'pieza_recortada', 'UN BECARIO SE CORTA A SÍ MISMO. LA CONCLUSIÓN, DESAPARECIDA'],   // [N15] [N17]
  ['custodia_ablandada', 'custodia_ablandada', 'UN BECARIO CONSIGUE UN BOLI. LO DEVUELVE A LOS DIEZ SEGUNDOS'],
  ['correo_evaristo_listo', 'correo_evaristo_listo', 'UN SEÑOR ANUNCIA UN CORREO. LO QUE PASÓ DESPUÉS: NADA, DE MOMENTO'],
  ['herminia_de_alta', 'herminia_de_alta', 'UNA HERRAMIENTA CONSIGUE CONTRATO EN 40 SEGUNDOS. UN BECARIO, EN SHOCK'],
];
const cumple = (api, c) => (typeof c === 'function' ? c(api) : !!api.flag(c));
function hazanaNueva(api) {
  const vistos = Array.isArray(api.flag('pajarera_titulares_vistos')) ? api.flag('pajarera_titulares_vistos') : [];
  const nueva = HAZANAS.filter(([k, c]) => cumple(api, c) && !vistos.includes(k)).pop();
  if (nueva) api.setFlag('pajarera_titulares_vistos', [...vistos, nueva[0]]);
  return nueva;
}
// E6 §4.3 ([P17]: hoy «EL IBEX NO SE MUEVE…»): el primer titular se queda solo en la escena 7.2 (Redacción); fuera de los genéricos de Despachos
const GENERICOS = [
  'UN EMPRESARIO SE HACE RICO CON ESTE SENCILLO TRUCO: HEREDAR',
  'LA PRIMA DE RIESGO SUBE TRES PUNTOS: ASÍ AFECTA A TU PERRO',
  'LOS 7 ERRORES CON TU PLAN DE PENSIONES. EL 4 ES TENER PLAN',
  '¿CUÁNTO COBRA UN BECARIO EN 2026? TE LO CONTAMOS CUANDO COBRE',
  'EL VALOR REFUGIO DE 2026: TENER PISO Y CALLARSE',
  '10 RAZONES POR LAS QUE EL PAPEL HA MUERTO. LA 7 ES LA 3 OTRA VEZ',
];

/** §8.3: al entrar, si hay una hazaña nueva, la pantalla pita y la dice sola (no bloquea). En el Acto III el atril está
 *  vacío: tras la revelación de Rubén, el titular lo dice Bruno, contagiado (§4.6); antes, se guarda para luego. */
function titularAlEntrar(api) {
  if (acto3(api) && !api.flag('ruben_encontrado')) return;
  const nueva = hazanaNueva(api);
  if (!nueva) return;
  if (!acto3(api)) { api.sfx('beep'); api.titular(nueva[2], { from: 'pantalla_titulator', blocking: false }); }
  else api.titular(nueva[2], { blocking: false });
}

// La SÚPLICA de Rubén: plano detalle de la pantalla del Titulator; el titular se rompe en «AYÚDAME / ESTOY EN EL /
// ARMARIO 27», que se queda hasta el clic (≥ 4 s). Hasta que aparece Rubén, cada Mirar par la repite.
const SUPLICA = 'AYÚDAME ESTOY EN EL ARMARIO 27';
const ROTURA_MS = 1100;
function pantallaSuplica(g, r, t) {
  const { x, y, w, h } = r;
  const roto = t >= ROTURA_MS;
  rect(g, x, y, w, h, roto ? '#2a0606' : '#06140a');
  for (let yy = y; yy < y + h; yy += 2) hline(g, x, yy, w, roto ? '#1a0404' : '#041008');
  if (!roto) {
    const k = t / ROTURA_MS;
    // [P17] el titular del Ibex que tiembla y se rompe es el de la presentación (tanda 4: antes, el viejo «EL IBEX ABRE…»)
    ['EL IBEX NO SE MUEVE.', 'LOS EXPERTOS PIDEN', 'QUE NADIE SE ACERQUE'].forEach((l, i) => {
      const dx = Math.round(Math.sin(t / 37 + i * 2) * 10 * k * k);
      label(g, l, x + 10 + dx, y + 12 + i * 14, '#B6FF4D');
    });
    if (k > 0.5) for (let i = 0; i < 6; i++) { g.save(); g.globalAlpha = 0.5 * k; rect(g, x, y + ((i * 13 + Math.floor(t / 40) * 7) % h), w, 2, '#ff4a3a'); g.restore(); }
  } else {
    const parpadeo = (Math.floor(t / 90) % 23) === 0;
    ['AYÚDAME', 'ESTOY EN EL', 'ARMARIO 27'].forEach((l, i) => {
      label(g, l, x + w / 2 + (parpadeo ? 2 : 0), y + 10 + i * 18, i === 2 ? '#ffe0d8' : '#ff6a5a', { align: 'center', scale: 1 });
    });
  }
}
async function suplica(api, primera) {
  api.sfx('beep');
  api.setState('pantalla_titulator', 'ayudame');
  const lectura = 4200 * ((api.game.settings && api.game.settings.textSpeed) || 1);
  try {
    await api.detalle({ titulo: 'EL TITULATOR', texto: SUPLICA, w: 176, h: 64, color: '#ff8a7a', draw: pantallaSuplica }, async (api) => {
      await api.wait(ROTURA_MS);
      api.sfx('bad');
      await talk(api, [['T', SUPLICA, { ms: lectura, color: '#ff6a5a' }]]);
    });
  } finally { api.setState('pantalla_titulator', 'rotando'); }
  if (primera) {
    await api.say('Un titular pidiendo socorro. Con número de armario. Eso no es clickbait.');
    if (here(api, I)) await api.sayAs(I, 'Alucinaciones. Es normal en modelos tan avanzados.');
  } else {
    await api.say('Otra vez: «ARMARIO 27». Los titulares no se repiten. Las personas, sí.');
    if (here(api, I)) await api.sayAs(I, 'Sigue alucinando. Eso es que aprende.');
  }
}

async function mirarTitulator(api) {
  if (acto3(api)) {
    await api.say(['El atril está vacío. Íñigo se ha llevado el Titulator a la reunión.', 'Sin titulares, los Despachos parecen una oficina normal.']);
    return;
  }
  const n = api.inc('titulator_mirar_n');
  if (n === 3) {                                                    // paso 12: la 3.ª mirada
    await suplica(api, true);
    api.setFlag('vio_armario_27', true);
    return;
  }
  const nueva = hazanaNueva(api);
  // hasta que aparece Rubén, cada Mirar par repite la súplica (un titular recién ganado sale antes)
  if (!nueva && n > 3 && n % 2 === 0 && !api.flag('ruben_encontrado')) { await suplica(api, false); return; }
  if (nueva) { await talk(api, [['T', nueva[2]]]); return; }
  const g = num(api, 'pajarera_generico_n');
  api.setFlag('pajarera_generico_n', g + 1);
  await talk(api, [['T', GENERICOS[g % GENERICOS.length]]]);
  if (GENERICOS[g % GENERICOS.length].startsWith('10 RAZONES') && api.once('pajarera_razones_repetidas')) {
    await api.say('Son nueve razones. La séptima está repetida. Escribe como un becario.');
  }
}

// ------------------------------------------------------------------ puerta de la Sala Amazonas
async function entrarSala(api) {
  if (!acto3(api)) { api.sfx('door'); await api.goto('sala_amazonas', 'pajarera'); return; }
  if (!api.flag('sala_abierta') || !api.has('acta_reunion')) {
    if (here(api, G)) await gv(api, ['Sin acta de la anterior no se abre la siguiente. Es el reglamento.', 'Se escribió en una reunión.']);
    else await api.say('OCUPADO hasta 2031. Llamar a esta puerta es pedir una prórroga.');
    return;
  }
  if (!api.flag('ruben_libre') || !api.has('ticket_n1')) {
    await api.say(!api.flag('ruben_encontrado') ? 'Tengo el acta. Pero en el armario 27 sigue tecleando alguien.'
      : 'Tengo el acta. Pero sin el alta de Brais, Íñigo me desapalanca.');
    return;
  }
  // [simplificación] antes de entrar, si con lo que sabe Bruno el D4 no se gana seguro: cuántas faltan y dónde (la misma
  // cuenta del aviso de los duelos). Si entra igual, el duelo ya no lo repite.
  const L = !api.flag('duelo_inigo_ganado') && avisoReplicas(api, 'inigo', 'Íñigo');
  if (L) {
    await api.say(L);
    L.apuntada();
    if (await api.choose(AVISO_OPCIONES, { escape: 1 }) === 1) return;
    api.game.avisoDueloHecho = 'inigo';
  }
  api.sfx('door');
  await api.goto('sala_amazonas', 'pajarera');                     // el clímax 7.4 lo lanza la Sala (P4)
}

// ------------------------------------------------------------------ paso 10 (§4.3): la chaqueta al Lector Medio
async function vestirLector(api) {
  await api.anim(api.player, 'reach', 700);
  api.sfx('pickup');
  api.setFlag('bruno_con_chaqueta', false);
  api.take('chaqueta_ramirez');
  api.setFlag('chaqueta_en_lector', true);
  api.setFlag('silla_libre', true);
  api.repaint();
  await api.say('Le pongo la chaqueta de Ramírez. Le queda mejor que a Ramírez.');
  if (here(api, I)) {
    // (Íñigo levanta la vista de los pósits. Es la primera vez.)
    api.faceActor(I, LM);
    await api.wait(600);
    await api.sayAs(I, ['...Ramírez. Ha vuelto. Y asiente.', 'Esto lo cambia todo. Lo subo a «Ideal».']);
    // (Despega un pósit beige y lo pega en la matriz.)
    await api.anim(I, 'reach', 600);
    api.sfx('paper');
    api.faceActor(I, 'down');
  }
  await api.sayAs('yoli_tendencias', '¿El Lector Medio lleva la chaqueta de Ramírez? ¡Que nadie la toque!');    // desde la Redacción
  await api.say('La silla de Ramírez queda libre. Por antigüedad, es mía.');
}

/** E5 §5.4: el Lector Medio asiente en silencio (gesto, sin globo): un fotograma de tambaleo y un roce de cartón. */
async function asentir(api, id = LM) {
  const j = api.flag('chaqueta_en_lector') ? 'j' : '';
  api.vestir(id, 'tamb2' + j); api.sfx('paper'); await api.wait(350); api.vestir(id, null);
}

async function grabacion(api) {
  api.sfx('beep');
  await api.sayAs(LM, GRABACION);
  // E6 §4 E177: fuera la llamada de Gervasio («Lo que diga el Lector Medio.» / «...Pues ya está decidido.»); M25 se
  // queda en la opción de `gervasio_puerta`
}

// ------------------------------------------------------------------ escenas de entrada (§4.1, §4.3)
async function escenaChaqueta(api) {
  if (api.room !== 'pajarera' || !api.flag('bruno_con_chaqueta') || !here(api, I)) return;
  if (!api.once('pajarera_chaqueta_vista')) return;
  await api.cutscene(async (api) => {
    await talk(api, [[I, 'Ramírez. Bolsa. «Prescindible». Siéntese donde no se vea.'], ['B', 'Soy Bruno.'],
      [I, 'Entonces quítese eso. Confunde a la matriz.']]);
    api.sfx('beep');
    await talk(api, [[LM, GRABACION], [I, '¿Ve? Él sí sabe estar.']]);
    // (Bruno se la quita. Vuelve al inventario.) E6 §2.6 B4: sin línea de Bruno; el gesto lo dice
    await api.wait(400);
    await api.anim(api.player, 'reach', 500);
    api.setFlag('bruno_con_chaqueta', false);
  });
  api.setFlag('bruno_con_chaqueta', false);
}
// (E2 §7.5 fase B (2): fuera el eco viral de Íñigo en los Despachos.)

// ------------------------------------------------------------------ §7.4-7.7: el duelo D3 · Gervasio (se muda aquí)
async function remateHidrovoltia(api, duel) {
  await api.say('«Comida de trabajo con Hidrovoltia. 312 euros». Firma: usted.');
  await api.wait(500);
  await gv(api, '...Se comió. Pero no se habló. Bueno. Se habló un poco.');
  api.take('fotocopia_nota_direccion');
  duel.setAssigned('Gervasio Acta');
}
const dueloGervasio = {
  actor: G,
  from: 'Gervasio Acta',
  subject: 'Redactar el acta de la última Reunión de Dirección',
  assigned: 'Vacante (becario)',
  assignedWin: 'Gervasio Acta',
  // rediseño del duelo: lo que está en juego y el sello del final (el móvil lo saca `aTiempo` mientras escribe)
  pregunta: '¿Quién redacta el acta?',
  veredicto: { verbo: 'REDACTA', gana: 'GERVASIO', pierde: 'EL BECARIO' },
  // E2 §7.5 fase B (15): sin R14; remate a los dos aciertos. E6 §5.2: R03 segunda (la frase a medias); sigue a 2
  deck: ['R07', 'R03', 'R01', 'R05'],
  winScore: 2,
  maxMisses: 3,
  attackText: {
    R07: 'Esto ya se... se habló. Me consta. Lo hablamos.',
    R01: 'Ya se dijo en el otro correo. Ese que no se leyó...',
    R03: 'El acta se necesitaba para... para... para ayer.',       // E6 §5.2 (N10); [P9] el tercer trozo, «para ayer.»
    R05: 'Lo del acta, entre tú y yo. Que no salga de esta puerta.',
  },
  // E7 · «no le pises la frase» (engine/duel.js `aTiempo`): Gervasio escribe a trozos; contestar antes de que acabe le
  // corta (no cuenta fallo) y el ataque vuelve a empezar. El R07 empieza como el R03 y acaba en el R07.
  aTiempo: {
    ms: 1300, escribiendo: 'escribiendo', interrumpe: 'Me has interrumpido. Se apunta.', sostener: 'movil',
    // [P8] tras el primer ataque escuchado entero, dos tramos y pausas un 40 % más cortas; si le pisa, ese ataque, lento
    rapido: { tramos: 2, pausa: 0.6 },
    trozos: {
      R07: ['Esto se necesitaba para...', 'para cuando...', 'me consta que ya lo hablamos.'],
      R03: ['El acta se necesitaba para...', 'para...', 'para ayer.'],             // [P9]
      R01: ['Ya se dijo en el otro correo...', 'ese que no se leyó...'],
      R05: ['Lo del acta, entre tú y yo...', 'que no salga de esta puerta.'],
    },
  },
  intro: ['Mejor por escrito. Que conste que lo has pedido tú.'],
  hurt: ['Eso habría que verlo. Se verá.', 'Se toma nota. Por alguien.'],
  taunt: ['Eso se... Eso no venía a cuento. Se agradece.', 'Se toma nota. La tomas tú.'],
  wrongObject: { '*': 'Eso no es mío. Ni lo ha sido nunca. Siguiente adjunto.' },
  finishers: [
    { atScore: 2, text: 'Yo con Hidrovoltia no he comido en mi vida. Ni cenado.', object: 'fotocopia_nota_direccion',
      script: remateHidrovoltia },
  ],
  cc1: 'Sus tres móviles',
  defeatLine: 'RESPUESTA AUTOMÁTICA DE GERVASIO: «Fuera de la oficina hasta nueva acta.»',
  defeatScene: 'gervasio_derrota',
  defeatHeadline: 'UN BECARIO REDACTA UN ACTA. GERVASIO LA ARCHIVA EN "DIARIOS"',
  onWin: async (api) => {
    await gv(api, 'Diecinueve años sin un marrón. Y ahora me toca el acta.');
    // (Escribe, despacio, con la lengua fuera.)
    api.sfx('paper');
    await api.anim(G, 'reach', 900);
    await api.anim(G, 'reach', 900);
    await gv(api, ['Acuerdos de la última reunión: uno, pedir más café. Dos, ninguno más.', 'Toma. Entra tú. Se va a ver si esa máquina saluda.']);
    if (api.has('fotocopia_nota_direccion')) api.take('fotocopia_nota_direccion');
    api.give('acta_reunion');
    api.sfx('pickup');
    api.setFlag('duelo_gervasio_ganado', true);
    api.setFlag('sala_abierta', true);
    api.repaint();
    // (Se va hacia la Redacción. Más tarde, en el Vending, ante Gertrudis: P3.)
    const door = (art.layout.pajarera_a_pecera && art.layout.pajarera_a_pecera.walkTo) || [24, 110];
    await api.walkActor(G, door[0] + 4, door[1] + 2);
    api.placeActor(G, null);
  },
};
async function gervasioDerrota(api, info = {}) {
  await gv(api, '...¿Yo? Asignado a ti. El acta, digo.');
  await api.anim(api.player, 'reach', 700);                    // (Bruno escribe en la libreta, despacio.)
  if ((info.perdidos || 1) > 1) await api.say('«Acuerdos: uno, perder otro duelo». Mi segunda acta. Ya tengo archivo.');
  else await api.say('«Acuerdos: uno, perder un duelo». Ya está. Mi primera acta.');
  await gv(api, 'Un acta escrita por un becario no es un acta. Es un diario.');
}

export default buildRoom({
  id: 'pajarera',
  name: 'Despachos',                 // «Pajarera» no se enseña nunca (id interno)
  music: 'm_pajarera',
  flags: {
    pajarera_titulares_vistos: 'lista · P2 · titulares de hazaña (§8.3) ya anunciados',
    pajarera_generico_n: 'int · P2 · siguiente titular genérico del Titulator',
  },

  objects: [
    { id: 'pajarera_a_pecera', name: 'Redacción', exit: { room: 'pecera', tipo: 'cristal' }, handlers: {   // crítica 3 · N5 (antes «cristal de la Redacción»)
      mirar: 'Tras el cristal, la Redacción. Desde aquí parece un acuario con wifi.',
      abrir: async (api) => api.goto('pecera', 'pajarera'), usar: async (api) => api.goto('pecera', 'pajarera'),
      hablar: 'Le hago gestos al tótem del vestíbulo. Me contesta: «AQUÍ». Ya lo sé.',
      empujar: 'Empujo el cristal. Desde la Redacción parece que pido auxilio. Un poco sí.',
    } },
    { id: 'persiana', name: 'persiana', handlers: {
      mirar: 'Persiana a media altura. Mitad transparencia, mitad no preguntes.',
      tirar: 'No. Si sube, se ve todo. Si baja, se sospecha todo.',
      abrir: 'Subirla del todo sería transparencia. Aquí eso va en otra partida.',
      cerrar: 'Bajarla del todo sería reconocer algo. No pienso reconocer nada.',
      empujar: 'Si la toco, alguien de Mercados lo interpreta como una señal.',
    } },
    { id: 'postits', name: 'pósits', handlers: {
      mirar: 'Cuatro colores. Uno por estado de ánimo. Íñigo los tiene contados.',
      coger: async (api) => (acto3(api) ? api.say('No. Íñigo los tiene contados. Por colores.') : api.sayAs(I, 'Eso es propiedad intelectual.')),
      usar: 'Me pego uno verde en el pecho: "Oportunidad". Nadie lo ve.',
      tirar: 'Si tiro de uno, cae la pared entera. Es una estructura muy apalancada.',
    } },
    // [P11] desde la FIRMA (escena del pósit en la Redacción, o la línea de respaldo de la 7.3a), el pósit «VACANTE»
    // está en «Prescindible» (lo dibuja el arte); las respuestas de Usar/Coger/Tirar de antes valen solo hasta entonces
    { id: 'matriz_2x2', name: 'matriz 2x2', handlers: {
      mirar: async (api) => {
        if (api.flag('casilla_firma')) {
          await api.say(['Mi pósit ya no está en «Ideal». Está en «Prescindible», con toda la plantilla.',
            ...(api.flag('chaqueta_en_lector') ? ['En «Ideal» solo queda el cartón con chaqueta.'] : [])]);
        } else if (api.flag('chaqueta_en_lector')) {
          await api.say(['En «Ideal», dos pósits: «VACANTE» y «RAMÍREZ (LECTOR)».', 'El empleado perfecto es un becario. El segundo, un cartón con chaqueta.']);
        } else {
          await api.say(['Matriz 2x2: COSTE contra DISPONIBILIDAD. Toda la plantilla en "Prescindible".', 'En "Ideal" hay un solo pósit: "VACANTE". Soy el empleado perfecto. No existo.']);
        }
      },
      usar: async (api) => api.say(api.flag('casilla_firma') ? PRESCINDIBLE : 'Me muevo de cuadrante con el dedo. El pósit vuelve solo a "Ideal".'),
      coger: async (api) => api.say(api.flag('casilla_firma') ? PRESCINDIBLE : 'Si me quito de "Ideal", la matriz se queda sin empleado perfecto.'),
      tirar: 'Tiro del pósit VACANTE. No sale. Lo ha pegado alguien con convicción.',
    } },
    { id: 'sofa', name: 'sofá', handlers: {
      mirar: async (api) => api.say(acto3(api) ? 'Un sofá blanco. Sin consultor parece todavía más caro.' : 'Un sofá blanco en el que nunca se sentó nadie. Ahora se sienta el consultor.'),
      usar: async (api) => (acto3(api) ? api.say('Me siento. Me hundo. Huele a consultor. Me levanto.') : api.sayAs(I, 'Este sofá es un espacio de alto valor. Tú eres bajo coste.')),
      empujar: 'Pesa como un contrato de consultoría. No se mueve sin adenda.',
      coger: 'Es de cuero blanco. Si lo toco, le dejo la huella de un sueldo bajo.',
    } },
    { id: 'pantalla_titulator', name: 'pantalla del Titulator', color: '#B6FF4D', handlers: {
      mirar: mirarTitulator,
      usar: async (api) => (acto3(api) ? api.say('No hay nada que usar. Solo el atril y un cable que se va hacia la Sala.') : api.sayAs(I, 'No toques el modelo. Se enfría.')),
      'usar:movil': 'No le hago fotos. Luego me titula: "BECARIO FOTOGRAFÍA UNA IA. LA IA, INCÓMODA".',
      hablar: async (api) => (acto3(api) ? api.say('Le hablo a un atril vacío. Contesta lo mismo que la Reunión de Dirección.') : api.say('Le pregunto quién le escribe los titulares. Parpadea. En mayúsculas.')),
      coger: async (api) => (acto3(api) ? api.say('Se lo ha llevado Íñigo. Con cuidado de que no se enfríe.') : api.sayAs(I, 'Cuidado, que es una licencia. Cuarenta y ocho mil al mes. Una inversión.')),
    } },
    { id: 'mesa_direccion', name: 'mesa grande', handlers: {
      mirar: seq([['B', 'Una mesa enorme. Encima, un informe: "Lo que quiere el Lector Medio".'], ['B', 'Lo abro. Está en blanco. Se nota que lo ha validado.']]),
      coger: '¿El informe en blanco? Se queda. Está validado.',
      abrir: 'El cajón tiene llave. La mesa, no. Aquí decide el cajón.',
      usar: 'No me siento ahí. Esa mesa tiene más cargos que yo.',
      'usar:pieza_opa': 'Si la dejo en esta mesa, la validan. En blanco.',
      hablar: 'El cartelito dice «RESERVADO». Para una reunión que nunca empieza.',
    } },
    { id: 'perchero', name: 'perchero', handlers: {
      mirar: 'El perchero de los Despachos, vacío. Aquí colgada no asiente nadie.',
      'usar:chaqueta_ramirez': 'En el perchero no asiente. Encima de alguien que asiente, sí.',
      usar: 'Me cuelgo la mochila. El perchero se tambalea. No está hecho para becarios.',
    } },
    { id: 'ordenador_gervasio', name: 'ordenador de Gervasio', handlers: {
      mirar: async (api) => leerEnviados(api),
      usar: async (api) => leerEnviados(api),
      hablar: 'Le hablo. Me contesta con una notificación: "Se verá".',
      cerrar: 'No lo cierro. Una sesión abierta aquí es lo más parecido a un acta.',
    } },
    { id: 'puerta_sala', name: 'puerta de la Sala Amazonas', exit: { room: 'sala_amazonas', tipo: 'puerta' }, handlers: {
      mirar: async (api) => {
        if (acto3(api)) await api.say('"OCUPADO – hasta 2031".');
        else if (api.flag('reunion_terminada')) await api.say('"LIBRE". Lo leo dos veces. Sigue poniendo "LIBRE".');
        else await api.say('Pantallita: "REUNIÓN EN CURSO". Debajo, a boli: "Y EN CURSO".');
      },
      ir: entrarSala, usar: entrarSala, abrir: entrarSala, empujar: entrarSala,
      hablar: async (api) => api.say(acto3(api) ? 'Toc, toc. Desde dentro: "Siguiente diapositiva". No era a mí.' : 'Toc, toc en el marco. Desde dentro: "Siguiente punto".'),
      cerrar: async (api) => api.say(salaCerrada(api) ? 'Cerrada por dentro. Se oye pasar una diapositiva. Muy despacio.'
        : 'Tiene una cuña. Si la quito, alguien tendría que salir.'),
    } },
    { id: 'hoja_reservas', name: 'hoja de reservas', handlers: {
      mirar: async (api) => {
        const n = api.inc('hoja_reservas_n');
        if (acto3(api)) { await api.say(['"Reunión · Íñigo · hasta 2031". Pegado encima de lo de Ramírez.', 'Ha pisado la reserva de un hombre que no está.']); return; }
        if (api.flag('reunion_terminada') && api.once('pajarera_reservas_libre')) { await api.say('La pantallita dice LIBRE. La hoja sigue diciendo Ramírez.'); return; }
        const ROT = [
          '"Viernes, 20:59 · Seguimiento · Org.: Ramírez · recurrente".',
          'Todos los relojes marcan las 20:59, y la sala es de Ramírez.',
          '"Mercados · cinco minutitos · marzo". La hora de salida, en blanco.',
          '"RESERVADA – Gervasio". Tachado: "RESERVADA DE VERDAD – Gervasio".',
          '"Esta anula las anteriores – Íñigo". Debajo: "Y esta, la tuya – Maripaz".',
          '"Reunión para decidir quién reserva la sala". 2.ª convocatoria.',
        ];
        await api.say(ROT[(n - 1) % ROT.length]);
      },
      coger: 'Si quito la hoja, la sala queda libre. Aquí eso es un golpe de Estado.',
      usar: 'Me apunto: "Bruno · firmar en papel · hoy". Lo tacho yo.',
    } },
    { id: 'posit_evaristo', name: 'pósit azul', handlers: {
      mirar: 'Un pósit azul: "EVARISTO (CONTROLLING). PESADO. BAJO IMPACTO".',   // E6 §2.6 B5: sin la explicación
      coger: async (api) => (acto3(api) ? api.say('Lo dejo. Que Evaristo se entere por escrito. Le gustará.') : api.sayAs(I, 'Eso es propiedad intelectual.')),
      usar: 'Le pongo una coma al pósit: "PESADO, BAJO IMPACTO". Mejora.',
    } },
  ],

  // ---------------------------------------------------------------- PNJ
  actors: [
    { id: LM, when: '!acto_3_iniciado', murmurs: [], handlers: {   // E5 M23: sin murmullo ni globo
      mirar: async (api) => {
        if (api.flag('chaqueta_en_lector')) {
          await api.say(['El Lector Medio: cartón pluma a tamaño real, encargado por Marketing.', 'Con la chaqueta de Ramírez parece más medio.']);
        } else {
          await api.say(['El Lector Medio: cartón pluma a tamaño real, encargado por Marketing.', 'Ficha: "43 años. Le interesa la economía". Lo demás, tapado con celo.',
            'Aquí se le consulta todo. No ha leído nada. Siempre está de acuerdo.',
            'Le han puesto un gorro de Papá Noel. Asiente igual, pero con borla.']);   // [N3] el gorro (arte: actors.js)
        }
      },
      'usar:chaqueta_ramirez': vestirLector,                                   // paso 10
      'dar:chaqueta_ramirez': vestirLector,
      'usar:chicle': 'No. Ya lleva celo. Dos adhesivos en un lector es golpe de Estado.',
      // [N4] tras leer el correo de la cena, la primera vez que se le habla: su grabación de siempre, como excusa
      hablar: async (api) => {
        if (cenaLeida(api) && api.once('pajarera_lector_cena')) await api.say('¿Viene a la cena? Cuarenta y cinco euros.');
        await grabacion(api);
      },
      'dar:*': grabacion,
      empujar: 'Todavía no. Si se cae, se cae todo.',
      tirar: 'Si tiro, se dobla. Un lector doblado ya no se endereza.',
      coger: 'No me lo llevo. Lleva tres semanas asintiendo. Se ha ganado el sitio.',
      abrir: 'Le abro el periódico. Lo tiene pintado cerrado. Lee los titulares desde fuera.',
    } },
    { id: I, when: '!acto_3_iniciado', handlers: {
      mirar: 'Íñigo Sinergia. Traje de dos mil euros y zapatillas de trescientos.',   // E5 R3: una línea
      hablar: async (api) => api.dialog('inigo'),
      'dar:cafe': async (api) => api.sayAs(I, 'Yo solo tomo agua con gas y sinergias.'),
      'dar:tarjeta_becario': async (api) => api.sayAs(I, 'Perfecto. Con esto te doy de baja más rápido.'),
      'dar:mensaje_fp': async (api) => api.sayAs(I, '¿Un fax? Qué entrañable. Te lo pongo en la matriz: "Vintage".'),
      empujar: 'Lo empujo. Se deja. Me da las gracias por el feedback.',
    },
      murmurs: ['Esto en verde. Esto en rosa. Esto en azul, que es excusa.', 'Diapositiva 248: «El viaje continúa».',
        '¿Y esto el Lector Medio lo entiende? Perfecto: asiente.', 'A las nueve y media, croquetas. Si nadie pregunta.'] },   // [P12]
    // Gervasio: Acto II en su mesa (tras la reunión); Acto III en la puerta de la Sala hasta el duelo D3 (§5.10)
    { id: G, when: (api) => (api.flag('acto_3_iniciado') ? !api.flag('duelo_gervasio_ganado') : !!api.flag('reunion_terminada')),
      pos: (view) => (view.flag('acto_3_iniciado') ? 'puerta' : 'mesa'),
      handlers: {
        mirar: async (api) => api.say(acto3(api) ? 'Gervasio, de guardia en la puerta de la Sala. Tres móviles y un reglamento.'
          : 'Gervasio, en su mesa. Tres móviles y ninguna tarea.'),
        hablar: async (api) => api.dialog('gervasio_puerta'),
        'dar:fotocopia_nota_direccion': async (api) => gv(api, ['Eso es confidencial.', 'Además, no me acuerdo de esa comida. Había vino.']),
      },
      murmurs: ['Ese correo se contesta... Se contestará.', 'Hoy me han preguntado tres veces por mi salud. Debo de estar fatal.'] },
  ],

  dialogs: {
    // §5.11 Íñigo (Actos I-II)
    inigo: {
      actor: I, start: 'I0',
      onStart: async (api) => { await api.sayAs(I, 'Vacante. Mi cuadrante favorito.'); },
      nodes: {
        I0: {
          // [P15] seis opciones como mucho, encadenadas por tema (`tras`: engine/dialog.js): la matriz → el color → otro
          // cuadrante; el Titulator → el titular; el armario 27; el plan → la Reunión → Controlling; el brindis → la silla 112
          options: [
            { id: 'matriz', text: '¿Qué es esa matriz?', once: true,
              do: async (api) => talk(api, [[I, 'Coste contra disponibilidad. Todo cabe: personas, emociones, el pádel.'], [I, 'Tú estás aquí. En «Ideal».'],
                ['B', '¿Y qué hay que hacer para estar en «Ideal»?'], [I, 'Nada. Literalmente. Ese es el perfil.']]) },
            { id: 'color', text: '¿De qué color soy yo?', once: true, tras: 'matriz', reply: 'Rosa. Emociones. No te lo tomes como algo personal: es un pósit.' },
            { id: 'cuadrante', text: '¿Me puede poner en otro cuadrante? Aunque sea "Caro".', once: true, tras: 'color',
              do: async (api) => {
                await talk(api, [[I, '«Caro» es para quien tiene contrato. ¿Tienes contrato?'], ['B', 'Tengo seis convenios de prácticas.'],
                  [I, 'Entonces eres barato con antigüedad. Eso no tiene cuadrante.']]);
                await api.anim(I, 'reach', 500);              // (escribe un pósit y lo pega fuera de la matriz)
                api.sfx('paper');
                await talk(api, [[I, 'Te invento uno: «Vacante (histórico)». Enhorabuena.']]);
                await api.wait(1200);                       // L15: (Bruno mira el pósit, fuera de la matriz.)
                await talk(api, [[I, 'Siguiente.']]);
              } },
            { id: 'titulator', text: '¿El Titulator escribe solo?', once: true,
              do: async (api) => talk(api, [[I, 'Es generativo, autónomo y escala...'], ['B', '¿Y qué come?'], [I, 'Datos.'],
                ['wait', 800], [I, 'Y algo de atún. Lo estamos optimizando.']]) },
            { id: 'titular', text: 'Usted no ha escrito un titular en su vida, ¿verdad?', once: true, tras: 'titulator',
              do: async (api) => talk(api, [[I, 'Yo no escribo, Vacante. Yo hago que las cosas estén escritas.'], ['B', 'Eso lo hace un becario.'],
                ['wait', 1200], [I, 'Siguiente pregunta.']]) },
            { id: 'armario', text: '¿Qué es eso del armario 27?', once: true, if: 'vio_armario_27',
              do: async (api) => talk(api, [[I, 'Alucinaciones. Es normal en modelos tan avanzados.'], ['B', 'Ha escrito «ayúdame».'],
                [I, 'Es un modelo muy empático. Le tenemos en un entorno de concentración.']]) },
            { id: 'despedir', text: '¿Usted va a despedir a alguien esta noche?', once: true,
              reply: ['Yo no recorto personas, Vacante.', 'Recorto la distancia entre las personas y la puerta.'] },
            { id: 'reunion', text: '¿Y si en la Reunión de Dirección dicen que no?', once: true, tras: 'despedir', reply: 'El Lector Medio nunca dice que no. Lleva tres semanas asintiendo.' },
            { id: 'controlling', text: '¿Y el de Controlling?', once: true, tras: 'reunion',
              reply: ['Me llama por las comas de las facturas. Le tengo en azul.', 'Excusas. Pero muy bien puntuadas.'] },
            // [N11] al final de la cadena «El plan» (mismo hueco): las cuatro guardias de Bruno, al Titulator (a Brais)
            { id: 'guardias', text: '¿Quién hace las guardias de Navidad?', once: true, if: 'acto_2_iniciado', tras: 'controlling',
              reply: 'El Titulator. No tiene familia. Es su ventaja competitiva.' },
            // [P12] Eventos: el brindis de las 21:30 y la silla 112 (tras oír a Pilar que le falta)
            { id: 'brindis', text: '¿Y el brindis de Eventos?', once: true, if: 'inigo_presentado',
              reply: 'Lanzamiento interno. De pie: las sillas generan jerarquía.' },
            { id: 'silla', text: '¿Se llevó usted una silla de Eventos?', once: true, if: 'eventos_falta_112', tras: 'brindis',
              reply: 'Reasigné un activo infrautilizado. En la última fila no se sienta nadie.' },
            { id: 'adios', text: 'Me voy.', exit: true, reply: 'Perfecto. Eso libera sinergias.' },
          ],
        },
      },
    },
    // §5.10 Gervasio: en su mesa (Acto II) y en la puerta de la Sala (Acto III, con el duelo D3)
    gervasio_puerta: {
      actor: G, start: 'GV_PUERTA',
      onStart: async (api) => {
        // E2 §4.2.3: el adhesivo «SU ANUNCIO AQUÍ» en la espalda de Bruno (una vez; en lugar del saludo)
        if (api.flag('bruno_con_banner') && api.once('pajarera_gervasio_banner')) { await gv(api, 'Ese anuncio en la espalda... se agradece. Pero lo hablamos.'); return; }
        await gv(api, 'Vacante. Se te iba a llamar. Por alguien. Ya se verá por quién.');
      },
      nodes: {
        GV_PUERTA: {
          options: [
            { id: 'acta', text: 'Necesito el acta de la última reunión.', if: 'acto_3_iniciado',
              do: async (api) => { await api.duel('gervasio'); return 'exit'; } },
            { id: 'decide', text: '¿Quién decide lo del Plan Cero Papel?', once: true,
              do: async (api) => {
                if (acto3(api)) { await gv(api, 'Lo que diga el Lector Medio. Ahí dentro, asintiendo desde las seis.'); return; }
                await gv(api, 'Lo que diga el Lector Medio.');
                await asentir(api, LM);                       // E5 M25 / §5.4: el cartón cabecea, sin globo
                await gv(api, '...Pues ya está decidido.');
              } },
            { id: 'marrones', text: '¿Cuántos marrones lleva este año?', once: true, reply: 'Cero. Los marrones se... se reparten.' },
            // [N11] en el hueco de los marrones (va a la copa, no a la cena: su excusa está en la Sala)
            { id: 'cuadrante', text: '¿Quién hizo el cuadrante de fiestas?', once: true, tras: 'marrones',
              reply: 'Se sorteó en una reunión. Ganó el que no estaba.' },
            { id: 'escrito', text: '¿Usted ha escrito alguna vez algo?', once: true,
              do: async (api) => talk(api, [[G, 'Una vez se firmó un acuse de recibo.'], ['wait', 900], [G, 'Fue muy duro. No se volvió a pedir.']]) },
            { id: 'escribo', text: 'Si quiere, le escribo yo el acta.', once: true,
              do: async (api) => {
                api.sfx('drop');                              // (se le iluminan los ojos; se le cae un móvil)
                await talk(api, [[G, '¿Lo harías? ¿Por escrito? ¿Con tu nombre?'], ['B', '...No. Era para ver qué cara ponía.'],
                  [G, 'Se agradece la iniciativa igual. Se archiva.']]);
              } },
            { text: 'Me voy.', exit: true, reply: 'Se verá.' },
          ],
        },
      },
    },
  },
  duels: { gervasio: dueloGervasio },
  scenes: { gervasio_derrota: gervasioDerrota, pajarera_chaqueta: escenaChaqueta },

  async onEnter(api) {
    if (api.restoring || api.flag('lector_derribado')) return;
    if (api.flag('bruno_con_chaqueta') && here(api, I)) await escenaChaqueta(api);
    titularAlEntrar(api);
  },
}, art);

async function leerEnviados(api) {
  if (here(api, G) && !acto3(api)) { await api.say('Con Gervasio delante, leerle el correo sería periodismo de investigación.'); return; }
  await api.say(['Enviados. Gervasio a Teodoro: "Me consta que esto ya lo hablamos".',            // paso 11 (E2 §7.4)
    'Teodoro, por fax escaneado: "¿En qué acta consta?".']);                       // [P9] R07
  api.learnReply('rep_07');
  await api.say('No hay respuesta. Gervasio no ha escrito un acta en su vida.');      // [P9] siembra el D3
}

// SALA `catacumba` — en pantalla, «Cierre» (la Redacción de papel). LÓGICA. Dueño: paquete P3 de la reescritura de
// comedia (docs/guion2/PLAN_COMEDIA.md): §5.3 Aurora (la fotocopia vuelve a Bruno en A_FUENTE), §5.6 Teodoro (sin
// cambios de función: `teodoro_intentos_n`, sus réplicas de voz pasan al fax), §4.5 el fax en dos golpes (A: «el fax
// vomita la tarde» al darle papel; B: la pieza viaja por fax con tres teclas y Begoña recorta a distancia, con factura),
// §7.4-7.7 el duelo D2 (paráfrasis, entrada, derrota con «VUELVE» en seis folios). Se conservan: escena 7.3a, rumor C,
// el boli muerto (MP3), el inserto de la coma (adenda 9.3).
// ENMIENDA E2 (P3): §5.3 paso 32 (Aurora bendice la coma y la manda por el fax, tecla 3: `correo_evaristo`), §4.2.6
// (el faldón de Comercial por fax, paso 35, y Aurora despegando el adhesivo `bruno_con_banner`), §5.7 (línea de 7.3a),
// §6 L19-L21, §7.3 (Aurora tras el café; 7.3a sin Íñigo), §7.4 (pasos 31 y 35), §7.5 fase B (6) (D2 con un ataque
// menos), §7.6 (opciones `once`), §8 (sus «desde»).
// ENMIENDA E5 (PD): D01 (Aurora: «el punto que nadie toca»), §2.3 la pegatina del fax (`vio_pegatina_fax`), §2.8 N6
// (`aurora_tadeo` con `rvLeido`), C32-C39, C85-C88 y M02-M08 (sin coletillas, sin «criatura» ni «chaval» en ellas).
// ENMIENDA E6 (PD): §5.1 D2 a tres asaltos (`cabe` de la R09: la larga no cabe en el fax y nunca es fallo), §4.1
// (E214-E242, X1).
// El arte y la geometría están en ./art/catacumba.art.js.
//
// NAVIDAD · TANDA 1 ([N15] [N16] [N17] [N-FAX]): el recorte lo hace Bruno (Teodoro mide: «Corta tú.»; la pieza con el
// tipómetro → «Las ocho de abajo.»; la papelera); las tres teclas del fax orientan (la 2, devolución por triplicado y
// factura de 0,40 €); fuera el 26 %. Lo que dice el fax es una HOJA (engine/hoja.js): la presentación del «No.» y el
// piloto «SIN PAPEL», la memoria («EN MEMORIA: 1/2/3»), el montón del suelo y el cuadernillo «PELLEJO, B.».
//
// Regla de Teodoro: NUNCA habla. Teclea con dos dedos sin mirar y lo que dice sale en una HOJA del fax, en matricial y
// mayúsculas, sin prefijo (api.hoja('fax', …), helper `fax()`: una hoja por turno, varias líneas en la misma); sin
// `fax_con_papel` teclea, el fax pita, no sale nada y la pantallita cuenta lo que se guarda. En voz alta solo habla por
// el teléfono rojo, y dos veces ([P14]): al cerrar la página 7 («Benita. Página 7 cerrada…», escena 7.3a, que abre el
// Acto III) y en el clímax («Benita. Tira.»), con api.sayAs('teodoro_cuerpodoce', ...), en globo normal.
// Estados del objeto `fax` para el arte: 'sin_papel' / 'con_papel' ([N-FAX] fuera 'imprimiendo': lo sustituye la hoja).
import { buildRoom } from '../lib/room.js';
import art from './art/catacumba.art.js';

const TEO = 'teodoro_cuerpodoce';
const INIGO = 'inigo_sinergia';
const AUR = 'aurora_galerada';
const EV = 'evaristo_salvedad';
// [N-FAX] el ancla de las hojas: la ranura del fax, adónde caen (el montón, a los pies de Teodoro) y el primer plano
const HOJA_FAX = { ranura: [116, 77], pila: [82, 103], actor: 'teodoro_cuerpodoce', monton: 'catacumba_monton', estilo: 'teodoro',
  inserto: art.insertoFax, insertoW: 244, insertoH: 104,
  cuelgan: ['AL OTRO LADO DEL LATÓN PUBLICAN SIN CERRAR. YO CIERRO SIN PUBLICAR.'] };
const INTRO_D2 = '¿Tú? ¿El de la web? ¿En mi página? Contesta.';

/** Sin papel, cada cosa que Bruno le dice, le da o le usa a Teodoro queda pendiente de respuesta (máx. 3, plan §4.5). */
function intento(api) {
  if (api.flag('fax_con_papel')) return;
  if ((api.flag('teodoro_intentos_n') || 0) < 3) api.inc('teodoro_intentos_n');
}

/** Teodoro «habla»: teclea y sale una HOJA del fax (si hay papel), con todas las líneas del turno. Si no hay papel,
 *  teclea, pita y no sale nada. `o`: los de api.hoja (inserto, copias, cuelga, destino…). */
async function fax(api, lines, o = {}) {
  if (!api.flag('fax_con_papel')) { await sinPapel(api); return false; }
  await api.hoja('fax', lines, o);
  return true;
}
/** El fax sin papel: Teodoro teclea con dos dedos, el fax pita y no sale nada; la pantallita cuenta lo guardado. */
async function teclearSinPapel(api, ms = 500) {
  intento(api);
  for (let i = 0; i < 2; i++) { api.sfx('tecla'); await api.anim(TEO, 'reach', ms / 2); }
  api.sfx('beep');
  api.hojaPantalla('fax', `SIN PAPEL · EN MEMORIA: ${api.flag('teodoro_intentos_n') || 0}`, 3200);
}
/** Dar o Usar algo sin papel (respuesta corta). */
async function sinPapel(api) {
  await teclearSinPapel(api);
  await api.say('Sin papel, Teodoro es un mimo.');   // [C1] 20: se queda (orienta: es lo único que dice Dar/Usar sin papel)
}
/** Sin papel, a Teodoro solo le queda la palmada (teléfono rojo, tipómetro). */
async function palmada(api) {
  intento(api);
  await api.anim(TEO, 'reach', 300);
  api.sfx('hit');
  await api.say('¡Au! Una palmada en la mano. Sin papel, Teodoro se expresa así.');
}
const aurora = (api, lines) => api.sayAs(AUR, lines);
/** E5 §2.8 · N6: ¿ha leído Bruno algún «RV:» de Tadeo ya llegado? (bits 0-2 de `movil_leidos`, content/lib/movil.js) */
function rvLeido(api) {
  const n = Math.min(Number(api.flag('tadeo_rv_n') || 0), 3);
  const bits = Number(api.flag('movil_leidos') || 0);
  for (let i = 0; i < n; i++) if ((bits >> i) & 1) return true;
  return false;
}
/** Golpecito con el boli al cartel (Aurora antes del café). Siempre va con una línea de Bruno. */
async function golpecito(api, n = 1) {
  for (let i = 0; i < n; i++) { api.sfx('click'); await api.anim(AUR, 'reach', 260); await api.wait(120); }
}
/** Aurora antes del café: toc al cartel y Bruno lo traduce. */
async function tocSinCafe(api, linea, n = 1) { await golpecito(api, n); await api.say(linea); }

// ------------------------------------------------------------------ P12 (b): Dar la ficha a Teodoro
async function darFicha(api) {
  if (!api.flag('fax_con_papel')) { await sinPapel(api); return; }
  if (api.flag('duelo_teodoro_ganado') && !api.flag('casilla_firma')) {
    await api.anim(TEO, 'reach', 400);
    await fax(api, 'Bruno Pellejo. Trece con espacios. Cabe.', { inserto: true });
    api.sfx('hit');                       // ¡SELLO!
    api.setFlag('casilla_firma', true);
    await api.say('...Lo ha escrito bien.', { ms: 1800 });
    return;
  }
  if (!api.flag('duelo_teodoro_ganado')) { await fax(api, 'Una ficha no es una firma. Gánatela.'); return; }
  if (!api.flag('casilla_hueco')) { await fax(api, 'Sin hueco no hay página. Hay un deseo.'); return; }
  if (!api.flag('casilla_fuente')) { await fax(api, 'Sin fuentes, eso es una columna de opinión.'); return; }
  if (!api.flag('pieza_escrita') || !api.has('pieza_opa')) { await fax(api, 'Sin texto, eso es una esquela con firma.'); return; }
  if (!api.flag('pieza_recortada')) { await fax(api, 'Sobran ocho líneas. Córtalas tú.'); return; }   // [N15] [N17]
  await api.scene('acto_3a');
}

// ------------------------------------------------------------------ el teléfono rojo (7.3a): Teodoro va a su mesa,
// descuelga (objeto `telefono_rojo` → 'descolgado' y el auricular en su mano: `auricular` lo pinta el drawExtra de
// content/actors.js), habla por él y cuelga. El sitio y la pose salen del arte (layout.teodoro_cuerpodoce.positions.telefono).
const sitioTelefono = () => {
  const p = art.layout.teodoro_cuerpodoce.positions && art.layout.teodoro_cuerpodoce.positions.telefono;
  return (p && p.at) || [148, 106, 'left'];
};
async function descolgar(api) {
  const [x, y, dir] = sitioTelefono();
  await api.walkActor(TEO, x, y);
  api.faceActor(TEO, dir || 'left');
  await api.anim(TEO, 'reach', 450);
  api.sfx('click');
  api.setState('telefono_rojo', 'descolgado');
  api.game.actors[TEO].auricular = true;
  api.faceActor(TEO, 'down');
  api.sfx('phone');
  await api.wait(700);
}
async function colgar(api) {
  await api.wait(300);
  api.faceActor(TEO, sitioTelefono()[2] || 'left');
  await api.anim(TEO, 'reach', 400);
  api.game.actors[TEO].auricular = false;
  api.setState('telefono_rojo', 'colgado');
  api.sfx('click');
  await api.wait(250);
  const at = art.layout.teodoro_cuerpodoce.at;
  await api.walkActor(TEO, at[0], at[1]);
  api.faceActor(TEO, at[2] || 'left');
}

// ------------------------------------------------------------------ Escena 7.3a · Inicio del Acto III
async function escenaActo3a(api) {
  await api.cutscene(async (api) => {
    // (Teodoro coge la ficha y la pieza. Las mide con el tipómetro. Dos veces.)
    api.take('ficha_pagina_7');
    api.take('pieza_opa');
    // los flags van primero: pase lo que pase en la escena, el Acto III queda iniciado
    api.setFlag('pagina_cerrada', true);
    api.setFlag('acto_3_iniciado', true);
    api.sfx('paper');
    await api.anim(TEO, 'reach', 600);
    await api.wait(300);
    await api.anim(TEO, 'reach', 600);
    await fax(api, ['Veintitrés líneas. Hueco, fuente y firma.', 'Página 7 cerrada.'], { inserto: true });   // [N-FAX] inserto
    // E2 §5.7: Evaristo ya ha leído la pieza (tecla 3 del fax; [P11] sin la L3, el triplicado de Begoña ya no cuenta)
    if (api.flag('catacumba_tecla3')) await fax(api, 'Y Controlling la ha leído entera. Ese hombre lee.');
    // (Descuelga el teléfono rojo. Por primera vez se le oye la voz: ronca, bajita.)
    await descolgar(api);
    await api.sayAs(TEO, 'Benita. Página 7 cerrada. Esta noche firma un chaval.');
    await colgar(api);
    // E2 L19: (Aurora se quita las gafas. Se las vuelve a poner.)
    await api.anim(AUR, 'reach', 450); await api.wait(500); await api.anim(AUR, 'reach', 450);
    await aurora(api, 'Ha hablado. En voz alta. Delante de mí.');
    // [N-FAX] Teodoro se vuelve al fax. Tic. Sale una hoja: cabecera, 20:59, y nada más (la única hoja en blanco del
    // juego). La arranca y la tiende hacia Aurora, sin mirarla. Aurora la coge.
    api.faceActor(TEO, 'right');
    await api.hoja('fax', [], { golpes: 1, destino: AUR });
    await api.anim(AUR, 'reach', 400);
    // [P11] la amenaza la trae Íñigo en persona: entra por la puerta de latón, mira la ficha sellada y a Bruno
    await inigoAmenaza(api);
    // [N-FAX] Teodoro recoge el montón del suelo, lo grapa en un cuadernillo y lo pone en la estantería
    await api.anim(TEO, 'reach', 600);
    api.sfx('hit');                                   // ¡grapa!
    api.setFlag('catacumba_monton', 0); api.setFlag('catacumba_monton_no', false); api.setFlag('catacumba_monton_begona', false);
    api.setFlag('catacumba_cuadernillo', true);
    await api.wait(500);
    await api.narrate('ACTO III: CIERRE', { ms: 2600 });
  });
  api.placeActor(INIGO, null);                         // (si se salta la escena: Íñigo ya va hacia la Sala)
}
/** [P11] El villano cierra el Acto II: «Es la última.» y la rotativa; si Bruno no vio la escena del pósit en la
 *  Redacción ([P14], la FIRMA fue lo último), se lo dice él. Teodoro contesta por fax con su línea de siempre. */
async function inigoAmenaza(api) {
  const [dx, dy] = art.layout.catacumba_a_pecera.walkTo;
  api.sfx('door');
  api.placeActor(INIGO, 'catacumba', dx - 8, dy, 'right');
  api.show(INIGO);
  await api.walkActor(INIGO, dx + 12, dy + 12);
  api.faceActor(INIGO, TEO);                           // mira la ficha sellada…
  await api.wait(600);
  api.faceActor(INIGO, api.player);                    // …y luego a Bruno
  api.face(INIGO);
  await api.sayAs(INIGO, ['Enhorabuena por tu página 7, Vacante. Es la última.', 'A las nueve, la Reunión de Dirección apaga la rotativa.']);
  if (!api.flag('inigo_prescindible')) {
    api.setFlag('inigo_prescindible', true);
    await api.sayAs(INIGO, 'Y tú, a «Prescindible». Con el resto de la plantilla.');
  }
  // se va hacia la Sala Amazonas. El fax pita.
  await api.walkActor(INIGO, dx - 8, dy);
  api.sfx('door');
  api.placeActor(INIGO, null);
  api.sfx('beep');
  await fax(api, 'Si no hay rotativa, no hay firma.');   // E5 M08
}

// ------------------------------------------------------------------ plan §4.5 · golpe A: el fax vomita la tarde (paso 32)
async function faxConPapel(api) {
  if (api.flag('fax_con_papel')) { await api.say('Ya tiene papel. Más papel sería un archivo.'); return; }
  api.take('copias_rechazadas');
  api.sfx('paper');
  await api.say('El duplicado y el triplicado. El fax los traga con hambre.');
  api.setFlag('fax_con_papel', true);
  // [N-FAX] Arranca. El piloto pasa de rojo a verde. INSERTO: el rodillo arranca solo, sin manos: es lo que tenía en
  // memoria. La primera hoja sale despacio; las demás, en ráfaga corta, en la sala, cada una con su rrrac, al montón.
  api.setState('fax', 'con_papel');
  api.sfx('machine');
  api.faceActor(TEO, 'down');
  const n = api.flag('teodoro_intentos_n') || 0;
  // [N17] las tres respuestas atrasadas de Bruno, sin hora fija; se quedan la de Aurora (18:01) y la Benita (19:12)
  const atrasadas = ['18:01. Respuesta a Aurora: ya lo sé.'];
  if (n >= 1) atrasadas.push('Respuesta a «¿hola?»: no.');
  if (n >= 2) atrasadas.push('Respuesta a «¿me oye?»: sí. Por desgracia.');
  if (n >= 3) atrasadas.push('Respuesta a todo lo demás: ver respuestas anteriores.');
  atrasadas.push('19:12. Benita, ¿me oyes? Tú aguanta.');
  await api.hoja('fax', atrasadas[0], { inserto: true, teclea: false, manos: false });
  for (const l of atrasadas.slice(1)) await api.hoja('fax', l, { teclea: false, lineMs: 80 });
  api.setFlag('catacumba_monton_no', false);
  api.faceActor(TEO, 'right');
  await aurora(api, 'Lleva toda la tarde contestándote; nadie le había dado papel.');
  // El último pliego sale torcido, en otro papel: continuo de matricial, con el borde perforado. No cae: Bruno lo coge.
  await api.hoja('fax', [], { estilo: 'fp', teclea: false, borrosas: 3, lineMs: 80, ms: 1200, destino: 'player' });
  await api.say('Y esto no es de Teodoro. «F.P.» Atascado desde las seis.');
  api.give('mensaje_fp');
  api.sfx('pickup');
  await fax(api, 'Ese no es mío. Mío, todo lo demás.');
  await api.anim(TEO, 'reach', 500);                  // sin mirar, señala con el dedo el montón del suelo
}

// ------------------------------------------------------------------ [N15] el corte (paso 38): Teodoro mide, Bruno corta
/** La pieza, sin cortar, en el bolsillo (y con papel en el fax: Teodoro contesta en hojas). */
const piezaSinCortar = (api) => api.has('pieza_opa') && !api.flag('pieza_recortada');
const CORTE = ['El adjetivo.', 'La cita de F.P.', 'El primer párrafo.', 'Una línea de cada párrafo.', 'Las ocho de abajo.', 'Mejor no.'];
/** Bruno extiende la pieza sobre la mesa de Teodoro, le pone el tipómetro encima y elige qué cortar. Las ideas malas
 *  las tumba quien las tumbaría en un cierre (Teodoro cuenta; Aurora defiende la fuente y la columna) y no se gastan; la
 *  buena es «Las ocho de abajo.»: Teodoro marca la línea 23 con la uña, Bruno rasga y la tira cae en la papelera. */
async function corte(api) {
  if (!api.flag('fax_con_papel')) { await palmada(api); return; }
  await api.anim(api.player, 'reach', 400);
  api.sfx('paper');
  api.faceActor(TEO, 'right');
  await api.say('Ocho líneas. ¿Cuáles?');
  for (let k = 0; k < 20; k++) {
    const i = await api.choose(CORTE, { escape: 5 });
    if (i === 0) await fax(api, 'Media línea. Te quedan siete y media.');
    else if (i === 1) await aurora(api, 'Sin la cita no hay fuente; y sin fuente, te descoso la ficha.');
    else if (i === 2) await fax(api, 'Sin el primero, la noticia empieza por «Además».');
    else if (i === 3) await aurora(api, 'Ocho párrafos cojos y una viuda en cada columna. No.');
    else if (i === 4) {
      await api.say(['Las de abajo. Lo que les pasa a los que tienen la cuenta en el Robledal.', 'Es lo que más me gustaba.']);
      // Inserto: Teodoro teclea despacio. Una sola línea.
      await fax(api, 'Por eso estaba abajo.', { inserto: true, golpes: 1 });
      // pasa del teclado al tipómetro, marca la línea 23 con la uña y empuja la pieza hacia Bruno. No la lee.
      await api.anim(TEO, 'reach', 500); api.sfx('click');
      // Bruno dobla la hoja por la marca y la rasga. La tira de abajo cae en la papelera de Teodoro.
      await api.anim(api.player, 'reach', 300); api.sfx('paper');
      await api.anim(api.player, 'reach', 300); api.sfx('crujido');
      api.setFlag('pieza_recortada', true);
      await fax(api, 'Veintitrés. Cabe.');
      return;
    } else { await api.say('Si no la toco, sigue siendo perfecta. Y sigue sin caber.'); return; }
  }
}
/** El tipómetro con la pieza (o la pieza con el tipómetro). */
async function usarTipometro(api) {
  if (!api.has('pieza_opa')) { await api.say('No sé medir en cíceros. En la web medimos en clics y en disgustos.'); return; }
  if (api.flag('pieza_recortada')) { await fax(api, 'Ya cabe. Si cortas más, es un breve.'); return; }
  await corte(api);
}

// ------------------------------------------------------------------ las tres teclas del fax (ya no es el camino: orientan)
async function teclaGoyita(api) {
  if (!api.flag('catacumba_tecla1')) {
    api.setFlag('catacumba_tecla1', true);
    // (Teodoro le da una palmada en la mano antes de que toque la tecla.)
    await api.anim(api.player, 'reach', 300);
    await api.anim(TEO, 'reach', 250);
    api.sfx('hit');
    await fax(api, ['La Benita no tira borradores.', 'Y a ella no le marca nadie más que yo.']);
    await api.say('Perdón, Benita.');
    api.inc('fax_tecla_n');
    return;
  }
  await api.anim(TEO, 'reach', 250);
  api.sfx('hit');
  await fax(api, 'Otra vez. Te mido la mano. No cabe.');
}
async function teclaControlling(api) {
  if (api.flag('catacumba_tecla3')) { await api.say('Todo el mundo lee y nadie corta. Me va a tocar a mí.'); return; }
  api.setFlag('catacumba_tecla3', true);
  // (El fax traga la pieza. Suena el móvil de Bruno: Evaristo.)
  api.sfx('machine');
  await api.wait(900);
  await api.phone.call({ caller: EV, label: 'Evaristo', sub: 'Controlling', ringMs: 1000 }, async () => {
    await api.phone.say(['Una cosita. He recibido su pieza. Treinta y una líneas.',
      'Diecisiete comas. Todas en su sitio. Yo solo leo.', 'Era solo eso.']);
  });
  // (El fax devuelve la pieza entera.)
  api.sfx('paper');
  await api.wait(400);
  await api.say('Todo el mundo lee y nadie corta. Me va a tocar a mí.');
  api.inc('fax_tecla_n');
}
/** [N15] [N16] La tecla 2: Administración no corta piezas, las devuelve por triplicado (y Teodoro paga la factura). */
async function teclaAdministracion(api) {
  if (api.flag('catacumba_tecla2')) {
    api.sfx('machine'); await api.wait(600);
    await api.hoja('fax', 'DEVUELTO. YA SE LE DEVOLVIÓ. CONSTA.', { estilo: 'administracion', timbre: true, teclea: false, copias: 3 });
    return;
  }
  await fax(api, 'Que conste: por mi boca sale una pieza de la web.');
  // (El fax traga la pieza. Pitido largo. Diez segundos. Timbre: el piloto dice «RECIBIENDO» y nadie teclea.)
  api.sfx('machine');
  await api.wait(900);
  api.sfx('beep');
  await api.hoja('fax', ['ADMINISTRACIÓN. RECIBIDO A LAS 19:07. ESTO NO ES UNA NOTA DE GASTO.',
    'NO TIENE IMPORTE NI JUSTIFICANTE. DEVUELTO, POR TRIPLICADO.'], { estilo: 'administracion', timbre: true, teclea: false, copias: 3 });
  // (Detrás, el fax imprime la pieza entera. Otra. Otra. Teodoro las mide con el tipómetro: una, dos, tres.)
  for (let i = 0; i < 3; i++) { api.sfx('paper'); await api.anim(TEO, 'reach', 300); api.sfx('click'); }
  await fax(api, ['Treinta y una. Treinta y una. Treinta y una.', 'No cabe, no cabe y no cabe.']);
  // (El fax vuelve a pitar. Sale una cuarta hoja, pequeña.)
  api.sfx('beep'); api.sfx('paper');
  await api.wait(400);
  await aurora(api, '¿Una cuarta copia? Eso no existe. Eso acaba en un juzgado.');
  await api.say('«Devolución por fax: 0,40 euros». Me ha facturado el rechazo.');
  await fax(api, 'Pago yo. Es la primera pieza de la web que me entra.');
  // (Teodoro grapa la factura en su tablón.)
  await api.anim(TEO, 'reach', 500);
  api.sfx('hit');
  api.setFlag('catacumba_factura', true);
  api.setFlag('catacumba_tecla2', true);
}
async function usarPiezaConFax(api) {
  if (!api.flag('fax_con_papel')) { await api.say('Sin papel, este fax no traga ni una coma.'); return; }
  if (api.flag('pieza_recortada')) { await api.say('Ya cabe. Si la mando otra vez, alguien la va a querer cortar más.'); return; }
  const i = await api.choose(['1: BENITA', '2: ADMINISTRACIÓN', '3: CONTROLLING', 'Mejor no.'], { escape: 3 });
  if (i === 0) await teclaGoyita(api);
  else if (i === 1) await teclaAdministracion(api);
  else if (i === 2) await teclaControlling(api);
  else await api.say('Lo pienso. En este fax, un número mal marcado también llega. A otro.');
}

// ------------------------------------------------------------------ Árbol de Aurora (plan §5.3)
const unaFuente = (api) => !api.flag('casilla_fuente') && api.has('mensaje_fp') !== api.has('fotocopia_nota_direccion');
const dosFuentes = (api) => !api.flag('casilla_fuente') && api.has('mensaje_fp') && api.has('fotocopia_nota_direccion');
const UNA_FUENTE = ['Con una fuente se hace un rumor; con dos, una noticia.', 'Con tres, un libro, y no estamos para libros.'];

/** [P11] La coma de Evaristo, con Aurora: OPCIONAL (el correo ya lo dio Evaristo) y sin condición de papel. Se queda el
 *  gag: Aurora toca el fax de Teodoro (no se hablan desde 1996) y él no la para. Ya no imprime nada: Aurora solo le
 *  manda a Evaristo su visto bueno. La abre la opción del árbol o Dar el correo a Aurora (una vez). */
async function comaDeEvaristo(api) {
  await aurora(api, ['¿Evaristo? ¿El de las comas? Siéntate. Bueno, no hay silla.',
    'Punto de miles y coma decimal. Si su cláusula lo dice, manda la cláusula.',
    'Son cuarenta y ocho euros. Y su corbata, lo único bien puntuado de la casa.']);
  // (Aurora se levanta, va al fax, escribe una línea a mano y pulsa la tecla 3. Teodoro la mira. No la para.)
  const [ax, ay, adir] = art.layout.aurora_galerada.at;
  await api.walkActor(AUR, 136, 112);
  api.faceActor(AUR, 'left');
  api.faceActor(TEO, 'right');
  await api.anim(AUR, 'reach', 600);
  api.sfx('click');
  await aurora(api, '«La coma está bien. A.G.»');
  await api.anim(AUR, 'reach', 300);
  api.sfx('beep');                                    // la tecla 3: CONTROLLING
  await api.wait(400);
  await api.anim(TEO, 'reach', 400);                  // la mano de Teodoro, en el aire. No baja.
  await api.wait(900);
  api.sfx('beep');                                    // pitido: enviado
  api.setFlag('coma_bendecida', true);
  await api.walkActor(AUR, ax, ay);
  api.faceActor(AUR, adir || 'right');
}

/** E2 §4.2.6 · Aurora despega el adhesivo de Maripaz («SU ANUNCIO AQUÍ»), la 1.ª vez que Bruno le habla con él. */
async function quitarAdhesivo(api) {
  await aurora(api, 'Llevas un anuncio en la espalda. En esta planta, no.');
  const b = api.actorPos(api.player);
  const [ax, ay, adir] = art.layout.aurora_galerada.at;
  await api.face('left');                             // Bruno se da la vuelta: el adhesivo, hacia ella
  if (b) await api.walkActor(AUR, Math.round(b.x + 13), Math.round(b.y - 1));
  api.faceActor(AUR, 'left');
  await api.anim(AUR, 'reach', 500);                  // (con la uña)
  api.sfx('paper');
  api.setFlag('bruno_con_banner', false);
  await api.wait(400);
  await api.walkActor(AUR, ax, ay);
  api.faceActor(AUR, adir || 'right');
  await api.face(AUR);
}

/** paso 16 · el café de Aurora (Dar o Usar). */
async function darCafeAurora(api) {
  if (!api.flag('acto_2_iniciado')) { await api.dialog('aurora', 'A_CAFE'); return; }
  await aurora(api, 'Ya me he tomado uno. El segundo me vuelve amable. No te conviene.');
}

const dialogoAurora = {
  actor: AUR, start: 'A_MENU',
  nodes: {
    // antes del café no habla; el golpecito siempre lleva texto de Bruno
    A_SIN_CAFE: {
      options: [
        { text: 'Buenas noches, Aurora.', exit: true,
          do: async (api) => { await tocSinCafe(api, '«No hablo antes del café». Entendido. Pero no me ha dicho que no.'); } },
        { text: '¿Usted es la correctora?', exit: true,
          do: async (api) => { await api.face(AUR); await tocSinCafe(api, 'Sí, es la correctora. Yo soy la errata. Y el cartel, la norma.', 3); } },
        { text: 'Puedo hablar yo por los dos, si quiere.', exit: true,
          do: async (api) => {
            // (Aurora le quita el boli de la oreja y le tacha media frase en el aire.)
            await api.anim(AUR, 'reach', 500); api.sfx('click'); await api.anim(AUR, 'reach', 300);
            await api.say('Me ha corregido sin hablar.');
          } },
        { text: 'Ya vuelvo con café.', exit: true,   // E5 C39
          do: async (api) => { await golpecito(api); await api.say('Un toc. Uno solo. Suena a «eso espero».'); } },
      ],
    },
    A_CAFE: {
      onEnter: async (api) => {
        api.take('cafe');
        api.sfx('drink');
        await aurora(api, 'Gracias, criatura. Este café está mal escrito, pero se entiende.');
        await api.say('Aurora, quiero firmar en papel. Mañana.');
        // [C1] 11: si Bruno aún no le ha hablado a Teodoro, el «No.» por fax sale aquí, como respuesta (sin texto nuevo;
        // si ya salió, no se repite)
        if (!api.flag('catacumba_presentado') && !api.flag('fax_con_papel')) await faxNo(api);
        await aurora(api, ['Para firmar hacen falta tres cosas: hueco, fuente y firma.',
          'Toma la ficha de la página 7. Ahí lo tienes todo, en casillas.']);
        api.sfx('hit');                                     // [P14] le pone su sello en la esquina y le da la ficha
        api.give('ficha_pagina_7');
        api.sfx('pickup');
        // [simplificación] el hueco ya no pasa por la reunión: quién tiene la página y dónde
        await aurora(api, ['La página está vendida a unos colchones.', 'La tiene Maripaz, de Comercial.',
          'Está en la Sala Amazonas, sentada en el planillo.']);
        api.setFlag('aurora_conto_pasos', true);
        api.setFlag('aurora_hablo_fax', true);
        api.setFlag('acto_2_iniciado', true);
        await api.narrate('ACTO II: HUECO, FUENTE, FIRMA', { ms: 2600 });
        return 'A_MENU';
      },
    },
    A_FUENTE: {
      onEnter: async (api) => {
        api.sfx('paper');
        await aurora(api, [
          'Un fax anónimo de un tal F.P. Y una nota de gasto con un reverso.',
          '«OPA ROBLEDAL, jueves, NO PUBL.» A boli. ¿Esto lo has contrastado?',
        ]);
        await api.say('Son dos fuentes.');
        await aurora(api, 'Una anónima y otra con IVA. Me vale.');
        // (¡GRAPA! Sella la ficha con el fax de F.P.; la fotocopia vuelve a Bruno: hace falta en el remate de D3)
        api.sfx('hit');
        api.take('mensaje_fp');
        api.setFlag('casilla_fuente', true);
        await aurora(api, 'Te devuelvo la nota. Una fuente se cita y se devuelve: es prestada.');
        return 'A_MENU';
      },
    },
    A_MENU: {
      // [P15] seis opciones como mucho, en cinco huecos (`tras`: engine/dialog.js): la pieza (noticia → una o dos
      // fuentes → «¿Y ahora qué?» → noticia); Teodoro (R02 → convenzo); el fax (papel o la opa); el oficio (errata →
      // verbos → corrector → Custodia); recados (Acto III: la rotativa → la coma).
      options: [
        { id: 'noticia', text: '¿Qué noticia puedo traer?', if: (api) => !unaFuente(api) && !dosFuentes(api) && !(api.flag('casilla_fuente') && !api.flag('pieza_escrita'))
          && !(api.flag('pieza_escrita') && !api.flag('pieza_recortada')),
          do: async (api) => { await aurora(api, ['Una que no tenga nadie. Y que aguante hasta mañana.', 'Una exclusiva se guarda para el papel. La web la tiene a las 00:01.']); } },
        { id: 'dos', text: 'Tengo dos fuentes.', if: dosFuentes, goto: 'A_FUENTE' },
        { id: 'una', text: 'Tengo una fuente.', if: unaFuente, do: async (api) => { await aurora(api, UNA_FUENTE); } },
        { id: 'ahora', text: '¿Y ahora qué?', if: ['casilla_fuente', '!pieza_escrita'],
          do: async (api) => { await aurora(api, ['Ahora escríbela en tu ordenador, fuera del CMS, que ahí vive el Titulator.', 'Y sin adjetivos; si se te escapa uno, que sea el bueno.']); } },
        // [N15] con la pieza escrita y sin cortar (en el hueco de «La pieza»; repetible): orienta al tipómetro
        { id: 'sobran', text: 'Me sobran ocho líneas. ¿Qué quito?', if: ['pieza_escrita', '!pieza_recortada'],
          do: async (api) => {
            if (!api.once('catacumba_aurora_sobran')) { await aurora(api, 'Por abajo, con la regla de Teodoro. Y sin leer, que te conozco.'); return; }
            await aurora(api, 'Corta por abajo.');
            await api.say('Abajo está la conclusión.');
            await aurora(api, 'Las conclusiones las saca el lector.');
            await api.say('¿Y con qué corto?');
            await aurora(api, 'Con la regla de Teodoro.');
          } },
        { id: 'r02', text: '¿Por qué no se hablan usted y Teodoro?', once: true,
          do: async (api) => {
            await aurora(api, ['En 1996 me mandó un fax que empezaba «Corrígeme si me equivoco».',   // [P9] R02
              'Le contesté: «Con mucho gusto: te equivocas».',
              'No me ha vuelto a dirigir la palabra. Han sido treinta años muy buenos.']);
            api.learnReply('rep_02');
          } },
        { id: 'convenzo', text: '¿Cómo convenzo a Teodoro?', once: true, tras: 'r02',
          reply: 'Contestándole. Teodoro solo respeta al que le contesta mejor que él.' },
        // E7 F1 (E1): de dónde sale el papel. Dice qué falta y dónde; no qué hacer
        { id: 'papel', text: '¿De dónde saco papel para el fax?', if: '!fax_con_papel', once: true,
          reply: 'Papel, en esta casa, solo gasta Begoña. Lo devuelve por triplicado.', setFlag: 'oyo_papel_begona' },
        // ENMIENDA E4 S7 · contrapunto de papel 1: COINCIDO (Teodoro y Aurora, de acuerdo en gramática)
        // [coherencia] solo si Bruno ha abierto el titulador de Yoli (ahí está «Los expertos coinciden»; la demo no lo usa)
        { id: 'opa', text: 'Yoli quiere sacar mi opa con «los expertos coinciden».', once: true,
          if: ['pieza_escrita', 'fax_con_papel', (api) => Number(api.flag('pecera_disc_partidas') || 0) >= 1 || !!api.flag('opa_posit')],
          do: async (api) => {
            await aurora(api, '¿Coinciden en qué? «Coincidir» pide complemento.');
            await fax(api, `${api.hora()}. Respuesta a Aurora: coincido.`);   // [N-FAX] Teodoro, sin mirarla, teclea
            await api.wait(900);                                 // (Aurora se quita las gafas)
            await aurora(api, '...¿En qué?');
            await fax(api, 'En que pide complemento.');
          } },
        { id: 'errata', text: '¿Usted ha cometido alguna errata?', once: true,
          do: async (api) => {
            await api.wait(1200);              // (Pausa. Se quita las gafas.)
            await aurora(api, ['Una. En 1989. Una coma después de «sin embargo» que no puse.',
              'Desde entonces la pongo siempre; sin embargo, no se me ha olvidado.']);
            await api.say('¿Y qué pasó?');
            await aurora(api, 'Nada. Eso es lo terrible, criatura: que no pasó nada y yo lo sé.');
          } },
        { id: 'verbos', text: '¿Qué le parecen los verbos de abajo?', once: true, tras: 'errata',
          do: async (api) => { await aurora(api, 'Nueve verbos y ni un subjuntivo. Así no se cierra un periódico.'); } },
        { id: 'corrector', text: 'En la web eso lo arregla el corrector automático.', once: true, tras: 'verbos',
          do: async (api) => {
            // (Silencio. Deja el boli sobre la mesa, muy despacio.)
            await api.wait(1000);
            await aurora(api, 'Repítemelo, que creo que no te he oído, y prefiero no haberte oído.');
            await api.say('Digo que en la web no hay correctora. Lo hago fatal yo solo.');
            await aurora(api, 'Ya lo sé. Leo la web todas las noches, para sufrir con método.');
          } },
        { id: 'custodia', text: '¿Ha oído cómo pregunta Custodia?', if: 'custodia_regla', once: true, tras: 'corrector',
          do: async (api) => { await aurora(api, ['Eso, criatura, es una sentencia.']); } },
        // [P11] lo de la rotativa lo dice Íñigo en persona al cerrar la página 7 (escena 7.3a)
        { id: 'rotativa', text: 'Íñigo dice que en la reunión van a apagar la rotativa.', if: 'acto_3_iniciado', once: true,
          do: async (api) => { await aurora(api, ['Esa reunión no decide nada sin acta.', 'Y Gervasio no ha escrito un acta en su vida.']); } },
        // [P11] opcional: con el correo de Evaristo, una vez (también al darle el correo); tenga o no papel el fax
        { id: 'coma', text: '¿Está bien la coma de don Evaristo?', do: comaDeEvaristo,   // [P15] en el Acto III, tras la de la rotativa
          if: ['has:correo_evaristo', '!coma_bendecida', (api) => !api.flag('acto_3_iniciado') || api.elegida('aurora.A_MENU.rotativa')] },
        { id: 'nada', text: 'Nada, Aurora. Gracias.', exit: true, reply: 'Lo has dicho bien. Me has descolocado.' },
      ],
    },
  },
};

/** ENMIENDA E4 S8 · contrapunto de papel 2: Aurora tacha el pósit de Yoli (opa_posit 1, pieza en la mano) hasta
 *  devolver el titular original. Mismo patrón que quitarAdhesivo. */
async function corregirPosit(api) {
  if (api.flag('opa_posit') !== 1 || !api.has('pieza_opa')) return;
  await aurora(api, 'Un pósit de la web en tu pieza; lo leo dos veces y no me entero.');
  await aurora(api, 'Los dos puntos se inventaron para explicar, no para hacer esperar.');
  for (let i = 0; i < 4; i++) { api.sfx('click'); await api.anim(AUR, 'reach', 260); }   // cuatro tachones; escribe encima
  await api.say('Cuatro tachones para volver a mi titular.');
  await aurora(api, 'Cinco. El quinto es por traérmelo.');
  api.setFlag('opa_posit', 2);
}

async function hablarAurora(api) {
  if (!api.flag('acto_2_iniciado')) { await api.dialog('aurora', 'A_SIN_CAFE'); return; }
  if (api.flag('bruno_con_banner')) await quitarAdhesivo(api);
  await corregirPosit(api);
  // adenda 8.3 · rumor C, paso 1 (una sola vez, antes del árbol)
  if (!(api.flag('rumor_teodoro_n') > 0)) {
    await aurora(api, 'Teodoro duerme aquí desde 1997. Detrás de esa cortina.');
    api.inc('rumor_teodoro_n');
  } else await aurora(api, 'Dime. Con sujeto y predicado, si puede ser.');
  await api.dialog('aurora', 'A_MENU');
}

/** Dar fotocopia_nota_direccion o mensaje_fp a Aurora (paso 30). */
async function darFuente(api) {
  if (!api.flag('acto_2_iniciado')) { await tocSinCafe(api, 'Toc al cartel. Antes del café, ni fuentes ni nada.'); return; }
  if (api.flag('casilla_fuente')) { await aurora(api, 'Ya está citada. Dos veces sería abusar de su confianza.'); return; }
  if (dosFuentes(api)) { await api.dialog('aurora', 'A_FUENTE'); return; }
  await aurora(api, UNA_FUENTE);
}

// ------------------------------------------------------------------ Árbol de Teodoro, por fax (plan §5.6 + adenda 4.7)
const dialogoTeodoro = {
  actor: TEO, start: 'T0',
  nodes: {
    T0: {
      // [P15] seis opciones como mucho: el fax → el teléfono rojo; Herminia → don Evaristo (`tras`: engine/dialog.js)
      options: [
        { id: 'firmar', text: 'Quiero firmar en tu página 7.', if: '!duelo_teodoro_ganado',
          do: async (api) => { await api.duel('teodoro'); return 'exit'; } },
        { id: 'fax', text: '¿Por qué solo habla por fax?', once: true,
          do: async (api) => { await fax(api, 'Lo que se dice se lo lleva el aire. Lo que se faxea, se archiva.'); } },
        { id: 'rojo', text: '¿Con quién habla por el teléfono rojo?', once: true, tras: 'fax',
          do: async (api) => { await fax(api, ['Con la Benita. La rotativa. Vive en el polígono.', 'No me pide likes. Solo papel, tinta y que no la llame impresora.']); } },
        { id: 'web', text: '¿Qué le pasa con la web?', once: true,
          do: async (api) => { await fax(api, ['En internet una errata se corrige, chaval. En papel se enmarca.', 'Si firma uno de la web, el papel se acaba.']); } },
        { id: 'pagina', text: 'He encontrado una página perdida del Libro de Estilo.', if: 'profecia_leida', once: true,
          do: async (api) => { await fax(api, ['¿«Nota del autor: tengo sueño»? La escribí yo, una noche de cierre.', 'No se lo digas a Aurora.']); } },
        // [E1.8] se queda: casa con el paso 32 («Teodoro le manda faxes»)
        { id: 'herminia', text: '¿Conoce a Herminia, la de Infografía?', once: true,
          do: async (api) => { await fax(api, ['La máquina de Leoncio respeta el cuerpo 9. Lo he medido. Nueve.', 'Le mando faxes. Me contesta con un quesito. Nos entendemos.']); } },
        { id: 'evaristo', text: '¿Conoce a don Evaristo?', once: true, tras: 'herminia',
          do: async (api) => { await fax(api, ['Es de los nuestros. Él cuenta comas. Yo, líneas.', 'Una vez me devolvió un fax corregido. Tenía razón.']); } },
        // [N11] al final de la cadena Herminia → Evaristo (mismo hueco)
        { id: 'guardia', text: '¿Usted hace guardia en Nochebuena?', once: true, tras: 'evaristo',
          do: async (api) => { await fax(api, 'Yo no hago guardia. Yo vivo aquí.'); } },
        { id: 'adios', text: 'Me voy.', exit: true, do: async (api) => { await fax(api, 'Cierra al salir. El reloj no se toca: las 20:59 caben.'); } },
      ],
    },
  },
};

/** [N-FAX] La presentación (la primera vez que Bruno le habla, sin papel en el fax, en cualquier acto; no queda
 *  pendiente): Teodoro gasta la última hoja de la bandeja en «No.» y se enciende el piloto «SIN PAPEL». */
async function presentacion(api) {
  await api.say('¿Puedo hablar con usted un momento?');
  await faxNo(api);
  // Acto I, antes del café: Aurora no habla; señala su cartel
  if (!api.flag('acto_2_iniciado')) await tocSinCafe(api, 'Aurora señala su cartel. Aquí nadie me habla sin requisitos.');
}
/** El «No.» por fax: la última hoja de la bandeja, en inserto, y «Me ha contestado por fax. A un metro.». Lo usan la
 *  presentación y, [C1] 11, el café de Aurora (si aún no ha salido: contesta a «Aurora, quiero firmar en papel.»). */
async function faxNo(api) {
  api.setFlag('catacumba_presentado', true);
  // Teodoro no levanta la vista. Pone dos dedos en el teclado del fax. Tac. Tac. INSERTO.
  await api.hoja('fax', 'No.', { inserto: true, alArrancar: async (S) => { S.led = 'rojo'; S.pantalla = 'SIN PAPEL'; api.sfx('beep'); await api.wait(700); } });
  api.setFlag('catacumba_monton_no', true);                    // la hoja cae al suelo, junto a la mesa: el primer papel del montón
  await api.say('Me ha contestado por fax. A un metro.');
}
async function hablarTeodoro(api) {
  if (!api.flag('fax_con_papel')) {
    if (!api.flag('catacumba_presentado')) { await presentacion(api); return; }
    // Teodoro teclea; el fax pita; no sale nada. En la pantallita: «SIN PAPEL · EN MEMORIA: {n}».
    await teclearSinPapel(api, 700);
    const n = api.flag('teodoro_intentos_n') || 0;
    if (api.flag('acto_2_iniciado') && api.once('catacumba_aurora_sinpapel')) await aurora(api, 'Sin papel no habla. Es su mejor época.');
    else if (n <= 1) await api.say('Me ha contestado. Se lo ha quedado la máquina.');
    else if (n === 2) await api.say('En memoria: dos. Me está contestando a plazos.');
    else await api.say('Tres. Ya me debe una conversación entera.');
    return;
  }
  // adenda 8.3 · desmentido del rumor C (una sola vez). E2 §7.4/§7.5: la cadena es Aurora (1) → Maripaz (2) → Teodoro
  if ((api.flag('rumor_teodoro_n') || 0) >= 2 && !api.flag('catacumba_desmentido_c')) {
    api.setFlag('catacumba_desmentido_c', true);
    await fax(api, ['No estoy empadronado.', 'Estoy maquetado.']);
  }
  await fax(api, '¿Qué quieres?');                          // E5 M07
  await api.dialog('teodoro', 'T0');
}

// ------------------------------------------------------------------ Duelo D2 · Teodoro, por fax (plan §7.4-7.7)
async function remateRespuestaAutomatica(api, duel) {
  await api.say('Página 9: respuesta automática.');
  await api.anim(api.player, 'reach', 300); api.sfx('beep');
  await api.anim(api.player, 'reach', 300); api.sfx('beep');
  api.sfx('success');
  // [N-FAX] las manos de Teodoro salen del plano; sin que nadie teclee, sale sola la respuesta automática (inserto)
  const auto = (l, o) => api.hoja('fax', l, { estilo: 'automatica', teclea: false, manos: false, ...o });
  await auto(['ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.', 'PARA CUALQUIER URGENCIA, CONTACTE CON USTED MISMO.'], { inserto: true });
  duel.setAssigned('Respuesta automática');
  // Fuera del inserto: Teodoro teclea con furia y manda otro; otra respuesta automática, sola; otro; otra. Las hojas
  // caen al montón, que sube de golpe y le tapa los zapatos.
  for (const ms of [1500, 1000]) {
    for (let i = 0; i < 4; i++) { api.sfx('tecla'); await api.anim(TEO, 'reach', 90); }
    await auto('ESTOY FUERA DE LA OFICINA HASTA QUE EL PAPEL DEJE DE EXISTIR.', { ms, lineMs: 60 });
  }
  api.setFlag('catacumba_monton', Math.max(25, Number(api.flag('catacumba_monton')) || 0));
  // Teodoro deja de teclear. Las manos, quietas. Inserto. Teclea despacio, con un dedo. No la arranca: la deja colgando.
  await api.wait(600);
  await api.hoja('fax', '...Es lo más bonito que me han escrito en veintinueve años.', { inserto: true, golpes: 1, cuelga: true });
  api.setFlag('duelo_teodoro_ganado', true);
}

/** Derrota de D2 (plan §7.7): el fax escupe «VUELVE» en cuerpo 72, una letra por hoja. Escala con la 2.ª derrota. */
async function derrotaTeodoro(api, { perdidos } = {}) {
  // [N-FAX] seis hojas de la respuesta automática, una letra enorme en cada una, que caen al montón de una en una
  for (const letra of ['V', 'U', 'E', 'L', 'V', 'E']) {
    await api.hoja('fax', letra, { estilo: 'automatica', teclea: false, escala: 4, lineMs: 60, ms: 380 });
  }
  if ((perdidos || 1) <= 1) {
    await aurora(api, 'Ha perdido usted con dos faltas, en cuerpo 72; se ven desde la escalera.');
    await api.say('Seis folios para una palabra. Es mi pieza más larga en papel.');
  } else {
    await aurora(api, 'Otros seis folios. Con esto ya se encuaderna.');
    await api.say('Doce folios. Ya tengo una obra completa. En una palabra.');
  }
}

const dueloTeodoro = {
  actor: TEO,
  from: 'Teodoro Cuerpodoce',
  subject: 'Firma de la web en papel. Asignado a: quien se atreva',
  assigned: 'EL DE LA WEB',
  assignedWin: 'Teodoro Cuerpodoce',
  // rediseño del duelo: lo que está en juego (pregunta del marcador) y el sello del final; por fax, sin móviles
  pregunta: '¿Quién firma la página 7?',
  veredicto: { verbo: 'FIRMA', gana: 'TEODORO', pierde: 'EL DE LA WEB' },
  // E2 fase B (6): un ataque menos (sin R03); E6 §5.1: los tres. [simplificación] vuelve la R03, al final: 3 de 4
  // (la sabe siempre desde el café; con las tres de siempre, el remate llega antes de que salga)
  deck: ['R06', 'R02', 'R09', 'R03'],
  maxMisses: 3,
  style: 'fax',
  // [N-FAX] la ventana del D2 es el fax: los ataques de Teodoro salen como hojas (la entrada, en inserto; el resto, deprisa)
  say: async (api, line) => { await api.hoja('fax', line, line === INTRO_D2 ? { inserto: true } : { lineMs: 80 }); },
  // [N-FAX] la réplica larga de la R09 se imprime hasta el borde de la hoja (38) y se sale del papel
  larga: async (api, texto) => { await api.hoja('fax', texto, { desborda: true, teclea: false, lineMs: 60, ms: 1200, destino: null }); },
  // plan §7.4: la paráfrasis de cada ataque, en telegrama
  attackText: {
    R06: '¿CONTRASTADO? FUENTES. NÚMERO.',
    R02: 'CORRÍGEME SI ME EQUIVOCO: LA WEB NO ES UN PERIÓDICO.',                       // [P9]
    R09: 'DATO SACADO DE CONTEXTO. CONTESTA EN UNA LÍNEA: TREINTA Y OCHO CARACTERES.',   // E6 §5.1 (N7); [P9] «SACADO»
    R03: 'ESTO LO NECESITABA PARA AYER.',                                                // [simplificación]
  },
  // E6 §5.1 · el tercer asalto, que quepa: el menú trae la R09 entera (el fax la corta y Teodoro la devuelve; nunca es
  // fallo) y la versión corta de Bruno, que cabe en una línea de fax (N8). 1.ª larga: N9; 2.ª y siguientes: el taunt.
  cabe: { R09: { max: 38, corta: 'Lo saqué yo. No cabía.', noCabe: 'NO CABE. REPITA EN TREINTA Y OCHO.' } },
  intro: [INTRO_D2],
  hurt: ['Hum. Cabe.', 'Eso, en mis tiempos, era una portada.'],
  taunt: ['Treinta y ocho caracteres de nada.', 'Respuesta a otro fax. Devuelto.'],
  finishers: [
    { atScore: 3, text: 'Esto está cerrado. Y lo que está cerrado no tiene respuesta.', object: 'manual_fax',
      wrongObject: {
        ficha_pagina_7: 'La ficha, después. Primero contéstame, si puedes.',
        pieza_opa: 'Eso es texto. Yo te he pedido una respuesta.',
        cafe: 'Café de la web. Sabe a clic.',
      },
      script: remateRespuestaAutomatica },
  ],
  cc1: 'Aurora',
  defeatLine: 'RESPUESTA AUTOMÁTICA DEL FAX: «SIN PAPEL PARA USTED.»',
  defeatScene: 'teodoro_derrota',
  defeatHeadline: 'UN BECARIO RECIBE SEIS FOLIOS PARA UNA PALABRA. LA PALABRA, CRUEL',
  onWin: async (api) => {
    api.setFlag('duelo_teodoro_ganado', true);
    if (api.has('ficha_pagina_7')) {
      // [N-FAX] «Trece con espacios. Cabe.», en inserto; la hoja que dejó colgando sigue ahí
      await fax(api, 'Dame tu ficha.', { conservaColgando: true });
      await fax(api, 'Bruno Pellejo. Trece con espacios. Cabe.', { inserto: true, conservaColgando: true });
      api.sfx('hit');                     // ¡SELLO!
      api.setFlag('casilla_firma', true);
      await api.say('...Lo ha escrito bien.', { ms: 1800 });
      await api.wait(1200);               // E5 C88: tras «...Lo ha escrito bien.» no habla nadie
    } else {
      await fax(api, 'Tráeme la ficha y te la sello.');
    }
  },
};

// ------------------------------------------------------------------ la sala
export default buildRoom({
  id: 'catacumba',
  name: 'Cierre',
  music: 'm_catacumba',
  flags: {
    catacumba_galeradas_n: 'int · catacumba · +1 por Mirar galeradas (la 2.ª, titular de los áridos, §8.3)',
    catacumba_desmentido_c: 'bool · catacumba · Teodoro ya desmintió el rumor C (adenda 8.3)',
    catacumba_reloj_n: 'int · catacumba · +1 por Empujar reloj_2147',
    catacumba_tecla1: 'bool · P3 · catacumba · ya se probó la tecla 1 (BENITA) del fax',
    catacumba_tecla3: 'bool · P3 · catacumba · ya se probó la tecla 3 (CONTROLLING): Evaristo',
    catacumba_factura: 'bool · P3 · catacumba · factura de la tecla 2 (0,40 €) · tablón, pared',
    catacumba_monton_n: 'int · N-FAX · catacumba · +1 por Mirar el montón de hojas',
  },

  objects: [
    // la Redacción (web) está AL LADO, al mismo nivel, tras la puerta doble y el umbral de latón
    { id: 'catacumba_a_pecera', name: 'Redacción', exit: { room: 'pecera', tipo: 'puerta_doble' }, handlers: {
      mirar: 'Vuelta a la Redacción web. Al otro lado del latón, el siglo XXI.',
      abrir: 'Está abierta de par en par. Aquí lo que se cierra son páginas.',
      usar: async (api) => api.goto('pecera', 'catacumba'),
      cerrar: 'Ya lo intentó Teodoro. La web entró igual. Por el fax.',
      hablar: 'Le digo adiós a 1994. 1994 no contesta: está maquetando.',
      coger: 'No la cojo: esta puerta separa el papel del clic.',
    } },
    // mueble de plano medio (tapa las rodillas de Teodoro, sentado tras él); solo Mirar
    { id: 'mesa_teodoro', name: 'mesa de Teodoro', poly: [[98, 100], [170, 100], [170, 111], [98, 111]], handlers: { mirar: 'La mesa de Teodoro, ordenada al milímetro.' } },
    { id: 'galeradas', name: 'galeradas', handlers: {
      mirar: async (api) => {
        const n = api.inc('catacumba_galeradas_n');
        if (n !== 2) { await api.say('Galeradas colgadas como jamones.'); return; }
        await api.say(['«El supervisor abre expediente sancionador al sector de los áridos»', '«en el marco normativo».', 'Ochenta y siete caracteres con espacios.']);
        if (api.flag('fax_con_papel')) await fax(api, 'Has contado. Sin que te lo pida. Hijo mío.');
        else await api.say('Teodoro asiente. Sin papel, es lo más parecido a un abrazo.');
      },
      coger: 'Si descuelgo una, Teodoro me mide.',
      usar: 'Las leo. Tienen más erratas que la web, pero se notan menos.',
      hablar: 'Les leo el titular en voz alta. Aquí eso es casi una misa.',
    } },
    { id: 'camastro', name: 'camastro', handlers: {
      mirar: 'Detrás de la cortina, un camastro. Y un despertador puesto a las 20:59.',
      usar: 'No. Si me tumbo aquí, mañana soy de papel.',
      coger: 'La manta de cuadros no está. La lleva Teodoro puesta, doblada en cuatro.',   // [N6] (arte: la manta, en Teodoro)
      empujar: 'No lo muevo. Está orientado al fax. Teodoro duerme mirando la bandeja.',
      abrir: 'La cortina ya está entreabierta. Aquí solo se cierran páginas.',
      cerrar: 'Corro la cortina. Teodoro la vuelve a abrir sin dejar de mirar el fax.',
    } },
    { id: 'fax', name: 'fax', color: '#D9CFA6', state: 'sin_papel', states: ['sin_papel', 'con_papel'],
      // [N-FAX] lo que dice el fax es una HOJA (engine/hoja.js): la ranura, el montón y el primer plano
      hoja: HOJA_FAX,
      // Teodoro teclea sin que nadie le hable (hojas cortas que caen al montón; la del latón se queda asomando) — con papel
      murmurs: (v) => (v.flag('fax_con_papel') ? ['CUERPO 9. INTERLINEADO 10. CORAZÓN 12.', 'BENITA, ¿ME OYES? TÚ AGUANTA.',
        'AL OTRO LADO DEL LATÓN PUBLICAN SIN CERRAR. YO CIERRO SIN PUBLICAR.'] : []),
      murmurColor: '#D9CFA6',
      handlers: {
        mirar: async (api) => {
          if (api.flag('fax_con_papel')) {
            await api.say(['Tiene papel. Teodoro lo mira como quien mira a un hijo que vuelve.',
              'Tres teclas de marcación rápida: 1 BENITA, 2 ADMINISTRACIÓN, 3 CONTROLLING.']);
          } else {
            const n = api.flag('teodoro_intentos_n') || 0;
            api.hojaPantalla('fax', `SIN PAPEL · EN MEMORIA: ${n}`, 3600);
            await api.say([`Un fax de 1992. Pantallita: «SIN PAPEL · EN MEMORIA: ${n}».`, 'Pegatina: «Mantenimiento: Sistemas. Ticket 0.441».']);
          }
          // [P11] la pegatina se queda como decorado (Eutimio la cita al dar el manual en la R-3): mirarla no abre nada
        },
        // paso 28 · golpe A
        'usar:copias_rechazadas': faxConPapel,
        // paso 33 · golpe B
        'usar:pieza_opa': usarPiezaConFax,
        'usar:ficha_pagina_7': 'La ficha no se faxea. Se sella.',
        'usar:cafe': 'Teodoro me mira. El fax me mira. Los dos han visto cosas peores.',
        'usar:manual_fax': 'Página 9: respuesta automática. La guardo para cuando conteste él.',
        'usar:fotocopia_nota_direccion': '¿Faxear una fuente? Mañana sale en otro periódico.',
        'usar:boli_muerto': 'Un boli muerto en un fax. Ni con eso se queja.',
        'usar:taper_huerfano': 'Eso no se faxea, y vacío todavía menos.',
        usar: async (api) => {
          if (api.flag('fax_con_papel')) await api.say('Tres teclas. Sin nada que enviar, cualquiera de ellas es una grosería.');
          else { api.sfx('beep'); await api.say('Pulso un botón. Me contesta «SIN PAPEL» con más énfasis.'); }
        },
        abrir: async (api) => {
          if (api.flag('fax_con_papel')) await api.say('Dentro, mi nota de gasto rechazada. Por fin sirve para algo.');
          else await api.say('Abro la bandeja. Vacía. Queda la marca de un papel que estuvo.');
        },
        hablar: async (api) => { intento(api); await api.say('Le hablo al fax. Teodoro lo considera una grosería.'); },
      } },
    { id: 'telefono_rojo', name: 'teléfono rojo', state: 'colgado', states: ['colgado', 'descolgado'], handlers: {
      mirar: async (api) => { await api.say(['Línea directa con la rotativa, en el polígono.', 'Teodoro la usa para hablar de sentimientos.']); },
      usar: async (api) => { if (api.flag('fax_con_papel')) await fax(api, 'Ese teléfono no se toca. Es nuestro.'); else await palmada(api); },
      coger: async (api) => { if (api.flag('fax_con_papel')) await fax(api, 'Ese teléfono no se toca. Es nuestro.'); else await palmada(api); },
      hablar: 'Digo «¿hola?». La rotativa no me conoce. Solo contesta a Teodoro.',
    } },
    // [N15] el tipómetro es la llave del corte: usar la pieza con él, usarlo con la pieza en el inventario (o dar la
    // pieza a Teodoro por segunda vez)
    { id: 'tipometro', name: 'tipómetro', handlers: {
      mirar: 'Un tipómetro, la regla de medir texto. Teodoro no se lo quita ni para dormir.',
      coger: async (api) => {
        if (!api.flag('fax_con_papel')) { await palmada(api); return; }
        if (piezaSinCortar(api)) { await fax(api, 'Coger, no. Usar, sí. Encima de tu pieza.'); return; }
        await fax(api, 'Toca eso y te mido. Un metro setenta. No cabes.');
      },
      usar: usarTipometro,
      'usar:pieza_opa': usarTipometro,
      empujar: 'Lo empujo un centímetro. Teodoro lo devuelve a su sitio. Exacto.',
    } },
    // [N15] la papelera de Teodoro: donde acaban las ocho de abajo (tras el corte)
    { id: 'papelera_teodoro', name: 'papelera', when: 'pieza_recortada', handlers: {
      mirar: async (api) => { await api.say(['Ocho líneas en la papelera. Las mejores que he escrito.', 'Las ha leído una papelera.']); },
      coger: async (api) => { await fax(api, 'Lo que cae a mi papelera es de la papelera.'); },
      'usar:pieza_opa': 'Ya tienen las ocho. No le voy a dar las otras veintitrés.',
    } },
    // [N-FAX] el montón de hojas del suelo (crece toda la noche; desde la página 7 cerrada, vuelve a empezar)
    { id: 'monton_hojas', name: 'montón de hojas', when: (api) => Number(api.flag('catacumba_monton')) > 0, handlers: {
      mirar: async (api) => {
        const k = api.inc('catacumba_monton_n');
        if (k % 2 === 0) { await api.say('Todas las hojas dicen 20:59. El fax también lo ha parado él.'); return; }
        if (k >= 3 && api.flag('catacumba_monton_begona')) { await api.say('Tres hojas iguales de Administración. Hasta por fax, por triplicado.'); return; }
        if (api.flag('catacumba_monton_no')) await api.say('Una hoja: «NO.». El suelo lo archiva.');
        else await api.say('Toda la conversación de esta noche. En el suelo. Archivada.');
      },
      coger: async (api) => { if (api.flag('fax_con_papel')) await fax(api, 'Eso es el archivo. No se toca.'); else await palmada(api); },
    } },
    // [N-FAX] el cuadernillo «PELLEJO, B.» (desde la página 7 cerrada), en la estantería del archivo
    { id: 'cuadernillo', name: 'cuadernillo', when: 'catacumba_cuadernillo', handlers: {
      mirar: async (api) => { await api.say(['Teodoro ha grapado las hojas de esta noche. Lomo: «PELLEJO, B.».', 'Es el primer sitio de la casa donde consto entero.']); },
    } },
    { id: 'reloj_2147', name: 'reloj', handlers: {
      mirar: 'Parado en las 20:59. Teodoro lo paró a propósito: así nunca llega tarde.',
      usar: 'No. Si lo arreglo, aquí alguien se jubila de golpe.',
      coger: 'Si lo descuelgo, se acaba el minuto. Y con él, el periódico.',
      empujar: async (api) => {
        if (api.inc('catacumba_reloj_n') === 1) await api.say('Le doy un toquecito. Sigue en las 20:59. Tiene más aguante que yo.');
        else await api.say('Nada. Las 20:59. Es el minuto más largo de la historia del periodismo.');
      },
      tirar: 'No. Las agujas están así por convenio.',
    } },
    { id: 'fotos_jefes_cierre', name: 'fotos de jefes de cierre', handlers: {
      mirar: async (api) => { await api.say(['Jefes de cierre en blanco y negro. Todos con bigote.']); },
      coger: 'No. Llevan cuarenta años colgadas. Debajo, la pared es de otro color.',
      hablar: 'Les digo que voy a firmar en papel. Ninguno se ríe. Es el bigote.',
      usar: 'No tengo bigote que comparar.',
    } },
    { id: 'fax_enmarcado', name: 'fax enmarcado', handlers: {
      mirar: async (api) => {
        await api.say(['Un fax enmarcado: «¿Esto lo has contrastado?».', 'Debajo, a mano: «Con dos fuentes y media.', 'La media dijo "yo no te he dicho nada"».']);
        api.learnReply('rep_06');
      },
      coger: 'No hace falta. La réplica ya me la sé. El marco, que se quede.',
      abrir: 'Si abro el marco, se escapa la réplica.',
      usar: 'Ya lo he contrastado: está enmarcado.',
    } },
    // [N15] [N16] la factura de la devolución por la tecla 2, grapada en la pared de Teodoro
    { id: 'factura_fax', name: 'factura del fax', when: 'catacumba_factura', handlers: {
      mirar: 'Grapada: «Devolución por fax: 0,40 €». Pagado: Teodoro. Lo mira más que a mí.',
      coger: async (api) => { await fax(api, 'Eso es mío. La primera pieza de la web que pago.'); },
      usar: 'La toco. Teodoro carraspea por el fax. La dejo donde estaba.',
    } },
    { id: 'cartel_aurora', name: 'cartel', handlers: {
      mirar: '«NO HABLO ANTES DEL CAFÉ. NI DESPUÉS, PERO ANTES MENOS.»',
      coger: async (api) => {
        if (!api.flag('acto_2_iniciado')) { await tocSinCafe(api, 'Toc en los nudillos. El cartel no se toca.'); return; }
        await aurora(api, 'Deja el cartel. Lleva treinta años sin una errata.');
      },
      usar: 'Lo señalo. Aurora me señala a mí. Hemos llegado a un acuerdo.',
    } },
    { id: 'libro_estilo', name: 'Libro de Estilo', handlers: {
      mirar: async (api) => { await api.say(['El Libro de Estilo.', 'Página 1: «No se dice a nivel de». Página 2: «A nivel de comas, ver pág. 3».']); },
      coger: async (api) => {
        if (!api.flag('acto_2_iniciado')) { await tocSinCafe(api, 'Toc en el lomo. El libro no se mueve.'); return; }
        await aurora(api, 'Ese libro, ni tocarlo; se consulta aquí, de pie y con las manos limpias.');
      },
      abrir: 'Lo abro por cualquier página y pone «Así no se dice».',
      usar: 'Consulto «becario senior». Remite a «contradicción».',
      empujar: 'Si lo empujo, se cae la mesa. Y con ella, la ortografía de la casa.',
    } },
    // ADENDA §3.6
    { id: 'bolis_aurora', name: 'bolígrafos rojos', handlers: {
      mirar: async (api) => {
        if (api.flag('boli_muerto_cogido')) await api.say('Bolígrafos rojos. Todos vivos. Al muerto lo llevo yo.');
        else await api.say('Bolígrafos rojos. Todos vivos menos uno, que yace.');
      },
      coger: async (api) => {
        // antes del café: el golpecito, con texto (crítica §10.1.12)
        // [bloqueos] cada «no» dice qué falta: el café (Aurora) o quién pide un boli muerto (Custodia)
        api.objetivo.foco('boli');
        if (!api.flag('acto_2_iniciado')) {
          await golpecito(api);
          await api.say(api.flag('custodia_regla') ? '¡Au! Sin café, Aurora no suelta ni a sus muertos.' : '¡Au! Me ha corregido la mano. En rojo.');
          return;
        }
        if (!api.flag('custodia_regla')) { await aurora(api, 'Un boli muerto solo le sirve a Custodia. Y a ti no te lo ha pedido.'); return; }
        if (!api.flag('boli_muerto_cogido')) {
          await aurora(api, 'Ese murió corrigiendo un «detrás mío». Llévatelo. Que se sepa.');
          api.give('boli_muerto');
          api.sfx('pickup');
          api.setFlag('boli_muerto_cogido', true);
          return;
        }
        await aurora(api, 'Los demás están vivos; por eso no los presto.');
      },
      usar: 'Pruebo uno en la mano. Me corrige la línea de la vida.',
    } },
    { id: 'corrector_aurora', name: 'tableta', handlers: {
      mirar: async (api) => { await api.say(['Una tableta: «CORRECTOR IA (DESARROLLO)». Calza el Libro de Estilo.', 'Por fin sirve.']); },
      coger: async (api) => {
        if (!api.flag('acto_2_iniciado')) { await tocSinCafe(api, 'Toc en la tableta. La tableta calla. Aurora, también.'); return; }
        await aurora(api, ['Déjala. Me cambiaba «detrás de mí» por «detrás mío».', 'La desenchufé con el boli. Rojo.']);
      },
      usar: 'Si la saco, se cae la mesa.',
      hablar: 'Le digo «detrás de mí». Se queda callada. Ha aprendido.',
    } },
  ],

  actors: [
    { id: TEO, defaultVerb: 'hablar', murmurs: null,   // sus murmullos los escupe el fax (objeto `fax`)
      handlers: {
        mirar: async (api) => { await api.say(['Teodoro Cuerpodoce, jefe de cierre.', 'Tirantes, visera y veintinueve años sin ver la calle.']); },
        hablar: hablarTeodoro,
        'dar:ficha_pagina_7': darFicha,
        // [N15] [N17] la primera vez mide y dice «Corta tú.»; la segunda empuja el tipómetro (el corte)
        'dar:pieza_opa': async (api) => {
          if (api.flag('pieza_recortada')) { await fax(api, 'Veintitrés. Cabe. Ahora dame la ficha: sin ficha no hay página.'); return; }
          if (!api.flag('fax_con_papel')) { await sinPapel(api); return; }
          if (!api.flag('catacumba_corta_tu')) {
            await fax(api, ['Treinta y una líneas. El hueco, veintitrés.', 'Sobran ocho. No corto: yo solo mido. Corta tú.']);
            api.setFlag('catacumba_corta_tu', true);
            return;
          }
          await api.anim(TEO, 'reach', 500);           // empuja el tipómetro hacia Bruno sin mirarle
          api.sfx('click');
          await corte(api);
        },
        'dar:cafe': async (api) => { await fax(api, 'Café de la web. Sabe a clic.'); },
        'dar:manual_fax': async (api) => { await fax(api, 'Ese manual lo escribí yo. Hay una errata en la página 9. Déjala.'); },
        'dar:boli_muerto': async (api) => { await fax(api, 'Descanse en cuerpo 9.'); },
        // [N-FAX] sin línea: Teodoro, sin mirarle, señala con la barbilla la bandeja vacía del fax
        'dar:copias_rechazadas': async (api) => {
          intento(api);
          api.faceActor(TEO, 'right');
          await api.anim(TEO, 'reach', 700);
          api.hojaPantalla('fax', 'SIN PAPEL', 1800);
          await api.wait(900);
        },
        'dar:mensaje_fp': async (api) => { await fax(api, 'Las fuentes, a Aurora. Yo solo mido.'); },
        'dar:fotocopia_nota_direccion': async (api) => { await fax(api, 'Las fuentes, a Aurora. Yo solo mido.'); },
        'dar:acta_reunion': async (api) => { await fax(api, 'Dos líneas. Cabe en un faldón. Y sobra.'); },
        'dar:tarjeta_becario': async (api) => { await fax(api, '«Pellizco». Once con espacios. Mal medido y peor escrito.'); },
        'dar:taper_huerfano': async (api) => { await fax(api, 'Vacío. Cabe todo. No lo quiero.'); },
        'dar:correo_evaristo': async (api) => { await fax(api, 'De Controlling. Ni lo mido. Lo respeto.'); },
        'dar:*': async (api) => { await fax(api, 'Eso no se faxea. No cabe. Lo he medido de lejos.'); },
        empujar: '¿Empujar al jefe de cierre antes del cierre? ¿Y quién cierra?',
        tirar: 'Tirarle de los tirantes sería el último gesto de mi carrera.',
        coger: 'No. Teodoro no sale de aquí. Yo no voy a inaugurar la costumbre.',
      } },
    { id: AUR, defaultVerb: 'hablar',
      handlers: {
        mirar: 'Aurora, correctora. Tiene un boli rojo clavado en el moño. Por si acaso.',
        hablar: hablarAurora,
        // paso 16 · el café de Aurora
        'dar:cafe': darCafeAurora,
        'usar:cafe': darCafeAurora,                       // [bloqueos] «Usar café con Aurora» = Dar (antes, la genérica)
        // paso 30 · dos fuentes
        'dar:fotocopia_nota_direccion': darFuente,
        'dar:mensaje_fp': darFuente,
        'dar:pieza_opa': async (api) => {
          if (api.flag('opa_posit') === 1) { await corregirPosit(api); return; }   // E4 S8
          // [N15] sin cortar: el diagnóstico y a Teodoro; cortada, la de siempre
          if (!api.flag('pieza_recortada')) { await aurora(api, ['No te sobra texto; te sobra aire.', 'Yo la corrijo cuando quepa. Antes, que la mida Teodoro.']); return; }
          await aurora(api, 'Tiene un adjetivo. Lo dejo. Hoy estoy de buenas.');
        },
        'dar:acta_reunion': async (api) => { await aurora(api, 'Dos faltas en dos líneas. Para ser la primera acta, prometedora.'); },
        'dar:ficha_pagina_7': async (api) => { await aurora(api, 'La ficha es tuya. No la arrugues, que la rotativa lo nota.'); },
        'dar:boli_muerto': async (api) => { await aurora(api, 'No me lo devuelvas. A los muertos no se les corrige.'); },
        'dar:*': async (api) => {
          if (!api.flag('acto_2_iniciado')) { await tocSinCafe(api, 'Toc. Señala el cartel. Primero el café; luego, lo demás.'); return; }
          await aurora(api, 'Eso no lleva tilde ni la necesita. No me interesa.');
        },
        empujar: 'Ni se me ocurre. Me corregiría la postura.',
      } },
  ],

  dialogs: { aurora: dialogoAurora, teodoro: dialogoTeodoro },
  duels: { teodoro: dueloTeodoro },
  scenes: { acto_3a: escenaActo3a, teodoro_derrota: derrotaTeodoro, catacumba_coma: comaDeEvaristo },
  defaults: {},
  ambient: [
    // adenda 3.6: reacción de Aurora a los «!!» de Tadeo (con tadeo_rv_n ≥ 1 y acto_2_iniciado). Una sola vez.
    // E5 §2.8 · N6: solo si Bruno ya ha leído algún «RV:» de Tadeo (content/lib/movil.js lo dispara al leerlo aquí)
    { id: 'aurora_tadeo', if: ['acto_2_iniciado', rvLeido], voces: { A: AUR },
      discusiones: [[['A', 'Dos exclamaciones de cierre y ninguna de apertura.'], ['A', 'Eso es inglés, criatura.']]] },
  ],

  async onEnter(api) {
    // idempotente: el estado del fax sigue al flag (también tras cargar o si otro paquete lo ha puesto)
    const st = api.flag('fax_con_papel') ? 'con_papel' : 'sin_papel';
    if (api.getState('fax') !== st) api.setState('fax', st);
    // el teléfono rojo solo está descolgado mientras Teodoro habla en la escena 7.3a
    if (api.getState('telefono_rojo') !== 'colgado') api.setState('telefono_rojo', 'colgado');
    if (api.game.actors[TEO]) api.game.actors[TEO].auricular = false;
  },
}, art);

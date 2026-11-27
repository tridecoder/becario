#!/usr/bin/env node
// AUDITORÍA LÍNEA A LÍNEA del juego contra la copia limpia del guion (docs/GUION_PROPUESTA_LIMPIO.md) · guion nuevo, tanda 4.
//   node tools/audit-guion3.mjs            informe completo (a, b, c)
//   node tools/audit-guion3.mjs --restos   solo (c): restos de lo eliminado (exit 1 si queda alguno)
//   node tools/audit-guion3.mjs --json     el informe en JSON (lo lee tools/test-guion3-t4.mjs)
// (a) líneas habladas o visibles del guion que no están en el juego; (b) textos del juego (contenido, móvil, pistas,
// duelos, titulador, créditos, rótulos del arte) que no están en el guion; (c) restos de lo que el guion ha quitado.
// Se compara texto normalizado (minúsculas, sin acentos ni puntuación): un fragmento del guion cuenta como «está» si
// aparece dentro de algún texto del juego, y al revés. Los huecos variables del guion ({hora}, {cifra…}) y del juego
// (`${…}`) parten el texto en trozos que se buscan por separado. Lo que es a propósito distinto se lista en
// `ACEPTADO` (con el motivo) y no cuenta. No está en test-all: lo usa tools/test-guion3-t4.mjs (solo los restos).
// NAVIDAD: lo que falta de las tandas que aún no se han hecho va en `PENDIENTE_NAVIDAD` (lista explícita, con la nota
// del guion que lo trae); la tanda que implementa una nota borra sus líneas de la lista, y la tanda 4 la deja vacía.
// Una línea de la lista que ya está en el juego se avisa (`pendienteHecho`): hay que borrarla.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const GUION = fs.readFileSync(path.join(root, 'docs', 'GUION_PROPUESTA_LIMPIO.md'), 'utf8');

export const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/\.\.\.|…/g, ' ').replace(/[^a-z0-9ñ%€]+/g, ' ').replace(/\s+/g, ' ').trim();
const palabras = (s) => (norm(s).match(/[a-z0-9ñ]+/g) || []).length;

// ------------------------------------------------------------------ el guion
/** Una nota («> …») que trae una línea con quién la dice (**BRUNO:** …) es texto aprobado, no un comentario. */
const HABLA_EN_NOTA = /\*\*[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .()]*:\*\*/;
/** Fragmentos hablados o visibles de la copia limpia (desde «El guion, escena a escena» y las descripciones). */
export function lineasGuion(md = GUION) {
  const out = [];
  const L = md.split('\n');
  let dentro = false;
  for (let n = 0; n < L.length; n++) {
    let l = L[n];
    if (/^## El guion, escena a escena|^### Descripciones \(Mirar\)|^### La ficha de la página 7/.test(l)) dentro = true;
    if (/^## (Personajes|La historia|Estructura|Índice|Cómo usar)/.test(l)) dentro = false;
    if (!dentro) continue;
    if (/^\s*>/.test(l) && HABLA_EN_NOTA.test(l)) l = l.replace(/^\s*>\s*(-\s*)?/, '');   // líneas aprobadas dentro de una nota
    const t = l.trim();
    if (!t || t.startsWith('>') || t.startsWith('<!--') || t.startsWith('#') || t.startsWith('|')) continue;
    // fuera las acotaciones en cursiva y las condiciones entre paréntesis en cursiva
    l = l.replace(/_\([^_]*_/g, ' ¦ ').replace(/(^|[\s(])\*(?!\*)[^*]+\*(?!\*)/g, ' ¦ ');
    // trozos: «**ETIQUETA:** texto» y «**▸** opción»
    const re = /\*\*([^*]+?)\*\*\s*([^*]*)/g;
    let m;
    while ((m = re.exec(l))) {
      const lab = m[1].trim();
      let txt = m[2];
      if (!/:$/.test(lab) && lab !== '▸') continue;
      if (/^(Cuándo|Cómo se juega|Quién hay|Pie|Menú|Estado|Se ven|Máx|Camino principal)/i.test(lab)) continue;
      txt = txt.replace(/\s+(—|→)\s.*$/, '').replace(/\s+·\s*$/, '');
      for (let f of txt.split(/\s+\/\/\s+|\s+·\s+|\s*¦\s*|\s+\/\s+(?=[A-ZÁÉÍÓÚ¿¡«"(])/)) {
        f = f.replace(/^\(Desde el 27\)\s*/, '').replace(/\s*\/+\s*$/, '').replace(/^\/+\s*/, '').replace(/^[«"]|[»"]$/g, '').trim();
        if (palabras(f) >= 2) out.push({ n: n + 1, quien: lab.replace(/:$/, ''), texto: f });
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ el juego
const scan = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? scan(path.join(dir, d.name)) : /\.m?js$/.test(d.name) ? [path.join(dir, d.name)] : []);
/** Quita los comentarios de un fuente JS (sin tocar las cadenas). */
function sinComentarios(src) {
  let o = '', i = 0, q = null;
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (q) { o += c; if (c === '\\') { o += d; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; o += c; i++; continue; }
    if (c === '/' && d === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { i += 2; while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    o += c; i++;
  }
  return o;
}
/** Cadenas literales (las de plantilla, partidas por sus `${…}`). */
function cadenas(src) {
  const out = [];
  const re = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
  let m;
  while ((m = re.exec(src))) {
    const s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, ' ');
    if (m[3] != null) for (const p of s.split(/\$\{[^}]*\}/)) out.push(p); else out.push(s);
  }
  return out;
}
// fuera: descripciones de flags, música, el kit y el montador de salas (sus cadenas son avisos del motor), la plantilla
const FUERA = /content\/(flags|music)\.js$|content\/lib\/(kit|room|edificio)\.js$|content\/rooms\/_plantilla\.js$/;
const FICHEROS = [...scan(path.join(root, 'content')).filter(f => !FUERA.test(f)), path.join(root, 'engine', 'screens.js'), path.join(root, 'engine', 'duel.js'), path.join(root, 'engine', 'phone.js')];
export function textosJuego() {
  const out = [];
  for (const f of FICHEROS) {
    if (!fs.existsSync(f)) continue;
    const src = sinComentarios(fs.readFileSync(f, 'utf8'));
    for (const s of cadenas(src)) out.push({ f: path.relative(root, f), texto: s });
  }
  return out;
}
/** ¿Parece texto que se ve o se oye? (no ids, rutas, colores, claves de flags…) */
const visible = (s) => palabras(s) >= 3 && /[a-záéíóúñ]/i.test(s) && !/^[\w.:\/#@-]+$/.test(s) && !/\b[a-z]+_[a-z_0-9]+\b/.test(s)
  && !/^(rgba?|#|\.\/|https?:)/.test(s) && !/[{};=]|=>/.test(s)
  && !/^(bool|int|str|lista) · /.test(s) && !/ falló$|^(duelo|fax): |desconocid/.test(s);

// ------------------------------------------------------------------ (c) restos de lo eliminado
/** Restos de lo que el guion ha quitado: { re, que, solo?: ficheros donde se busca, acepta?: (texto, fichero) => bool }. */
export const RESTOS = [
  // el nombre viejo: solo queda el chiste del logo («Si me llevo el "in"…», que dice «elcontable.es». Una gestoría.)
  { re: /el ?contable(?!\.es»\. Una gestor)/i, que: 'el nombre viejo del periódico, salvo el chiste del logo' },
  { re: /G[o]yita/i, que: 'el nombre viejo de la rotativa (ahora «la Benita», [P16])' },
  { re: /descope/i, que: '«descopear»' },
  { re: /silla 113|Ciento trece|ciento trece/i, que: 'la silla 113' },
  // la pegatina del fax sigue en el «Mirar» de la copia limpia (catacumba): lo que se va es la cadena del ticket
  { re: /0\.441/, que: '«Ticket 0.441»', acepta: (t) => ['Pegatina: «Mantenimiento: Sistemas. Ticket 0.441».',   // [N-FAX] el «Mirar» del fax, en dos globos
    '0.441. De 1999. Estado: lo respetamos.'].includes(t) },
  { re: /SALVO T(ICKET Nº )?\.? ?3|ticket n[º°] ?3\b(?! *\.)/i, que: 'el camino del ticket nº 3' },
  { re: /móvil de Borja|Lo publicó a las nueve/i, que: 'el crédito del móvil de Borja', solo: ['content/escenas/final.js'] },
  { re: /No atiendo\./, que: 'el «No atiendo.» de Eutimio' },
  // (los ids 'L3'/'L5' solo quedan en la migración de partidas viejas)
  { re: /\bL[35]\b/, que: 'las llamadas L3 y L5 de Evaristo', solo: ['content/game.js'], acepta: (t) => /^L[35]$/.test(t) },
  { re: /EL IBEX ABRE|¿POR QUÉ NADIE/, que: 'el titular viejo del Ibex ([P17])' },
  { re: /no sale de Desarrollo/, que: 'la línea muerta de Anselmo sin rotulador' },
  // NAVIDAD · tanda 1 ([N15] [N16] [N-FAX] [N17])
  { re: /26 ?%|0,26/, que: 'el 26 % (o la factura de 0,26 €) del recorte viejo ([N16])' },
  { re: /TEODORO \(fax\)|BEGOÑA \(fax\)/, que: 'el prefijo del fax («TEODORO (fax):»): lo dice la hoja ([N-FAX])' },
  { re: /RECORTA A DISTANCIA|Begoña ha quitado la conclusión|recorte estándar|Me ha facturado el recorte|Envío por fax/i, que: 'Administración que recorta piezas ([N15])' },
  { re: /rollo de papel|papel térmico/i, que: 'el fax de rollo ([N17]: de bandeja)' },
  { re: /Y era la última hoja/, que: '«Y era la última hoja…» ([N17])' },
  // NAVIDAD · tanda 2 ([N5] [N13] [N12] [N9] [N4])
  { re: /21:0[45]\b|nueve y cinco/, que: 'la hora vieja del brindis (21:05) o de la trituradora (21:04) ([N5] [N17])' },
  { re: /luces largas|no hay carretera|pesimista de la carretera|Visión 2030/, que: 'la R12 vieja de las luces largas ([N13])' },
  { re: /calienta en la banda/, que: 'el Ibex de Hidrovoltia (la opa la siembran los regalos de Ramírez, [N12] [N17])' },
  { re: /¿De quién es el yogur\?/, que: 'la R01 del hilo del yogur (ahora, «Felices fiestas», [N9])' },
  { re: /IVA espiritual|Me lo invitó la máquina/, que: 'los importes del café en la nota de gasto ([N4])' },
  // NAVIDAD · tanda 4 ([N14] [N17] y las reglas de la ronda)
  { re: /Sábado, 6:00|¡Te dejaste la taza!|Furgoneta del polígono|Saliste por esa puerta|¡Y sale el consultor|BECARIO 98/, que: 'el epílogo viejo del Vestíbulo a las 6:00 ([N14])' },
  { re: /\bbel[eé]n\b|amigo invisible|villancic/i, que: 'lo vetado en Navidad (belén, amigo invisible, villancicos)' },
  // SIMPLIFICACIÓN de los actos II-III (docs/informes/simplificacion): el hueco sin la reunión, el alta en Sistemas
  { re: /Eso se decide en la Sala Amazonas|Y una reunión solo se acaba cuando/, que: 'Aurora manda a la reunión ([simplificación] A)' },
  { re: /quién me firma que esa página|Firmar dos veces es un contrato/, que: 'Maripaz «firma» la página ([simplificación] A)' },
  { re: /Mi baja está en un pósit|Anselmo no mueve un pósit|Su baja es un pósit/, que: 'la baja de Brais en el tablero de Anselmo ([simplificación] B)' },
  { re: /conectado al registro de Eutimio|No subo\. Nunca subo\. Eutimio|mandado primero el papeleo/, que: 'el ticket nº 1 por el ascensor tras el kanban ([simplificación] B)' },
  { re: /Enséñale las fotos al del tablero|Dar el álbum a Anselmo|sacar a Brais del tablero/, que: 'las pistas viejas del álbum a Anselmo y de la columna ([simplificación] B, D)' },
  // [C1] COMEDIA: las 20 mejoras del script doctor (docs/informes/comedia/INFORME_SCRIPT_DOCTOR.md §7)
  { re: /Es más barato, pero se nota/, que: 'el tercer globo del remate A ([C1] 1)' },
  { re: /Y un asistente consta|Vuelvo a ser persona|¡CIENTO DOCE!/, que: 'Pilar explicando la 112 ([C1] 2)' },
  { re: /Baja como Titulator|^«Ticket nº 1: Alta becario Brais\. CERRADO\.»$/, que: 'Bruno leyendo el ticket del alta ([C1] 3)' },
  { re: /espalda desaprovechada/, que: 'el adhesivo anunciado ([C1] 5)' },
  { re: /fuera del CMS: ahí dentro vive/, que: 'Bruno repitiendo a Aurora al escribir ([C1] 6)' },
  { re: /no es una IA\. Es un hobby/, que: 'la fórmula de Íñigo ([C1] 7)' },
  { re: /Es un exnovio/, que: 'el arranque del D1 ([C1] 8)' },
  { re: /proyector se colgó/, que: 'Bruno explicando el «Siguiente.» ([C1] 9)' },
  { re: /uno es para no cogerle|Sin Lector Medio no hay plan/, que: 'los globos de más del clímax ([C1] 10)' },
  { re: /Nadie me ha hecho nunca una foto/, que: 'la foto de Brais, antes del móvil ([C1] 12)' },
  { re: /Eso no es clickbait/, que: 'la fórmula del Titulator ([C1] 13)' },
  { re: /Estoy fuera hasta el 8 de enero/, que: 'la autorrespuesta de Brais en la primera lectura ([C1] 14)' },
  { re: /No hay respuesta\. Gervasio/, que: 'el ordenador de Gervasio ([C1] 15)' },
  { re: /esperando en el quiosco/, que: 'el último globo de la intro ([C1] 16)' },
  { re: /Eso no es entusiasmo|no es un acta\. Es un diario|Recorto la distancia/, que: 'las fórmulas de fuera del camino ([C1] 19)' },
  { re: /se adhiere a cosas|espoleta a una granada|pedir (permiso|perdón) a gritos|chicle en una frontera|cortarle la línea a una pareja|convenio colectivo|pesa una década|su propio fax es de mala/, que: 'la poda de respuestas de objeto ([C1] 20, docs/informes/comedia/PODA_APLICADA.md)' },
  { re: /se me pega en esta empresa|salgo en un organigrama|lo primero que me quitan|Lo primero que me dice|primera cobertura nacional|primera firma en redes|primero sensato que leo|primero que tengo a mi cargo/i, que: 'el tic «Es lo primero que…», podado a cuatro ([C1] 20)' },
];
/** Ids técnicos que se quedan (no son texto). */
const ID = /^!?(posit_descopeado|oyo_descopear|descopeado|silla_torcida|teclaGoyita)$/;
export function restos() {
  const out = [];
  const files = [...scan(path.join(root, 'content')), ...scan(path.join(root, 'engine')), path.join(root, 'index.html')]
    .filter(f => !/content\/flags\.js$/.test(f));                                   // (descripciones internas de flags)
  for (const f of files) {
    const rel = path.relative(root, f);
    const lim = /\.html$/.test(f) ? fs.readFileSync(f, 'utf8') : sinComentarios(fs.readFileSync(f, 'utf8'));
    const cs = /\.html$/.test(f) ? [lim] : cadenas(lim);
    for (const r of RESTOS) {
      if (r.solo && !r.solo.includes(rel)) continue;
      for (const s of cs) {
        if (!r.re.test(s) || ID.test(s) || (r.acepta && r.acepta(s, rel))) continue;
        out.push({ f: rel, que: r.que, texto: s });
      }
    }
  }
  return out;
}

// ------------------------------------------------------------------ informe
const ACEPTADO_LISTA = [
  // (a) el guion lo dice de otra manera (no es una línea, o lleva un número que el juego calcula)
  ['Mi libreta de réplicas: {n} de 16. En otra empresa esto sería un máster.', 'el 16 lo pone N_REPLICAS (items.js)'],
  ['Y {n} correos de Tadeo. Todos «RV:». Ninguno leído.', '«Ninguno leído.» solo si no ha leído ninguno (items.js)'],
  ['[Usar objeto] / [Retirarse del hilo]', 'botones del duelo (content/duelo.js texts.useObject / retire)'],
  ['la primera vez, la escena opcional de la coma (ver', 'acotación del guion, no una línea'],
  ['(Sin texto: el segundo tirón ya ha dicho lo que había que decir.)', 'acotación del guion: no se dice nada'],
  ['el rotulador ya lo lleva Bruno; el «Mirar» del cordel vacío, arriba, no cambia.', 'acotación del guion, no una línea'],
  // (b) internos: no se ven ni se oyen
  ['manos bajo una persiana metálica (Secretaría de Redacción, en la Redacción)', 'interno: `presence` del actor (no se ve)'],
  ['los tres devs, a la vez', 'interno: `presence` del actor'], ['del coro: indignado', 'interno: `presence` del actor'],
  ['del coro: más indignado', 'interno: `presence` del actor'], ['del coro: solo dice «No.»', 'interno: `presence` del actor'],
  ['voz de objeto (vestibulo)', 'interno: `presence` del actor'], ['voz por teléfono (derrota de D1)', 'interno: `presence` del actor'],
  ['Vacante (perfil ideal)', 'interno: `assigned` del D4 (el campo ya no se dibuja; E6)'],
  ['opp.cabe[pid]', 'mensaje de error del motor'],
  // [N-FAX] [N15] acotaciones del guion leídas como líneas (prosa tras una etiqueta)
  ['y se citan con la caja del código (en la hoja salen en mayúsculas). Sin papel, teclea, el fax pita, no sale nada y la pantallita del fax cuenta lo que se guarda: «EN MEMORIA: 1», «2», «3». En voz alta solo habla por el teléfono rojo, y dos veces, en un globo normal: al cerrar la página 7 («Benita. Página 7 cerrada…», que abre el Acto III) y en el clímax («Benita. Tira.»).',
    'la Regla de Teodoro (descripción, no una línea)'],
  ['el montón está grapado en el cuadernillo de la estantería (ver', 'acotación del guion (el montón tras la 7.3a)'],
  [') y el suelo vuelve a empezar.', 'acotación del guion (el montón tras la 7.3a)'],
  ['como «Necesito recortar ocho líneas.', 'acotación: Dar la pieza a Begoña sin cortar = la opción (administracion.js)'],
  // [N3] [N5] errata de la copia limpia: falta el punto tras «parpadea» (el juego lo pone; la tachada decía «…parpadea
  // desde la cena de Navidad.»)
  ['El tercero parpadea Lo dejó así la cena del año pasado. Ya es de la plantilla.', 'errata del guion: el juego pone el punto tras «parpadea» (eventos.js, focos)'],
];
/** (b) Textos del juego que no son líneas del guion, justificados uno a uno (Navidad, tanda 4: la auditoría pide 0 sin
 *  justificar). Son rótulos del arte, nombres de objetos, la interfaz y mensajes del motor: no se dicen. Una línea HABLADA
 *  que no esté en la copia limpia no se justifica aquí: se quita (así salió «¿Me traes un táper, ya que vas?»). */
const SOBRA_JUSTIFICADA_LISTA = [
  ['SÁBADO · PÁGINA 7', 'arte: la cabecera del periódico en el plano detalle de la página 7 (final.js paginaSiete)'],
  ['ADMINISTRACIÓN · 19:07', 'arte: el membrete de las hojas de Administración ([N-FAX], game.js hojas)'],
  ['Planta no disponible.', 'reserva del ascensor si una planta no tuviera negativa (todas la tienen: no se oye)'],
  ['mesa de Evaristo', 'nombre de objeto (decorado sin clic)'], ['carro de consola', 'nombre de objeto (decorado sin clic)'],
  ['hoja de la porra', 'nombre de objeto (interfaz)'],
  ['AVISO AL PERSONAL', 'arte: el cartel de Administración («Toda nota de gasto, por triplicado»)'],
  ['EL TICKET 3. EUTIMIO', 'arte: el pósit del regletero; el «Mirar» de la copia limpia lo cita («ni aunque lo diga el ticket 3»)'],
  ['SIESTATÓN: DORMIR TAMBIÉN ES TRABAJAR', 'arte: el cartel de Siestatón en Marketing y Comercial'],
  ['VIE 20:59', 'arte: el reloj de la Sala Amazonas (los relojes, parados en las 20:59)'],
  ['CONVOCADA · TODA LA EMPRESA EN COPIA · 5 MINUTITOS · ', 'arte: el rótulo corrido de la pantalla de la Sala'],
  ['PREGUNTA DEL PÚBLICO: Y LOS SIGUIENTES PASOS? · ', 'arte: el rótulo corrido de la pantalla de la Sala'],
  ['¿Le interesa anunciarse', 'arte: el pop-up del plano «PUBLICIDAD» de Maripaz'], ['en esta conversación?', 'arte: el pop-up del plano «PUBLICIDAD» de Maripaz'],
  ['ANUNCIO: 40 LÍNEAS', 'arte: la página comercial del pop-up de papel'],
  ['Ver objetos de la sala (H)', 'interfaz: menú de pausa'], ['Velocidad del texto: ', 'interfaz: menú de pausa'], ['Salir al título', 'interfaz: menú de pausa'],
  ['Pantalla completa en el iPhone', 'interfaz: ayuda de pantalla completa'], ['El Safari del iPhone no deja poner', 'interfaz: ayuda de pantalla completa'],
  ['un juego a pantalla completa. Pero se puede', 'interfaz: ayuda de pantalla completa'], ['instalar como una app:', 'interfaz: ayuda de pantalla completa'],
  ['1. Toca Compartir (el cuadrado con la flecha).', 'interfaz: ayuda de pantalla completa'], ['2. Elige «Añadir a pantalla de inicio».', 'interfaz: ayuda de pantalla completa'],
  ['3. Abre «Ataque de cierre» desde su icono', 'interfaz: ayuda de pantalla completa (el nombre corto del icono)'], ['   con el móvil en horizontal.', 'interfaz: ayuda de pantalla completa'],
  ['Se juega sin barras y se guarda la partida.', 'interfaz: ayuda de pantalla completa'], ['Haz clic para volver al título', 'interfaz: pie de los créditos'],
  ['opp.larga(api, texto, max)', 'mensaje de error del motor'], ['fin de llamada', 'interfaz: rótulo del móvil al colgar'],
];
export const SOBRA_JUSTIFICADA = Object.fromEntries(SOBRA_JUSTIFICADA_LISTA.map(([t, m]) => [norm(t), m]));
/** NAVIDAD: líneas de la copia limpia que traen las tandas 3-4 (aún no están en el juego), con la nota que las trae y la
 *  tanda que las hace: [nota, texto, tanda]. Cada tanda borra las suyas; la tanda 4 deja la lista vacía. (Tanda 1
 *  —[N15] [N16] [N-FAX]— y tanda 2 —[N3] trama, [N4], [N5], [N9], [N11], [N12], [N13], [N17]— hechas.)
 *  Ojo (tanda 2): la auditoría compara TEXTOS. Estas líneas de tandas posteriores ya «están» porque el juego dice esas
 *  mismas palabras en otro sitio, y no pueden ir en la lista; la tanda que les toca las pone igual:
 *   · tanda 4, [N17] epílogo: «Y si alguien pregunta, a las 21:30 estaban todas.» (Pilar en el mesón; hoy, su croqueta).
 *   · tanda 3, [N10] [N4] Eutimio: la cadena «¿Tienes puesta la respuesta automática?» → «¿Vienes a la cena…?» (las dos
 *     de abajo); el «¿Viene a la cena de Navidad?» del resto de árboles ya es de la tanda 2. */
export const PENDIENTE_NAVIDAD = [];   // [N14] [N17] tanda 4: el epílogo en el mesón, hecho. La lista se queda vacía.
/** Diferencias aceptadas a propósito (texto normalizado → motivo). */
export const ACEPTADO = Object.fromEntries(ACEPTADO_LISTA.map(([t, m]) => [norm(t), m]));

export function auditar() {
  const G = lineasGuion();
  const J = textosJuego();
  const corpusJ = '|' + J.map(x => norm(x.texto)).join('|') + '|';
  // (sin las notas «> NOTA:», que citan también lo que se ha quitado)
  const sinNotas = GUION.split('\n').filter(l => !/^\s*>/.test(l) || HABLA_EN_NOTA.test(l)).join('\n');
  const corpusG = '|' + norm(sinNotas.replace(/\{[^}]*\}/g, '|')) + '|';
  const faltan = [], pendientes = [];                        // (a) y lo que traen las tandas de Navidad que faltan
  const PEND = new Map(PENDIENTE_NAVIDAD.map(([nota, t, tanda]) => [norm(t), `tanda ${tanda} · ${nota}`]));
  const estaEnJuego = (texto) => {
    const trozos = texto.split(/\{[^}]*\}|\.\.\.(?=\s*$)/).map(norm).filter(t => t.split(' ').length >= 2);
    return !trozos.length || trozos.every(t => corpusJ.includes(t));
  };
  for (const g of G) {
    if (estaEnJuego(g.texto)) continue;
    if (ACEPTADO[norm(g.texto)]) continue;
    if (PEND.has(norm(g.texto))) { pendientes.push({ ...g, nota: PEND.get(norm(g.texto)) }); continue; }
    faltan.push(g);
  }
  // una línea pendiente que ya está en el juego (o que el guion ya no trae) hay que borrarla de la lista
  const enGuion = new Set(G.map(g => norm(g.texto)));
  const pendienteHecho = PENDIENTE_NAVIDAD.filter(([, t]) => estaEnJuego(t) || !enGuion.has(norm(t))).map(([nota, texto, tanda]) => ({ nota: `tanda ${tanda} · ${nota}`, texto }));
  // (a') está, pero con otra puntuación, acentos o mayúsculas (se compara el texto tal cual, solo con las comillas
  // y los puntos suspensivos unificados)
  const crudo = (t) => String(t).replace(/[“”"]/g, '«').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
  const corpusJc = '\u0001' + J.map(x => crudo(x.texto).replace(/[«»]/g, '«')).join('\u0001') + '\u0001';
  const puntuacion = [];
  for (const g of G) {
    if (faltan.includes(g) || pendientes.some(p => p.n === g.n && p.texto === g.texto) || ACEPTADO[norm(g.texto)]) continue;
    const trozos = g.texto.split(/\{[^}]*\}/).map(t => crudo(t).replace(/[«»]/g, '«').replace(/^«|«$/g, '').trim()).filter(t => t.split(' ').length >= 2);
    if (!trozos.length || trozos.every(t => corpusJc.includes(t))) continue;
    puntuacion.push(g);
  }
  const sobran = [], justificadas = [];                      // (b) sin justificar / justificadas (SOBRA_JUSTIFICADA)
  const visto = new Set();
  for (const j of J) {
    if (!visible(j.texto)) continue;
    const t = norm(j.texto);
    if (t.split(' ').length < 3 || visto.has(t)) continue;
    visto.add(t);
    if (corpusG.includes(t) || ACEPTADO[t]) continue;
    if (SOBRA_JUSTIFICADA[t]) { justificadas.push({ ...j, motivo: SOBRA_JUSTIFICADA[t] }); continue; }
    sobran.push(j);
  }
  return { faltan, puntuacion, sobran, justificadas, restos: restos(), pendientes, pendienteHecho };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (args.has('--restos')) {
    const r = restos();
    for (const x of r) console.log(`  ✗ ${x.f}: ${x.que}: «${x.texto}»`);
    console.log(r.length ? `\nRESTOS: ${r.length}` : 'RESTOS: ninguno');
    process.exit(r.length ? 1 : 0);
  }
  const A = auditar();
  if (args.has('--json')) { console.log(JSON.stringify(A, null, 1)); process.exit(0); }
  console.log(`(a) Líneas del guion que no están en el juego: ${A.faltan.length}`);
  for (const g of A.faltan) console.log(`  L${g.n} ${g.quien}: ${g.texto}`);
  console.log(`\n(a·Navidad) Pendientes de las tandas 3-4 (PENDIENTE_NAVIDAD), por tanda y nota: ${A.pendientes.length}`);
  const porNota = {};
  for (const g of A.pendientes) (porNota[g.nota] = porNota[g.nota] || []).push(g);
  for (const [nota, l] of Object.entries(porNota).sort()) console.log(`  ${nota}: ${l.length} (${l.map(g => 'L' + g.n).join(' ')})`);
  if (A.pendienteHecho.length) { console.log(`  ✗ ya están en el juego (bórralas de la lista): ${A.pendienteHecho.length}`); for (const p of A.pendienteHecho) console.log(`    ${p.nota} ${p.texto}`); }
  console.log(`\n(a') Están, pero con otra puntuación, acentos o mayúsculas: ${A.puntuacion.length}`);
  for (const g of A.puntuacion) console.log(`  L${g.n} ${g.quien}: ${g.texto}`);
  console.log(`\n(b) Textos del juego que no están en el guion, sin justificar: ${A.sobran.length}`);
  for (const j of A.sobran) console.log(`  ${j.f}: ${j.texto}`);
  console.log(`(b') Justificados (rótulos del arte, nombres de objetos, interfaz, motor; SOBRA_JUSTIFICADA): ${A.justificadas.length}`);
  for (const j of A.justificadas) console.log(`  ${j.f}: «${j.texto}» — ${j.motivo}`);
  console.log(`\n(c) Restos de lo eliminado: ${A.restos.length}`);
  for (const x of A.restos) console.log(`  ${x.f}: ${x.que}: «${x.texto}»`);
  console.log(`\nAceptados a propósito: ${ACEPTADO_LISTA.length}`);
  for (const [t, m] of ACEPTADO_LISTA) console.log(`  «${t}» — ${m}`);
  if (false)
  for (const x of A.restos) console.log(`  ${x.f}: ${x.que}: «${x.texto}»`);
}

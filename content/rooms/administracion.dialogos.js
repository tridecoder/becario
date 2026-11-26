// SALA `administracion` — ÁRBOLES DE DIÁLOGO (paquete D; reescritura de comedia P3: plan §5.8 Begoña, §6.4 y §5.13
// las líneas de Evaristo). Biblia §7.6.2 (Begoña: P08 y P11).
// Adenda §4.6 (don Evaristo Salvedad y el micro-puzle MP2 «Escuchar hasta el final»), §4.7 (opción nueva de Begoña),
// §8bis (opción del yunque). Importado por ./administracion.js.
// ENMIENDA E2 (P3): §5.2 (paso 28: escuchar a Evaristo hasta el final, dos aciertos, `evaristo_escuchado` y `rep_16`;
// Begoña le manda a Controlling al cerrar el paso 27), §7.4 (paso 27 y 35), §7.5 fase B (7) (tres sellos, una línea),
// §7.6 (`once`), §8 (la única fecha de la sala: «Nadie lo hacía desde 2009.»).
// ENMIENDA E5 (PE): C57, C82, C83, R2. Por decisión del dueño, fuera la opción de Begoña «¿Usted ha sido feliz alguna
// vez?» y su respuesta (F-1 de Felicidad): no la pedía ningún flag, pista ni paso.
import { sello } from '../escenas/planta_noble.js';
import { llegaCorreoEvaristo, correoLlegado, prometerGracias } from '../lib/movil.js';

const BEGONA = 'begona_triplicado', EV = 'evaristo_salvedad';
const sayBe = (api, t) => api.sayAs(BEGONA, t);
const sayEv = (api, t) => api.sayAs(EV, t);
/** [P11] Evaristo saca de la carpeta una hoja impresa: el correo (remate C del D4). Una partida vieja que ya lo tenga,
 *  no lo recibe dos veces. */
function darCorreo(api) {
  if (!api.has('correo_evaristo') && !api.flag('duelo_inigo_ganado')) { api.give('correo_evaristo'); api.sfx('pickup'); }
  api.setFlag('correo_evaristo_listo', true);
}

/** [N15] [N16] recorte() (Dar pieza_opa sin cortar o «Necesito recortar ocho líneas.»): Begoña ya no corta piezas; la
 *  puerta orienta a quien las mide (Teodoro, en la Redacción de papel). */
export async function recorte(api) {
  await sayBe(api, ['Aquí no se cortan líneas, niño. Se rechazan gastos.', 'Las líneas, a quien las mide. Eso es abajo, en su planta.']);
}

/** biblia 5.5 `bruno_sellado_frente` (opcional): un comentario por PNJ, una vez. */
async function frente(api, who, text) {
  if (api.flag('bruno_sellado_frente') && api.once('frente_' + who)) await api.sayAs(who, text);
}

/** [coherencia] La primera línea de E_CORREO / E_COSITA: quién le llamó (la L2, Begoña o nadie) y si ya ha escrito. */
function primeraLinea(api, convocado) {
  const escrito = correoLlegado(api, 1);
  if (!convocado) return escrito ? 'Le he escrito un correo. Va en tres partes.' : 'Le voy a escribir un correo. Para comunicarle una cosa.';
  if (escrito) return 'Para comunicarle que le he escrito un correo. Va en tres partes.';
  return api.flag('evaristo_convoco') === 'llamada' ? 'Le he llamado para comunicarle que le voy a escribir un correo.'
    : 'Le he hecho llamar para comunicarle que le voy a escribir un correo.';
}
/** E_CORREO y E_COSITA: lo mismo, sea cual sea la entrada. «¿Falta mucho?» (E7 F4): lo pone por escrito DE VERDAD; cada
 *  vez, la parte siguiente de «Una cosita» llega a la bandeja con su aviso; con las tres ya enviadas, no teclea más. */
const OPCIONES_CORREO = [
  { text: '¿Y no me lo puede decir ahora?', once: true, reply: 'Ahora no. Lo verbal no lleva comas.' },
  { text: '¿Falta mucho?', exit: true,
    do: async (api) => {
      const parte = [1, 2, 3].find(i => !correoLlegado(api, i));
      if (!parte) { await sayEv(api, 'Ya se lo he puesto por escrito. Las tres partes.'); return; }
      await api.anim(api.player, 'reach', 700);    // E7 F4: Bruno mira el móvil (más largo)
      await sayEv(api, 'Si tiene prisa, se lo pongo por escrito.');
      api.faceActor(EV, 'up');                     // (De espaldas. Lo pone por escrito, de verdad.)
      for (let i = 0; i < 3; i++) { api.sfx('typewriter'); await api.wait(380); }
      llegaCorreoEvaristo(api, parte);             // llega a la bandeja, sin leer, con su aviso
    } },
  { text: '¿De qué trata?', goto: 'E_DET' },
];

/** E7 F1 (E3): se entra al impreso por el sobre de azúcar (administracion.js `sobreANota`): sin el saludo. */
export const ENTRADA = { sobre: false };

export default {
  // ---------------------------------------------------------------- §7.6.2 Begoña
  begona: {
    actor: BEGONA, start: 'B0',
    onStart: async (api) => {
      if (ENTRADA.sobre) { ENTRADA.sobre = false; return; }        // E7 F1 (E3): por el sobre, directo al impreso
      await sayBe(api, 'Son las 19:07. Te quedan ocho minutos de existencia administrativa.');
    },
    nodes: {
      B0: {
        // [P15] seis opciones como mucho: las 19:07 → la pared; «¿Le han pedido algo raro hoy?» → Custodia (`tras`:
        // engine/dialog.js). La nota de gasto y el recorte no coinciden nunca (el recorte pide la pieza).
        options: [
          { id: 'nota', text: 'Quiero presentar una nota de gasto.', if: '!nota_gasto_presentada', goto: 'B_NOTA' },
          // E7 F1 (E2): el papel de esta casa sale rechazado (qué falta, no qué hacer)
          { id: 'folios', text: '¿Me da unos folios? Son para el fax de Teodoro.', if: ['acto_2_iniciado', '!nota_gasto_presentada', '!fax_con_papel'],
            once: true, reply: 'Folios no doy. De esta ventanilla solo sale papel rechazado.', setFlag: 'oyo_papel_begona' },
          { id: 'hora', text: 'Llevan siendo las 19:07 toda la tarde.', once: true, reply: 'Por eso sigo abierta. El horario se cumple.' },
          { id: 'pared', text: 'Vengo a ver la pared. Dicen que es un museo de facturas.', once: true, tras: 'hora',
            reply: ['Mi favorita: «Cena con el ministro». Motivo: «el ministro pagó».',
              'Algún día enmarcaré una buena. Para que se vea la diferencia.'] },
          // [N15] [N16] Begoña corta la pregunta con su procedimiento (sin porcentaje ni recorte)
          { id: 'respeto', text: 'Begoña, con todo el respeto, yo solo venía a preguntarle si...', once: true,
            do: async (api) => {
              sello(api);                                    // (Begoña levanta un sello. Bruno se calla en seco.)
              await sayBe(api, 'Las preguntas, por escrito. Impreso F-1. Por triplicado.');
              await api.say('¿Y qué le iba a preguntar?');
              await sayBe(api, 'No lo sabremos nunca. Así es más limpio.');
            } },
          // [N15] ya no es camino: una vez, orienta a Teodoro
          { id: 'recortar', text: 'Necesito recortar ocho líneas.', if: ['has:pieza_opa', '!pieza_recortada'], once: true,
            do: async (api) => { await recorte(api); } },
          { id: 'raro', text: '¿Le han pedido algo raro hoy?', once: true,
            reply: ['Un yunque. Por nota de gasto. Concepto: «Sucesión, plaza 7».',
              'Rechazado. Si lo aprobara, tendría que justificar la caída.'] },
          // adenda 4.7 y 8bis (antes de la despedida; se quedan)
          { id: 'custodia', text: '¿Qué le parece Custodia, la de Secretaría?', once: true, tras: 'raro',
            reply: ['¿Custodia? Temperamento, niño. Eso no hay quien lo selle.'] },
          // [N4] la excusa de Begoña, en el hueco de «algo raro» → Custodia
          { id: 'cena', text: '¿Viene a la cena de Navidad?', once: true, tras: 'custodia',
            reply: 'Son las 19:07. A las nueve y media no llego.' },
          { id: 'nada', text: 'Nada. Me iba.', exit: true, reply: 'Salida sin trámite. La anoto como lo más eficiente del día.' },
        ],
      },
      B_NOTA: {
        onEnter: async (api) => { await sayBe(api, ['Uno: concepto. Dos: importe. Tres: justificante.', 'Y como me escribas «varios», te sello la frente.']); },
        options: [
          // [N4] el concepto del camino principal es la señal de la cena (lo único que Bruno ha pagado esta noche); el café
          // queda como concepto que falla (reúsa la línea de Gertrudis). Ids desde la tanda 2 de Navidad (migrarPartida).
          { id: 'cero', text: 'Nada. Importe cero. No he gastado nada.', once: true, goto: 'B0',
            do: async (api) => {
              await api.wait(900);                         // (Pausa. Revisa la nada por las dos caras.)
              await sayBe(api, '...Correcta. Aprobada. Vete. Me has hecho daño.');
              await api.say('Un trámite bien hecho, y ni un papel. Lo pongo en «logros».');
            } },
          { id: 'cena', text: 'La señal de la cena de Navidad.', goto: 'B_IMPORTE' },
          { id: 'cafe', text: 'Café para entender el capitalismo.', once: true, goto: 'B0',
            reply: ['¿De Gertrudis? Una invitación es retribución en especie.', 'Se lo comunico a Gertrudis.'] },
          { id: 'varios', text: 'Varios.', once: true, goto: 'B0',
            do: async (api) => {
              await sayBe(api, 'Te lo he avisado.');
              sello(api);
              api.setFlag('bruno_sellado_frente', true);
              await api.say('RECHAZADO, en la frente. Mi primer documento oficial.');   // E5 C57
            } },
          { id: 'representacion', text: 'Representación. Me represento a mí mismo.', once: true,
            reply: 'Eso es autoestima. Y no desgrava.' },
        ],
      },
      B_IMPORTE: {
        onEnter: async (api) => { await sayBe(api, '«Señal de la cena de Navidad». Importe.'); },
        options: [
          // [N4] cuarenta menús: dos pagados, treinta y ocho «a la copa» (la confesión es la solución del trámite)
          { text: 'Noventa euros. Dos menús de cuarenta y cinco.', goto: 'B_JUST',
            lines: [['begona_triplicado', '¿Dos? ¿Y los otros treinta y ocho?'], ['player', 'Van a la copa.']] },
          { text: 'Lo que sea.', reply: '«Lo que sea». Lo escribo en letra. En número no cabe.', goto: 'B_JUST' },
        ],
      },
      B_JUST: {
        onEnter: async (api) => { await sayBe(api, '¿Y el justificante?'); },
        options: [
          { text: 'Aquí tiene. Un sobre de azúcar. Es casi un ticket.', if: 'has:sobre_azucar', goto: 'B_INSULTO' },
          { text: 'Mi palabra de honor.', reply: 'La palabra de honor dejó de ser moneda de curso legal con la peseta.' },
          { text: 'Una foto mental. ¿Se la describo?', reply: 'Las fotos mentales solo se aceptan con NIF.' },   // E5 C82
          { text: '¿Usted cree en los tickets, Begoña? Pero de verdad.', reply: 'Yo no creo en los tickets, niño. Los tickets creen en mí.' },
          { text: 'Lo busco y vuelvo.', if: '!has:sobre_azucar', exit: true, reply: 'Aquí estaré. A las 19:07.' },
        ],
      },
      B_INSULTO: {
        onEnter: async (api) => {
          if (api.once('administracion_b_insulto')) {
            await sayBe(api, 'Un sobre de azúcar. Caducado. Del bolsillo de Ramírez, por el olor.');   // E5 R2
          } else await sayBe(api, 'Esto... esto sigue siendo un insulto a la contabilidad.');
        },
        options: [
          { text: 'Pues enséñeme cómo es una nota bien hecha, si tan lista es.', goto: 'B_EJEMPLAR' },
          // plan §5.8 [2·NO] (sin «Dirección» en Administración: la nota buena es de los Despachos)
          { text: 'Seguro que en los Despachos las hacen peor.', goto: 'B_EJEMPLAR',
            do: async (api) => { await sayBe(api, '¿Peor? ¿Las de los Despachos? Siéntese. Bueno, no hay silla. Mire.'); } },
          { text: 'Lo siento. En la universidad no dimos tickets.', goto: 'B_EJEMPLAR' },
          { text: '¿Me la aprueba o no?', reply: 'Se la apruebo el día que el CMS no se caiga.' },
        ],
      },
      B_EJEMPLAR: {
        onEnter: async (api) => {
          api.sfx('open');
          await api.wait(600);
          await sayBe(api, ['Esto. Esto es una nota de gasto.', 'Concepto claro. Importe con céntimos. NIF. Firma.',
            '«Comida de trabajo con Hidrovoltia. 312,00 euros. Firmado: Gervasio.»']);
          await api.say('¿Gervasio come con Hidrovoltia?');
          await sayBe(api, 'Gervasio come con quien haga falta. Y lo justifica. Es su gran talento.');
          await api.say('¿Y esa sí se paga?');                          // [N4] la cena de Bruno no se paga; esa, sí
          await sayBe(api, 'Esa es de trabajo. Lo pone.');
          api.sfx('machine');
          api.give('fotocopia_nota_direccion');
          await sayBe(api, 'Te la fotocopio, para que aprendas. Y la tuya, por triplicado.');
          // [P11] el hallazgo de la opa, dentro de la escena: Bruno le da la vuelta (Begoña no mira reversos)
          api.sfx('paper');
          await api.say(['Por detrás, a boli: «OPA ROBLEDAL — jueves — NO PUBL.»', 'Es lo primero que leo hoy que no quieren que lea.']);
          // E2 fase B (7): tres sellos, una línea
          for (let i = 0; i < 3; i++) { sello(api); await api.wait(180); }
          await sayBe(api, 'Original. Duplicado. Triplicado.');
          await sayBe(api, 'Rechazadas las tres. El original, para mí. Las copias, para su archivo.');
          api.give('copias_rechazadas');
          api.take('sobre_azucar');
          api.setFlag('nota_gasto_presentada', true);
          api.sfx('pickup');
          // E2 §5.2: Begoña le manda a Controlling ([coherencia] también si ya le llamó él en la L2: «le espera» vale;
          // si ya le escuchó, no: no le manda a donde ya ha ido)
          if (api.flag('acto_2_iniciado') && !api.flag('evaristo_escuchado')) {   // (en el Acto I Evaristo aún no tiene nada que contar)
            await sayBe(api, 'Y pase por Controlling. Don Evaristo le espera. Escúchele hasta el final.');
            if (!api.flag('evaristo_convoco')) api.setFlag('evaristo_convoco', 'begona');
          }
        },
        options: [
          { text: '¿Y qué hago yo con un taco de copias de un rechazo?', goto: 'B0',   // [N17] un taco: papel para toda la noche
            reply: 'Nadie lo sabe. Llevo cuarenta años dándolas y nadie vuelve a decírmelo.' },
          { text: '¿Me hace una cuarta copia, para mi abuela?', goto: 'B0',
            lines: [['begona_triplicado', 'No existe el CUADRUPLICADO.'], ['player', '¿Por qué?'],
              ['begona_triplicado', 'Porque la cuarta copia siempre acaba en un juzgado.']] },
          { text: 'Gracias, Begoña.', exit: true, reply: 'No me dé las gracias. Las gracias no se pueden sellar.' },
        ],
      },
    },
  },

  // ---------------------------------------------------------------- E2 §5.2 · don Evaristo Salvedad (paso 28)
  // Humor amable: su manía es la que salva el periódico. Hay que escucharle hasta el final: «¿Para qué me ha llamado?»
  // → «¿De qué trata?» → «Siga.». Cualquier prisa le devuelve a su mesa; se repite desde E0, sin coste.
  // [coherencia] «¿Para qué me ha llamado?» solo si le han convocado (la L2 o Begoña: `evaristo_convoco`); si Bruno sube
  // por su cuenta, la entrada es «¿Qué quería decirme?» (vale con los dos saludos) y llega al mismo sitio. La primera
  // línea de E_CORREO dice quién le llamó y si el correo ya está escrito.
  evaristo: {
    actor: EV, start: 'E0',
    onStart: async (api) => {
      // [coherencia] en el Acto I no tiene nada que contar (no promete una «cosita»): era la jota (la de la L1)
      if (!api.flag('acto_2_iniciado') && api.once('administracion_evaristo_saludo')) await sayEv(api, 'Pellejo, con jota. Lo tengo anotado. Era eso, nada más.');
      else if (api.once('administracion_evaristo_saludo')) await sayEv(api, 'Pellejo, con jota. Pase un segundo, que es una cosita muy pequeña.');
      else await sayEv(api, 'Disculpe. ¿Tiene un segundo? Son tres.');
      await frente(api, EV, 'Lleva «RECHAZADO» en la frente. Bien centrado.');
    },
    nodes: {
      E0: {
        options: [
          { id: 'para', text: '¿Para qué me ha llamado?', if: ['acto_2_iniciado', '!evaristo_escuchado', 'evaristo_convoco'], goto: 'E_CORREO' },
          { id: 'que', text: '¿Qué quería decirme?', if: ['acto_2_iniciado', '!evaristo_escuchado', '!evaristo_convoco'], goto: 'E_COSITA' },
          { id: 'llama', text: '¿Por qué llama tanto?', once: true, if: (api) => Number(api.flag('evaristo_llamadas') || 0) >= 1, reply: 'Por escrito se pierden matices. En persona, comas. Por teléfono, nada.' },   // E5 C83
          { id: 'carpetas', text: '¿Qué hay en esas carpetas?', once: true,
            reply: ['Todos los contratos de la casa. Leídos. Sobre todo la letra pequeña.', 'La grande la lee cualquiera.'] },
          // [N7] [N4] en cadena (el árbol no pasa de seis): carpetas → contrato → la cesta → «¿Cómo eran las de antes?»
          { id: 'contrato', text: '¿Ha visto mi contrato?', once: true, tras: 'carpetas',
            reply: ['Usted no tiene contrato. Tiene seis convenios de prácticas.',
              'Al tercero le falta una coma. No le cambia nada. Pero me quita el sueño.'] },
          { id: 'cesta', text: '¿Ha visto la cesta de este año?', once: true, tras: 'contrato',
            do: async (api) => {
              await sayEv(api, 'Este año, la cesta es un código de descuento.');
              await api.say('¿En qué?');
              await sayEv(api, 'En la cesta.');
            } },
          { id: 'antes', text: '¿Cómo eran las de antes?', once: true, tras: 'cesta',
            reply: 'La del 94 traía un jamón. Siete kilos doscientos. Lo pesé.' },
          { id: 'begona', text: '¿Begoña trabaja para usted?', once: true,
            reply: 'Begoña trabaja para el procedimiento. Yo le reviso los triplicados.',
            lines: [[BEGONA, 'Una vez encontró una coma distinta en uno. No dormí en un año.']] },
          // [N4] [N17] la excusa de Evaristo, en su voz, tras «¿Begoña trabaja para usted?» (mismo hueco)
          { id: 'cena', text: '¿Viene a la cena de Navidad?', once: true, tras: 'begona',
            reply: 'Le contesto por correo. En tres partes.' },
          { text: '¿Ha enviado ya el correo?', if: 'correo_evaristo_listo',
            reply: 'Programado. Para el momento oportuno. Lo lleva usted en la mano.' },
          // [coherencia] la promesa se cumple: el «Agradecimiento» llega a la bandeja en la entrada siguiente
          { text: 'Me voy.', exit: true, reply: 'Gracias por venir. Le escribiré un correo para agradecérselo.', do: async (api) => { prometerGracias(api); } },
        ],
      },
      E_CORREO: { onEnter: async (api) => { await sayEv(api, primeraLinea(api, true)); }, options: OPCIONES_CORREO },
      E_COSITA: { onEnter: async (api) => { await sayEv(api, primeraLinea(api, false)); }, options: OPCIONES_CORREO },
      E_DET: {
        onEnter: async (api) => { await sayEv(api, 'De una coma.'); },
        options: [
          { text: 'Siga.', goto: 'E_REVELA' },
          { text: '¿Una coma? ¿Solo?', exit: true, reply: 'Usted también es solo un becario. Y mire. Otro día se lo cuento.' },
        ],
      },
      E_REVELA: {
        onEnter: async (api) => {
          await sayEv(api, 'Contrato de Optimal Brains. El Titulator. Cláusula 4: «48,000 euros al mes».');
          await api.say('Cuarenta y ocho mil.');
          await sayEv(api, ['Eso dice todo el mundo. Por eso nadie llega a la cláusula 12.',
            'La añadí yo: «punto de miles y coma decimal». Con mi cláusula...',
            '...«48,000» son cuarenta y ocho euros. Y pagamos cuarenta y ocho mil.']);
          await api.say('¿Y por qué no lo ha dicho?');
          await sayEv(api, ['Lo dije. El consultor me contestó: «Eso es un detalle sin importancia».',
            'Y yo: «Una coma también lo era. Hasta que alguien la firmó».']);
          api.learnReply('rep_16');
          api.setFlag('evaristo_escuchado', true);
          // [P11] entrega él mismo el correo (fuera «dudo de mi propia coma» y el recado a Aurora); el momento oportuno,
          // en persona ([P14]: la frase que dispara el remate C del D4)
          api.sfx('paper');
          darCorreo(api);
          await sayEv(api, 'Le dejo el correo programado. Lo envía usted, en el momento oportuno.');
          await api.say('¿Y cuándo es el momento oportuno?');
          await sayEv(api, ['Cuando alguien dé por firmados los cuarenta y ocho mil.',
            'Gracias por escucharme hasta el final. La gente suele colgar en la coma.']);
          return 'exit';
        },
      },
    },
  },
};

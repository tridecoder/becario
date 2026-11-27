// [simplificación] 42 pasos (PROPUESTA_SIMPLIFICACION.md, opciones A-D): fuera del camino la reunión (26-28) y el
// kanban (45), que pasan a `OPCIONALES`; el 44 es ahora el álbum a Eutimio. Acto I 16 · Acto II 17 · Acto III 9.
// Antes: datos del walkthrough del guion nuevo, tandas 2 y 3 ([P11] [P12]: 46 pasos; los números son los de la ENMIENDA E6 §7,
// con huecos). Fuera, respecto a E6 (49): 19 (Mirar el fax: la pegatina; el manual lo da Eutimio en la R-3, paso 21), 22
// («Ticket 0.441») y 35 (la coma con Aurora: el correo lo da Evaristo, paso 31). El 42 era el rotulador del termómetro (lo
// da Maripaz al perder el D1, paso 29); [P12] [P14] ahora es mirar la silla del armario 27 (la 112 de Eventos), y el 43
// es la 112 de Pilar en vez del préstamo del álbum. El atasco de la puerta (28) se resuelve solo. Acto I 16 · Acto II 20 ·
// Acto III 10.
// Antes: E6 §7 (49 pasos): E5 + 28 (tele en la Sala, antes 28-29), 36 (D2 de tres asaltos) y 46 (D3 con la R03 en segundo
// lugar).
// Compartido por walkthrough.mjs, extras.mjs, fuzz.mjs, play-mouse.mjs, test-e5/test-e6 y text-audit.mjs. Acciones y `esp`:
// ver la cabecera de walkthrough.mjs. Los pasos marcados [E5]/[E6] son nuevos o cambian; «(E5 N)» es su número en el
// recorrido de 50 pasos de E5.
// Paso 20 en modo rápido: la ventana a oscuras dura 0 ms (apagon_n 1 sin cms_vivo), así que en el 21 no sale el corte
// «MIENTRAS, EN LA REDACCIÓN». [P4] Al entrar en el 20 (primera entrada del Acto II con el CMS colgado), la pantalla
// parpadea (escena automática). Paso 28: [P11] el atasco se resuelve solo, dentro de la escena.
// Paso 21: el regletero abre un menú (la R-3 es la del pósit). Paso 36: la R09 se elige en su versión corta (walk-lib:
// un id de réplica elige la opción cuyo optionPairs casa; 'R09:larga' elige la larga).
// ------------------------------------------------------------------ E6 §7.2
export const STEPS = [
  { n: 1, sala: '—', txt: '(Intro automática, 7.1)', acc: [], esp: {flags: ['intro_vista'], sala: 'vestibulo'} },
  { n: 2, sala: 'vestibulo', txt: 'Hablar celestino → nervios', acc: [['verbo', 'hablar', 'celestino'], ['opcion', '¿Tiene algo para los nervios?'], ['cerrar']], esp: {tiene: ['chicle'], flags: ['celestino_dio_chicle']} },
  { n: 4, sala: 'vestibulo', txt: 'Hablar celestino → cotilleo', acc: [['verbo', 'hablar', 'celestino'], ['opcion', '¿Algún cotilleo?'], ['cerrar']], esp: {flags: ['rep_05']} },
  { n: 5, sala: 'vestibulo', txt: 'Usar chicle con tarjeta_becario', acc: [['usar', 'chicle', 'tarjeta_becario']], esp: {flags: ['tarjeta_con_chicle'], notiene: ['chicle']} },
  { n: 6, sala: 'vestibulo', txt: 'Usar tarjeta_becario con organigrama', acc: [['usar', 'tarjeta_becario', 'organigrama']], esp: {flags: ['foto_en_organigrama']} },
  { n: 7, sala: 'vestibulo', txt: 'Usar tarjeta_becario con torno', acc: [['usar', 'tarjeta_becario', 'torno']], esp: {flags: ['torno_abierto']} },
  { n: 3, sala: 'vestibulo', txt: '[P15] Hablar celestino → café (sale con el torno abierto: va tras el 7)', acc: [['verbo', 'hablar', 'celestino'], ['opcion', '¿Dónde hay café en esta casa?'], ['cerrar']], esp: {flags: ['celestino_pista_gertrudis']} },
  { n: 8, sala: 'pecera', txt: '(entrar) → escena 7.2', acc: [['ir', 'pecera']], esp: {flags: ['inigo_presentado']} },
  { n: 9, sala: 'pecera', txt: 'Coger chaqueta_ramirez_hotspot', acc: [['verbo', 'coger', 'chaqueta_ramirez_hotspot']], esp: {tiene: ['chaqueta_ramirez', 'sobre_azucar'], flags: ['chaqueta_cogida']} },
  { n: 10, sala: 'pajarera', txt: 'Usar chaqueta_ramirez con lector_medio', acc: [['ir', 'pajarera'], ['usar', 'chaqueta_ramirez', 'lector_medio']], esp: {flags: ['chaqueta_en_lector', 'silla_libre'], notiene: ['chaqueta_ramirez']} },
  { n: 11, sala: 'pajarera', txt: 'Mirar ordenador_gervasio', acc: [['verbo', 'mirar', 'ordenador_gervasio']], esp: {flags: ['rep_07']} },
  { n: 12, sala: 'pajarera', txt: 'Mirar pantalla_titulator ×3', acc: [['verbo', 'mirar', 'pantalla_titulator'], ['verbo', 'mirar', 'pantalla_titulator'], ['verbo', 'mirar', 'pantalla_titulator']], esp: {flags: ['vio_armario_27']} },
  { n: 13, sala: 'pecera', txt: 'Mirar ordenador_bruno', acc: [['ir', 'pecera'], ['verbo', 'mirar', 'ordenador_bruno']], esp: {flags: ['rep_11']} },
  { n: 14, sala: 'office', txt: 'Gertrudis: saludo + bis (cafetera viral)', acc: [['ir', 'office'], ['verbo', 'hablar', 'gertrudis'], ['opcion', 'Buenas noches, Gertrudis.'], ['opcion', 'Buenas noches otra vez.'], ['cerrar']], esp: {tiene: ['cafe'], flags: {gertrudis_saludada: true, cafetera_viral: true, 'rep_03':true, 'rep_04':true, 'rep_10':true, 'rep_14':true, chisme_indice: 4}} },
  { n: 15, sala: 'office', txt: 'Mirar tablon', acc: [['verbo', 'mirar', 'tablon']], esp: {flags: ['rep_01']} },
  { n: 16, sala: 'catacumba', txt: 'Dar cafe a aurora_galerada', acc: [['ir', 'catacumba'], ['dar', 'cafe', 'aurora_galerada'], ['cerrar']], esp: {tiene: ['ficha_pagina_7'], flags: ['aurora_conto_pasos', 'aurora_hablo_fax', 'acto_2_iniciado'], notiene: ['cafe']} },
  { n: 17, sala: 'catacumba', txt: 'Hablar aurora → Teodoro', acc: [['verbo', 'hablar', 'aurora_galerada'], ['opcion', '¿Por qué no se hablan usted y Teodoro?'], ['cerrar']], esp: {flags: ['rep_02']} },
  { n: 18, sala: 'catacumba', txt: 'Mirar fax_enmarcado', acc: [['verbo', 'mirar', 'fax_enmarcado']], esp: {flags: ['rep_06']} },
  { n: 20, sala: 'pecera', txt: '[E5] Tirar enchufe_pantalla → apagón 1 (ventana a oscuras: 0 ms en modo rápido)', acc: [['ir', 'pecera'], ['verbo', 'tirar', 'enchufe_pantalla']], esp: {flags: {apagon_n: 1, cms_vivo: false}} },
  { n: 21, sala: 'cpd', txt: '[P11] Regletero → R-3 (la del pósit): el CMS vuelve y Eutimio da el manual del fax', acc: [['ir', 'cpd'], ['verbo', 'tirar', 'regleta_r3'], ['opcion', 'R-3']], esp: {flags: ['cms_vivo', 'paco_dio_manual'], tiene: ['manual_fax']} },
  { n: 23, sala: 'cpd', txt: 'Hablar paco → consultor (antes 22)', acc: [['verbo', 'hablar', 'paco_ticket'], ['opcion', '¿Algún cotilleo del consultor?'], ['cerrar']], esp: {flags: ['rep_12']} },
  { n: 24, sala: 'pecera', txt: 'Hablar yoli → hilo (antes 23)', acc: [['ir', 'pecera'], ['verbo', 'hablar', 'yoli_tendencias'], ['opcion', '¿Algún hilo bueno esta noche?'], ['cerrar']], esp: {flags: ['rep_08']} },
  { n: 25, sala: 'pecera', txt: 'Hablar anselmo → Yoli (antes 24)', acc: [['verbo', 'hablar', 'anselmo_monolito'], ['opcion', '¿Qué tal con Yoli?'], ['cerrar']], esp: {flags: ['rep_09']} },
  { n: 29, sala: 'sala_amazonas', txt: 'Maripaz → D1 (pop-up antes del menú) (E5 30)', acc: [['ir', 'sala_amazonas'], ['verbo', 'hablar', 'maripaz_remitido'], ['opcion', 'Siestatón no ha confirmado la página 7.'], ['duelo', ['R08', 'R04', 'R11', {objeto: 'ficha_pagina_7'}]], ['cerrar']], esp: {flags: ['duelo_maripaz_ganado', 'casilla_hueco', 'bruno_con_banner'], tiene: ['ficha_pagina_7', 'rotulador_rojo']} },
  { n: 30, sala: 'administracion', txt: 'Begoña: nota de gasto (E5 31)', acc: [['ir', 'administracion'], ['verbo', 'hablar', 'begona_triplicado'], ['opcion', 'Quiero presentar una nota de gasto.'], ['opcion', 'La señal de la cena de Navidad.'], ['opcion', 'Lo que sea.'], ['opcion', 'Aquí tiene. Un sobre de azúcar. Es casi un ticket.'], ['opcion', 'Pues enséñeme cómo es una nota bien hecha'], ['cerrar']], esp: {tiene: ['fotocopia_nota_direccion', 'copias_rechazadas'], flags: ['nota_gasto_presentada'], notiene: ['sobre_azucar']} },
  { n: 31, sala: 'administracion', txt: '[P11] Evaristo: escuchar hasta el final → él mismo da el correo (E5 32)', acc: [['verbo', 'hablar', 'evaristo_salvedad'], ['opcion', '¿Para qué me ha llamado?'], ['opcion', '¿De qué trata?'], ['opcion', 'Siga.'], ['cerrar']], esp: {flags: ['evaristo_escuchado', 'rep_16', 'correo_evaristo_listo'], tiene: ['correo_evaristo']} },
  { n: 32, sala: 'catacumba', txt: 'Usar copias_rechazadas con fax (E5 33)', acc: [['ir', 'catacumba'], ['usar', 'copias_rechazadas', 'fax']], esp: {flags: ['fax_con_papel'], tiene: ['mensaje_fp'], notiene: ['copias_rechazadas']} },
  { n: 33, sala: 'catacumba', txt: 'Mirar mensaje_fp (E5 34)', acc: [['verbo', 'mirar', 'mensaje_fp']], esp: {flags: ['vio_borde_perforado']} },
  { n: 34, sala: 'catacumba', txt: 'Dar fotocopia a aurora → FUENTE (E5 35)', acc: [['dar', 'fotocopia_nota_direccion', 'aurora_galerada'], ['cerrar']], esp: {flags: ['casilla_fuente'], notiene: ['mensaje_fp'], tiene: ['fotocopia_nota_direccion']} },
  { n: 36, sala: 'catacumba', txt: '[E6] Teodoro → D2: tres asaltos; R09 en la versión que cabe (E5 37)', acc: [['verbo', 'hablar', 'teodoro_cuerpodoce'], ['opcion', 'Quiero firmar en tu página 7.'], ['duelo', ['R06', 'R02', 'R09', {objeto: 'manual_fax'}]], ['cerrar']], esp: {flags: ['duelo_teodoro_ganado', 'casilla_firma']} },
  { n: 37, sala: 'pecera', txt: 'Usar ordenador_bruno ([P11] con la FIRMA hecha, al entrar, antes, la escena del pósit) (E5 38)', acc: [['ir', 'pecera'], ['verbo', 'usar', 'ordenador_bruno']], esp: {tiene: ['pieza_opa'], flags: ['pieza_escrita', 'herminia_midio']} },
  { n: 38, sala: 'catacumba', txt: '[N15] Usar pieza_opa con el tipómetro → el corte: «Las ocho de abajo.» (E5 39)', acc: [['ir', 'catacumba'], ['usar', 'pieza_opa', 'tipometro'], ['opcion', 'Las ocho de abajo.']], esp: {flags: ['pieza_recortada'], tiene: ['pieza_opa']} },
  { n: 39, sala: 'catacumba', txt: 'Dar ficha a teodoro → 7.3a (E5 40)', acc: [['dar', 'ficha_pagina_7', 'teodoro_cuerpodoce'], ['cerrar']], esp: {flags: ['pagina_cerrada', 'acto_3_iniciado'], notiene: ['ficha_pagina_7', 'pieza_opa']} },
  { n: 40, sala: 'cpd', txt: 'Redacción (momento 8) → Sistemas ([P11] la L4 de los atunes al entrar) → tirar papel_continuo → 7.3 (E5 41)', acc: [['ir', 'pecera'], ['ir', 'cpd'], ['verbo', 'tirar', 'papel_continuo']], esp: {flags: ['dos_ias_vista', 'anselmo_dijo_regla', 'ruben_encontrado']} },
  { n: 41, sala: 'cpd', txt: 'Hablar ruben → discursos (E5 42)', acc: [['verbo', 'hablar', 'ruben'], ['opcion', '¿Escribiste tú los discursos de Íñigo?'], ['cerrar']], esp: {flags: ['rep_13']} },
  { n: 42, sala: 'cpd', txt: '[P12] [P14] Mirar silla_armario → «EVENTOS · 112» (abre la opción de Pilar)', acc: [['ir', 'cpd'], ['verbo', 'mirar', 'silla_armario']], esp: {flags: ['silla_112_vista']} },
  { n: 43, sala: 'eventos', txt: '[P12] Eventos (al entrar: la trituradora, «La 112, sin aparecer») → Pilar: «Creo que sé dónde está tu 112.» → el armario 27 → álbum (E5 44)', acc: [['ir', 'eventos'], ['verbo', 'hablar', 'pilar_escaleta'], ['opcion', 'Creo que sé dónde está tu 112.'], ['opcion', 'En el armario 27, en Sistemas.'], ['cerrar']], esp: {tiene: ['album_eventos'], flags: ['eventos_acto3_entrada', 'eventos_album_dado']} },
  { n: 44, sala: 'cpd', txt: '[simplificación] Dar el álbum a Eutimio → ticket nº 1 cerrado («Una foto…»), Brais libre; el álbum vuelve', acc: [['ir', 'cpd'], ['dar', 'album_eventos', 'paco_ticket']], esp: {flags: {ruben_libre: true}, tiene: ['ticket_n1', 'album_eventos']} },
  { n: 46, sala: 'pajarera', txt: '[E6] Gervasio en la puerta → D3: R07 y la frase a medias (R03) (E5 47) [E7: Gervasio escribe a trozos; en modo rápido, entera]', acc: [['ir', 'pajarera'], ['verbo', 'hablar', 'gervasio_acta'], ['opcion', 'Necesito el acta de la última reunión.'], ['duelo', ['R07', 'R03', {objeto: 'fotocopia_nota_direccion'}]], ['cerrar']], esp: {flags: {duelo_gervasio_ganado: true, sala_abierta: true, discover_ganador: '*'}, tiene: ['acta_reunion'], notiene: ['fotocopia_nota_direccion']} },
  { n: 47, sala: 'pajarera', txt: 'Usar puerta_sala → 7.4 (E5 48)', acc: [['ir', 'pajarera'], ['verbo', 'usar', 'puerta_sala']], esp: {sala: 'sala_amazonas'} },
  { n: 48, sala: 'sala_amazonas', txt: 'Duelo D4 (Íñigo), tres remates (E5 49)', acc: [['duelo', ['R10', 'R12', {objeto: 'ticket_n1'}, 'R13', 'R05', {objeto: 'acta_reunion'}, 'R16', {objeto: 'correo_evaristo'}]]], esp: {flags: ['duelo_inigo_ganado'], notiene: []} },
  { n: 49, sala: 'sala_amazonas', txt: 'Empujar lector_medio → final (E5 50)', acc: [['verbo', 'empujar', 'lector_medio']], esp: {flags: ['lector_derribado', 'juego_terminado']} },
];

// [simplificación] (PROPUESTA_SIMPLIFICACION.md) pasos OPCIONALES: ya no están en el recorrido canónico (42 pasos),
// pero se siguen jugando igual. La reunión (26-28: el orden del día, Gervasio «sin turno», la tele, la estampida y el
// atasco) ya no hace falta para el HUECO; el kanban (45) ya no saca a Brais (lo saca Eutimio con el álbum, paso 44).
export const OPCIONALES = [
  { n: 26, sala: 'sala_amazonas', txt: '[E5] Mirar orden_del_dia → el punto 3', acc: [['ir', 'sala_amazonas'], ['verbo', 'mirar', 'orden_del_dia']], esp: {flags: ['sala_amazonas_orden_visto']} },
  { n: 27, sala: 'sala_amazonas', txt: '[E5] Gervasio → «Los becarios no tienen turno»', acc: [['verbo', 'hablar', 'gervasio_acta'], ['opcion', '¿y cuáles son los siguientes pasos?'], ['cerrar']], esp: {flags: {sala_becario_sin_turno: true, reunion_terminada: false}} },
  { n: 28, sala: 'sala_amazonas', txt: '[E6] Hablar tele → «Buenas noches, Gertrudis» → «¿Y cuáles son los siguientes pasos?» → estampida ([P11] el atasco se resuelve solo) (antes 28-29)', acc: [['verbo', 'hablar', 'tele_amazonas'], ['opcion', 'Buenas noches, Gertrudis.'], ['opcion', '¿Y cuáles son los siguientes pasos?']], esp: {flags: ['gertrudis_pregunta', 'reunion_terminada', 'sala_amazonas_estampida'], sala: 'sala_amazonas'} },
  { n: 45, sala: 'pecera', txt: '[simplificación] OPCIONAL: rotulador + kanban → SALIDA EN VALOR (con Brais ya libre; sin ascensor ni ticket) [E7 F6: dos tiempos]', acc: [['ir', 'pecera'], ['usar', 'rotulador_rojo', 'kanban'], ['opcion', 'SALIDA EN VALOR']], esp: {tiene: ['ticket_n1', 'rotulador_rojo'], flags: {posit_descopeado: true, ruben_libre: true, columna_kanban: 'salida'}} },
];
/** Todos los pasos (canónicos y opcionales), para buscar por número. */
export const TODOS = [...STEPS, ...OPCIONALES];
export const paso = (n) => TODOS.find(s => s.n === n);
/** El recorrido de antes con los opcionales en su sitio (26-28 tras el 25; 45 tras el 44): lo juegan los extras. */
export const CON_OPCIONALES = STEPS.flatMap(s => (s.n === 25 ? [s, ...OPCIONALES.filter(o => o.n < 29)] : s.n === 44 ? [s, paso(45)] : [s]));

// E6 §7.3: como E5, renumerado (Begoña y Evaristo antes de la Sala; fax y FIRMA antes de la FUENTE; en el III, acta antes
// del álbum: peor caso). [P11] Sin los pasos 19, 22, 35 y 42. La vía del Vending para la pregunta se prueba en extras
// (XE6-3). ALT2: la reunión antes que el apagón (Maripaz se niega con la web caída y vuelve tras la R-3) y la FIRMA como
// último requisito (la escena del pósit no sale: la línea de respaldo de Íñigo en la 7.3a; ver test-guion3-t2).
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sin = (l) => l.filter(n => ![19, 22, 35, 26, 27, 28, 45].includes(n));   // [simplificación] fuera los opcionales
// [P15] el paso 3 (el café de Celestino) va tras el torno (7): antes de abrirlo, la opción no sale
const ini = (b) => [1, 2, 4, 5, 6, 7, 3, ...range(8, b)];
// ALT2 ([P11]): Administración antes que la reunión; la reunión con la web caída (Maripaz no juega el D1 hasta la R-3);
// el apagón y la R-3 después de la estampida; la FIRMA como último requisito (D2 tras el recorte).
// [simplificación] ALT2 juega además los OPCIONALES: la reunión empieza antes que la web (26-27: Maripaz pide la web), el
// D1 con la reunión aún en marcha (29) y la estampida después (28: Maripaz se queda en la Sala y el atasco va igual); en
// el III, el kanban con Brais ya libre (45). 46 pasos.
export const ALT2 = [...ini(18), 30, 31, 26, 27, 20, 21, 23, 24, 25, 29, 28, 32, 33, 34, 37, 38, 36, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49];
// [P12] en el III, el acta antes que la silla del armario y el álbum (antes, el rotulador iba aquí entre 44 y 45)
export const ALT = sin([...ini(23), 30, 31, 24, 25, 29, 32, 36, 33, 34, ...range(37, 41), 46, 42, 43, 44, 47, 48, 49]);

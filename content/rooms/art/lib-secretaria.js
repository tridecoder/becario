// LA SECRETARÍA DE REDACCIÓN (Custodia Precinto, adenda §1.5, §3.5, §4.4): el ventanuco con la persiana a media altura,
// las dos manos (lo único que se le ve), el timbre con la pegatina «NO», el cartel «EL MATERIAL NO SE PIDE. SE MERECE.»
// y la cajonera de archivadores. Orden de dirección 3: vive en la REDACCIÓN (`pecera`), en la bisagra con la Redacción
// de papel; antes estaba en el Office (hoy Vending). El dibujo se escribió en las coordenadas del Office: la Redacción lo
// pinta con un desplazamiento (SECRETARIA_DX) y su layout suma lo mismo a los rects.

export const HATCH = { x: 91, y: 40, w: 36, h: 18 };          // hueco del ventanuco (en coordenadas de origen)
/** rects de los hotspots (coordenadas de origen; súmales el desplazamiento) */
export const SECRETARIA_RECTS = {
  cartel_material: [86, 14, 46, 22], custodia_precinto: [87, 37, 44, 16], timbre_secretaria: [107, 52, 14, 10],
};
/** El cartel, en su sitio de la Redacción (hall rediseñado): A LA DERECHA del ventanuco, a la altura del hueco (encima
 *  va ahora la placa «SECRETARÍA / DE REDACCIÓN»). Coordenadas de origen. */
export const CARTEL_LADO = [135, 42];


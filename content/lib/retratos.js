// RETRATOS DEL MÓVIL (72×54) de quien llama y no tiene sprite propio en la sala (content/actors.js → `portrait`), en
// planos de color (docs/ART_GUIDE.md): un fondo liso con UN patrón grande, la cabeza enorme y los rasgos de su muñeco
// (mismos colores). Contrato: (g, w, h, st), st = { mouth: 0|1|2, blink, t }. El resto de retratos salen del sprite
// (`sprite.cabeza.movil`, engine/phone.js).
import { rect, px, poly, ellipse } from '../../engine/draw.js';

function boca(g, cx, my, mouth, lip) {
  if (mouth === 1) { rect(g, cx - 4, my - 1, 8, 4, '#4a1420'); rect(g, cx - 3, my - 1, 6, 1, '#fbf6ee'); }
  else if (mouth === 2) rect(g, cx - 3, my, 6, 2, '#4a1420');
  else rect(g, cx - 4, my, 8, 2, lip);
}
function ojos(g, cx, ey, blink, dx = 7) {
  for (const s of [-1, 1]) {
    const x = cx + s * dx - 2;
    if (blink) rect(g, x, ey + 2, 5, 1, '#5a3a2a');
    else { rect(g, x, ey, 5, 4, '#fbf8f0'); rect(g, x + (s < 0 ? 2 : 1), ey, 2, 4, '#1a1420'); }
  }
}
/** Don Evaristo al teléfono: canas con raya, chaqueta de punto vainilla, corbata de comas, lupa y lápiz. */
export function retratoEvaristo(g, w, h, st) {
  const cx = w >> 1, K = '#140e1a';
  rect(g, 0, 0, w, h, '#2e3c5a'); for (let y = 6; y < h; y += 12) rect(g, 0, y, w, 5, '#34446a');   // persiana: el único patrón
  ellipse(g, cx, h + 8, 30, 22, K); ellipse(g, cx, h + 8, 29, 21, '#e6d68a'); rect(g, cx + 12, 36, 18, h, '#c8b86c');
  poly(g, [[cx - 8, 38], [cx + 8, 38], [cx, 54]], '#f4f2ea');
  rect(g, cx - 2, 40, 4, 14, '#33427a'); px(g, cx - 1, 43, '#f2ecc4'); px(g, cx, 47, '#f2ecc4'); px(g, cx - 1, 51, '#f2ecc4');
  rect(g, cx - 15, 38, 1, 10, '#2a2a30'); ellipse(g, cx - 15, 50, 4, 4, K); ellipse(g, cx - 15, 50, 3, 3, '#e0c050'); ellipse(g, cx - 15, 50, 2, 2, '#dce8f4');
  rect(g, cx - 5, 32, 10, 7, '#c8a080');
  ellipse(g, cx, 20, 15, 17, K); ellipse(g, cx, 20, 14, 16, '#e8c4a4'); rect(g, cx + 8, 8, 6, 26, '#d4ac8c');
  rect(g, cx - 14, 4, 28, 6, '#c4c6cc'); rect(g, cx - 15, 8, 4, 10, '#c4c6cc'); rect(g, cx + 11, 8, 4, 8, '#a4a6ae');
  rect(g, cx - 6, 10, 18, 3, '#c4c6cc'); rect(g, cx - 8, 4, 2, 6, '#e8c4a4');                     // la raya
  rect(g, cx - 11, 14, 7, 2, '#8a8a92'); rect(g, cx + 4, 14, 7, 2, '#8a8a92');                        // cejas altas
  ojos(g, cx, 17, st.blink);
  rect(g, cx - 2, 20, 4, 8, '#d4ac8c'); rect(g, cx - 3, 26, 6, 2, '#c09070');                        // la nariz grande
  boca(g, cx, 30, st.mouth, '#b0645c');
  rect(g, cx + 15, 4, 2, 14, '#c03030'); rect(g, cx + 15, 3, 2, 1, '#3a2a20');                         // el lápiz en la oreja
  rect(g, cx + 14, 16, 8, 22, K); rect(g, cx + 15, 17, 6, 20, '#f0f0f2'); rect(g, cx + 16, 19, 4, 4, '#2a3a5a');   // el inalámbrico
  rect(g, cx + 12, 32, 10, 8, K); rect(g, cx + 13, 33, 8, 6, '#e8c4a4');                             // la mano
}
/** La abuela Remedios: moño blanco, gafas redondas, vestido azul de lunares grandes y el móvil rosa con purpurina. */
export function retratoAbuela(g, w, h, st) {
  const cx = w >> 1, K = '#140e1a';
  rect(g, 0, 0, w, h, '#ecd8b0'); for (let x = 0; x < w; x += 12) rect(g, x, 0, 5, h, '#e2c898');   // papel pintado a rayas
  ellipse(g, cx, h + 8, 30, 22, K); ellipse(g, cx, h + 8, 29, 21, '#6a90d0');
  for (const [x, y] of [[cx - 18, 46], [cx - 6, 50], [cx + 8, 46], [cx + 20, 51], [cx - 12, 40], [cx + 15, 40]]) ellipse(g, x, y, 2, 2, '#f4f0f8');
  poly(g, [[cx - 9, 37], [cx + 9, 37], [cx, 46]], '#f6f1e2');
  rect(g, cx - 5, 31, 10, 7, '#d8a888');
  ellipse(g, cx, 3, 9, 6, K); ellipse(g, cx, 3, 8, 5, '#f4f4f4');                                      // el moño
  ellipse(g, cx, 21, 15, 16, K); ellipse(g, cx, 21, 14, 15, '#f0c8a8');
  rect(g, cx - 14, 6, 28, 6, '#f4f4f4'); rect(g, cx - 15, 9, 4, 11, '#f4f4f4'); rect(g, cx + 11, 9, 4, 11, '#d4d4dc');
  rect(g, cx - 10, 15, 6, 1, '#a8a8b0'); rect(g, cx + 4, 15, 6, 1, '#a8a8b0');
  for (const s of [-1, 1]) { ellipse(g, cx + s * 7, 20, 5, 5, '#8a6a5a'); ellipse(g, cx + s * 7, 20, 4, 4, '#f0c8a8'); }
  ojos(g, cx, 18, st.blink);
  rect(g, cx - 2, 19, 5, 1, '#8a6a5a');
  rect(g, cx - 1, 23, 3, 4, '#d8a888');
  rect(g, cx - 12, 26, 4, 2, '#f0a0a8'); rect(g, cx + 8, 26, 4, 2, '#f0a0a8');                       // colorete
  boca(g, cx, 30, st.mouth, '#c0525c');
  rect(g, cx + 13, 12, 9, 22, K); rect(g, cx + 14, 13, 7, 20, '#e060c0'); px(g, cx + 16, 16, '#ffffff'); px(g, cx + 19, 22, '#ffffff'); px(g, cx + 15, 28, '#ffffff');
  rect(g, cx + 11, 30, 10, 8, K); rect(g, cx + 12, 31, 8, 6, '#f0c8a8');
}

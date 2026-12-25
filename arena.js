/* Reglas de la Arena de Empires Reborn que comparten la página Arena (herramientas.html) y el asistente (asistente.html).
   Al cambiar la temporada o una regla, se cambia SOLO aquí. */

// Límite de poder por tropa en cada liga: cambia cada temporada (Novedades del juego, 7 dic 2026). Tras la 7 vuelve al inicial.
var TEMPS = [['2026-12-08', '2026-12-20', 6, [975, 3780, 12460]], ['2026-12-21', '2027-01-01', 7, [1300, 4600, 16100]]];
var TEMP = (function () { var d = new Date(Date.now() - 18e6).toISOString().slice(0, 10); return TEMPS.find(function (t) { return d >= t[0] && d <= t[1]; }) || null; })();
var CAPS = TEMP ? TEMP[3] : [650, 2960, 8820];
// [clave, nombre, límite de poder por tropa (0 = sin límite), nivel]
var LIGAS = [['recluta', 'Recluta', CAPS[0], 8], ['soldado', 'Soldado', CAPS[1], 22], ['comandante', 'Comandante', CAPS[2], 35], ['emperador', 'Emperador', 0, 45]];

// Temporadas de medio mes: del 1 al 15 y del 16 al último día (cierran a medianoche, hora de Colombia).
function finTemp() {
  var d = new Date(Date.now() - 18e6), y = d.getUTCFullYear(), m = d.getUTCMonth(), dd = d.getUTCDate(),
      fin = dd <= 15 ? 15 : new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fin + ' de ' + ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m];
}

// Máx. 1 por equipo en todas las ligas (pantalla de la Arena del juego, 24 dic 2026): Momia, Neptuno, Mago negro, Mago de agua.
var MAX1 = new Set([615, 623, 712, 727]);
// Tropas prohibidas por liga (Mago de tierra no entra en Recluta: confirmado por Saeh, 04/12/2026)
var BAN = { recluta: new Set([683]) };
// Tropas que el juego deja entrar aunque pasen el límite de poder de la liga (Caballero alado en Recluta: visto en la Arena)
var PERM = { recluta: new Set([662]) };
// Máximo 10 entre dragones (con Draggys y dragones montados), dioses y colosos por equipo.
var MAXDR = 10;

// Reglas del juego (pantalla «Cómo funciona la Arena», 24 dic 2026), en frases cortas.
var ARENA_REGLAS = [
  'Combates en vivo: pulsas «Buscar rival» y entras al combate cuando otro jugador busca a la vez. No hay hechizos.',
  'Equipo de 20 huecos, máximo 3 de cada tropa. Momia, Neptuno, Mago negro y Mago de agua: máximo 1 por equipo.',
  'Cada liga tiene un límite de poder por tropa y cada nivel un tope de poder de equipo: si lo pasas, quita unidades para buscar rival.',
  'Coronas: ganas como máximo 30 por combate y pierdes como máximo 5 (3 desde la 4.ª derrota seguida). Contra rivales con más coronas ganas más y pierdes menos.',
  'Una victoria siempre suma al menos 1 corona y una derrota nunca suma. No puedes ganarle más de 45 coronas al mismo rival por día.',
  'Si cancelas un combate encontrado o no entras a tiempo, pierdes 10 coronas y no juegas en vivo durante 15 minutos (30 si se repite en el día, hasta 1 hora).',
  'Temporadas de medio mes: del 1 al 15 y del 16 al último día (cierran a medianoche, hora de Colombia). Entra a la clasificación quien tenga al menos 3 combates; al cerrar, las coronas por encima de 1.000 se reducen a la mitad.'
];

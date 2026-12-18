// Objetivo actual y diario de misiones, calculados a partir de la partida.
// La interfaz los enseña al cambiar ("Nuevo objetivo") y en el menú de pausa.

const has = (S, spell) => S.spells.includes(spell);
const flag = (S, f) => !!S.flags[f];

/** Pasos dentro de cada mazmorra (se recorren en orden; el primero sin cumplir es el objetivo). */
const DUNGEON_STEPS = {
  cripta: [
    [(S) => flag(S, 'torches:vest'), 'Enciende con Brasa las dos antorchas apagadas del vestíbulo.'],
    [(S) => flag(S, 'chest:key1') || flag(S, 'door:cripta:39,17'), 'Busca una llave pequeña. En la Sala del Bloque (al oeste de la galería) hay una placa en el suelo.'],
    [(S) => flag(S, 'door:cripta:39,17'), 'Abre con la llave la puerta del este de la galería central.'],
    [(S) => flag(S, 'crystal:c1'), 'Sala del Cristal: dispara un hechizo al cristal del otro lado del foso.'],
    [(S) => has(S, 'vendaval'), 'Sube a la sala del norte, sobrevive a la emboscada y abre el tesoro de la mazmorra.'],
    [(S) => S.bossKey.cripta, 'Disipa con Vendaval la niebla de la Sala del Bloque y gira el molino de la sala siguiente para cruzar el abismo.'],
    [() => false, 'Abre la gran puerta del norte de la galería y derrota a Ser Caldric.'],
  ],
};

export function mainObjective(S, mapKey) {
  if (!has(S, 'brasa')) return 'Habla con Maelis, la anciana de la aldea de Brezal.';
  const burned = Object.keys(S.flags).some((f) => f.startsWith('burn:overworld:38'));
  if (!flag(S, 'done:cripta')) {
    if (!burned && !(S.visited.cripta || []).length) return 'Quema con Brasa (tecla L) las zarzas que cierran el camino del este de Brezal.';
    if (mapKey !== 'cripta') {
      if (!(S.visited.cripta || []).length) return 'Cruza el bosque de Sauceumbrío hacia el norte hasta las ruinas de Piedralba. Bajo el arco hay una escalera.';
      return 'Vuelve a la Cripta de las Brasas, en las ruinas de Piedralba.';
    }
    return DUNGEON_STEPS.cripta.find(([ok]) => !ok(S))[1];
  }
  if (!flag(S, 'talk:maelis_frag')) return 'Lleva el Fragmento de la Brasa a Maelis, en Brezal.';
  return 'La Torre del Vendaval, al este, llegará en la próxima actualización. Mientras tanto, completa tus misiones (Esc).';
}

/**
 * Diario de misiones secundarias: las empezadas (con su paso actual), las pistas
 * desbloqueadas y las terminadas.
 */
export function quests(S) {
  const active = [], done = [];
  const q = (id, title, steps) => {
    if (flag(S, `q:${id}:done`)) { done.push(title); return; }
    if (!flag(S, `q:${id}:start`)) return;
    active.push(`${title}: ${steps}`);
  };
  const lit = ['lv1', 'lv2', 'lv3'].filter((id) => flag(S, 'torch:' + id)).length;
  q('oswin', 'Los farolillos de la Vigilia', flag(S, 'torches:vigilia')
    ? 'los tres arden. Vuelve con Oswin, en Sauceumbrío Norte.'
    : `enciende con Brasa los farolillos del sur de Sauceumbrío, del Lago del Espejo y del Claro de Ceniza (${lit}/3).`);
  q('lina', 'La muñeca de Lina', S.qi.muneca
    ? 'tienes a Pip. Devuélvesela a Lina, en Brezal.'
    : 'un cuervo se llevó a Pip al bosque de Sauceumbrío Norte. Busca entre los arbustos.');
  q('bruna', 'Acero hueco', S.qi.placas >= 3
    ? 'tienes las tres placas. Llévaselas a Bruna, en Brezal.'
    : `consigue placas de los Caballeros Huecos (${S.qi.placas}/3).`);

  // Pistas que aparecen al tener el hechizo necesario
  if (has(S, 'revelacion') && !flag(S, 'chest:lago')) active.push('El tesoro del lago: usa Revelación al final de la lengua de tierra del Lago del Espejo.');
  else if (flag(S, 'chest:lago')) done.push('El tesoro del lago');
  if (has(S, 'vendaval') && !flag(S, 'chest:egida')) active.push('El Santuario Olvidado: disipa con Vendaval la niebla del Claro de Ceniza y enciende los braseros del altar.');
  else if (flag(S, 'chest:egida')) done.push('El Santuario Olvidado');

  return { active, done };
}

/** Compatibilidad: lista corta de secundarias activas. */
export function sideObjectives(S) { return quests(S).active; }

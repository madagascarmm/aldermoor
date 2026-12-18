// Objetivo actual y diario de misiones, calculados a partir de la partida.
// La interfaz los enseña al cambiar ("Nuevo objetivo") y en el menú de pausa.

const has = (S, spell) => S.spells.includes(spell);
const flag = (S, f) => !!S.flags[f];

/** Pasos dentro de cada mazmorra (se recorren en orden; el primero sin cumplir es el objetivo). */
const DUNGEON_STEPS = {
  cripta: [
    [(S) => flag(S, 'torches:vest'), 'Enciende con Brasa las dos antorchas apagadas del vestíbulo.'],
    [(S) => flag(S, 'chest:c2_key1') || flag(S, 'door:c2_lock1'), 'Galería de las Antorchas Fugaces (al este del vestíbulo): enciende las tres antorchas antes de que se apague la primera.'],
    [(S) => flag(S, 'door:c2_lock1'), 'Abre con la llave la puerta del este del Gran Salón.'],
    [(S) => flag(S, 'crystal:c2_c1'), 'Puente de Cristal: lanza Brasa al cristal del otro lado del abismo.'],
    [(S) => flag(S, 'chest:c2_key2') || flag(S, 'door:c2_lock2'), 'Necesitas otra llave. En la Sala de la Losa (al oeste del Gran Salón) hay que llevar el bloque hasta la losa.'],
    [(S) => flag(S, 'door:c2_lock2'), 'Abre la puerta del norte del Pasillo de los Caballeros.'],
    [(S) => has(S, 'vendaval'), 'Vence al Carcelero y abre el tesoro de la cripta. Su escudo de madera arde con Brasa.'],
    [(S) => flag(S, 'flame:c2_fw_oeste'), 'Con Vendaval apaga los muros de llamas. Ve a la Antecámara (al norte del Gran Salón) y abre el paso del oeste.'],
    [(S) => flag(S, 'torches:c2_niebla'), 'Sala de la Niebla: disipa la niebla y enciende las tres antorchas antes de que se apaguen.'],
    [(S) => flag(S, 'chest:c2_key3') || flag(S, 'door:c2_lock3'), 'Puente del Molino: haz girar el molino con Vendaval para cruzar el abismo.'],
    [(S) => flag(S, 'mills:c2_gemelos'), 'Apaga el muro de llamas del este del Puente de Cristal. Más allá, haz girar a la vez los dos Molinos Gemelos.'],
    [(S) => S.bossKey.cripta, 'Abre la cerradura del norte de los Molinos Gemelos y consigue la Llave del Jefe.'],
    [() => false, 'Abre la gran puerta del norte de la Antecámara y derrota a Ser Caldric.'],
  ],
  torre: [
    [(S) => flag(S, 'chest:t_key1') || flag(S, 'door:t_d1'), 'Planta baja: en la Sala de las Corrientes (al oeste) el viento te tira al abismo. Para su molino con Vendaval desde la entrada y coge la llave.'],
    [(S) => flag(S, 'door:t_d1'), 'Abre la puerta con cerradura de la sala del este y sube las escaleras.'],
    [(S) => flag(S, 'crystal:t_c1') || S.gear.gancho, 'Planta 1: en la Sala del Puente, dispara un hechizo al cristal del otro lado del abismo.'],
    [(S) => S.gear.gancho, 'Derrota a los guardianes de la Sala del Gancho, al oeste, y abre el tesoro de la torre.'],
    [(S) => (S.visited.torre || []).includes('0,1'), 'Usa el Gancho (tecla G) en el poste del otro lado del abismo para llegar a la escalera.'],
    [(S) => flag(S, 'chest:t_key2') || flag(S, 'door:t_d2'), 'Planta 2: cruza los abismos enganchándote a los postes y consigue la llave de la Sala de la Llave. El Gancho también se engancha a los cofres.'],
    [(S) => flag(S, 'door:t_d2'), 'Abre la puerta con cerradura del este de la Sala de la Llave.'],
    [(S) => S.bossKey.torre, 'Avanza contra el vendaval enganchándote a los postes y coge la llave del jefe.'],
    [() => false, 'Sube a la Cima y derrota al Vigía de la Tormenta.'],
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
  if (!flag(S, 'done:torre')) {
    if (mapKey === 'torre') return DUNGEON_STEPS.torre.find(([ok]) => !ok(S))[1];
    if ((S.visited.torre || []).length) return 'Vuelve a la Torre del Vendaval, en la Cima del Vendaval (sube por el Sendero de las Cumbres).';
    if (!Object.keys(S.flags).some((f) => f.startsWith('fog:overworld:5'))) {
      return 'Ve a la Torre del Vendaval: el camino sale de Sauceumbrío Norte hacia el este. Disipa con Vendaval el remolino de ceniza que lo cierra.';
    }
    return 'Sube por el Sendero de las Cumbres hasta la Torre del Vendaval. Cuidado con el viento: con el escudo alzado (Shift) aguantas mejor.';
  }
  if (!flag(S, 'talk:maelis_frag2')) return 'Lleva el Fragmento del Vendaval a Maelis, en Brezal.';
  return 'Historia de esta versión completada. El tercer fragmento, en las Catacumbas de la Vigilia, llegará en una próxima actualización. Completa tus misiones (Esc).';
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
  if (S.gear.gancho && !flag(S, 'chest:ladera')) active.push('La Ladera del Viento: al sur del Sendero de las Cumbres hay una isla sobre el abismo. Engánchate a su poste.');
  else if (flag(S, 'chest:ladera')) done.push('La isla de la ladera');
  if (has(S, 'vendaval') && !flag(S, 'chest:egida')) active.push('El Santuario Olvidado: disipa con Vendaval la niebla del Claro de Ceniza y enciende los braseros del altar.');
  else if (flag(S, 'chest:egida')) done.push('El Santuario Olvidado');

  return { active, done };
}

/** Compatibilidad: lista corta de secundarias activas. */
export function sideObjectives(S) { return quests(S).active; }

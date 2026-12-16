// Objetivo actual y misiones secundarias, calculados a partir de la partida.
// La interfaz los enseña al cambiar ("Nuevo objetivo") y en el menú de pausa.

const has = (S, spell) => S.spells.includes(spell);
const flag = (S, f) => !!S.flags[f];

export function mainObjective(S, mapKey) {
  if (!has(S, 'brasa')) return 'Habla con Maelis, la anciana de la aldea de Brezal.';
  const burned = Object.keys(S.flags).some((f) => f.startsWith('burn:'));
  if (!burned && !has(S, 'revelacion')) return 'Quema con Brasa (tecla L) las zarzas que cierran el camino del este de Brezal.';
  if (!has(S, 'revelacion')) return 'Cruza el bosque de Sauceumbrío hacia el norte y habla con el ermitaño Oswin.';

  if (S.fragments === 0) {
    const visited = S.visited.cripta && S.visited.cripta.length;
    if (!visited) return 'Ve a las ruinas de Piedralba, al norte del bosque. Bajo el arco hay una escalera.';
    if (mapKey !== 'cripta') return 'Vuelve a la Cripta de las Brasas, en las ruinas de Piedralba.';
    if (!flag(S, 'torches:vest')) return 'Enciende con Brasa las dos antorchas apagadas del vestíbulo.';
    if (!flag(S, 'chest:key1') && !flag(S, 'door:cripta:39,17')) {
      return 'Busca una llave pequeña. En la Sala del Bloque (al oeste de la galería) hay una placa en el suelo.';
    }
    if (!has(S, 'vendaval')) {
      if (!flag(S, 'door:cripta:39,17')) return 'Abre con la llave la puerta del este de la galería central.';
      if (!flag(S, 'crystal:c1')) return 'Sala del Cristal: dispara un hechizo al cristal del otro lado del foso.';
      return 'Sube a la sala del norte y abre el tesoro de la mazmorra.';
    }
    if (!S.items.bossKey) {
      return 'Busca la llave del jefe: disipa con Vendaval la niebla de la Sala del Bloque y mira bien en la sala que hay detrás.';
    }
    return 'Abre la gran puerta del norte de la galería y derrota a Ser Caldric.';
  }

  if (!flag(S, 'talk:maelis_frag')) return 'Lleva el Fragmento de la Brasa a Maelis, en Brezal.';
  return 'Historia de esta versión completada. Los fragmentos del Vendaval y de la Vigilia llegarán en próximas versiones.';
}

export function sideObjectives(S) {
  const list = [];
  if (has(S, 'vendaval') && !flag(S, 'chest:egida')) {
    list.push('Santuario Olvidado: disipa con Vendaval la niebla del Claro de Ceniza, al oeste del Cruce del Rey.');
  }
  if (has(S, 'revelacion') && !flag(S, 'chest:lago')) {
    list.push('Lago del Espejo, al oeste de Brezal: usa Revelación al final de la lengua de tierra.');
  }
  return list;
}

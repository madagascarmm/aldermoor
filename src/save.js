// Guardado de partida en LocalStorage.
//
// Versión 2: llaves, mapa y llave del jefe se guardan por mazmorra; las banderas
// de salas y jefes llevan el nombre del mapa (clear:cripta:1,0); hay piezas de
// corazón, equipo (gancho, nivel de espada) y objetos de misión.
// Las partidas de la versión 1 se convierten al cargarlas.
import { PLAYER } from './config.js';

const KEY = 'aldermoor.save.v1';   // misma clave: así "Continuar" encuentra las partidas antiguas

function fresh() {
  return {
    v: 2,
    cv: 2,                        // versión del plano de la Cripta
    map: 'overworld', spawn: 'start', x: null, y: null, dir: 'down',
    hp: PLAYER.startHp, maxHp: PLAYER.startHp,
    mana: PLAYER.startMana, maxMana: PLAYER.startMana,
    spells: [], spell: null,
    keys: {},                     // { cripta: 1 }
    dmap: {},                     // mapa de mazmorra conseguido { cripta: true }
    bossKey: {},                  // llave del jefe { cripta: true }
    gear: { gancho: false, sword: 1 },
    heartPieces: 0,               // 0-3; con 4 se forma un contenedor
    qi: { muneca: false, placas: 0 },   // objetos de misión
    fragments: 0,
    flags: {},                    // cofres, puertas, puzles, diálogos...
    visited: {},                  // { mapa: ['1,2', ...] }
    checkpoint: { map: 'overworld', spawn: 'start' },
  };
}

/** Convierte una partida de la versión 1. */
function migrate(old) {
  const d = Object.assign(fresh(), old, { v: 2 });
  d.keys = { cripta: typeof old.keys === 'number' ? old.keys : 0 };
  const items = old.items || {};
  d.dmap = { cripta: !!items.map };
  d.bossKey = { cripta: !!items.bossKey };
  delete d.items;
  d.flags = {};
  const done = old.fragments >= 1;
  for (const [f, v] of Object.entries(old.flags || {})) {
    // La Cripta ha cambiado de forma: sus puzles no se conservan
    if (f.includes('cripta:') || f.startsWith('clear:') || f.startsWith('reveal:')) continue;
    if (f === 'got:container' || f === 'got:fragment') continue;
    d.flags[f] = v;
  }
  if (done) {
    d.flags['done:cripta'] = true;
    d.flags['got:cripta:container'] = true;
    d.flags['got:cripta:fragment'] = true;
  }
  // Revelación ya no se regala: quien la tenía la conserva y la misión de Oswin cuenta como hecha
  if ((old.spells || []).includes('revelacion')) { d.flags['q:oswin:start'] = true; d.flags['q:oswin:done'] = true; }
  if (old.map === 'cripta') { d.map = 'overworld'; d.spawn = 'from_cripta'; d.x = d.y = null; }
  d.checkpoint = { map: 'overworld', spawn: d.map === 'overworld' && d.spawn === 'from_cripta' ? 'from_cripta' : 'start' };
  d.visited = Object.assign({}, old.visited);
  delete d.visited.cripta;
  return d;
}

// Ids de la Cripta antigua (versión 1.3 y anteriores)
const OLD_CRIPTA = ['key1', 'map', 'bosskey', 'vendaval', 'p1', 'c1', 'm1', 'b_abismo', 'b_cristal', 'vest'];

/**
 * La Cripta se rehízo en la versión 1.4 (15 salas). Sus puzles no se conservan;
 * si no estaba terminada, se empieza de nuevo (también el Vendaval, que ahora
 * guarda el Carcelero). El jefe vencido sigue vencido.
 */
function resetCripta(d) {
  const done = !!d.flags['done:cripta'];
  for (const f of Object.keys(d.flags)) {
    if (f === 'done:cripta' || f.startsWith('got:cripta')) continue;
    if (done && f === 'clear:cripta:1,0') continue;
    const id = f.slice(f.indexOf(':') + 1);
    if (f.includes('cripta') || OLD_CRIPTA.includes(id)) delete d.flags[f];
  }
  d.keys.cripta = 0;
  d.bossKey.cripta = false;
  if (!done) {
    d.dmap.cripta = false;
    d.spells = d.spells.filter((x) => x !== 'vendaval');
    if (d.spell === 'vendaval') d.spell = d.spells[0] || null;
  }
  d.visited.cripta = [];
  if (d.map === 'cripta') { d.map = 'overworld'; d.spawn = 'from_cripta'; d.x = d.y = null; }
  if (d.checkpoint && d.checkpoint.map === 'cripta') d.checkpoint = { map: 'overworld', spawn: 'from_cripta' };
  d.cv = 2;
  return d;
}

function storage() {
  try {
    const s = window.localStorage;
    s.setItem('__t', '1'); s.removeItem('__t');
    return s;
  } catch (e) {
    return null;                  // navegación privada o almacenamiento bloqueado
  }
}

export const Save = {
  data: fresh(),

  has() {
    const s = storage();
    return !!(s && s.getItem(KEY));
  },

  load() {
    const s = storage();
    if (!s) return false;
    try {
      const raw = JSON.parse(s.getItem(KEY));
      if (!raw) return false;
      if (raw.v === 1) { this.data = resetCripta(migrate(raw)); this.write(); return true; }
      if (raw.v !== 2) return false;
      const f = fresh();
      this.data = Object.assign(f, raw);
      this.data.gear = Object.assign(f.gear, raw.gear);
      this.data.qi = Object.assign(fresh().qi, raw.qi);
      if ((raw.cv || 1) < 2) { resetCripta(this.data); this.write(); }
      return true;
    } catch (e) {
      return false;
    }
  },

  write() {
    const s = storage();
    if (!s) return;
    try {
      const d = Object.assign({}, this.data, { mana: Math.round(this.data.mana) });
      s.setItem(KEY, JSON.stringify(d));
    } catch (e) { /* cuota llena: se ignora */ }
  },

  reset() {
    this.data = fresh();
    const s = storage();
    if (s) s.removeItem(KEY);
  },

  flag(name) { return !!this.data.flags[name]; },
  setFlag(name) { this.data.flags[name] = true; },

  visit(map, key) {
    const list = this.data.visited[map] || (this.data.visited[map] = []);
    if (!list.includes(key)) list.push(key);
  },
};

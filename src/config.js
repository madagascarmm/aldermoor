// Constantes y tablas de equilibrio. Reflejan DISENO.md: si cambias un
// número aquí, cámbialo también en el documento.

export const TILE = 64;
export const SCREEN_W = 20;            // tiles por pantalla
export const SCREEN_H = 12;
export const VIEW_W = SCREEN_W * TILE; // 1280
export const VIEW_H = SCREEN_H * TILE; // 768
export const HUD_H = 64;
export const GAME_W = VIEW_W;
export const GAME_H = VIEW_H + HUD_H;  // 832

export const PLAYER = {
  speed: 250,
  guardSpeed: 110,
  swordDamage: 2,
  attackTime: 250,     // preparación 55 + tajo 45 + 50 + remate 100 ms
  lunge: 170,          // paso adelante durante el tajo (px/s)
  iframes: 1000,
  knockSpeed: 420,
  knockTime: 160,
  startHp: 6,          // medios corazones
  startMana: 40,
  manaRegen: 3,        // por segundo
  manaDelay: 1200,     // ms sin lanzar antes de regenerar
  castCooldown: 350,
};

export const SPELL_ORDER = ['brasa', 'vendaval', 'revelacion', 'egida'];
export const SPELLS = {
  brasa:      { name: 'Brasa',      cost: 6,  icon: 0, shot: 'fire', damage: 2, speed: 520, life: 1100, color: 0xff8a30 },
  vendaval:   { name: 'Vendaval',   cost: 6,  icon: 1, shot: 'wind', damage: 1, speed: 640, life: 900,  color: 0x9ff0e8, push: 2 * TILE, stun: 1000 },
  revelacion: { name: 'Revelación', cost: 12, icon: 2, color: 0xb884ff },
  egida:      { name: 'Égida',      cost: 20, icon: 3, color: 0xffd66e, duration: 4000 },
};

export const ENEMIES = {
  slime:  { hp: 2, damage: 1, hop: 150, wait: 900, hopTime: 420 },
  bat:    { hp: 1, damage: 1, speed: 210, sight: 5 * TILE },
  knight: { hp: 6, damage: 2, patrol: 70, charge: 320, sight: 6 * TILE, alert: 500, recover: 900 },
  // Llama errante: rebota por la sala; la espada no le hace nada mientras arde.
  // Un Vendaval la apaga y cae al suelo unos segundos (entonces muere de un tajo).
  wisp:   { hp: 2, damage: 2, speed: 150, ember: 3200 },
};

// Minijefe de la Cripta: el Carcelero. Escudo de madera de frente (Brasa lo quema)
// y una bola de hierro con cadena que gira a su alrededor o lanza al héroe.
export const CARCELERO = {
  name: 'El Carcelero de la Cripta',
  hp: 30,
  contact: 1,
  ball: 2,             // daño de la bola
  stomp: 135,          // radio del pisotón (si el héroe se le pega)
  stompDamage: 1,
  walk: 62,
  orbit: 104,          // radio de giro de la bola
  spin: 3.6,           // rad/s (fase 2: 5)
  throwEvery: 3200,    // ms entre lanzamientos (fase 2: 2300)
  throwRange: 330,
  throwSpeed: 560,
  pull: 340,
  shield: 3,           // impactos de Brasa para quemar el escudo
};

export const BOSS = {
  name: 'Ser Caldric, el Guardián Calcinado',
  hp: 40,
  contact: 2,
  fireball: 2,
  chargeDamage: 3,
  walk: 90,
  charge: 430,
  fireSpeed: 330,
  turnDelay: 650,      // ms entre giros mientras camina (fase 2: 420)
  recover: 1300,       // tras estrellarse en una carga se queda de espaldas al héroe
  kneel: 1600,         // aturdimiento al apagarle la vela (fase 2: 1200)
  swordBack: 1,        // vela encendida: por la espalda o los flancos (de frente lo para la armadura)
  swordKneel: 3,       // arrodillado tras apagarle la vela
};

// probabilidades [corazón, vial de maná]; el resto es "nada"
// Gancho (objeto de la Torre del Vendaval)
export const GANCHO = { range: 7 * TILE, out: 900, back: 1100, pull: 820 };

export const GARGOYLE = { hp: 4, damage: 2, wake: 4.5 * TILE, hover: 1500, dive: 430 };

export const GRIFO = {
  name: 'El Vigía de la Tormenta',
  hp: 40,
  contact: 2,
  feather: 2,
  featherSpeed: 300,
  dive: 560,           // velocidad del picado
  peck: 1000,          // tiempo en el suelo tras picar (se le puede dar con la espada: 1)
  downed: 1500,        // derribado con el Gancho (fase 2: 1100); espada x3
  guard: 3000,         // tras levantarse, se cubre la argolla con las alas
  swordPeck: 1,
  swordDowned: 3,
  gust: 260,           // empuje de sus ráfagas (px/s)
};

export const DROPS = {
  enemy: [0.22, 0.28],
  bush:  [0.12, 0.12],
  pot:   [0.25, 0.30],
};
export const HEART_HEAL = 2;
export const VIAL_MANA = 12;

export const ROOM_NAMES = {
  overworld: {
    '0,0': 'Santuario Olvidado', '1,0': 'Puerta de Cuervonegro', '2,0': 'Ruinas de Piedralba',
    '0,1': 'Claro de Ceniza',    '1,1': 'Cruce del Rey',         '2,1': 'Sauceumbrío Norte',
    '0,2': 'Lago del Espejo',    '1,2': 'Aldea de Brezal',       '2,2': 'Sauceumbrío Sur',
    '3,0': 'Cima del Vendaval', '3,1': 'Sendero de las Cumbres', '3,2': 'Ladera del Viento',
  },
  torre: {
    '1,0': 'Cima de la Tormenta', '2,0': 'Terraza de la Tormenta',
    '0,1': 'Galería de los Postes', '1,1': 'Sala de la Llave', '2,1': 'Pasillo del Vendaval',
    '0,2': 'Sala del Gancho', '1,2': 'Sala del Puente', '2,2': 'Rellano Este',
    '0,3': 'Sala de las Corrientes', '1,3': 'Vestíbulo de los Vientos', '2,3': 'Puerta de la Escalera',
  },
  cripta: {
    '0,0': 'Puente del Molino',   '1,0': 'Cámara del Guardián', '2,0': 'Celda del Carcelero', '3,0': 'Sala de la Llave Mayor',
    '0,1': 'Sala de la Niebla',   '1,1': 'Antecámara',          '2,1': 'Pasillo de los Caballeros', '3,1': 'Molinos Gemelos',
    '0,2': 'Sala de la Losa',     '1,2': 'Gran Salón',          '2,2': 'Puente de Cristal', '3,2': 'Galería de las Llamas Errantes',
    '0,3': 'Osario',              '1,3': 'Vestíbulo',           '2,3': 'Galería de las Antorchas Fugaces',
  },
};
// Mazmorras: sala del jefe, punto de salida en el supramundo y objeto del fragmento
export const DUNGEONS = {
  cripta: { title: 'Cripta de las Brasas', boss: '1,0', exit: 'from_cripta', fragment: 'fragment_brasa' },
  torre: { title: 'Torre del Vendaval', boss: '1,0', exit: 'from_torre', fragment: 'fragment_vendaval' },
};
// Pisos de cada mazmorra para el mapa (de arriba abajo, una fila de salas por piso)
export const FLOORS = { torre: ['Cima', 'Planta 2', 'Planta 1', 'Planta baja'] };
export const MAP_TITLES = { overworld: 'Aldermoor' };
export const BOSS_ROOM = {};
Object.entries(DUNGEONS).forEach(([k, d]) => { MAP_TITLES[k] = d.title; BOSS_ROOM[k] = d.boss; });

export const FONT_TITLE = 'Cinzel, Georgia, serif';
export const FONT_TEXT = 'Alegreya, Georgia, serif';

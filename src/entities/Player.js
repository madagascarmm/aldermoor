// El héroe: movimiento con Arcade Physics, espada, escudo y daño.
import { PLAYER } from '../config.js';
import { Save } from '../save.js';
import { Sfx } from '../sfx.js';

const VEC = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
export const dirVec = (d) => VEC[d];
export const animDir = (d) => (d === 'left' || d === 'right' ? 'side' : d);
export const FEET = 24;   // distancia del centro del sprite a los pies

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'hero', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // Caja de colisión pequeña a la altura de los pies
    this.body.setSize(36, 26).setOffset(30, 60);
    this.setCollideWorldBounds(true);

    this.dir = Save.data.dir || 'down';
    this.mode = 'move';          // move | attack | cast | hook | hurt | fall | item | dead
    this.safe = { x, y };        // último punto seguro, lejos de abismos (para volver al caer)
    this.guarding = false;
    this.invulnUntil = 0;
    this.egidaUntil = 0;
    this.knockUntil = 0;
    this.busyUntil = 0;
    this.swing = 0;              // id del golpe actual (evita golpes dobles)
    this.playAnim('idle');
  }

  /** Punto de los pies en coordenadas del mundo. */
  get feet() { return { x: this.x, y: this.y + FEET }; }

  playAnim(pose) {
    this.setFlipX(this.dir === 'left');
    this.anims.play(`hero-${pose}-${animDir(this.dir)}`, true);
  }

  /**
   * @param {number} time  reloj de la escena (ms)
   * @param {object} inp   { left, right, up, down, guard, attack, cast }
   */
  tick(time, inp) {
    this.setDepth(this.y + 38);
    if (this.mode === 'fall') return;
    this.setAlpha(time < this.invulnUntil && Math.floor(time / 70) % 2 ? 0.35 : 1);
    if (this.mode === 'dead' || this.mode === 'item') { this.setVelocity(0, 0); return; }
    if (this.mode === 'hook') return;                         // lo mueve el Gancho
    // ¿Encima de un abismo? Se cae. Si no, recordamos el sitio si es seguro.
    if (this.overPit(0, 0)) { this.fall(); return; }
    if (![[-26, 0], [26, 0], [0, -16], [0, 16]].some(([ox, oy]) => this.overPit(ox, oy))) {
      // Tampoco cuenta como seguro un sitio dentro de una corriente: volverías a caer
      const f = this.feet, sc = this.scene;
      const w = sc.objects.windAt(f.x, f.y, sc.rooms.key);
      if (!w.wx && !w.wy) this.safe = { x: this.x, y: this.y };
    }
    if (time < this.knockUntil) return;                       // retroceso en curso
    if (this.mode === 'attack' || this.mode === 'cast') {
      // Pequeño paso adelante mientras dura el tajo
      const el = time - this.attackStart;
      if (this.mode === 'attack' && el > 50 && el < 140) {
        const [dx, dy] = dirVec(this.dir);
        this.setVelocity(dx * PLAYER.lunge, dy * PLAYER.lunge);
      } else this.setVelocity(0, 0);
      this.updateSlash();
      if (time < this.busyUntil) return;
    }
    this.mode = 'move';

    const vx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const vy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    this.guarding = !!inp.guard;

    // Orientación en 4 direcciones (se conserva con el escudo alzado)
    if (!this.guarding && (vx || vy)) {
      const h = vx > 0 ? 'right' : 'left';
      const v = vy > 0 ? 'down' : 'up';
      if (vx && !vy) this.dir = h;
      else if (vy && !vx) this.dir = v;
      else if (this.dir !== h && this.dir !== v) this.dir = h;
    }

    if (inp.attack && !this.guarding) { this.attack(time); return; }
    if (inp.hook && !this.guarding && this.useHook()) return;
    if (inp.cast && !this.guarding && this.scene.magic.cast(time)) return;

    const speed = this.guarding ? PLAYER.guardSpeed : PLAYER.speed;
    const n = Math.hypot(vx, vy) || 1;                        // diagonal normalizada
    this.setVelocity((vx / n) * speed, (vy / n) * speed);
    if (this.guarding) this.playAnim('guard');
    else this.playAnim(vx || vy ? 'walk' : 'idle');
  }

  attack(time) {
    this.mode = 'attack';
    this.attackStart = time;
    this.busyUntil = time + PLAYER.attackTime;
    this.swing++;
    this.setVelocity(0, 0);
    this.playAnim('attack');
    // Fotograma de preparación (55 ms) y luego el tajo: estela + golpe activo
    const sw = this.swing;
    this.scene.time.delayedCall(55, () => { if (this.swing === sw && this.mode === 'attack') { Sfx.play('sword'); this.spawnSlash(); } });
    this.scene.time.delayedCall(65, () => this.scene.swordStrike());
    this.scene.time.delayedCall(120, () => this.scene.swordStrike());
  }

  /** Estela del tajo: un sprite aparte, girado según la dirección. */
  spawnSlash() {
    // [ángulo, espejo X, espejo Y]: arriba/abajo barre de derecha a izquierda, de lado de arriba abajo
    const [ang, fx, fy] = { right: [0, false, false], left: [0, true, false], down: [90, false, true], up: [-90, false, true] }[this.dir];
    if (this.slash) this.slash.destroy();
    const s = this.scene.add.sprite(this.x, this.y, 'slash', 0).setAngle(ang).setFlip(fx, fy);
    if (Save.data.gear.sword >= 2) s.setTint(0xffd890);   // espada templada: estela dorada
    s.play('slash');
    s.once('animationcomplete', () => { s.destroy(); if (this.slash === s) this.slash = null; });
    this.slash = s;
    this.updateSlash();
  }

  updateSlash() {
    if (!this.slash || !this.slash.active) return;
    this.slash.setPosition(this.x, this.y + (this.dir === 'up' ? 2 : 12)).setDepth(this.depth + 2);
  }

  /** ¿Hay abismo bajo los pies (desplazados ox, oy)? */
  overPit(ox, oy) {
    const f = this.feet;
    const t = this.scene.ground.getTileAtWorldXY(f.x + ox, f.y + oy);
    return !!(t && t.properties && t.properties.pit);
  }

  /** Caída a un abismo: medio corazón y vuelta al último punto seguro. */
  fall() {
    const scene = this.scene;
    this.mode = 'fall';
    this.setVelocity(0, 0);
    this.body.enable = false;
    if (scene.hk) scene.endHook();
    Sfx.play('fall');
    this.anims.play(`hero-hurt-${animDir(this.dir)}`, true);
    scene.tweens.add({ targets: this, scale: 0.15, angle: 300, alpha: 0, y: this.y + 20, duration: 520, ease: 'Quad.in' });
    scene.time.delayedCall(700, () => {
      const S = Save.data;
      S.hp = Math.max(0, S.hp - 1);
      this.setScale(1).setAngle(0).setAlpha(1);
      this.setPosition(this.safe.x, this.safe.y);
      this.body.enable = true;
      this.body.reset(this.safe.x, this.safe.y);
      if (S.hp <= 0) { this.mode = 'move'; this.die(); return; }
      this.mode = 'move';
      this.invulnUntil = scene.time.now + PLAYER.iframes;
      this.playAnim('idle');
    });
  }

  /** Lanza el Gancho si lo tiene. */
  useHook() {
    if (!Save.data.gear.gancho || this.scene.hk) return false;
    this.mode = 'hook';
    this.setVelocity(0, 0);
    this.setFlipX(this.dir === 'left');
    this.anims.play(`hero-cast-${animDir(this.dir)}`, true);
    this.anims.stop();
    this.setFrame({ down: 13, up: 29, left: 45, right: 45 }[this.dir]);
    this.scene.startHook();
    return true;
  }

  castPose(time) {
    this.mode = 'cast';
    this.busyUntil = time + 200;
    this.setVelocity(0, 0);
    this.playAnim('cast');
  }

  /** ¿El punto src queda dentro del arco frontal (120 grados)? */
  facing(src) {
    const [dx, dy] = dirVec(this.dir);
    const f = this.feet;
    const ax = src.x - f.x, ay = src.y - f.y;
    const len = Math.hypot(ax, ay) || 1;
    return (ax * dx + ay * dy) / len > 0.5;
  }

  knock(src, speed, ms) {
    const f = this.feet;
    let ax = f.x - src.x, ay = f.y - src.y;
    const len = Math.hypot(ax, ay);
    if (len < 1) { const [dx, dy] = dirVec(this.dir); ax = -dx; ay = -dy; } else { ax /= len; ay /= len; }
    this.setVelocity(ax * speed, ay * speed);
    this.knockUntil = this.scene.time.now + ms;
  }

  /**
   * Aplica daño. Devuelve 'block' si el escudo lo paró, true si hirió, false si no hizo nada.
   */
  damage(amount, src, { blockable = true } = {}) {
    const now = this.scene.time.now;
    if (this.mode === 'dead' || this.mode === 'item' || this.mode === 'fall') return false;
    if (now < this.invulnUntil || now < this.egidaUntil) return false;
    if (blockable && this.guarding && this.facing(src)) {
      Sfx.play('block');
      this.knock(src, 220, 110);
      this.invulnUntil = now + 250;
      this.scene.spark((this.feet.x + src.x) / 2, (this.feet.y + src.y) / 2 - 20, 0xffffff);
      return 'block';
    }
    const S = Save.data;
    if (this.scene.hk) this.scene.endHook();
    S.hp = Math.max(0, S.hp - amount);
    this.invulnUntil = now + PLAYER.iframes;
    this.mode = 'hurt';
    this.guarding = false;
    this.anims.play(`hero-hurt-${animDir(this.dir)}`, true);
    this.knock(src, PLAYER.knockSpeed, PLAYER.knockTime);
    this.scene.cameras.main.shake(120, 0.006);
    Sfx.play('hurt');
    if (S.hp <= 0) this.die();
    return true;
  }

  die() {
    this.mode = 'dead';
    this.body.enable = false;
    this.setVelocity(0, 0);
    this.setAlpha(1);
    Sfx.play('die');
    // Giro de 4 reposos y fundido
    const dirs = ['down', 'left', 'up', 'right'];
    let i = 0;
    this.scene.time.addEvent({
      delay: 110, repeat: 9,
      callback: () => { this.dir = dirs[i++ % 4]; this.playAnim('idle'); this.anims.stop(); },
    });
    this.scene.tweens.add({ targets: this, alpha: 0, scaleY: 0.2, delay: 1150, duration: 450 });
    this.scene.time.delayedCall(1700, () => this.scene.onPlayerDeath());
  }

  /** Pose de "objeto conseguido" (brazos en alto). */
  itemPose() {
    this.mode = 'item';
    this.dir = 'down';
    this.setFlipX(false);
    this.setVelocity(0, 0);
    this.anims.stop();
    this.setFrame(48);
  }

  release() {
    if (this.mode === 'item') { this.mode = 'move'; this.playAnim('idle'); }
  }
}

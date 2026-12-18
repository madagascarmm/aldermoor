// Jefe de la Cripta: Ser Caldric, el Guardián Calcinado.
//
// Truco del combate: lleva una vela ritual sujeta a la espalda. Mientras arde,
// su armadura aguanta casi todo el acero de frente. Un VENDAVAL que le llegue
// por la espalda apaga la vela: cae de rodillas un momento y recibe mucho más
// daño. Después la vuelve a encender con una onda de fuego.
//
// Para llegarle a la espalda hay que esquivar su carga: al estrellarse contra
// un muro se queda aturdido mirando a la pared. También gira despacio mientras
// camina, así que rodearlo funciona. Se le puede vencer solo con la espada,
// pero se tarda mucho más.
import { BOSS } from '../config.js';
import { Sfx } from '../sfx.js';
import { Enemy } from './Enemies.js';

const ROW = { down: 0, up: 16, left: 32, right: 32 };
const VEC = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const side = (d) => (d === 'left' || d === 'right' ? 'side' : d);
const GREY = 0x7c8098;

// Dónde va la vela respecto al centro del sprite según hacia dónde mira,
// y si se dibuja delante (true) o detrás (false) del cuerpo.
const CANDLE = {
  down: { x: 27, y: -30, front: false },   // asoma por detrás del hombro
  up: { x: -27, y: -30, front: true },     // se ve entera, sujeta a la espalda
  right: { x: -27, y: -28, front: true },
  left: { x: 27, y: -28, front: true },
};

export default class Boss extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'boss', 'boss');
    this.isBoss = true;
    this.hp = this.maxHp = BOSS.hp;
    this.damage = BOSS.contact;
    this.body.setSize(72, 50).setOffset(44, 92);
    this.dir = 'down';
    this.mode = 'sleep';
    this.awake = false;
    this.lit = true;          // vela encendida
    this.fans = 0;
    this.charges = 0;
    this.turnT = 0;
    this.unblockable = false;
    this.anim('idle');

    this.candle = scene.add.sprite(x, y, 'candle', 1).setOrigin(0.5, 1);
    this.candle.play('candle-lit');
    this.halo = scene.add.image(x, y, 'glow').setTint(0xff8a30).setBlendMode('ADD').setAlpha(0.45).setScale(0.55);
    this.fx = scene.add.particles(0, 0, 'dot', {
      lifespan: 520, speedY: { min: -130, max: -50 }, speedX: { min: -30, max: 30 },
      x: { min: -8, max: 8 }, scale: { start: 0.7, end: 0 }, alpha: { start: 0.9, end: 0 },
      tint: [0xff7a20, 0xffb040, 0xff4a20], blendMode: 'ADD', frequency: 40,
    });
    this.smoke = scene.add.particles(0, 0, 'dot', {
      lifespan: 1100, speedY: { min: -60, max: -30 }, speedX: { min: -14, max: 14 },
      scale: { start: 0.35, end: 1.1 }, alpha: { start: 0.45, end: 0 }, tint: 0x9a96a8,
      frequency: 90, emitting: false,
    });
    this.placeCandle();
  }

  get rage() { return this.hp <= this.maxHp / 2; }   // fase 2

  anim(pose) {
    this.setFlipX(this.dir === 'left');
    this.anims.play(`boss-${pose}-${side(this.dir)}`, true);
  }

  frameOf(col) {
    this.setFlipX(this.dir === 'left');
    this.anims.stop();
    this.setFrame(ROW[this.dir] + col);
  }

  /** Coloca la vela, el halo y las partículas sobre la espalda. */
  placeCandle() {
    if (!this.candle) return;
    const k = CANDLE[this.dir];
    const kneel = this.mode === 'kneel' ? 10 : 0;
    const x = this.x + k.x, y = this.y + k.y + kneel + 40;
    this.candle.setPosition(x, y).setDepth(this.depth + (k.front ? 1 : -1)).setAlpha(this.alpha);
    const fy = y - 66;                                       // punta de la llama
    this.halo.setPosition(x, fy).setDepth(this.depth + 2).setVisible(this.lit && this.visible);
    this.fx.setPosition(x, fy).setDepth(this.depth + 3);
    this.smoke.setPosition(x, fy + 4).setDepth(this.depth + 3);
  }

  wake() {
    if (this.awake) return;
    this.awake = true;
    this.mode = 'walk';
    this.timer = 1300;
    Sfx.play('roar');
    this.scene.cameras.main.shake(400, 0.008);
    this.scene.game.events.emit('boss:show', BOSS.name, this.hp, this.maxHp);
  }

  faceTo(dx, dy) {
    this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  }

  tick(delta, player) {
    super.tick(delta, player);
    this.placeCandle();
  }

  think(delta, player) {
    this.timer -= delta;
    const c = this.body.center, f = player.feet;
    const dx = f.x - c.x, dy = f.y - c.y;
    const a = Math.atan2(dy, dx);
    const rage = this.rage;

    if (this.mode === 'walk') {
      // Gira con retraso: rodearlo deja la espalda al descubierto un momento
      this.turnT -= delta;
      if (this.turnT <= 0) { this.faceTo(dx, dy); this.turnT = rage ? BOSS.turnDelay * 0.65 : BOSS.turnDelay; }
      const sp = BOSS.walk * (rage ? 1.35 : 1);
      this.setVelocity(Math.cos(a) * sp, Math.sin(a) * sp);
      this.anim('walk');
      if (this.timer <= 0) {
        this.mode = 'aim';
        this.timer = rage ? 320 : 480;
        this.faceTo(dx, dy);
        this.setVelocity(0, 0);
        this.anim('idle');
        this.setTint(0xffc080);
      }
    } else if (this.mode === 'aim') {
      if (this.timer <= 0) {
        this.clearTint();
        this.fan(a, rage ? 5 : 3);
        this.fans++;
        if (this.fans % 2 === 0) {
          this.mode = 'windup';
          this.timer = 650;
          this.charges = rage ? 2 : 1;
        } else {
          this.mode = 'walk';
          this.timer = rage ? 1000 : 1500;
        }
      }
    } else if (this.mode === 'windup') {
      this.faceTo(dx, dy);
      this.setVelocity(0, 0);
      this.frameOf(10);
      this.x += Math.sin(this.timer * 0.08) * 1.4;
      if (this.timer <= 0) {
        // La carga va en línea recta en la dirección a la que mira
        const [vx, vy] = VEC[this.dir];
        this.mode = 'charge';
        this.timer = 1800;                                     // embiste hasta chocar
        this.damage = BOSS.chargeDamage;
        this.unblockable = true;
        this.setVelocity(vx * BOSS.charge, vy * BOSS.charge);
        Sfx.play('fire');
      }
    } else if (this.mode === 'charge') {
      const b = this.body.blocked, t = this.body.touching;
      const hitWall = b.left || b.right || b.up || b.down || t.left || t.right || t.up || t.down;
      if (hitWall || this.timer <= 0) {
        this.setVelocity(0, 0);
        this.damage = BOSS.contact;
        this.unblockable = false;
        this.charges--;
        if (hitWall) {
          // Se estrella: queda aturdido mirando a la pared, de espaldas a la sala
          this.scene.cameras.main.shake(160, 0.008);
          Sfx.play('boom');
          this.mode = 'recover';
          this.timer = BOSS.recover * (rage ? 0.8 : 1);
          this.damage = 0;
          this.frameOf(0);
          this.setTint(0xb8b0c8);
        } else this.afterCharge();
      }
    } else if (this.mode === 'recover') {
      this.setVelocity(0, 0);
      this.angle = Math.sin(this.timer * 0.02) * 3;                      // tambaleo
      if (this.timer <= 0) { this.angle = 0; this.clearTint(); this.afterCharge(); }
    } else if (this.mode === 'kneel') {
      this.setVelocity(0, 0);
      if (this.timer < 450) this.x += Math.sin(this.timer * 0.12) * 1.2;   // aviso: se levanta
      if (this.timer <= 0) this.relight(player);
    }
  }

  afterCharge() {
    this.damage = BOSS.contact;
    if (this.charges > 0) { this.mode = 'windup'; this.timer = 450; } else { this.mode = 'walk'; this.timer = 1200; this.turnT = 0; }
  }

  fan(angle, n) {
    const c = this.body.center;
    for (let i = 0; i < n; i++) {
      this.scene.enemyShot(c.x, c.y - 24, angle + (i - (n - 1) / 2) * 0.3, BOSS.fireSpeed, BOSS.fireball);
    }
    Sfx.play('fire');
  }

  /** ¿El golpe o el proyectil le llega por la espalda (o en diagonal por detrás)? */
  fromBehind(src) {
    const [fx, fy] = VEC[this.dir];
    if (src.dx !== undefined && (src.dx || src.dy)) return src.dx * fx + src.dy * fy > 0.5;   // viaja en su misma dirección
    const c = this.body.center;
    const ax = src.x - c.x, ay = src.y - c.y;
    return (ax * fx + ay * fy) / (Math.hypot(ax, ay) || 1) < -0.2;
  }

  /** ¿Le llega de frente? (para la espada: los flancos cuentan como espalda) */
  fromFront(src) {
    const [fx, fy] = VEC[this.dir];
    const c = this.body.center;
    const ax = src.x - c.x, ay = src.y - c.y;
    return (ax * fx + ay * fy) / (Math.hypot(ax, ay) || 1) > 0.35;
  }

  extinguish() {
    this.lit = false;
    this.mode = 'kneel';
    this.timer = this.rage ? BOSS.kneel * 0.75 : BOSS.kneel;
    this.damage = 0;
    this.charges = 0;
    this.unblockable = false;
    this.setVelocity(0, 0);
    this.angle = 0;
    this.clearTint();
    this.frameOf(15);
    this.setTint(GREY);
    this.candle.stop();
    this.candle.setFrame(0);
    this.fx.stop();
    this.smoke.start();
    Sfx.play('steam');
    this.scene.puff(this.candle.x, this.candle.y - 66, 0xd8d8e8, 22);
    this.scene.hint('boss_kneel', '¡La vela se ha apagado! Ahora, ataca.');
  }

  relight(player) {
    this.lit = true;
    this.mode = 'walk';
    this.timer = 900;
    this.turnT = 0;
    this.damage = BOSS.contact;
    this.clearTint();
    this.candle.play('candle-lit');
    this.fx.start();
    this.smoke.stop();
    this.anim('idle');
    Sfx.play('roar');
    const c = this.body.center;
    this.scene.ring(c.x, c.y, 0xff8a30, 260);
    const f = player.feet;
    if (Phaser.Math.Distance.Between(c.x, c.y, f.x, f.y) < 240) player.knock(c, 560, 220);
    if (this.rage) {   // fase 2: además suelta un anillo de bolas de fuego
      for (let i = 0; i < 8; i++) this.scene.enemyShot(c.x, c.y - 24, (i * Math.PI) / 4 + Math.PI / 8, BOSS.fireSpeed * 0.8, BOSS.fireball);
    }
  }

  destroy(fromScene) {
    ['fx', 'smoke', 'candle', 'halo'].forEach((k) => { if (this[k]) { this[k].destroy(); this[k] = null; } });
    const scene = this.scene;
    if (scene && scene.boss === this) {
      scene.boss = null;
      if (!this.dead) scene.game.events.emit('boss:hide');   // se sale de la sala a mitad de combate
    }
    super.destroy(fromScene);
  }

  hurt(dmg, src, type) {
    if (this.dead || !this.awake) return 'absorb';
    const c = this.body.center;
    const sparkAt = (col) => this.scene.spark((c.x + src.x) / 2, (c.y + src.y) / 2 - 20, col);

    if (type === 'wind') {
      if (!this.lit) return 'absorb';
      if (this.fromBehind(src)) { this.extinguish(); return true; }
      Sfx.play('clang');
      sparkAt(0x9ff0e8);
      this.scene.hint('boss_wind', 'El viento rebota en su armadura. La vela arde en su espalda.');
      return 'block';
    }
    if (type === 'fire') {
      this.scene.hint('boss_fire', 'El fuego solo lo alimenta.');
      return 'absorb';
    }

    // Espada
    let amount;
    if (this.mode === 'kneel') amount = BOSS.swordKneel;
    else if (this.fromFront(src)) {
      Sfx.play('clang');
      sparkAt(0xffb060);
      this.scene.hint('boss_front', 'Su armadura aguanta el acero de frente. Busca su espalda.');
      return 'block';
    } else amount = BOSS.swordBack;

    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => {
      if (!this.active || this.dead) return;
      if (this.mode === 'kneel') this.setTint(GREY);
      else if (this.mode === 'recover') this.setTint(0xb8b0c8);
      else this.clearTint();
    });
    Sfx.play('bosshit');
    this.scene.game.events.emit('boss:hp', Math.max(0, this.hp), this.maxHp);
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.body.enable = false;
    this.fx.stop();
    this.smoke.start();
    this.candle.stop();
    this.candle.setFrame(0);
    this.halo.setVisible(false);
    this.setTint(GREY);
    this.setAlpha(1);
    this.scene.clearEnemyShots();
    const c = { x: this.body.center.x, y: this.body.center.y };
    this.scene.time.addEvent({
      delay: 160, repeat: 9,
      callback: () => { this.scene.boom(c.x + Phaser.Math.Between(-50, 50), c.y + Phaser.Math.Between(-70, 30)); Sfx.play('boom'); },
    });
    this.scene.cameras.main.shake(1600, 0.006);
    this.scene.tweens.add({
      targets: this, alpha: 0, delay: 1500, duration: 500,
      onComplete: () => {
        this.scene.game.events.emit('boss:hide');
        this.scene.onBossDead(c.x, c.y);
        this.scene.onEnemyDead(this);
        this.destroy();
      },
    });
  }
}

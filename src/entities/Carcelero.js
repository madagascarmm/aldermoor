// Minijefe de la Cripta: el Carcelero, guardián de la celda donde duerme el Vendaval.
//
// Truco del combate: lleva un gran escudo de madera que para la espada de frente.
// La madera arde: tres impactos de Brasa en el escudo lo queman y desde entonces
// la espada entra por todos lados. Hace girar a su alrededor una bola de hierro
// con cadena; cada pocos segundos la lanza contra el héroe y se queda clavado
// tirando de la cadena: es el momento de rodearlo y golpearle por la espalda.
import { CARCELERO } from '../config.js';
import { Sfx } from '../sfx.js';
import { Enemy } from './Enemies.js';

const ROW = { down: 0, up: 16, left: 32, right: 32 };
const VEC = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const side = (d) => (d === 'left' || d === 'right' ? 'side' : d);
// Escudo: posición respecto al centro del sprite y si va delante del cuerpo
const K = 1.25;        // el Carcelero se dibuja un 25 % más grande que su hoja
const SHIELD = {
  down: { x: 22 * K, y: 6 * K, front: true },
  up: { x: -22 * K, y: 0, front: false },
  right: { x: 30 * K, y: 6 * K, front: true },
  left: { x: -30 * K, y: 6 * K, front: true },
};
// Mano de la cadena
const HAND = { down: [-34 * K, 4 * K], up: [34 * K, 0], right: [-10 * K, 6 * K], left: [10 * K, 6 * K] };
const BALL_H = 26;     // altura de la bola mientras gira

export default class Carcelero extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'jailer', 'carcelero');
    this.isBoss = true;
    this.hp = this.maxHp = CARCELERO.hp;
    this.damage = CARCELERO.contact;
    this.setScale(K);
    this.body.setSize(62, 40).setOffset(41, 88);
    this.dir = 'down';
    this.mode = 'sleep';
    this.awake = false;
    this.shieldHp = CARCELERO.shield;
    this.turnT = 0;
    this.throwT = CARCELERO.throwEvery;
    this.ballAng = Math.PI / 2;
    this.ballR = CARCELERO.orbit;
    this.ball = { x, y, h: BALL_H, vx: 0, vy: 0 };
    this.orbT = 0;
    this.closeT = 0;
    this.anim('idle');

    this.chainG = scene.add.graphics();
    this.ballImg = scene.add.image(x, y, 'flail');
    this.ballShadow = scene.add.ellipse(x, y, 30, 11, 0x000000, 0.3);
    this.shield = scene.add.image(x, y, 'jshield', 0);
    this.place();
  }

  get rage() { return this.hp <= this.maxHp / 2 || !this.shield; }

  anim(pose) {
    this.setFlipX(this.dir === 'left');
    this.anims.play(`jailer-${pose}-${side(this.dir)}`, true);
  }

  frameOf(col) {
    this.setFlipX(this.dir === 'left');
    this.anims.stop();
    this.setFrame(ROW[this.dir] + col);
  }

  hand() {
    const [hx, hy] = HAND[this.dir];
    return { x: this.x + hx, y: this.y + hy };
  }

  /** Coloca escudo, bola y cadena. */
  place() {
    const base = this.body ? this.body.bottom : this.y + 50;
    if (this.shield) {
      const k = SHIELD[this.dir];
      this.shield.setPosition(this.x + k.x, this.y + k.y).setFlipX(this.dir === 'left')
        .setDepth(base + (k.front ? 2 : -2));
      this.shield.setScale((side(this.dir) === 'side' ? 0.62 : 1) * 1.15, 1.15);
    }
    const b = this.ball;
    this.ballImg.setPosition(b.x, b.y - b.h).setDepth(b.y + 30);
    this.ballShadow.setPosition(b.x, b.y + 4).setDepth(b.y - 1);
    const h = this.hand();
    const g = this.chainG;
    g.clear();
    g.setDepth(Math.min(base, b.y + 30) - 1);
    if (this.dead) return;
    const ex = b.x, ey = b.y - b.h;
    g.lineStyle(4, 0x2a2232, 1).lineBetween(h.x, h.y, ex, ey);
    g.lineStyle(2, 0x9aa0b4, 1).lineBetween(h.x, h.y, ex, ey);
    const n = Math.floor(Math.hypot(ex - h.x, ey - h.y) / 11);
    g.fillStyle(0xc0c6d6, 1);
    for (let i = 1; i < n; i++) g.fillCircle(h.x + (ex - h.x) * i / n, h.y + (ey - h.y) * i / n, 2);
  }

  wake() {
    if (this.awake) return;
    this.awake = true;
    this.mode = 'walk';
    Sfx.play('roar');
    this.scene.cameras.main.shake(300, 0.006);
    this.scene.game.events.emit('boss:show', CARCELERO.name, this.hp, this.maxHp);
    this.scene.hint('jailer', 'Su escudo de madera para la espada... pero la madera arde.');
  }

  tick(delta, player) {
    super.tick(delta, player);
    if (!this.active) return;
    this.setDepth(this.body.bottom);
    if (!this.awake || this.dead) { this.orbitBall(0); this.place(); return; }
    this.ballDamage(player);
    this.place();
  }

  face(player) {
    const c = this.body.center, f = player.feet;
    const dx = f.x - c.x, dy = f.y - c.y;
    const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    if (d !== this.dir) { this.dir = d; return true; }
    return false;
  }

  orbitBall(delta) {
    const spin = this.rage ? 5 : CARCELERO.spin;
    this.ballAng += spin * delta / 1000;
    // La bola entra y sale en espiral: pegarse a él no es un sitio seguro
    this.orbT += delta;
    const want = CARCELERO.orbit * (0.72 + 0.28 * Math.sin(this.orbT * 0.0019));
    this.ballR += (want - this.ballR) * Math.min(1, delta / 200);
    const c = this.body.center;
    this.ball.x = c.x + Math.cos(this.ballAng) * this.ballR;
    this.ball.y = c.y + Math.sin(this.ballAng) * this.ballR * 0.75;
    this.ball.h = BALL_H;
  }

  ballDamage(player) {
    const b = this.ball;
    if (b.h > 40 || !['walk', 'throw', 'pull'].includes(this.mode)) return;
    const f = player.feet;
    if (Math.hypot(f.x - b.x, (f.y - 10) - b.y) < 36) {
      const res = player.damage(CARCELERO.ball, { x: b.x, y: b.y });
      if (res === 'block' && this.mode === 'throw') this.stick(true);
    }
  }

  think(delta, player) {
    const c = this.body.center, f = player.feet;
    const dist = Math.hypot(f.x - c.x, f.y - c.y);
    if (this.mode === 'walk') {
      this.turnT -= delta;
      if (this.turnT <= 0) { this.turnT = this.rage ? 300 : 450; this.face(player); }
      const l = dist || 1;
      const sp = CARCELERO.walk * (this.rage ? 1.3 : 1);
      if (dist > 70) this.setVelocity(((f.x - c.x) / l) * sp, ((f.y - c.y) / l) * sp);
      else this.setVelocity(0, 0);
      this.anim('walk');
      this.orbitBall(delta);
      this.throwT -= delta;
      // Si el héroe se le pega, da un pisotón que lo aparta
      this.closeT = dist < 100 ? this.closeT + delta : Math.max(0, this.closeT - delta);
      if (this.closeT > (this.rage ? 550 : 800)) {
        this.mode = 'stomp';
        this.timer = 420;
        this.closeT = 0;
        this.setVelocity(0, 0);
        this.frameOf(15);
        this.setTint(0xffb0a0);
        Sfx.play('alert');
        return;
      }
      if (this.throwT <= 0 && dist < CARCELERO.throwRange + 140) {
        this.mode = 'windup';
        this.timer = this.rage ? 420 : 560;
        this.setVelocity(0, 0);
        this.face(player);
        this.frameOf(12);
        Sfx.play('chain');
      }
    } else if (this.mode === 'windup') {
      // Recoge la bola junto a la mano y la hace girar sobre la cabeza
      this.timer -= delta;
      this.ballAng += 11 * delta / 1000;
      const h = this.hand();
      this.ball.x = h.x + Math.cos(this.ballAng) * 34;
      this.ball.y = h.y + 30 + Math.sin(this.ballAng) * 14;
      this.ball.h = 60;
      this.x += Math.sin(this.timer * 0.09) * 0.8;
      if (this.timer <= 0) {
        this.mode = 'throw';
        this.frameOf(13);
        const a = Math.atan2(f.y - this.ball.y, f.x - this.ball.x);
        this.ball.vx = Math.cos(a) * CARCELERO.throwSpeed;
        this.ball.vy = Math.sin(a) * CARCELERO.throwSpeed;
        this.ball.start = { x: this.ball.x, y: this.ball.y };
        Sfx.play('wind');
      }
    } else if (this.mode === 'throw') {
      const b = this.ball;
      b.x += b.vx * delta / 1000;
      b.y += b.vy * delta / 1000;
      const gone = Math.hypot(b.x - b.start.x, b.y - b.start.y);
      b.h = Math.max(4, 60 * (1 - gone / CARCELERO.throwRange));
      const t = this.scene.ground.getTileAtWorldXY(b.x, b.y);
      const wall = (t && t.properties && t.properties.wall) || this.scene.solid.getTileAtWorldXY(b.x, b.y);
      if (gone >= CARCELERO.throwRange || wall) this.stick(false);
    } else if (this.mode === 'stomp') {
      this.timer -= delta;
      this.orbitBall(delta);
      if (this.timer <= 0 && !this.stomped) {
        this.stomped = true;
        this.clearTint();
        this.frameOf(0);
        Sfx.play('thud');
        this.scene.cameras.main.shake(180, 0.008);
        this.scene.ring(c.x, c.y, 0xd8c8a8, CARCELERO.stomp, 320);
        this.scene.puff(c.x, c.y, 0xb8a890, 18, false);
        if (dist < CARCELERO.stomp) {
          if (player.damage(CARCELERO.stompDamage, { x: c.x, y: c.y }, { blockable: false }) === true) {
            player.knock({ x: c.x, y: c.y }, 520, 260);
          }
        }
      }
      if (this.timer <= -320) { this.stomped = false; this.mode = 'walk'; }
    } else if (this.mode === 'stuck') {
      this.timer -= delta;
      if (this.timer <= 0) { this.mode = 'pull'; Sfx.play('chain'); }
    } else if (this.mode === 'pull') {
      const b = this.ball, h = this.hand();
      const dx = h.x - b.x, dy = (h.y + 30) - b.y, l = Math.hypot(dx, dy) || 1;
      const step = CARCELERO.pull * delta / 1000;
      b.h = Math.min(BALL_H, b.h + delta * 0.05);
      if (l <= step + 40) {
        this.mode = 'walk';
        this.throwT = (this.rage ? 2300 : CARCELERO.throwEvery) + Math.random() * 500;
        this.ballAng = Math.atan2(b.y - this.body.center.y, b.x - this.body.center.x);
        this.ballR = 40;
      } else {
        b.x += (dx / l) * step; b.y += (dy / l) * step;
      }
    }
  }

  /** La bola se clava en el suelo (o rebota en el escudo del héroe). */
  stick(blocked) {
    this.mode = 'stuck';
    this.timer = blocked ? 700 : (this.rage ? 1100 : 1400);
    this.ball.h = 4;
    Sfx.play('thud');
    this.scene.cameras.main.shake(120, 0.005);
    this.scene.puff(this.ball.x, this.ball.y, 0xb8a890, 14, false);
    this.frameOf(12);
    this.scene.hint('jailer_stuck', '¡Se ha quedado tirando de la cadena! Rodéalo y atácale por la espalda.');
  }

  /** ¿El golpe viene de frente (donde está el escudo)? */
  fromFront(src) {
    const [fx, fy] = VEC[this.dir];
    const c = this.body.center;
    const ax = src.x - c.x, ay = src.y - c.y;
    const l = Math.hypot(ax, ay) || 1;
    return (ax * fx + ay * fy) / l > 0.3;
  }

  hurt(dmg, src, type) {
    if (this.dead || !this.awake) return 'absorb';
    if (this.shield && this.fromFront(src)) {
      if (type === 'fire') { this.burnShield(); return true; }
      if (type === 'sword' || type === 'hook') {
        Sfx.play('clang');
        const c = this.body.center;
        this.scene.spark((c.x + src.x) / 2, (c.y + src.y) / 2 - 20, 0xfff0c0);
        this.scene.hint('jailer_block', 'El escudo de madera para la espada... pero la madera arde. Prueba con Brasa.');
        return 'block';
      }
      return 'absorb';
    }
    if (type === 'wind' || type === 'hook') return 'absorb';
    const amount = type === 'fire' ? 2 : dmg;
    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => { if (this.active && !this.dead) this.clearTint(); });
    Sfx.play('bosshit');
    this.scene.game.events.emit('boss:hp', Math.max(0, this.hp), this.maxHp);
    if (this.hp <= 0) { this.die(); return true; }
    // Golpeado por la espalda mientras anda: se gira enseguida
    if (this.mode === 'walk') this.turnT = Math.min(this.turnT, 150);
    return true;
  }

  burnShield() {
    this.shieldHp -= 1;
    const s = this.shield;
    Sfx.play('torch');
    this.scene.puff(s.x, s.y, 0xff8a30, 14);
    s.setTintFill(0xffa050);
    this.scene.time.delayedCall(110, () => { if (this.shield) this.shield.clearTint(); });
    if (this.shieldHp === 1) s.setFrame(1);
    if (this.shieldHp > 0) {
      this.scene.hint('jailer_burn', '¡El escudo empieza a arder! Un poco más...');
      return;
    }
    // El escudo se deshace en ceniza
    this.shield = null;
    s.setFrame(1).setTint(0xff7030);
    const fx = this.scene.add.particles(s.x, s.y, 'dot', {
      lifespan: 600, speedY: { min: -140, max: -60 }, speedX: { min: -40, max: 40 }, x: { min: -20, max: 20 },
      y: { min: -30, max: 30 }, scale: { start: 0.8, end: 0 }, tint: [0xff7a20, 0xffb040], blendMode: 'ADD',
      frequency: 20, duration: 700,
    }).setDepth(s.depth + 1);
    this.scene.tweens.add({ targets: s, alpha: 0, y: s.y + 30, scaleY: 0.3, duration: 800, onComplete: () => { s.destroy(); } });
    this.scene.time.delayedCall(1600, () => fx.destroy());
    Sfx.play('roar');
    this.scene.hint('jailer_noshield', '¡El escudo ha ardido! Ahora la espada entra por todos lados.');
  }

  die() {
    this.dead = true;
    this.body.enable = false;
    this.damage = 0;
    this.anims.stop(); this.setFrame(ROW[this.dir] + 15);
    this.setTint(0x7c8098);
    const c = { x: this.body.center.x, y: this.body.center.y };
    this.scene.time.addEvent({
      delay: 150, repeat: 5,
      callback: () => { this.scene.boom(c.x + Phaser.Math.Between(-40, 40), c.y + Phaser.Math.Between(-80, 10)); Sfx.play('boom'); },
    });
    this.scene.cameras.main.shake(800, 0.005);
    this.scene.tweens.add({ targets: [this.ballImg, this.ballShadow], alpha: 0, duration: 600 });
    this.chainG.clear();
    this.scene.tweens.add({
      targets: this, alpha: 0, delay: 900, duration: 400,
      onComplete: () => {
        this.scene.game.events.emit('boss:hide');
        this.scene.dropLoot(c.x, c.y, 'pot');
        this.scene.onEnemyDead(this);
        this.destroy();
      },
    });
  }

  destroy(fromScene) {
    ['chainG', 'ballImg', 'ballShadow', 'shield'].forEach((k) => { if (this[k]) { this[k].destroy(); this[k] = null; } });
    const scene = this.scene;
    if (scene && scene.boss === this) {
      scene.boss = null;
      if (!this.dead) scene.game.events.emit('boss:hide');
    }
    super.destroy(fromScene);
  }
}

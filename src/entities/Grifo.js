// Jefe de la Torre del Vendaval: el Vigía de la Tormenta, un grifo de piedra y bronce.
//
// Truco del combate: vuela demasiado alto para la espada. Lleva una argolla de
// bronce en el pecho: si el Gancho la atrapa, el grifo se estrella contra el
// suelo y queda derribado unos segundos (la espada hace el triple de daño).
// Sin Gancho también se le puede vencer: tras cada picado se queda un momento
// en el suelo picoteando y la espada le hace 1 de daño.
// Sus aletazos levantan ráfagas que empujan al héroe hacia los abismos.
import { GRIFO } from '../config.js';
import { Sfx } from '../sfx.js';
import { Enemy } from './Enemies.js';

const AIR = 110;   // altura de vuelo (px)
const GREY = 0x8a8ea8;

export default class Grifo extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'grifo', 'grifo');
    this.isBoss = true;
    this.hp = this.maxHp = GRIFO.hp;
    this.damage = 0;
    this.h = 0;
    this.body.setSize(84, 40).setOffset(54, 146);
    this.setFrame(4);
    this.mode = 'sleep';
    this.awake = false;
    this.flying = true;            // los abismos no le frenan
    this.t = 0;
    this.featherT = 1500;
    this.gustT = 5000;
    this.dives = 0;
    this.guardT = 0;               // tiempo que se cubre la argolla tras levantarse
    this.ward = scene.add.ellipse(x, y, 150, 120).setStrokeStyle(3, 0xe8fbff, 0.8).setVisible(false);
    this.ward.isFilled = false;
    this.shadow = scene.add.ellipse(x, y, 110, 34, 0x000000, 0.3);
    this.gustFx = scene.add.particles(0, 0, 'dot', {
      lifespan: 700, speed: { min: 260, max: 420 }, angle: { min: 0, max: 360 },
      scaleX: 1.4, scaleY: 0.18, alpha: { start: 0.6, end: 0 }, tint: 0xe8fbff, blendMode: 'ADD',
      frequency: 12, emitting: false,
    });
  }

  get rage() { return this.hp <= this.maxHp / 2; }

  setHeight(h) {
    const dh = h - this.h;
    this.h = h;
    this.y -= dh;
    this.body.setOffset(54, 146 + h);
  }

  lift(to, ms) {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.addCounter({ from: this.h, to, duration: ms, onUpdate: (tw) => this.setHeight(tw.getValue()) });
  }

  wake() {
    if (this.awake) return;
    this.awake = true;
    this.mode = 'rise';
    this.timer = 900;
    this.play('grifo-fly');
    this.lift(AIR, 900);
    Sfx.play('screech');
    this.scene.cameras.main.shake(400, 0.008);
    this.scene.game.events.emit('boss:show', GRIFO.name, this.hp, this.maxHp);
  }

  /** La argolla de bronce, donde engancha el Gancho (solo en vuelo). */
  hookPoint() {
    if (!['hover', 'gust', 'aim'].includes(this.mode)) return null;
    return { x: this.x, y: this.y + 22, r: 46 };
  }

  /** Empuje de las ráfagas sobre un punto. */
  gustAt(x, y) {
    if (this.mode !== 'gust') return { wx: 0, wy: 0 };
    const c = this.body.center;
    const dx = x - c.x, dy = y - c.y, l = Math.hypot(dx, dy) || 1;
    const k = GRIFO.gust * Math.max(0.35, 1 - l / 700);
    return { wx: (dx / l) * k, wy: (dy / l) * k };
  }

  tick(delta, player) {
    super.tick(delta, player);
    if (!this.active) return;
    const b = this.body;
    this.shadow.setPosition(b.center.x, b.bottom - 6).setDepth(b.bottom - 2)
      .setScale(this.mode === 'aim' ? 1.25 : 1).setAlpha(this.h > 10 ? 1 : 0.6);
    this.setDepth(b.bottom + (this.h > 10 ? 400 : 0));
    this.gustFx.setPosition(b.center.x, b.center.y).setDepth(9000);
    this.guardT = Math.max(0, this.guardT - delta);
    this.ward.setVisible(this.guardT > 0 && !this.dead).setPosition(this.x, this.y + 20).setDepth(this.depth + 1)
      .setAlpha(0.45 + 0.35 * Math.sin(this.t * 0.012));
  }

  think(delta, player) {
    this.timer -= delta;
    this.t += delta;
    const c = this.body.center, f = player.feet;
    const room = this.room;
    const rage = this.rage;

    if (this.mode === 'rise' || this.mode === 'climb') {
      this.setVelocity(0, 0);
      if (this.timer <= 0) { this.mode = 'hover'; this.timer = rage ? 3800 : 5200; }
    } else if (this.mode === 'hover') {
      // Vuela en un ocho sobre la arena
      const k = this.t * (rage ? 0.0011 : 0.0008);
      const tx = room.centerX + Math.sin(k) * 330, ty = room.centerY - 40 + Math.sin(k * 2) * 110;
      this.setVelocity((tx - c.x) * 2.2, (ty - c.y) * 2.2);
      this.featherT -= delta;
      if (this.featherT <= 0) { this.featherT = rage ? 1300 : 1800; this.feathers(player, rage ? 5 : 3); }
      this.gustT -= delta;
      if (this.gustT <= 0) {
        this.gustT = rage ? 3800 : 5200;
        this.mode = 'gust'; this.timer = 1500; this.setVelocity(0, 0);
        this.anims.timeScale = 2.2;
        this.gustFx.start();
        Sfx.play('gust');
      } else if (this.timer <= 0) {
        this.mode = 'aim'; this.timer = 750; this.setVelocity(0, 0);
        Sfx.play('screech');
        this.setTint(0xc8f0ff);
      }
    } else if (this.mode === 'gust') {
      this.setVelocity(0, 0);
      if (this.timer <= 0) { this.anims.timeScale = 1; this.gustFx.stop(); this.mode = 'hover'; this.timer = 1800; }
    } else if (this.mode === 'aim') {
      // Se coloca sobre el héroe antes de lanzarse
      this.setVelocity((f.x - c.x) * 3, (f.y - c.y) * 3);
      if (this.timer <= 0) {
        this.clearTint();
        this.mode = 'dive'; this.timer = 380;
        this.target = { x: f.x, y: f.y };
        const l = Math.hypot(f.x - c.x, f.y - c.y) || 1;
        this.setVelocity(((f.x - c.x) / l) * GRIFO.dive * 0.4, ((f.y - c.y) / l) * GRIFO.dive * 0.4);
        this.lift(0, 360);
      }
    } else if (this.mode === 'dive') {
      if (this.timer <= 0) {
        this.mode = 'peck'; this.timer = GRIFO.peck; this.damage = GRIFO.contact;
        this.setVelocity(0, 0);
        this.anims.stop(); this.setFrame(4);
        this.scene.cameras.main.shake(180, 0.008);
        Sfx.play('boom');
        this.scene.ring(c.x, c.y, 0xe8fbff, 140, 300);
      }
    } else if (this.mode === 'peck') {
      this.setVelocity(0, 0);
      this.x += Math.sin(this.timer * 0.05) * 0.8;
      if (this.timer <= 0) {
        this.dives++;
        if (rage && this.dives % 2 === 1) { this.mode = 'aim'; this.timer = 500; this.damage = 0; this.lift(AIR * 0.6, 300); this.play('grifo-fly'); return; }
        this.takeOff();
      }
    } else if (this.mode === 'down') {
      this.setVelocity(0, 0);
      if (this.timer < 500) this.x += Math.sin(this.timer * 0.12) * 1.2;
      if (this.timer <= 0) this.takeOff(player, true);
    }
  }

  takeOff(player, blast = false) {
    this.mode = 'climb'; this.timer = 600; this.damage = 0;
    this.clearTint();
    this.play('grifo-fly');
    this.lift(AIR, 600);
    if (blast) this.guardT = GRIFO.guard;
    if (blast && player) {   // al levantarse tras ser derribado, aletazo que aparta al héroe
      const c = this.body.center;
      this.scene.ring(c.x, c.y, 0xe8fbff, 260);
      Sfx.play('gust');
      if (Phaser.Math.Distance.Between(c.x, c.y, player.feet.x, player.feet.y) < 240) player.knock(c, 520, 220);
    }
  }

  feathers(player, n) {
    const x = this.x, y = this.y + 10;
    const f = player.feet;
    const a = Math.atan2(f.y - 10 - y, f.x - x);
    for (let i = 0; i < n; i++) this.scene.enemyShot(x, y, a + (i - (n - 1) / 2) * 0.26, GRIFO.featherSpeed, GRIFO.feather, 'feather');
    Sfx.play('wind');
  }

  /** El Gancho atrapa la argolla: se estrella contra el suelo. */
  yank() {
    this.scene.tweens.killTweensOf(this);
    this.gustFx.stop();
    this.anims.timeScale = 1;
    this.mode = 'down';
    this.timer = this.rage ? GRIFO.downed * 0.73 : GRIFO.downed;
    this.damage = 0;
    this.setVelocity(0, 0);
    this.anims.stop(); this.setFrame(5);
    this.lift(0, 200);
    this.scene.time.delayedCall(200, () => {
      if (!this.active) return;
      this.scene.cameras.main.shake(260, 0.012);
      Sfx.play('boom');
      this.scene.puff(this.body.center.x, this.body.center.y, 0xd8d8e8, 24);
    });
    this.setTint(GREY);
    this.scene.hint('grifo_down', '¡Derribado! Ahora, la espada.');
  }

  hurt(dmg, src, type) {
    if (this.dead || !this.awake) return 'absorb';
    const air = ['hover', 'gust', 'aim', 'rise', 'climb', 'dive'].includes(this.mode);
    if (type === 'hook') {
      if (this.guardT > 0) {
        this.scene.spark(this.x, this.y + 22, 0xe8fbff);
        this.scene.hint('grifo_ward', 'Se cubre la argolla con las alas. Espera a que baje la guardia.');
        return 'block';
      }
      if (air && this.mode !== 'dive') { this.yank(); return true; }
      return 'absorb';
    }
    if (air) {
      if (type === 'sword') this.scene.hint('grifo_air', 'Vuela demasiado alto. Mira la argolla de bronce de su pecho...');
      if (type === 'wind') this.scene.hint('grifo_wind', 'El Vigía es hijo del viento: el Vendaval no le hace nada.');
      return 'absorb';
    }
    let amount = 0;
    if (type === 'sword') amount = this.mode === 'down' ? GRIFO.swordDowned : GRIFO.swordPeck;
    else if (type === 'fire' && this.mode === 'down') amount = 1;
    if (!amount) return 'absorb';
    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(90, () => { if (this.active && !this.dead) { if (this.mode === 'down') this.setTint(GREY); else this.clearTint(); } });
    Sfx.play('bosshit');
    this.scene.game.events.emit('boss:hp', Math.max(0, this.hp), this.maxHp);
    if (this.hp <= 0) this.die();
    return true;
  }

  die() {
    this.dead = true;
    this.body.enable = false;
    this.gustFx.stop();
    this.anims.stop(); this.setFrame(5);
    this.setTint(GREY);
    this.scene.clearEnemyShots();
    const c = { x: this.body.center.x, y: this.body.center.y };
    this.scene.time.addEvent({
      delay: 160, repeat: 9,
      callback: () => { this.scene.boom(c.x + Phaser.Math.Between(-60, 60), c.y + Phaser.Math.Between(-90, 20)); Sfx.play('boom'); },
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

  destroy(fromScene) {
    ['shadow', 'gustFx', 'ward'].forEach((k) => { if (this[k]) { this[k].destroy(); this[k] = null; } });
    const scene = this.scene;
    if (scene && scene.boss === this) {
      scene.boss = null;
      if (!this.dead) scene.game.events.emit('boss:hide');
    }
    super.destroy(fromScene);
  }
}

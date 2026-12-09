/**
 * Projectile ennemi (tiré par le boss) : orbe rougeoyant qui blesse le joueur au contact.
 */
class EnemyProjectile extends Entity {
  /**
   * @param {number} x - X de départ. @param {number} y - Y de départ. @param {number} angle - Direction (radians).
   * @param {number} vitesse - Vitesse (px/s). @param {number} degats - Dégâts infligés au joueur.
   */
  constructor(x, y, angle, vitesse, degats) {
    super(x, y, 11);
    this.vx = Math.cos(angle) * vitesse;
    this.vy = Math.sin(angle) * vitesse;
    this.degats = degats;
    this.dureeVie = 5;
  }

  /** Déplace l'orbe et la fait disparaître en fin de vie. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.dureeVie -= dt;
    if (this.dureeVie <= 0) this.vivant = false;
  }

  /** Dessine un orbe rouge avec halo et cœur blanc. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    ctx.globalAlpha = 0.35; ctx.fillStyle = "#ff1744";
    ctx.beginPath(); ctx.arc(this.x, this.y, 17, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = "#ff5252";
    ctx.beginPath(); ctx.arc(this.x, this.y, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(this.x, this.y, 5, 0, Math.PI * 2); ctx.fill();
  }
}

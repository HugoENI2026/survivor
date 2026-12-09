/**
 * Hache lancée en l'air : monte, retombe sous l'effet de la gravité et traverse tous les ennemis.
 */
class AxeProjectile extends Projectile {
  /**
   * @param {number} x - X de départ. @param {number} y - Y de départ.
   * @param {number} vx - Vitesse horizontale. @param {number} vy - Vitesse verticale initiale (négative = vers le haut).
   * @param {number} degats - Dégâts par ennemi touché.
   */
  constructor(x, y, vx, vy, degats) {
    super(x, y, 0, degats, 9999);
    this.rayon = 15;
    this.vx = vx;
    this.vy = vy;
    this.rotation = 0;
    this.dureeVie = 2.2;
  }

  /** Applique la gravité, déplace et fait tourner la hache. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.vy += 700 * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += 10 * dt;
    this.dureeVie -= dt;
    if (this.dureeVie <= 0) this.vivant = false;
  }

  /** Dessine la hache en rotation. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    SpriteLibrary.dessinerAvecRotation(ctx, "hache", this.x, this.y, this.rotation);
  }
}

/**
 * Coffre au trésor : laissé par 0,5 % des ennemis tués ; le ramasser offre un bonus de projectiles.
 */
class Chest extends Entity {
  /** @param {number} x - X. @param {number} y - Y. */
  constructor(x, y) {
    super(x, y, CONFIG.COFFRE.RAYON);
    this.temps = 0;
  }

  /** Fait avancer l'animation. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.temps += dt;
  }

  /** Dessine le coffre : halo doré pulsant et léger flottement. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    ctx.globalAlpha = 0.2 + 0.12 * Math.sin(this.temps * 4);
    ctx.fillStyle = "#ffd740";
    ctx.beginPath(); ctx.arc(this.x, this.y, this.rayon + 16, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    SpriteLibrary.dessiner(ctx, "coffre", this.x, this.y + Math.sin(this.temps * 3) * 3, { temps: this.temps });
  }
}

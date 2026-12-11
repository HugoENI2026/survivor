/**
 * Potion de soin : laissée par 0,5 % des ennemis tués ; la ramasser rend des PV (sans dépasser le maximum).
 */
class Potion extends Entity {
  /** @param {number} x - X. @param {number} y - Y. */
  constructor(x, y) {
    super(x, y, CONFIG.POTION.RAYON);
    this.temps = MathUtils.aleatoire(0, 10);   // décale les animations des potions entre elles
  }

  /** Fait avancer l'animation. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.temps += dt;
  }

  /** Dessine la potion : halo rouge pulsant et léger flottement. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    ctx.globalAlpha = 0.22 + 0.1 * Math.sin(this.temps * 5);
    ctx.fillStyle = "#ff5252";
    ctx.beginPath(); ctx.arc(this.x, this.y, this.rayon + 8, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    SpriteLibrary.dessiner(ctx, "potion", this.x, this.y + Math.sin(this.temps * 3) * 2, { temps: this.temps });
  }
}

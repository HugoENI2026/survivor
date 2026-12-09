/**
 * Une plaque de feu posée sur le sol (laissée derrière le héros par la Traînée de feu).
 * Elle brûle pendant quelques secondes puis s'éteint progressivement.
 */
class FirePatch extends Entity {
  /**
   * @param {number} x - X. @param {number} y - Y. @param {number} rayon - Rayon de la zone enflammée (px). @param {number} duree - Durée de vie (s).
   */
  constructor(x, y, rayon, duree) {
    super(x, y, rayon);
    this.duree = duree;
    this.dureeMax = duree;
    this.temps = MathUtils.aleatoire(0, 10);     // décale les vacillements pour que les flammes ne soient pas synchronisées
    this.phase = MathUtils.aleatoire(0, Math.PI * 2);
  }

  /** Fait vieillir la flamme (elle disparaît à la fin). @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.temps += dt;
    this.duree -= dt;
    if (this.duree <= 0) this.vivant = false;
  }

  /**
   * Dessine une flamme (langue de feu orange avec cœur jaune qui ondule). Utilisée aussi sur les ennemis enflammés.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {number} bx - X de la base. @param {number} by - Y de la base.
   * @param {number} largeur - Largeur de la base. @param {number} hauteur - Hauteur de la flamme.
   * @param {number} temps - Temps d'animation. @param {number} phase - Décalage propre à cette flamme. @returns {void}
   */
  static dessinerFlamme(ctx, bx, by, largeur, hauteur, temps, phase) {
    const ondulation = Math.sin(temps + phase) * largeur * 0.35;
    const tracer = (l, h) => {
      ctx.beginPath();
      ctx.moveTo(bx - l / 2, by);
      ctx.quadraticCurveTo(bx - l / 2, by - h * 0.55, bx + ondulation * (h / hauteur), by - h);
      ctx.quadraticCurveTo(bx + l / 2, by - h * 0.55, bx + l / 2, by);
      ctx.closePath();
    };
    tracer(largeur, hauteur);
    ctx.fillStyle = "rgba(255,100,10,0.85)"; ctx.fill();
    tracer(largeur * 0.55, hauteur * 0.65);
    ctx.fillStyle = "rgba(255,225,90,0.95)"; ctx.fill();
  }

  /**
   * Dessine la plaque : sol roussi, lueur orange puis flammes vacillantes ; tout s'estompe pendant le dernier tiers de sa vie.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    const force = Math.min(1, (this.duree / this.dureeMax) * 3);
    ctx.globalAlpha = 0.35 * force;
    ctx.fillStyle = "#1a0a00";
    ctx.beginPath(); ctx.ellipse(this.x, this.y, this.rayon, this.rayon * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    const degrade = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.rayon * 1.1);
    degrade.addColorStop(0, `rgba(255,190,50,${0.55 * force})`);
    degrade.addColorStop(0.6, `rgba(255,90,0,${0.35 * force})`);
    degrade.addColorStop(1, "rgba(255,60,0,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = degrade;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.rayon * 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = force;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 + this.phase;
      FirePatch.dessinerFlamme(ctx, this.x + Math.cos(a) * this.rayon * 0.45, this.y + Math.sin(a) * this.rayon * 0.28 + 6,
        this.rayon * 0.5, this.rayon * (0.9 + 0.35 * Math.sin(this.temps * 8 + i * 1.9)), this.temps * 9, i * 1.7);
    }
    ctx.globalAlpha = 1;
  }
}

/**
 * Le boss final (apparaît après 15 minutes) : très résistant, tire des anneaux de projectiles
 * (plus nombreux et plus fréquents sous 50 % de vie). Le vaincre termine la partie sur une victoire.
 */
class Boss extends Enemy {
  /**
   * @param {number} x - X de départ. @param {number} y - Y de départ.
   */
  constructor(x, y) {
    super(x, y, "tank", 1, 1);
    this.type = "boss";
    this.palier = 9;
    this.rayon = CONFIG.BOSS.RAYON;
    this.pvMax = CONFIG.BOSS.PV;
    this.pv = this.pvMax;
    this.vitesse = CONFIG.BOSS.VITESSE;
    this.degatsContact = CONFIG.BOSS.DEGATS;
    this.valeurXp = 0;
    this.minuteurTir = 2;
  }

  /** @returns {boolean} true quand le boss est sous 50 % de vie (phase enragée). */
  estEnrage() {
    return this.pv < this.pvMax / 2;
  }

  /**
   * Poursuit le joueur et tire régulièrement un anneau de projectiles.
   * @param {number} dt - Temps écoulé (s). @param {Player} joueur - Le joueur. @param {Game} jeu - Le jeu (reçoit les projectiles). @returns {void}
   */
  mettreAJour(dt, joueur, jeu) {
    super.mettreAJour(dt, joueur, jeu);
    this.minuteurTir -= dt;
    if (this.minuteurTir > 0) return;
    this.minuteurTir = this.estEnrage() ? 1.6 : 2.6;
    const nombre = this.estEnrage() ? 18 : 12;
    const decalage = MathUtils.aleatoire(0, Math.PI * 2);
    for (let i = 0; i < nombre; i++) {
      jeu.projectilesEnnemis.push(new EnemyProjectile(this.x, this.y, decalage + (i * Math.PI * 2) / nombre, 230, CONFIG.BOSS.DEGATS_PROJECTILE));
    }
  }

  /** Dessine un halo pulsant puis le sprite géant. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    ctx.globalAlpha = 0.16 + 0.08 * Math.sin(this.temps * 5);
    ctx.fillStyle = "#ff2fd0";
    ctx.beginPath(); ctx.arc(this.x, this.y, this.rayon * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    super.dessiner(ctx);
  }
}

/**
 * Une gemme d'XP posée sur la carte. Elle scintille, flotte et est attirée par le joueur quand il est proche.
 */
class XpGem extends Entity {
  /**
   * @param {number} x - X. @param {number} y - Y. @param {number} valeur - XP donnée (les grosses gemmes bleues valent plus).
   */
  constructor(x, y, valeur = 1) {
    super(x, y, valeur >= CONFIG.GEMMES.VALEUR_GROSSE ? CONFIG.GEMMES.RAYON + 3 : CONFIG.GEMMES.RAYON);
    this.valeur = valeur;
    this.temps = MathUtils.aleatoire(0, 10);   // décalage pour que les gemmes ne scintillent pas toutes ensemble
  }

  /**
   * Fait avancer l'animation et attire la gemme vers le joueur s'il est dans son rayon d'aimant.
   * @param {number} dt - Temps écoulé (s). @param {Player} joueur - Le joueur. @returns {void}
   */
  mettreAJour(dt, joueur) {
    this.temps += dt;
    if (this.distanceVers(joueur) > joueur.rayonAimant) return;
    const dir = MathUtils.direction(this.x, this.y, joueur.x, joueur.y);
    this.x += dir.x * CONFIG.GEMMES.VITESSE_ATTRACTION * dt;
    this.y += dir.y * CONFIG.GEMMES.VITESSE_ATTRACTION * dt;
  }

  /** Dessine la gemme avec un halo pulsant et un léger flottement. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    const grosse = this.valeur >= CONFIG.GEMMES.VALEUR_GROSSE;
    ctx.globalAlpha = 0.25 + 0.1 * Math.sin(this.temps * 5);
    ctx.fillStyle = grosse ? CONFIG.GEMMES.COULEUR_GROSSE : CONFIG.GEMMES.COULEUR_PETITE;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.rayon + 7, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    SpriteLibrary.dessiner(ctx, grosse ? "gemmeGrosse" : "gemmePetite", this.x, this.y + Math.sin(this.temps * 4) * 2, { temps: this.temps, ombre: false });
  }
}

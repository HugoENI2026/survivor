/**
 * Fouet : frappe en arc de cercle devant le chevalier (et derrière lui dès le niveau 3).
 */
class WhipWeapon extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("fouet", "Fouet", "Frappe devant (puis derrière) toi");
    this.minuteur = 0.3;
    this.effets = [];       // coups récents à dessiner : {angle, duree}
  }

  /** @returns {number} Délai entre deux coups (s). */
  calculerDelai() { return Math.max(0.6, 1.3 - 0.1 * (this.niveau - 1)); }

  /** @returns {number} Portée du coup (px). */
  calculerPortee() { return 90 + 12 * this.niveau; }

  /**
   * Frappe les ennemis situés dans un demi-cône dans la direction donnée.
   * @param {Game} jeu - Le jeu. @param {{x:number,y:number}} direction - Direction du coup (vecteur unitaire). @returns {void}
   */
  frapperDansDirection(jeu, direction) {
    const joueur = jeu.joueur;
    for (const ennemi of jeu.ennemis) {
      if (!ennemi.vivant) continue;
      const distance = joueur.distanceVers(ennemi);
      if (distance > this.calculerPortee() + ennemi.rayon) continue;
      const vers = MathUtils.direction(joueur.x, joueur.y, ennemi.x, ennemi.y);
      const alignement = vers.x * direction.x + vers.y * direction.y;   // 1 = pile devant
      if (alignement >= 0.5 || distance < 30) jeu.infligerDegats(ennemi, joueur.degats * 1.3);
    }
    this.effets.push({ angle: Math.atan2(direction.y, direction.x), duree: 0.18 });
  }

  /**
   * Gère le délai entre coups et la durée d'affichage des effets.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.effets.forEach((e) => { e.duree -= dt; });
    this.effets = this.effets.filter((e) => e.duree > 0);
    this.minuteur -= dt;
    if (this.minuteur > 0) return;
    this.minuteur = this.calculerDelai();
    const direction = jeu.joueur.direction;
    jeu.joueur.declencherAttaque(Math.atan2(direction.y, direction.x));
    this.frapperDansDirection(jeu, direction);
    if (this.niveau >= 3) this.frapperDansDirection(jeu, { x: -direction.x, y: -direction.y });
  }

  /**
   * Dessine l'arc du coup de fouet.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessiner(ctx, joueur) {
    for (const effet of this.effets) {
      ctx.beginPath();
      ctx.arc(joueur.x, joueur.y, this.calculerPortee() * 0.8, effet.angle - 0.9, effet.angle + 0.9);
      ctx.lineWidth = 8; ctx.strokeStyle = "#a1887f"; ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    }
  }
}

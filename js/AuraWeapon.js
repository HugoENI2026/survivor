/**
 * Flammes sacrées : un cercle de feu blesse périodiquement tous les ennemis proches du héros.
 * Le cercle est dessiné en forme continue (dégradé orange vif et contour de flammes ondulant), sans carrés.
 */
class AuraWeapon extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("flammes");
    this.minuteur = 0;
    this.temps = 0;
    this.impulsion = 0;     // vaut 1 juste après une brûlure puis redescend à 0 (le cercle « pulse »)
  }

  /** @returns {number} Rayon du cercle de feu (px). */
  calculerRayon(niveau = this.niveau) { return 60 + 12 * niveau; }

  /** @param {number} niveau - Niveau. @returns {number} Multiplicateur des dégâts du joueur à chaque brûlure. */
  multiplicateurDegats(niveau = this.niveau) { return 0.45 + 0.1 * niveau; }

  /**
   * Inflige des dégâts toutes les 0,5 s aux ennemis dans le cercle.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.temps += dt;
    this.impulsion = Math.max(0, this.impulsion - dt * 3);
    this.minuteur -= dt;
    if (this.minuteur > 0) return;
    this.minuteur = 0.5;
    this.impulsion = 1;
    const degats = jeu.joueur.degats * this.multiplicateurDegats();
    for (const ennemi of jeu.ennemis) {
      if (ennemi.vivant && jeu.joueur.distanceVers(ennemi) < this.calculerRayon() + ennemi.rayon) {
        jeu.infligerDegats(ennemi, degats);
      }
    }
  }

  /**
   * Trace le contour d'un cercle ondulant (comme une flamme qui vacille).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Centre du cercle.
   * @param {number} rayon - Rayon moyen. @param {number} amplitude - Hauteur des ondulations.
   * @param {number} ondes - Nombre d'ondulations sur le tour. @param {number} vitesse - Vitesse de rotation des ondulations. @returns {void}
   */
  tracerContourOndule(ctx, joueur, rayon, amplitude, ondes, vitesse) {
    const points = 90;
    ctx.beginPath();
    for (let i = 0; i <= points; i++) {
      const a = (i / points) * Math.PI * 2;
      const r = rayon + Math.sin(a * ondes + this.temps * vitesse) * amplitude;
      const x = joueur.x + Math.cos(a) * r, y = joueur.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  /**
   * Dessine la zone de feu : disque en dégradé (de plus en plus intense vers le bord), contour orange épais et liseré jaune.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessiner(ctx, joueur) {
    const rayon = this.calculerRayon();
    const degrade = ctx.createRadialGradient(joueur.x, joueur.y, rayon * 0.2, joueur.x, joueur.y, rayon);
    degrade.addColorStop(0, "rgba(255,120,0,0.20)");
    degrade.addColorStop(0.6, "rgba(255,95,0,0.40)");
    degrade.addColorStop(1, "rgba(255,50,0,0.75)");
    this.tracerContourOndule(ctx, joueur, rayon, 5, 9, 5);
    ctx.fillStyle = degrade; ctx.fill();
    ctx.lineJoin = "round";
    ctx.lineWidth = 6 + this.impulsion * 4; ctx.strokeStyle = "#ff6d00"; ctx.stroke();
    this.tracerContourOndule(ctx, joueur, rayon * 0.94, 3, 13, -7);
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffd54f"; ctx.stroke();
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "rayon", valeur: `${this.calculerRayon(niveau)} px` }, { cle: "degats", valeur: `×${I18n.nombre(this.multiplicateurDegats(niveau))}` }];
  }
}

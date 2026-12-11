/**
 * Traînée de feu : le sol brûle là où le héros passe. Un ennemi qui touche une flamme prend feu pendant 3 secondes
 * et subit des dégâts de brûlure tant qu'il est enflammé. Niveau +1 : flammes plus grandes, plus durables et plus fortes.
 */
class FireTrail extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("braises");
    this.plaques = [];            // flammes actuellement au sol
    this.derniereX = null;        // position où la dernière flamme a été posée
    this.derniereY = null;
    this.minuteurBrulure = 0;     // les brûlures font des dégâts toutes les 0,5 s
  }

  /** @returns {number} Rayon d'une flamme (px). */
  calculerRayon(niveau = this.niveau) { return 28 + 3 * niveau; }

  /** @returns {number} Durée pendant laquelle une flamme brûle au sol (s). */
  calculerDureeFlamme(niveau = this.niveau) { return 2.5 + 0.5 * niveau; }

  /** @param {number} niveau - Niveau. @returns {number} Multiplicateur des dégâts du joueur, par seconde de brûlure. */
  multiplicateurBrulure(niveau = this.niveau) { return 0.5 + 0.15 * niveau; }

  /**
   * @param {Player} joueur - Le joueur. @returns {number} Dégâts de brûlure par seconde sur un ennemi enflammé.
   */
  degatsParSeconde(joueur) { return joueur.degats * this.multiplicateurBrulure(); }

  /**
   * Pose des flammes derrière le héros quand il se déplace, enflamme les ennemis qui les touchent et applique les brûlures.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    const joueur = jeu.joueur;
    if (this.derniereX === null) { this.derniereX = joueur.x; this.derniereY = joueur.y; }
    if (MathUtils.distance(joueur.x, joueur.y, this.derniereX, this.derniereY) >= 30) {
      this.plaques.push(new FirePatch(joueur.x, joueur.y + 12, this.calculerRayon(), this.calculerDureeFlamme()));   // aux pieds du héros
      this.derniereX = joueur.x; this.derniereY = joueur.y;
      if (this.plaques.length > 90) this.plaques.shift();
    }
    this.plaques.forEach((p) => p.mettreAJour(dt));
    this.plaques = this.plaques.filter((p) => p.vivant);
    for (const ennemi of jeu.ennemis) {
      if (ennemi.vivant && this.plaques.some((p) => MathUtils.distance(p.x, p.y, ennemi.x, ennemi.y) < p.rayon + ennemi.rayon * 0.6)) {
        ennemi.enflammer(3);
      }
    }
    this.minuteurBrulure -= dt;
    if (this.minuteurBrulure > 0) return;
    this.minuteurBrulure = 0.5;
    for (const ennemi of jeu.ennemis) {
      if (ennemi.vivant && ennemi.tempsEnFeu > 0) jeu.infligerDegats(ennemi, this.degatsParSeconde(joueur) * 0.5);
    }
  }

  /**
   * Dessine les flammes posées au sol (avant les ennemis et le héros, pour qu'ils marchent dessus).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessinerSol(ctx, joueur) {
    this.plaques.forEach((p) => p.dessiner(ctx));
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "rayon", valeur: `${this.calculerRayon(niveau)} px` }, { cle: "duree", valeur: `${I18n.nombre(this.calculerDureeFlamme(niveau))} s` },
            { cle: "brulure", valeur: `×${I18n.nombre(this.multiplicateurBrulure(niveau))}` }];
  }
}

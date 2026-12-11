/**
 * Hache de lancer : lance des haches vers le haut qui retombent en traversant les ennemis.
 */
class ThrowingAxe extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("hache");
    this.minuteur = 0.5;
  }

  /** @returns {number} Délai entre deux lancers (s). */
  calculerDelai(niveau = this.niveau) {
    return Math.max(0.9, 1.6 - 0.15 * (niveau - 1));
  }

  /** @returns {number} Nombre de haches par lancer. */
  nombreHaches(niveau = this.niveau) {
    return 1 + Math.floor(niveau / 2);
  }

  /**
   * Lance les haches quand le délai est écoulé et qu'il y a des ennemis.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.minuteur -= dt;
    if (this.minuteur > 0 || jeu.ennemis.length === 0) return;
    this.minuteur = this.calculerDelai();
    const joueur = jeu.joueur;
    for (let i = 0; i < this.nombreHaches(); i++) {
      const hache = new AxeProjectile(joueur.x, joueur.y, MathUtils.aleatoire(-160, 160), -520, joueur.degats * 1.6);
      hache.rebondsMurs = joueur.rebondsMurs;     // le bonus « rebond sur les murs » s'applique aussi aux haches
      jeu.projectiles.push(hache);
    }
    joueur.declencherAttaque();
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "delai", valeur: `${I18n.nombre(this.calculerDelai(niveau))} s` }, { cle: "haches", valeur: this.nombreHaches(niveau) }];
  }
}

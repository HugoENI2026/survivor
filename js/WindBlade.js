/**
 * Lame de vent : le héros brandit son épée et projette une lame de vent vers l'ennemi visible le plus proche (arme de départ).
 * Montée de niveau : cadence plus rapide, une lame de plus aux niveaux 2 et 4, perforation dès le niveau 4.
 */
class WindBlade extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("lameVent");
    this.minuteur = 0;
    this.tirEnAttente = null;     // lancer prévu au milieu du coup d'épée : {angle, delai}
  }

  /** @returns {number} Délai entre deux coups d'épée (s). */
  calculerDelai(niveau = this.niveau) {
    return Math.max(0.2, 0.7 - 0.1 * (niveau - 1));
  }

  /** @returns {number} Nombre de lames de vent par coup. */
  nombreProjectiles(niveau = this.niveau) {
    return 1 + Math.floor(niveau / 2);
  }

  /**
   * Déclenche un coup d'épée quand le délai est écoulé et qu'une cible est visible ;
   * la lame de vent part un instant plus tard, au milieu du mouvement.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    if (this.tirEnAttente) {
      this.tirEnAttente.delai -= dt;
      if (this.tirEnAttente.delai <= 0) {
        this.lancer(jeu, this.tirEnAttente.angle);
        this.tirEnAttente = null;
      }
    }
    this.minuteur -= dt;
    if (this.minuteur > 0 || this.tirEnAttente) return;
    const cible = jeu.trouverEnnemiLePlusProche();
    if (!cible) return;
    this.minuteur = this.calculerDelai();
    const angle = Math.atan2(cible.y - jeu.joueur.y, cible.x - jeu.joueur.x);
    jeu.joueur.declencherAttaque(angle);          // le héros brandit son épée…
    this.tirEnAttente = { angle, delai: 0.12 };   // …et la lame de vent part au milieu du coup
  }

  /**
   * Crée les lames de vent à la pointe de l'épée, en éventail autour de la direction visée.
   * @param {Game} jeu - Le jeu. @param {number} angle - Direction du coup (radians). @returns {void}
   */
  lancer(jeu, angle) {
    const joueur = jeu.joueur;
    const departX = joueur.x + Math.cos(angle) * 36;     // pointe de l'épée, devant le héros
    const departY = joueur.y + Math.sin(angle) * 36;
    const n = this.nombreProjectiles();
    const perforation = this.niveau >= 4 ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const decalage = (i - (n - 1) / 2) * 0.2;
      jeu.projectiles.push(jeu.creerProjectile(departX, departY, angle + decalage, joueur.degats, perforation));
    }
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "delai", valeur: `${I18n.nombre(this.calculerDelai(niveau))} s` }, { cle: "lames", valeur: this.nombreProjectiles(niveau) },
            { cle: "perfore", valeur: niveau >= 4 ? 1 : 0 }];
  }
}

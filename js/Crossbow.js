/**
 * Arbalète : tire des flèches dans des directions aléatoires.
 * Niveau 1 : 3 flèches par tir ; chaque niveau supplémentaire ajoute 1 flèche.
 */
class Crossbow extends Weapon {
  /** Crée l'arbalète (niveau 1). */
  constructor() {
    super("arbalete");
    this.minuteur = 0.5;
  }

  /** @param {number} niveau - Niveau de l'arme. @returns {number} Délai entre deux tirs (s). */
  calculerDelai(niveau = this.niveau) {
    return Math.max(0.8, 1.5 - 0.1 * (niveau - 1));
  }

  /** @param {number} niveau - Niveau de l'arme. @returns {number} Nombre de flèches par tir (3 au niveau 1, puis +1 par niveau). */
  nombreFleches(niveau = this.niveau) {
    return 2 + niveau;
  }

  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "delai", valeur: `${I18n.nombre(this.calculerDelai(niveau))} s` }, { cle: "fleches", valeur: this.nombreFleches(niveau) }];
  }

  /**
   * Tire une salve de flèches (angles tirés au hasard) quand le délai est écoulé et qu'il y a des ennemis.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.minuteur -= dt;
    if (this.minuteur > 0 || jeu.ennemis.length === 0) return;
    this.minuteur = this.calculerDelai();
    const joueur = jeu.joueur;
    for (let i = 0; i < this.nombreFleches(); i++) {
      const angle = MathUtils.aleatoire(0, Math.PI * 2);
      const fleche = jeu.creerProjectile(joueur.x + Math.cos(angle) * 20, joueur.y + Math.sin(angle) * 20, angle, joueur.degats * 1.2, 0, "fleche");
      fleche.rayon = 9;          // une flèche est plus fine qu'une lame de vent
      fleche.dureeVie = 1.2;
      jeu.projectiles.push(fleche);
    }
  }
}

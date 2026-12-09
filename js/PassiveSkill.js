/**
 * Compétence passive : bonus permanent qui s'améliore jusqu'au niveau maximum (vol de vie, armure, etc.).
 */
class PassiveSkill {
  /**
   * @param {string} id - Identifiant unique. @param {string} nom - Nom affiché. @param {string} description - Effet par niveau.
   * @param {Function} effet - Fonction(joueur) appliquée à chaque gain de niveau.
   */
  constructor(id, nom, description, effet) {
    this.id = id; this.nom = nom; this.description = description; this.effet = effet;
    this.niveau = 0;
    this.niveauMax = CONFIG.PASSIVES.NIVEAU_MAX;
  }

  /** @returns {boolean} true si le niveau maximum n'est pas atteint. */
  peutEtreAmelioree() {
    return this.niveau < this.niveauMax;
  }

  /**
   * Monte d'un niveau et applique l'effet au joueur.
   * @param {Player} joueur - Le joueur bénéficiaire. @returns {void}
   */
  monterDeNiveau(joueur) {
    if (!this.peutEtreAmelioree()) return;
    this.niveau++;
    this.effet(joueur);
  }
}

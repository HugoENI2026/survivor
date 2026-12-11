/**
 * Compétence passive : bonus permanent qui s'améliore jusqu'au niveau maximum (vol de vie, armure, etc.).
 * Son nom et sa description chiffrée sont traduits (clés "passive.<id>.nom" et "passive.<id>.desc").
 */
class PassiveSkill {
  /**
   * @param {string} id - Identifiant unique (sert de clé de traduction).
   * @param {Function} effet - Fonction(joueur) appliquée à chaque gain de niveau.
   * @param {Function} valeur - Fonction(niveau) qui donne la valeur affichée de l'effet total à ce niveau (ex. 8 pour « 8 % »).
   */
  constructor(id, effet, valeur) {
    this.id = id;
    this.effet = effet;
    this.valeur = valeur;
    this.niveau = 0;
    this.niveauMax = CONFIG.PASSIVES.NIVEAU_MAX;
  }

  /** @returns {string} Nom de la compétence dans la langue actuelle. */
  get nom() {
    return I18n.t(`passive.${this.id}.nom`);
  }

  /** @returns {string} Effet concret du prochain niveau, avec les chiffres avant → après. */
  decrireAmelioration() {
    return I18n.t(`passive.${this.id}.desc`, { a: I18n.nombre(this.valeur(this.niveau), 1), b: I18n.nombre(this.valeur(this.niveau + 1), 1) });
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

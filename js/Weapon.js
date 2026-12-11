/**
 * Classe de base des armes : identité (textes traduits), niveau, description chiffrée des améliorations
 * et méthodes à redéfinir (mettreAJour, dessiner).
 */
class Weapon {
  /**
   * @param {string} id - Identifiant unique (sert aussi de clé de traduction : "arme.<id>.nom" et "arme.<id>.desc").
   */
  constructor(id) {
    this.id = id;
    this.niveau = 1;
    this.niveauMax = CONFIG.ARMES.NIVEAU_MAX;
  }

  /** @returns {string} Nom de l'arme dans la langue actuelle. */
  get nom() {
    return I18n.t(`arme.${this.id}.nom`);
  }

  /** @returns {string} Description courte de l'arme dans la langue actuelle. */
  get description() {
    return I18n.t(`arme.${this.id}.desc`);
  }

  /** @returns {boolean} true si l'arme n'a pas atteint son niveau maximum. */
  peutEtreAmelioree() {
    return this.niveau < this.niveauMax;
  }

  /** Monte l'arme d'un niveau (si possible). @returns {void} */
  ameliorer() {
    if (this.niveau < this.niveauMax) this.niveau++;
  }

  /**
   * Caractéristiques chiffrées de l'arme à un niveau donné (à redéfinir dans chaque arme).
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste {cle (clé "stat.<cle>"), valeur}.
   */
  caracteristiques(niveau) {
    return [];
  }

  /** @returns {string[]} Lignes décrivant l'arme au niveau 1 (carte « nouvelle arme »). */
  decrireStats() {
    return this.caracteristiques(1).map((c) => `${I18n.t(`stat.${c.cle}`)}${I18n.t("sep.deuxPoints")}${c.valeur}`);
  }

  /** @returns {string[]} Lignes décrivant ce que change le passage au niveau suivant (ex. « Délai : 0,7 s → 0,6 s »). */
  decrireAmelioration() {
    const avant = this.caracteristiques(this.niveau), apres = this.caracteristiques(this.niveau + 1);
    const lignes = [];
    apres.forEach((c, i) => {
      if (c.valeur === avant[i].valeur) return;      // on n'affiche que ce qui change
      lignes.push(`${I18n.t(`stat.${c.cle}`)}${I18n.t("sep.deuxPoints")}${avant[i].valeur}${I18n.t("sep.fleche")}${c.valeur}`);
    });
    return lignes;
  }

  /**
   * Logique de l'arme à chaque image. @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {}

  /**
   * Dessin éventuel de l'arme. @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessiner(ctx, joueur) {}

  /**
   * Dessin éventuel posé sur le sol, avant les ennemis et le héros (flammes, zones…).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessinerSol(ctx, joueur) {}
}

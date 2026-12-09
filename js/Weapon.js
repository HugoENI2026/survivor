/**
 * Classe de base des armes : identité, niveau et méthodes à redéfinir (mettreAJour, dessiner).
 */
class Weapon {
  /**
   * @param {string} id - Identifiant unique. @param {string} nom - Nom affiché. @param {string} description - Description courte.
   */
  constructor(id, nom, description) {
    this.id = id; this.nom = nom; this.description = description;
    this.niveau = 1;
    this.niveauMax = CONFIG.ARMES.NIVEAU_MAX;
  }

  /** @returns {boolean} true si l'arme n'a pas atteint son niveau maximum. */
  peutEtreAmelioree() {
    return this.niveau < this.niveauMax;
  }

  /** Monte l'arme d'un niveau (si possible). @returns {void} */
  ameliorer() {
    if (this.peutEtreAmelioree()) this.niveau++;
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

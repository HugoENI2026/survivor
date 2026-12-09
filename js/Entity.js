/**
 * Classe de base de tous les objets du jeu : position, taille et état « vivant ».
 */
class Entity {
  /**
   * @param {number} x - Position X du centre.
   * @param {number} y - Position Y du centre.
   * @param {number} rayon - Rayon du cercle de collision.
   */
  constructor(x, y, rayon) {
    this.x = x;
    this.y = y;
    this.rayon = rayon;
    this.vivant = true;
  }

  /**
   * Distance entre le centre de cette entité et celui d'une autre.
   * @param {Entity} autre - L'autre entité.
   * @returns {number} Distance en pixels.
   */
  distanceVers(autre) {
    return MathUtils.distance(this.x, this.y, autre.x, autre.y);
  }

  /**
   * Teste la collision (cercle contre cercle) avec une autre entité.
   * @param {Entity} autre - L'autre entité.
   * @returns {boolean} true si les deux cercles se touchent.
   */
  touche(autre) {
    return this.distanceVers(autre) < this.rayon + autre.rayon;
  }

  /**
   * Met à jour l'entité (à redéfinir dans les classes filles).
   * @param {number} dt - Temps écoulé depuis la dernière image (secondes).
   * @returns {void}
   */
  mettreAJour(dt) {}

  /**
   * Dessine l'entité (à redéfinir dans les classes filles).
   * @param {CanvasRenderingContext2D} ctx - Contexte de dessin.
   * @returns {void}
   */
  dessiner(ctx) {}
}

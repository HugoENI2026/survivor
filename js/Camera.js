/**
 * Caméra : suit le joueur et limite la vue aux bords de la carte.
 */
class Camera {
  /**
   * @param {number} largeur - Largeur de l'écran. @param {number} hauteur - Hauteur de l'écran.
   */
  constructor(largeur, hauteur) {
    this.x = 0; this.y = 0; this.largeur = largeur; this.hauteur = hauteur;
  }

  /**
   * Centre la caméra sur une cible sans sortir de la carte.
   * @param {Entity} cible - Entité suivie. @param {GameMap} carte - La carte.
   * @returns {void}
   */
  suivre(cible, carte) {
    this.x = MathUtils.borner(cible.x - this.largeur / 2, 0, carte.largeur - this.largeur);
    this.y = MathUtils.borner(cible.y - this.hauteur / 2, 0, carte.hauteur - this.hauteur);
  }

  /**
   * Indique si un point est dans la zone visible (avec une marge).
   * @param {number} x - X monde. @param {number} y - Y monde. @param {number} marge - Marge en pixels.
   * @returns {boolean} true si visible.
   */
  estVisible(x, y, marge = 0) {
    return x > this.x - marge && x < this.x + this.largeur + marge &&
           y > this.y - marge && y < this.y + this.hauteur + marge;
  }

  /**
   * Change la taille de la zone visible (rotation ou redimensionnement de l'écran).
   * @param {number} largeur - Nouvelle largeur (unités du monde). @param {number} hauteur - Nouvelle hauteur (unités du monde). @returns {void}
   */
  redimensionner(largeur, hauteur) {
    this.largeur = largeur;
    this.hauteur = hauteur;
  }
}

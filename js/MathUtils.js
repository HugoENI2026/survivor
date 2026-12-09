/**
 * Fonctions mathématiques utilitaires (méthodes statiques, pas d'instance nécessaire).
 */
class MathUtils {
  /**
   * Calcule la distance entre deux points.
   * @param {number} ax - X du point A.
   * @param {number} ay - Y du point A.
   * @param {number} bx - X du point B.
   * @param {number} by - Y du point B.
   * @returns {number} La distance en pixels.
   */
  static distance(ax, ay, bx, by) {
    return Math.hypot(bx - ax, by - ay);
  }

  /**
   * Calcule le vecteur unitaire allant du point A vers le point B.
   * @param {number} ax - X du point A.
   * @param {number} ay - Y du point A.
   * @param {number} bx - X du point B.
   * @param {number} by - Y du point B.
   * @returns {{x: number, y: number}} Direction normalisée ({0,0} si les points sont confondus).
   */
  static direction(ax, ay, bx, by) {
    const dist = MathUtils.distance(ax, ay, bx, by);
    if (dist === 0) return { x: 0, y: 0 };
    return { x: (bx - ax) / dist, y: (by - ay) / dist };
  }

  /**
   * Tire un nombre aléatoire dans un intervalle.
   * @param {number} min - Borne minimale.
   * @param {number} max - Borne maximale.
   * @returns {number} Un nombre dans [min, max[.
   */
  static aleatoire(min, max) {
    return Math.random() * (max - min) + min;
  }

  /**
   * Limite une valeur entre un minimum et un maximum.
   * @param {number} valeur - Valeur à limiter.
   * @param {number} min - Minimum.
   * @param {number} max - Maximum.
   * @returns {number} La valeur bornée.
   */
  static borner(valeur, min, max) {
    return Math.max(min, Math.min(max, valeur));
  }
}

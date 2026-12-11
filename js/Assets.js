/**
 * Chargeur d'images : charge toutes les images de CONFIG.ASSETS avant le début du jeu.
 * Dans la version « fichier unique », les images sont intégrées au HTML (variable ASSETS_INTEGRES).
 */
class AssetLoader {
  /**
   * Charge toutes les images déclarées dans CONFIG.ASSETS.
   * @returns {Promise<void>} Se termine quand toutes les images sont prêtes (échoue si une image est introuvable).
   */
  static charger() {
    const chargements = Object.keys(CONFIG.ASSETS).map((nom) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => { AssetLoader.images[nom] = image; resolve(); };
      image.onerror = () => reject(new Error(I18n.t("erreur.image", { chemin: CONFIG.ASSETS[nom] })));
      image.src = (typeof ASSETS_INTEGRES !== "undefined") ? ASSETS_INTEGRES[nom] : CONFIG.ASSETS[nom];
    }));
    return Promise.all(chargements);
  }

  /**
   * Donne une image chargée. @param {string} nom - Clé dans CONFIG.ASSETS. @returns {HTMLImageElement} L'image.
   */
  static obtenir(nom) {
    return AssetLoader.images[nom];
  }
}

AssetLoader.images = {};

/**
 * Une feuille de sprites : une image découpée en cases carrées (colonne, ligne).
 */
class SpriteSheet {
  /**
   * @param {HTMLImageElement} image - L'image complète. @param {number} tailleCase - Côté d'une case (px).
   */
  constructor(image, tailleCase) {
    this.image = image;
    this.tailleCase = tailleCase;
  }

  /**
   * Dessine une case de la feuille (agrandie, sans lissage).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {number} colonne - Colonne de la case. @param {number} ligne - Ligne de la case.
   * @param {number} x - X du coin haut-gauche à l'écran. @param {number} y - Y du coin haut-gauche. @param {number} echelle - Agrandissement.
   * @returns {void}
   */
  dessiner(ctx, colonne, ligne, x, y, echelle) {
    const t = this.tailleCase;
    ctx.drawImage(this.image, colonne * t, ligne * t, t, t, Math.round(x), Math.round(y), t * echelle, t * echelle);
  }
}

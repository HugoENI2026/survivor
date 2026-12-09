/**
 * Un élément de décor (arbre, rocher, ruine ou buisson) découpé dans l'image assets/decors/decors.png.
 * Les décors n'ont pas de collision : ils sont dessinés sous les personnages.
 */
class Decor {
  /**
   * @param {number} x - X du pied du décor. @param {number} y - Y du pied du décor.
   * @param {string} categorie - "arbres", "rochers", "ruines" ou "buissons".
   * @param {number[]} case_ - Case du sprite dans l'atlas : [x, y, largeur, hauteur].
   */
  constructor(x, y, categorie, case_) {
    this.x = x;
    this.y = y;
    this.categorie = categorie;
    [this.sourceX, this.sourceY, this.largeur, this.hauteur] = case_;
    // Les petits sprites sont agrandis x2 (pixels nets) ; les grands (ruines, gros arbres) restent à leur taille
    this.echelle = Math.max(this.largeur, this.hauteur) <= 70 ? 2 : 1;
  }

  /**
   * Choisit au hasard une catégorie (selon Decor.POIDS) puis un sprite de cette catégorie.
   * @param {number} x - X du pied du décor. @param {number} y - Y du pied du décor. @returns {Decor} Le nouveau décor.
   */
  static creerAleatoire(x, y) {
    const categories = Object.keys(Decor.POIDS);
    let tirage = Math.random() * categories.reduce((somme, c) => somme + Decor.POIDS[c], 0);
    let categorie = categories[categories.length - 1];
    for (const c of categories) {
      tirage -= Decor.POIDS[c];
      if (tirage <= 0) { categorie = c; break; }
    }
    const cases = ATLAS_DECORS[categorie];
    return new Decor(x, y, categorie, cases[Math.floor(Math.random() * cases.length)]);
  }

  /**
   * Indique si le décor est (au moins en partie) dans la zone visible.
   * @param {Camera} camera - La caméra. @returns {boolean} true si le décor doit être dessiné.
   */
  estVisible(camera) {
    const taille = Math.max(this.largeur, this.hauteur) * this.echelle;
    return camera.estVisible(this.x, this.y - (this.hauteur * this.echelle) / 2, taille);
  }

  /**
   * Dessine le décor : le bas du sprite (ombre comprise) est posé sur la position du décor.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    const largeur = this.largeur * this.echelle, hauteur = this.hauteur * this.echelle;
    ctx.drawImage(AssetLoader.obtenir("decors"), this.sourceX, this.sourceY, this.largeur, this.hauteur,
      Math.round(this.x - largeur / 2), Math.round(this.y - hauteur * 0.85), largeur, hauteur);
  }
}

// Part de chaque catégorie dans le décor de la carte (en pourcentage relatif)
Decor.POIDS = { arbres: 40, buissons: 30, rochers: 20, ruines: 10 };

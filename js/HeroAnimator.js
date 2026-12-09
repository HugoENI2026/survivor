/**
 * Gère les animations du héros (images importées) : choix de l'animation, de la direction et de la case à afficher.
 * États : "idle", "course", "attaque", "attaqueCourse", "blesse", "mort".
 */
class HeroAnimator {
  /** Prépare une feuille de sprites par animation (les images doivent déjà être chargées). */
  constructor() {
    this.feuilles = {};
    for (const [nom, definition] of Object.entries(CONFIG.HERO.ANIMATIONS)) {
      this.feuilles[nom] = new SpriteSheet(AssetLoader.obtenir(definition.asset), CONFIG.HERO.TAILLE_FRAME);
    }
    this.etat = "idle";
    this.direction = 0;     // 0 = bas, 1 = gauche, 2 = droite, 3 = haut
    this.temps = 0;         // temps écoulé depuis le début de l'animation (s)
  }

  /**
   * Passe à une animation. Elle redémarre depuis le début, sauf entre « attaque » et « attaqueCourse » (le coup continue).
   * @param {string} etat - Nom de l'animation. @returns {void}
   */
  jouer(etat) {
    if (etat === this.etat) return;
    const memeCoup = etat.startsWith("attaque") && this.etat.startsWith("attaque");
    this.etat = etat;
    if (!memeCoup) this.temps = 0;
  }

  /** Relance l'animation en cours depuis la première image. @returns {void} */
  redemarrer() {
    this.temps = 0;
  }

  /** @returns {number} Nombre d'images de l'animation actuelle dans la direction actuelle. */
  nombreFrames() {
    const frames = CONFIG.HERO.ANIMATIONS[this.etat].frames;
    return Array.isArray(frames) ? frames[this.direction] : frames;
  }

  /** @returns {number} Numéro de la case à afficher (boucle, ou reste sur la dernière image). */
  indexFrame() {
    const definition = CONFIG.HERO.ANIMATIONS[this.etat];
    const index = Math.floor(this.temps * definition.fps);
    return definition.boucle ? index % this.nombreFrames() : Math.min(index, this.nombreFrames() - 1);
  }

  /**
   * Fait avancer l'animation. @param {number} dt - Temps écoulé (s). @param {number} direction - Direction du héros (0 à 3). @returns {void}
   */
  mettreAJour(dt, direction) {
    this.temps += dt;
    this.direction = direction;
  }

  /**
   * Dessine le héros centré sur une position (l'ombre fait partie de l'image).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {number} x - X du héros. @param {number} y - Y du héros.
   * @param {number} alpha - Opacité (1 = opaque). @returns {void}
   */
  dessiner(ctx, x, y, alpha = 1) {
    const echelle = CONFIG.HERO.ECHELLE;
    ctx.globalAlpha = alpha;
    this.feuilles[this.etat].dessiner(ctx, this.indexFrame(), this.direction,
      x - CONFIG.HERO.ANCRAGE_X * echelle, y - CONFIG.HERO.ANCRAGE_Y * echelle, echelle);
    ctx.globalAlpha = 1;
  }
}

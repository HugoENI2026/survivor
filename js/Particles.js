/**
 * Une particule : petit carré coloré qui s'éloigne et s'estompe (étincelles, débris).
 */
class Particle {
  /**
   * @param {number} x - X. @param {number} y - Y. @param {number} vx - Vitesse X. @param {number} vy - Vitesse Y.
   * @param {number} vie - Durée de vie (s). @param {string} couleur - Couleur. @param {number} taille - Côté du carré (px).
   */
  constructor(x, y, vx, vy, vie, couleur, taille) {
    this.x = x; this.y = y; this.vx = vx; this.vy = vy;
    this.vie = vie; this.vieMax = vie; this.couleur = couleur; this.taille = taille;
  }

  /** Déplace la particule et la fait vieillir. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vie -= dt;
  }

  /** Dessine la particule (de plus en plus transparente). @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    ctx.globalAlpha = Math.max(0, this.vie / this.vieMax);
    ctx.fillStyle = this.couleur;
    ctx.fillRect(Math.round(this.x), Math.round(this.y), this.taille, this.taille);
    ctx.globalAlpha = 1;
  }
}

/**
 * Système de particules : crée, met à jour et dessine toutes les particules.
 */
class ParticleSystem {
  /** Crée un système vide. */
  constructor() {
    this.particules = [];
  }

  /**
   * Émet une gerbe de particules dans toutes les directions.
   * @param {number} x - X. @param {number} y - Y. @param {string[]} couleurs - Couleurs possibles.
   * @param {number} nombre - Nombre de particules. @param {number} vitesse - Vitesse maximale (px/s). @param {number} taille - Taille (px).
   * @returns {void}
   */
  emettre(x, y, couleurs, nombre, vitesse, taille) {
    for (let i = 0; i < nombre; i++) {
      const angle = MathUtils.aleatoire(0, Math.PI * 2);
      const v = MathUtils.aleatoire(0.3, 1) * vitesse;
      const couleur = couleurs[Math.floor(Math.random() * couleurs.length)];
      this.particules.push(new Particle(x, y, Math.cos(angle) * v, Math.sin(angle) * v, MathUtils.aleatoire(0.25, 0.55), couleur, taille));
    }
    if (this.particules.length > 400) this.particules.splice(0, this.particules.length - 400);
  }

  /** Met à jour toutes les particules et retire les mortes. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.particules.forEach((p) => p.mettreAJour(dt));
    this.particules = this.particules.filter((p) => p.vie > 0);
  }

  /** Dessine toutes les particules. @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void} */
  dessiner(ctx) {
    this.particules.forEach((p) => p.dessiner(ctx));
  }
}

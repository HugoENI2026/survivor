/**
 * Un ennemi qui poursuit le joueur. Apparence et force dépendent de son type et de son palier (voir CONFIG.ENNEMIS).
 */
class Enemy extends Entity {
  /**
   * @param {number} x - X de départ. @param {number} y - Y de départ.
   * @param {string} type - Type d'ennemi, ex. "basique", "tank2", "rapide3".
   * @param {number} multiplicateurPv - Facteur de PV (croît avec le temps). @param {number} multiplicateurVitesse - Facteur de vitesse.
   */
  constructor(x, y, type, multiplicateurPv, multiplicateurVitesse) {
    const donnees = CONFIG.ENNEMIS[type];
    super(x, y, donnees.rayon);
    this.type = type;
    this.palier = donnees.palier;
    this.pvMax = Math.round(donnees.pv * multiplicateurPv);
    this.pv = this.pvMax;
    this.vitesse = donnees.vitesse * multiplicateurVitesse;
    this.degatsContact = donnees.degats;
    this.valeurXp = donnees.xp;
    this.delaiTouche = 0;      // évite qu'une arme à contact le touche à chaque image
    this.flash = 0;            // éclair blanc quand l'ennemi est touché
    this.tempsEnFeu = 0;       // temps restant pendant lequel l'ennemi brûle (s)
    this.temps = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.versGauche = false;
  }

  /**
   * Avance vers le joueur ("sinueux" : en zigzag) et fait avancer les minuteurs.
   * @param {number} dt - Temps écoulé (s). @param {Player} joueur - La cible. @param {Game} jeu - Le jeu (utilisé par le boss). @returns {void}
   */
  mettreAJour(dt, joueur, jeu) {
    this.temps += dt;
    this.delaiTouche = Math.max(0, this.delaiTouche - dt);
    this.flash = Math.max(0, this.flash - dt);
    this.tempsEnFeu = Math.max(0, this.tempsEnFeu - dt);
    const dir = MathUtils.direction(this.x, this.y, joueur.x, joueur.y);
    let vx = dir.x, vy = dir.y;
    if (this.type.startsWith("sinueux")) {
      const ondulation = Math.sin(this.temps * 4 + this.phase) * 1.1;
      vx += -dir.y * ondulation;
      vy += dir.x * ondulation;
    }
    this.x += vx * this.vitesse * dt;
    this.y += vy * this.vitesse * dt;
    this.versGauche = joueur.x < this.x;
  }

  /** @returns {boolean} true si une arme à contact continu peut de nouveau toucher cet ennemi. */
  peutEtreTouche() {
    return this.delaiTouche <= 0;
  }

  /** Bloque les touches des armes à contact un court instant. @param {number} delai - Durée (s). @returns {void} */
  marquerTouche(delai) {
    this.delaiTouche = delai;
  }

  /**
   * Enflamme l'ennemi : la durée est prolongée (jamais raccourcie) s'il brûle déjà.
   * @param {number} duree - Durée de la brûlure (s). @returns {void}
   */
  enflammer(duree) {
    this.tempsEnFeu = Math.max(this.tempsEnFeu, duree);
  }

  /** Retire des PV. @param {number} montant - Dégâts. @returns {boolean} true si l'ennemi vient de mourir. */
  prendreDegats(montant) {
    this.pv -= montant;
    this.flash = 0.1;
    if (this.pv <= 0) this.vivant = false;
    return !this.vivant;
  }

  /**
   * Dessine l'ennemi (animé, éclair blanc quand il est touché) et une barre de vie pour les ennemis solides blessés.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    SpriteLibrary.dessiner(ctx, this.type, this.x, this.y, { miroir: this.versGauche, temps: this.temps + this.phase, flash: this.flash > 0 });
    if (this.tempsEnFeu > 0) {      // flammes qui lèchent l'ennemi enflammé
      for (let i = 0; i < 3; i++) {
        FirePatch.dessinerFlamme(ctx, this.x + (i - 1) * this.rayon * 0.55, this.y + this.rayon * 0.3, this.rayon * 0.55,
          this.rayon * (1.1 + 0.3 * Math.sin(this.temps * 12 + i * 2)), this.temps * 9, i * 1.7);
      }
    }
    if (this.pvMax >= 60 && this.pv < this.pvMax && this.type !== "boss") {
      const largeur = this.rayon * 2, x = this.x - this.rayon, y = this.y - this.rayon - 14;
      ctx.fillStyle = "#000"; ctx.fillRect(x - 1, y - 1, largeur + 2, 6);
      ctx.fillStyle = "#e53935"; ctx.fillRect(x, y, largeur * Math.max(0, this.pv / this.pvMax), 4);
    }
  }
}

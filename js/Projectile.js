/**
 * Un projectile du joueur (lame de vent) : avance droit, peut traverser, ricocher sur d'autres ennemis ou rebondir sur les murs
 * (selon les bonus de coffre), et disparaît après un certain temps.
 */
class Projectile extends Entity {
  /**
   * @param {number} x - X de départ. @param {number} y - Y de départ. @param {number} angle - Direction (radians).
   * @param {number} degats - Dégâts à l'impact. @param {number} perforation - Ennemis traversables en plus du premier.
   */
  constructor(x, y, angle, degats, perforation = 0) {
    super(x, y, CONFIG.PROJECTILE.RAYON);
    this.degats = degats;
    this.perforation = perforation;
    this.ricochets = 0;                 // ricochets restants sur d'autres ennemis
    this.rebondsMurs = 0;               // rebonds restants sur les murs
    this.apparence = "lame";            // "lame" (lame de vent) ou "fleche" (arbalète)
    this.ennemisTouches = new Set();    // un projectile ne blesse chaque ennemi qu'une fois
    this.dureeVie = CONFIG.PROJECTILE.DUREE_VIE;
    this.orienter(angle);
  }

  /** Oriente le projectile dans une direction (vitesse standard). @param {number} angle - Direction (radians). @returns {void} */
  orienter(angle) {
    this.angle = angle;
    this.vx = Math.cos(angle) * CONFIG.PROJECTILE.VITESSE;
    this.vy = Math.sin(angle) * CONFIG.PROJECTILE.VITESSE;
  }

  /** Déplace le projectile et le désactive en fin de vie. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.dureeVie -= dt;
    if (this.dureeVie <= 0) this.vivant = false;
  }

  /** @param {Enemy} ennemi - Ennemi testé. @returns {boolean} true si ce projectile ne l'a pas encore touché. */
  peutToucher(ennemi) {
    return !this.ennemisTouches.has(ennemi);
  }

  /**
   * Enregistre un impact et décide de la suite : traverser, ricocher ou disparaître.
   * @param {Enemy} ennemi - Ennemi touché. @returns {string} "perfore", "ricochet" (traité par le jeu) ou "detruit".
   */
  enregistrerImpact(ennemi) {
    this.ennemisTouches.add(ennemi);
    if (this.perforation > 0) { this.perforation--; return "perfore"; }
    if (this.ricochets > 0) return "ricochet";
    this.vivant = false;
    return "detruit";
  }

  /**
   * Trace un croissant de lune tourné vers l'avant (la forme d'une lame de vent), pointes vers l'arrière.
   * @param {CanvasRenderingContext2D} ctx - Contexte (repère centré sur le projectile, orienté dans sa direction).
   * @param {number} taille - Rayon de l'arc extérieur (px). @param {number} epaisseur - Épaisseur du croissant en son milieu (px). @returns {void}
   */
  tracerCroissant(ctx, taille, epaisseur) {
    const demiAngle = 1.0;
    const xPointe = taille * Math.cos(demiAngle), yPointe = taille * Math.sin(demiAngle);
    const avant = taille - epaisseur;                                  // avancée du bord intérieur
    const centre = (taille * taille - avant * avant) / (2 * (xPointe - avant));
    const rayonInterieur = avant - centre;
    const angleInterieur = Math.atan2(yPointe, xPointe - centre);
    ctx.beginPath();
    ctx.arc(0, 0, taille, -demiAngle, demiAngle);                      // bord extérieur
    ctx.arc(centre, 0, rayonInterieur, angleInterieur, -angleInterieur, true);   // bord intérieur (creux)
    ctx.closePath();
  }

  /**
   * Dessine la lame de vent : croissant bleu clair au cœur blanc, avec des traînées de vent derrière.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    if (this.apparence === "fleche") { this.dessinerFleche(ctx); return; }
    ctx.save();
    ctx.translate(Math.round(this.x), Math.round(this.y));
    ctx.rotate(this.angle);
    const souffle = 0.6 + 0.4 * Math.sin(this.dureeVie * 40);            // les traînées « respirent »
    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(200,245,255,0.45)";
    for (const y of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.lineTo(-30 - 14 * souffle, y);
      ctx.stroke();
    }
    this.tracerCroissant(ctx, 30, 10);
    ctx.fillStyle = "rgba(120,215,255,0.6)"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(190,240,255,0.95)"; ctx.stroke();
    this.tracerCroissant(ctx, 27, 4);
    ctx.fillStyle = "rgba(255,255,255,0.95)"; ctx.fill();
    ctx.restore();
  }
  /**
   * Dessine une flèche (sprite pixel art aux couleurs de l'épée du héros, tourné dans la direction du tir).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessinerFleche(ctx) {
    SpriteLibrary.dessinerAvecRotation(ctx, "fleche", this.x, this.y, this.angle);
  }
}

/**
 * La carte du monde : limites, sol d'herbe (texture lisse, sans pixels apparents) et décors importés
 * (arbres, rochers, ruines, buissons).
 */
class GameMap {
  /**
   * @param {number} largeur - Largeur du monde. @param {number} hauteur - Hauteur du monde.
   */
  constructor(largeur, hauteur) {
    this.largeur = largeur;
    this.hauteur = hauteur;
    this.motifSol = null;                 // motif du sol, créé au premier affichage
    this.decors = this.genererDecors(220);
  }

  /**
   * Place des décors au hasard, hors de la zone de départ du joueur, triés du haut vers le bas (ceux du bas passent devant).
   * @param {number} nombre - Nombre de décors. @returns {Decor[]} Les décors.
   */
  genererDecors(nombre) {
    const decors = [];
    while (decors.length < nombre) {
      const x = MathUtils.aleatoire(60, this.largeur - 60);
      const y = MathUtils.aleatoire(60, this.hauteur - 20);
      if (MathUtils.distance(x, y, this.largeur / 2, this.hauteur / 2) < 260) continue;   // départ dégagé
      decors.push(Decor.creerAleatoire(x, y));
    }
    return decors.sort((a, b) => a.y - b.y);
  }

  /** Garde une entité dans la carte. @param {Entity} entite - L'entité à limiter. @returns {void} */
  limiter(entite) {
    entite.x = MathUtils.borner(entite.x, entite.rayon, this.largeur - entite.rayon);
    entite.y = MathUtils.borner(entite.y, entite.rayon, this.hauteur - entite.rayon);
  }

  /** Retourne un point aléatoire. @param {number} marge - Distance minimale aux bords. @returns {{x:number,y:number}} Le point. */
  pointAleatoire(marge = 40) {
    return { x: MathUtils.aleatoire(marge, this.largeur - marge), y: MathUtils.aleatoire(marge, this.hauteur - marge) };
  }

  /**
   * Fabrique un générateur de nombres pseudo-aléatoires reproductible (même graine = même herbe à chaque partie).
   * @param {number} graine - Valeur de départ. @returns {Function} Fonction qui renvoie un nombre dans [0, 1[ à chaque appel.
   */
  static generateurAleatoire(graine) {
    let etat = graine;
    return () => {
      etat = (etat + 0x6D2B79F5) | 0;
      let t = Math.imul(etat ^ (etat >>> 15), 1 | etat);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Crée la texture d'herbe (tuile de 256x256 qui se raccorde sans coupure) : fond vert, grandes taches douces
   * plus claires ou plus sombres, puis des milliers de petits brins d'herbe.
   * @returns {HTMLCanvasElement} La tuile.
   */
  creerTuileSol() {
    const taille = 256;
    const alea = GameMap.generateurAleatoire(2024);
    const tuile = document.createElement("canvas");
    tuile.width = tuile.height = taille;
    const ctx = tuile.getContext("2d");
    ctx.fillStyle = "#4a8a3a";
    ctx.fillRect(0, 0, taille, taille);
    const decalages = [-taille, 0, taille];
    // Taches douces (dessinées aussi de l'autre côté du bord pour que la tuile se raccorde)
    for (let i = 0; i < 70; i++) {
      const x = alea() * taille, y = alea() * taille, rayon = 25 + alea() * 55;
      const couleur = alea() < 0.5 ? "120,185,80" : "25,85,40";
      for (const dx of decalages) {
        for (const dy of decalages) {
          const degrade = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rayon);
          degrade.addColorStop(0, `rgba(${couleur},0.16)`);
          degrade.addColorStop(1, `rgba(${couleur},0)`);
          ctx.fillStyle = degrade;
          ctx.fillRect(x + dx - rayon, y + dy - rayon, rayon * 2, rayon * 2);
        }
      }
    }
    // Brins d'herbe
    const couleursBrins = ["#3a7a30", "#5fa044", "#6bb04c", "#2f6a29", "#7cbc58"];
    ctx.lineCap = "round";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 1500; i++) {
      const x = alea() * taille, y = alea() * taille;
      const longueur = 4 + alea() * 6, angle = -Math.PI / 2 + (alea() - 0.5) * 0.9;
      ctx.strokeStyle = couleursBrins[Math.floor(alea() * couleursBrins.length)];
      for (const dx of decalages) {
        for (const dy of decalages) {
          const x0 = x + dx, y0 = y + dy;
          if (x0 < -12 || x0 > taille + 12 || y0 < -12 || y0 > taille + 12) continue;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + Math.cos(angle) * longueur, y0 + Math.sin(angle) * longueur);
          ctx.stroke();
        }
      }
    }
    return tuile;
  }

  /**
   * Dessine l'herbe, les décors visibles et le mur de pierre qui borde la carte.
   * @param {CanvasRenderingContext2D} ctx - Contexte (déjà décalé par la caméra). @param {Camera} camera - Caméra.
   * @param {number} temps - Temps global (s), non utilisé pour l'instant. @returns {void}
   */
  dessiner(ctx, camera, temps = 0) {
    if (!this.motifSol) this.motifSol = ctx.createPattern(this.creerTuileSol(), "repeat");
    ctx.imageSmoothingEnabled = true;     // l'herbe est une texture lisse (les sprites, eux, restent nets)
    ctx.fillStyle = this.motifSol;
    ctx.fillRect(camera.x - 2, camera.y - 2, camera.largeur + 4, camera.hauteur + 4);
    ctx.imageSmoothingEnabled = false;
    for (const decor of this.decors) {
      if (decor.estVisible(camera)) decor.dessiner(ctx);
    }
    ctx.lineWidth = 16; ctx.strokeStyle = "#4e342e"; ctx.strokeRect(-8, -8, this.largeur + 16, this.hauteur + 16);
    ctx.lineWidth = 6;  ctx.strokeStyle = "#8d6e63"; ctx.strokeRect(-2, -2, this.largeur + 4, this.hauteur + 4);
  }
}

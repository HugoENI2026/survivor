/**
 * Fouet : à chaque coup, le héros balaie devant lui (et derrière lui dès le niveau 3) avec un grand arc de lame.
 * L'animation reprend l'effet de coup d'épée des images du personnage (arc blanc-bleuté), agrandi autour du héros ;
 * les dégâts partent au moment où l'arc apparaît.
 */
class WhipWeapon extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("fouet");
    this.minuteur = 0.3;
    this.coups = [];      // coups en cours : {direction, temps, applique}
    this.feuille = new SpriteSheet(AssetLoader.obtenir("coupEpee"), CONFIG.HERO.TAILLE_FRAME);   // arcs extraits des images du héros
  }

  /** @returns {number} Délai entre deux coups (s). */
  calculerDelai(niveau = this.niveau) { return Math.max(0.6, 1.3 - 0.1 * (niveau - 1)); }

  /** @returns {number} Portée du coup (px). */
  calculerPortee(niveau = this.niveau) { return 90 + 12 * niveau; }

  /** @returns {number} Agrandissement de l'arc (entier, pour garder des pixels nets) : plus la portée est grande, plus l'arc est grand. */
  calculerEchelleEffet() {
    return MathUtils.borner(Math.round(this.calculerPortee() / WhipWeapon.PORTEE_IMAGE), 3, 6);
  }

  /**
   * Frappe les ennemis situés dans un demi-cône dans la direction donnée.
   * @param {Game} jeu - Le jeu. @param {{x:number,y:number}} direction - Direction du coup (vecteur unitaire). @returns {void}
   */
  frapperDansDirection(jeu, direction) {
    const joueur = jeu.joueur;
    for (const ennemi of jeu.ennemis) {
      if (!ennemi.vivant) continue;
      const distance = joueur.distanceVers(ennemi);
      if (distance > this.calculerPortee() + ennemi.rayon) continue;
      const vers = MathUtils.direction(joueur.x, joueur.y, ennemi.x, ennemi.y);
      const alignement = vers.x * direction.x + vers.y * direction.y;   // 1 = pile devant
      if (alignement >= 0.5 || distance < 30) jeu.infligerDegats(ennemi, joueur.degats * 1.3);
    }
  }

  /**
   * Fait vivre les coups en cours (dégâts quand l'arc apparaît, retrait à la fin), puis déclenche un nouveau coup
   * quand le délai est écoulé : le héros joue son animation d'attaque et l'arc apparaît dans la même direction.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    for (const coup of this.coups) {
      coup.temps += dt;
      if (!coup.applique && coup.temps >= WhipWeapon.DELAI_IMPACT) {
        coup.applique = true;
        this.frapperDansDirection(jeu, coup.direction);
      }
    }
    this.coups = this.coups.filter((coup) => coup.temps < WhipWeapon.DUREE_COUP);
    this.minuteur -= dt;
    if (this.minuteur > 0) return;
    this.minuteur = this.calculerDelai();
    const direction = jeu.joueur.direction;
    jeu.joueur.declencherAttaque(Math.atan2(direction.y, direction.x));
    for (const d of this.directionsDeFrappe(direction, jeu.joueur.fouetDirections)) this.coups.push({ direction: d, temps: 0, applique: false });
  }

  /**
   * Dessine l'arc de chaque coup en cours : même image que dans l'animation d'attaque du héros, agrandie autour de lui.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessiner(ctx, joueur) {
    const echelle = this.calculerEchelleEffet();
    for (const coup of this.coups) {
      const image = Math.floor(coup.temps * WhipWeapon.FPS);
      if (image < WhipWeapon.PREMIERE_IMAGE || image > WhipWeapon.DERNIERE_IMAGE) continue;
      const ligne = Player.orientationDepuisVecteur(coup.direction.x, coup.direction.y);
      this.feuille.dessiner(ctx, image, ligne, joueur.x - CONFIG.HERO.ANCRAGE_X * echelle, joueur.y - CONFIG.HERO.ANCRAGE_Y * echelle, echelle);
    }
  }
  /**
   * Directions frappées à chaque coup : devant ; derrière (niveau 3 ou bonus de coffre) ; à gauche et à droite (bonus de coffre niveau 2).
   * @param {{x:number,y:number}} direction - Direction avant du héros (vecteur unitaire). @param {number} fouetDirections - Bonus de coffre du joueur (0, 1 ou 2).
   * @returns {{x:number,y:number}[]} Les directions des coups.
   */
  directionsDeFrappe(direction, fouetDirections) {
    const directions = [{ x: direction.x, y: direction.y }];
    if (this.niveau >= 3 || fouetDirections >= 1) directions.push({ x: -direction.x, y: -direction.y });
    if (fouetDirections >= 2) directions.push({ x: -direction.y, y: direction.x }, { x: direction.y, y: -direction.x });   // gauche et droite
    return directions;
  }

  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "delai", valeur: `${I18n.nombre(this.calculerDelai(niveau))} s` }, { cle: "portee", valeur: `${this.calculerPortee(niveau)} px` },
            { cle: "directions", valeur: niveau >= 3 ? 2 : 1 }];
  }
}

// Réglages de l'animation (les images 3 à 6 de l'animation d'attaque du héros contiennent l'arc, à 20 images par seconde)
WhipWeapon.FPS = 20;
WhipWeapon.PREMIERE_IMAGE = 3;
WhipWeapon.DERNIERE_IMAGE = 6;
WhipWeapon.DELAI_IMPACT = 3 / 20;      // les dégâts partent quand le premier arc apparaît
WhipWeapon.DUREE_COUP = 7 / 20;        // le coup se termine après la dernière image
WhipWeapon.PORTEE_IMAGE = 26;          // distance maximale (px d'origine) entre le héros et l'arc dans les images

/**
 * Le joueur (un épéiste animé avec des images importées) : déplacement, vie, XP, armes, compétences passives,
 * bonus de projectiles des coffres. Il est invulnérable un court instant après chaque coup reçu.
 */
class Player extends Entity {
  /**
   * @param {number} x - Position de départ X. @param {number} y - Position de départ Y.
   */
  constructor(x, y) {
    super(x, y, CONFIG.JOUEUR.RAYON);
    this.vitesse = CONFIG.JOUEUR.VITESSE;
    this.pvMax = CONFIG.JOUEUR.PV_MAX;
    this.pv = this.pvMax;
    this.degats = CONFIG.JOUEUR.DEGATS;
    this.rayonAimant = CONFIG.JOUEUR.RAYON_AIMANT;
    this.bonusXp = 1;
    this.volDeVie = 0;          // part des dégâts infligés rendue en PV (0,04 = 4 %)
    this.regeneration = 0;      // PV rendus par seconde
    this.armure = 0;            // dégâts retirés à chaque coup reçu
    this.chanceCritique = 0;    // probabilité (0 à 1) de doubler les dégâts
    this.perforationBonus = 0;  // bonus de coffre : ennemis traversés en plus
    this.ricochets = 0;         // bonus de coffre : ricochets sur d'autres ennemis
    this.rebondsMurs = 0;       // bonus de coffre : rebonds sur les murs
    this.fouetDirections = 0;   // bonus de coffre : coups de fouet supplémentaires (1 = derrière, 2 = derrière + gauche + droite)
    this.armes = [];
    this.passives = [];
    this.direction = { x: 1, y: 0 };   // dernière direction de déplacement (utile pour le fouet)
    this.orientation = 0;              // direction du sprite : 0 = bas, 1 = gauche, 2 = droite, 3 = haut
    this.enMouvement = false;
    this.invulnerabilite = 0;          // temps restant d'invulnérabilité après un coup (s)
    this.tempsBlesse = 0;              // temps restant de l'animation « coup reçu »
    this.tempsAttaque = 0;             // temps restant de l'animation d'attaque
    this.animator = new HeroAnimator();
    this.niveau = 1;
    this.xp = 0;
    this.xpPourNiveauSuivant = CONFIG.XP.SEUIL_NIVEAU_1;
  }

  /**
   * Convertit un vecteur en direction de sprite : le plus grand axe gagne (gauche/droite l'emporte sur haut/bas).
   * @param {number} vx - Composante X. @param {number} vy - Composante Y. @returns {number} 0 = bas, 1 = gauche, 2 = droite, 3 = haut.
   */
  static orientationDepuisVecteur(vx, vy) {
    if (Math.abs(vx) > Math.abs(vy)) return vx < 0 ? 1 : 2;
    return vy < 0 ? 3 : 0;
  }

  /**
   * Déplace le joueur (diagonales normalisées) dans la carte, applique la régénération et fait avancer les minuteurs.
   * @param {number} dt - Temps écoulé (s). @param {{x:number,y:number}} axe - Axe clavier. @param {GameMap} carte - La carte.
   * @returns {void}
   */
  mettreAJour(dt, axe, carte) {
    const longueur = Math.hypot(axe.x, axe.y);
    this.enMouvement = longueur > 0;
    if (longueur > 0) {
      this.direction = { x: axe.x / longueur, y: axe.y / longueur };
      if (this.tempsAttaque <= 0) this.orientation = Player.orientationDepuisVecteur(axe.x, axe.y);
      const puissance = Math.min(1, longueur);   // joystick tactile : vitesse proportionnelle à l'inclinaison
      this.x += this.direction.x * this.vitesse * puissance * dt;
      this.y += this.direction.y * this.vitesse * puissance * dt;
    }
    carte.limiter(this);
    this.soigner(this.regeneration * dt);
    this.invulnerabilite = Math.max(0, this.invulnerabilite - dt);
    this.tempsBlesse = Math.max(0, this.tempsBlesse - dt);
    this.tempsAttaque = Math.max(0, this.tempsAttaque - dt);
    this.mettreAJourAnimation(dt);
  }

  /** @returns {string} Nom de l'animation à jouer : mort > coup reçu > attaque > course > repos. */
  choisirAnimation() {
    if (!this.vivant) return "mort";
    if (this.tempsBlesse > 0) return "blesse";
    if (this.tempsAttaque > 0) return this.enMouvement ? "attaqueCourse" : "attaque";
    return this.enMouvement ? "course" : "idle";
  }

  /** Met à jour l'animation du héros. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJourAnimation(dt) {
    this.animator.jouer(this.choisirAnimation());
    this.animator.mettreAJour(dt, this.orientation);
  }

  /**
   * Fait jouer l'animation d'attaque (appelée par les armes quand elles frappent ou tirent).
   * @param {number} angle - Direction de l'attaque en radians (le héros se tourne vers elle) ; facultatif. @returns {void}
   */
  declencherAttaque(angle) {
    if (angle !== undefined) this.orientation = Player.orientationDepuisVecteur(Math.cos(angle), Math.sin(angle));
    this.tempsAttaque = CONFIG.HERO.DUREE_ATTAQUE;
    this.animator.redemarrer();
  }

  /** Lance l'animation de mort. @returns {void} */
  jouerMort() {
    this.animator.jouer("mort");
    this.animator.redemarrer();
  }

  /** Équipe une nouvelle arme. @param {Weapon} arme - L'arme à ajouter. @returns {void} */
  ajouterArme(arme) {
    this.armes.push(arme);
  }

  /** Cherche une arme équipée. @param {string} id - Identifiant. @returns {Weapon|undefined} L'arme ou undefined. */
  obtenirArme(id) {
    return this.armes.find((arme) => arme.id === id);
  }

  /** Ajoute une compétence passive. @param {PassiveSkill} passive - La compétence. @returns {void} */
  ajouterPassive(passive) {
    this.passives.push(passive);
  }

  /** Cherche une passive possédée. @param {string} id - Identifiant. @returns {PassiveSkill|undefined} La passive ou undefined. */
  obtenirPassive(id) {
    return this.passives.find((passive) => passive.id === id);
  }

  /**
   * Inflige des dégâts (réduits par l'armure, minimum 1) puis rend le joueur invulnérable un court instant.
   * @param {number} montant - Dégâts bruts. @returns {void}
   */
  prendreDegats(montant) {
    if (this.invulnerabilite > 0) return;
    this.pv -= Math.max(1, montant - this.armure);
    this.invulnerabilite = CONFIG.JOUEUR.INVULNERABILITE;
    this.tempsBlesse = CONFIG.HERO.DUREE_BLESSE;
    this.animator.redemarrer();
    if (this.pv <= 0) { this.pv = 0; this.vivant = false; }
  }

  /** Soigne le joueur sans dépasser ses PV max. @param {number} montant - PV rendus. @returns {void} */
  soigner(montant) {
    this.pv = Math.min(this.pvMax, this.pv + montant);
  }

  /**
   * Ajoute de l'XP (multipliée par le bonus) et gère les montées de niveau.
   * @param {number} quantite - XP de base. @returns {number} Nombre de niveaux gagnés.
   */
  gagnerXp(quantite) {
    this.xp += quantite * this.bonusXp;
    let niveauxGagnes = 0;
    while (this.xp >= this.xpPourNiveauSuivant) {
      this.xp -= this.xpPourNiveauSuivant;
      this.niveau++;
      this.xpPourNiveauSuivant = Math.ceil(this.xpPourNiveauSuivant * CONFIG.XP.FACTEUR);
      niveauxGagnes++;
    }
    return niveauxGagnes;
  }

  /**
   * Dessine le héros (animation importée) ; il clignote pendant l'invulnérabilité.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    const clignote = this.vivant && this.invulnerabilite > 0 && Math.floor(this.invulnerabilite * 20) % 2 === 0;
    this.animator.dessiner(ctx, this.x, this.y, clignote ? 0.45 : 1);
  }
}

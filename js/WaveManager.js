/**
 * Fait apparaître les ennemis hors écran. Plus le temps passe : apparitions plus rapides, plus nombreuses,
 * plus d'ennemis simultanés, ennemis plus résistants et de paliers supérieurs.
 */
class WaveManager {
  /** Initialise le chronomètre de partie et le minuteur d'apparition. */
  constructor() {
    this.tempsEcoule = 0;
    this.minuteurApparition = 1.5;
  }

  /** @returns {number} Délai entre deux apparitions (s), de plus en plus court. */
  calculerIntervalle() {
    const v = CONFIG.VAGUES;
    return Math.max(v.INTERVALLE_MIN, v.INTERVALLE_DEPART - this.tempsEcoule * v.REDUCTION_PAR_SECONDE);
  }

  /** @returns {number} Nombre d'ennemis créés à chaque apparition. */
  calculerNombreParApparition() {
    return 1 + Math.floor(this.tempsEcoule / CONFIG.VAGUES.SECONDES_PAR_ENNEMI_SUPP);
  }

  /** @returns {number} Nombre maximal d'ennemis présents en même temps (augmente avec le temps). */
  calculerMaxEnnemis() {
    return Math.floor(CONFIG.VAGUES.MAX_ENNEMIS_DEPART + this.tempsEcoule * CONFIG.VAGUES.MAX_ENNEMIS_PAR_SECONDE);
  }

  /**
   * Tire un type d'ennemi parmi ceux débloqués. Les paliers inférieurs deviennent plus rares quand un palier supérieur apparaît.
   * @returns {string} Nom du type (ex. "tank2").
   */
  choisirType() {
    const candidats = Object.entries(CONFIG.ENNEMIS).filter(([, d]) => d.tempsMin <= this.tempsEcoule);
    const palierMax = Math.max(...candidats.map(([, d]) => d.palier));
    const poids = candidats.map(([, d]) => d.poids * Math.pow(0.4, palierMax - d.palier));
    let tirage = Math.random() * poids.reduce((somme, p) => somme + p, 0);
    for (let i = 0; i < candidats.length; i++) {
      tirage -= poids[i];
      if (tirage <= 0) return candidats[i][0];
    }
    return "basique";
  }

  /**
   * Cherche un point d'apparition dans la carte, autour du joueur mais hors de l'écran.
   * @param {Player} joueur - Le joueur. @param {GameMap} carte - La carte. @param {Camera} camera - La caméra.
   * @returns {{x:number,y:number}|null} Le point, ou null si aucun n'a été trouvé.
   */
  choisirPointApparition(joueur, carte, camera) {
    for (let essai = 0; essai < 20; essai++) {
      const angle = MathUtils.aleatoire(0, Math.PI * 2);
      const rayonVisible = Math.hypot(camera.largeur, camera.hauteur) / 2;   // distance du centre au coin de l'écran
      const distance = rayonVisible + MathUtils.aleatoire(50, 220);
      const x = joueur.x + Math.cos(angle) * distance;
      const y = joueur.y + Math.sin(angle) * distance;
      const dansCarte = x > 0 && x < carte.largeur && y > 0 && y < carte.hauteur;
      if (dansCarte && !camera.estVisible(x, y, 60)) return { x, y };
    }
    return null;
  }

  /**
   * Crée un ennemi adapté à la difficulté actuelle.
   * @param {Player} joueur - Le joueur. @param {GameMap} carte - La carte. @param {Camera} camera - La caméra. @returns {Enemy|null} L'ennemi, ou null.
   */
  creerEnnemi(joueur, carte, camera) {
    const point = this.choisirPointApparition(joueur, carte, camera);
    if (!point) return null;
    const v = CONFIG.VAGUES;
    const multiplicateurPv = 1 + this.tempsEcoule / v.DIVISEUR_PV;
    const multiplicateurVitesse = Math.min(v.VITESSE_MAX, 1 + this.tempsEcoule / v.SECONDES_POUR_VITESSE);
    return new Enemy(point.x, point.y, this.choisirType(), multiplicateurPv, multiplicateurVitesse);
  }

  /**
   * Fait avancer le temps et crée les ennemis à faire apparaître.
   * @param {number} dt - Temps écoulé (s). @param {Player} joueur - Le joueur. @param {GameMap} carte - La carte. @param {Camera} camera - La caméra.
   * @returns {Enemy[]} Nouveaux ennemis.
   */
  mettreAJour(dt, joueur, carte, camera) {
    this.tempsEcoule += dt;
    this.minuteurApparition -= dt;
    const nouveaux = [];
    if (this.minuteurApparition <= 0) {
      this.minuteurApparition = this.calculerIntervalle();
      for (let i = 0; i < this.calculerNombreParApparition(); i++) {
        const ennemi = this.creerEnnemi(joueur, carte, camera);
        if (ennemi) nouveaux.push(ennemi);
      }
    }
    return nouveaux;
  }
}

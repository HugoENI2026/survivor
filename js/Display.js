/**
 * Adapte l'affichage à l'écran : le canvas remplit la fenêtre, avec une taille nette sur les écrans haute densité,
 * un zoom du monde et une échelle de l'interface adaptés (ordinateur, tablette, smartphone).
 */
class Display {
  /**
   * @param {HTMLCanvasElement} canvas - Le canvas du jeu.
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.tactile = Display.detecterTactile();
    if (this.tactile && document.body && document.body.classList) document.body.classList.add("tactile");
    this.recalculer();
  }

  /** @returns {boolean} true si l'appareil se commande au doigt (pointeur principal « grossier » : smartphone, tablette). */
  static detecterTactile() {
    return typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  }

  /**
   * Recalcule toutes les dimensions (à appeler au démarrage, au redimensionnement et à la rotation de l'écran).
   * @returns {void}
   */
  recalculer() {
    const w = window.innerWidth, h = window.innerHeight;
    this.largeurCss = w;
    this.hauteurCss = h;
    this.densite = Math.min(window.devicePixelRatio || 1, 2);         // pixels du canvas par pixel CSS (limité pour la fluidité)
    this.compact = this.tactile || Math.min(w, h) < 600;              // interface condensée
    const zoomCss = this.compact ? 0.9 : MathUtils.borner(h / 720, 0.85, 1.6);
    const hudCss = this.compact ? 1 : MathUtils.borner(h / 720, 1, 1.5);
    this.zoom = zoomCss * this.densite;                               // agrandissement du monde
    this.echelleHud = hudCss * this.densite;                          // agrandissement de l'interface
    this.largeur = Math.round(w * this.densite);
    this.hauteur = Math.round(h * this.densite);
    this.canvas.width = this.largeur;
    this.canvas.height = this.hauteur;
    this.lireMargesSecurite();
  }

  /** Lit les marges de sécurité de l'écran (encoche, coins arrondis) grâce à un élément invisible. @returns {void} */
  lireMargesSecurite() {
    this.margeGauche = 0;
    this.margeDroite = 0;
    const sonde = document.getElementById("sonde-marges");
    if (!sonde || typeof getComputedStyle !== "function") return;
    const style = getComputedStyle(sonde);
    this.margeGauche = parseFloat(style.paddingLeft) || 0;
    this.margeDroite = parseFloat(style.paddingRight) || 0;
  }

  /** @returns {number} Largeur du monde visible à l'écran (en unités du monde). */
  largeurMonde() {
    return this.largeur / this.zoom;
  }

  /** @returns {number} Hauteur du monde visible à l'écran (en unités du monde). */
  hauteurMonde() {
    return this.hauteur / this.zoom;
  }

  /** @returns {boolean} true si l'appareil tactile est tenu à la verticale (le jeu se joue en paysage). */
  enPortraitTactile() {
    return this.tactile && this.hauteurCss > this.largeurCss;
  }

  /** @returns {boolean} true si le navigateur permet le plein écran (API standard ou préfixée WebKit ; absente sur iPhone). */
  static pleinEcranDisponible() {
    const racine = document.documentElement;
    return !!(racine && (racine.requestFullscreen || racine.webkitRequestFullscreen));
  }

  /**
   * Active ou quitte le plein écran, puis tente de verrouiller le mode paysage (Android ; ignoré si impossible).
   * Sans effet si le plein écran n'est pas pris en charge (le bouton n'est alors pas proposé).
   * @returns {void}
   */
  static basculerPleinEcran() {
    const racine = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    const demander = racine.requestFullscreen || racine.webkitRequestFullscreen;
    if (!demander) return;
    const verrouiller = () => {
      if (typeof screen !== "undefined" && screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(() => {});
    };
    const resultat = demander.call(racine);
    if (resultat && resultat.then) resultat.then(verrouiller).catch(() => {}); else verrouiller();
  }

  /** @returns {string} Phrase d'aide sur les commandes, adaptée à l'appareil et à la langue. */
  static aideControles() {
    return I18n.t(Display.detecterTactile() ? "aide.tactile" : "aide.clavier");
  }
}

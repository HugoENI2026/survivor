/**
 * Écoute le clavier (ZQSD, WASD, flèches) et le toucher (joystick virtuel) et fournit l'axe de déplacement.
 */
class InputHandler {
  /**
   * @param {HTMLCanvasElement} canvas - Canvas sur lequel le joueur pose le doigt (facultatif : sans lui, clavier seul).
   */
  constructor(canvas) {
    this.touchesAppuyees = new Set();
    this.joystick = new VirtualJoystick();
    window.addEventListener("keydown", (e) => this.surAppui(e));
    window.addEventListener("keyup", (e) => this.touchesAppuyees.delete(e.key.toLowerCase()));
    if (canvas) this.brancherTactile(canvas);
  }

  /**
   * Branche les évènements du doigt (la souris est ignorée) sur le canvas.
   * @param {HTMLCanvasElement} canvas - Le canvas du jeu. @returns {void}
   */
  brancherTactile(canvas) {
    canvas.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      if (this.joystick.activer(e.pointerId, e.clientX, e.clientY) && canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    canvas.addEventListener("pointermove", (e) => this.joystick.deplacer(e.pointerId, e.clientX, e.clientY));
    canvas.addEventListener("pointerup", (e) => this.joystick.relacher(e.pointerId));
    canvas.addEventListener("pointercancel", (e) => this.joystick.relacher(e.pointerId));
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());   // pas de menu au toucher long
  }

  /**
   * Mémorise une touche appuyée (et bloque le défilement de la page avec les flèches).
   * @param {KeyboardEvent} evenement - L'évènement clavier. @returns {void}
   */
  surAppui(evenement) {
    if (evenement.key.startsWith("Arrow")) evenement.preventDefault();
    this.touchesAppuyees.add(evenement.key.toLowerCase());
  }

  /** @param {string[]} touches - Touches (minuscules) à tester. @returns {boolean} true si une touche est active. */
  estActive(touches) {
    return touches.some((t) => this.touchesAppuyees.has(t));
  }

  /**
   * Calcule l'axe de déplacement : le joystick tactile a priorité s'il est incliné, sinon le clavier.
   * @returns {{x: number, y: number}} Valeurs entre -1 et 1 sur chaque axe (longueur 1 au maximum avec le joystick).
   */
  obtenirAxe() {
    const doigt = this.joystick.obtenirAxe();
    if (doigt.x !== 0 || doigt.y !== 0) return doigt;
    const x = (this.estActive(["d", "arrowright"]) ? 1 : 0) - (this.estActive(["q", "a", "arrowleft"]) ? 1 : 0);
    const y = (this.estActive(["s", "arrowdown"]) ? 1 : 0) - (this.estActive(["z", "w", "arrowup"]) ? 1 : 0);
    return { x, y };
  }

  /** Oublie les touches du clavier appuyées (le joystick tactile reste actif si le doigt est toujours posé). @returns {void} */
  oublierTouches() {
    this.touchesAppuyees.clear();
  }

  /** Oublie toutes les touches et relâche le joystick (nouvelle partie, mort). @returns {void} */
  reinitialiser() {
    this.touchesAppuyees.clear();
    this.joystick.reinitialiser();
  }
}

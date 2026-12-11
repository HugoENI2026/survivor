/**
 * Gère les écrans HTML superposés au canvas : menu, boutique, choix d'amélioration / de coffre, pause, game over.
 * Tous les textes passent par I18n (français, anglais, arabe).
 */
class UIManager {
  /**
   * @param {HTMLElement} overlay - Élément HTML qui recouvre le canvas.
   */
  constructor(overlay) {
    this.overlay = overlay;
    this.surToucheNumerique = null;     // raccourci clavier 1/2/3 des écrans de choix (non affiché)
    window.addEventListener("keydown", (e) => this.gererToucheNumerique(e));
  }

  /** Affiche l'overlay avec ce HTML. @param {string} html - Contenu. @returns {void} */
  afficher(html) {
    this.overlay.innerHTML = html;
    this.overlay.classList.add("visible");
  }

  /** Masque l'overlay. @returns {void} */
  cacher() {
    this.overlay.classList.remove("visible");
    this.overlay.innerHTML = "";
    this.surToucheNumerique = null;
  }

  /**
   * Transmet les touches 1, 2, 3 au choix en cours (raccourci discret, sans indication à l'écran).
   * @param {KeyboardEvent} evenement - L'évènement clavier. @returns {void}
   */
  gererToucheNumerique(evenement) {
    if (!this.surToucheNumerique) return;
    const index = parseInt(evenement.key, 10) - 1;
    if (index >= 0) this.surToucheNumerique(index);
  }

  /** Branche un clic sur un bouton de l'overlay. @param {string} id - Id du bouton. @param {Function} action - Callback. @returns {void} */
  brancher(id, action) {
    document.getElementById(id).addEventListener("click", action);
  }

  /** @returns {string} HTML du sélecteur de langue (Français / English / العربية), la langue active est mise en évidence. */
  selecteurLangue() {
    const boutons = I18n.LANGUES.map((code) =>
      `<button class="bouton bouton-langue ${code === I18n.langue ? "actif" : ""}" data-langue="${code}">${I18n.NOMS[code]}</button>`).join("");
    return `<div class="langues" role="group" aria-label="${I18n.t("langue.titre")}">${boutons}</div>`;
  }

  /** Branche les boutons du sélecteur de langue. @param {Function} surLangue - Appelée avec le code de la langue choisie. @returns {void} */
  brancherSelecteurLangue(surLangue) {
    this.overlay.querySelectorAll(".bouton-langue").forEach((b) => b.addEventListener("click", () => surLangue(b.dataset.langue)));
  }

  /**
   * Écran d'accueil (avec choix de la langue).
   * @param {Object} sauvegarde - Progression. @param {Function} surJouer - Clic « Jouer ». @param {Function} surBoutique - Clic « Boutique ».
   * @param {Function} surLangue - Appelée avec le code de la langue choisie. @returns {void}
   */
  afficherMenu(sauvegarde, surJouer, surBoutique, surLangue) {
    const pleinEcran = Display.pleinEcranDisponible() ? `<button class="bouton" id="btn-plein-ecran">${I18n.t("bouton.pleinEcran")}</button>` : "";
    this.afficher(`
      <h1>⚔ SURVIVORS ⚔</h1>
      <p>${I18n.t("menu.accroche")}</p>
      <p>${Display.aideControles()}</p>
      ${this.selecteurLangue()}
      <p>🏆 ${I18n.t("menu.record")} : <strong>${sauvegarde.meilleurScore}</strong> &nbsp; 🪙 ${I18n.t("menu.pieces")} : <strong>${sauvegarde.pieces}</strong></p>
      <div class="cartes"><button class="bouton" id="btn-jouer">${I18n.t("bouton.jouer")}</button>
      <button class="bouton" id="btn-boutique">${I18n.t("bouton.boutique")}</button>${pleinEcran}</div>`);
    this.brancherSelecteurLangue(surLangue);
    this.brancher("btn-jouer", surJouer);
    this.brancher("btn-boutique", surBoutique);
    if (pleinEcran) this.brancher("btn-plein-ecran", () => Display.basculerPleinEcran());
  }

  /**
   * Écran de la boutique. @param {Object} donnees - Progression. @param {Object[]} articles - Articles à afficher (déjà traduits).
   * @param {Function} surAchat - Appelée avec l'id de l'article. @param {Function} surRetour - Clic « Retour ». @returns {void}
   */
  afficherBoutique(donnees, articles, surAchat, surRetour) {
    const cartes = articles.map((a) => `
      <div class="carte"><strong>${a.nom}</strong>${a.description}
        <div class="touche">${I18n.t("boutique.niveau", { n: a.niveau, max: a.niveauMax })}</div>
        ${a.maximum ? `<div class="touche">${I18n.t("boutique.max")}</div>`
          : `<button class="bouton bouton-achat" data-id="${a.id}" ${a.achetable ? "" : "disabled"}>🪙 ${a.cout}</button>`}
      </div>`).join("");
    this.afficher(`<h2>${I18n.t("boutique.titre")}</h2><p>${I18n.t("boutique.pieces")} : <strong>${donnees.pieces}</strong></p>
      <div class="cartes">${cartes}</div><button class="bouton" id="btn-retour">${I18n.t("bouton.retour")}</button>`);
    this.overlay.querySelectorAll(".bouton-achat").forEach((b) => b.addEventListener("click", () => surAchat(b.dataset.id)));
    this.brancher("btn-retour", surRetour);
  }

  /**
   * Écran de choix (montée de niveau ou coffre) : chaque carte montre le nom, une courte description
   * et les lignes de détail de l'effet concret.
   * @param {string} titre - Titre de l'écran. @param {string} invite - Phrase d'invitation. @param {Object[]} choix - Choix {nom, description, details}.
   * @param {Function} surChoix - Appelée avec le choix retenu. @returns {void}
   */
  afficherChoix(titre, invite, choix, surChoix) {
    const cartes = choix.map((c, i) => `
      <div class="carte" data-index="${i}"><strong>${c.nom}</strong>
        ${c.description ? `<span class="resume">${c.description}</span>` : ""}
        ${(c.details || []).map((ligne) => `<span class="detail">${ligne}</span>`).join("")}
      </div>`).join("");
    this.afficher(`<h2>${titre}</h2><p>${invite}</p><div class="cartes">${cartes}</div>`);
    const valider = (index) => { if (choix[index]) surChoix(choix[index]); };
    this.overlay.querySelectorAll(".carte").forEach((el) => el.addEventListener("click", () => valider(Number(el.dataset.index))));
    this.surToucheNumerique = valider;
  }

  /** Choix d'amélioration à la montée de niveau. @param {number} niveau - Nouveau niveau. @param {Object[]} choix - Choix proposés. @param {Function} surChoix - Callback. @returns {void} */
  afficherChoixAmelioration(niveau, choix, surChoix) {
    this.afficherChoix(I18n.t("niveau.titre", { n: niveau }), I18n.t("niveau.invite"), choix, surChoix);
  }

  /** Choix d'un bonus à l'ouverture d'un coffre. @param {Object[]} choix - Bonus proposés. @param {Function} surChoix - Callback. @returns {void} */
  afficherChoixCoffre(choix, surChoix) {
    this.afficherChoix(I18n.t("coffre.titre"), I18n.t("coffre.invite"), choix, surChoix);
  }

  /**
   * Écran de fin de partie. @param {Object} bilan - {titre, score, niveau, ennemisTues, duree, piecesGagnees}.
   * @param {Object} sauvegarde - Progression à jour. @param {boolean} nouveauRecord - Record battu ?
   * @param {Function} surRejouer - Clic « Rejouer ». @param {Function} surBoutique - Clic « Boutique ». @returns {void}
   */
  afficherGameOver(bilan, sauvegarde, nouveauRecord, surRejouer, surBoutique) {
    this.afficher(`
      <h2>${bilan.titre}</h2>
      ${nouveauRecord ? `<p><strong>${I18n.t("fin.record")}</strong></p>` : ""}
      <p>${I18n.t("fin.score", { score: bilan.score, record: sauvegarde.meilleurScore })}</p>
      <p>${I18n.t("fin.details", { niveau: bilan.niveau, ennemis: bilan.ennemisTues, duree: Math.floor(bilan.duree) })}</p>
      <p>${I18n.t("fin.pieces", { gain: bilan.piecesGagnees, total: sauvegarde.pieces })}</p>
      <div class="cartes"><button class="bouton" id="btn-rejouer">${I18n.t("bouton.rejouer")}</button>
      <button class="bouton" id="btn-boutique">${I18n.t("bouton.boutique")}</button></div>`);
    this.brancher("btn-rejouer", surRejouer);
    this.brancher("btn-boutique", surBoutique);
  }

  /**
   * Menu de pause (touche Échap ou bouton ⏸) : reprendre, plein écran, choix de la langue, abandonner (confirmation au second clic).
   * Si le plein écran n'est pas disponible (ex. iPhone), une explication remplace le bouton sur les appareils tactiles.
   * @param {Function} surReprendre - Clic « Reprendre ». @param {Function} surAbandonner - Confirmation de l'abandon.
   * @param {Function} surLangue - Appelée avec le code de la langue choisie. @returns {void}
   */
  afficherPause(surReprendre, surAbandonner, surLangue) {
    const disponible = Display.pleinEcranDisponible();
    const pleinEcran = disponible ? `<button class="bouton" id="btn-plein-ecran">${I18n.t("bouton.pleinEcran")}</button>` : "";
    const aidePlein = (!disponible && Display.detecterTactile()) ? `<p class="aide-petite">${I18n.t("pause.pleinEcranIndisponible")}</p>` : "";
    this.afficher(`
      <h2>${I18n.t("pause.titre")}</h2>
      <p>${I18n.t(Display.detecterTactile() ? "pause.aideTactile" : "pause.aideClavier")}</p>
      ${this.selecteurLangue()}
      <div class="cartes"><button class="bouton" id="btn-reprendre">${I18n.t("bouton.reprendre")}</button>${pleinEcran}
      <button class="bouton" id="btn-abandon">${I18n.t("bouton.abandonner")}</button></div>
      ${aidePlein}`);
    this.brancherSelecteurLangue(surLangue);
    this.brancher("btn-reprendre", surReprendre);
    if (disponible) this.brancher("btn-plein-ecran", () => Display.basculerPleinEcran());
    let confirme = false;
    this.brancher("btn-abandon", (evenement) => {
      if (!confirme) { confirme = true; evenement.target.textContent = I18n.t("bouton.confirmerAbandon"); return; }
      surAbandonner();
    });
  }
}

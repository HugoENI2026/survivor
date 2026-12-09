/**
 * Gère les écrans HTML superposés au canvas : menu, boutique, choix d'amélioration, game over.
 */
class UIManager {
  /**
   * @param {HTMLElement} overlay - Élément HTML qui recouvre le canvas.
   */
  constructor(overlay) {
    this.overlay = overlay;
    this.surToucheNumerique = null;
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
   * Transmet les touches 1/2/3 au choix d'amélioration en cours.
   * @param {KeyboardEvent} evenement - Évènement clavier. @returns {void}
   */
  gererToucheNumerique(evenement) {
    if (!this.surToucheNumerique) return;
    const index = parseInt(evenement.key, 10) - 1;
    if (index >= 0) this.surToucheNumerique(index);
  }

  /**
   * Branche un clic sur un bouton de l'overlay. @param {string} id - Id du bouton. @param {Function} action - Callback. @returns {void}
   */
  brancher(id, action) {
    document.getElementById(id).addEventListener("click", action);
  }

  /**
   * Écran d'accueil.
   * @param {Object} sauvegarde - Progression. @param {Function} surJouer - Clic « Jouer ». @param {Function} surBoutique - Clic « Boutique ». @returns {void}
   */
  afficherMenu(sauvegarde, surJouer, surBoutique) {
    this.afficher(`
      <h1>⚔ SURVIVORS ⚔</h1>
      <p>Survis aux hordes de la nuit !</p>
      <p>${Display.aideControles()}</p>
      <p>🏆 Record : <strong>${sauvegarde.meilleurScore}</strong> &nbsp; 🪙 Pièces : <strong>${sauvegarde.pieces}</strong></p>
      <div class="cartes"><button class="bouton" id="btn-jouer">Jouer</button>
      <button class="bouton" id="btn-boutique">🛒 Boutique</button>${Display.pleinEcranDisponible() ? '<button class="bouton" id="btn-plein-ecran">⛶ Plein écran</button>' : ""}</div>`);
    this.brancher("btn-jouer", surJouer);
    this.brancher("btn-boutique", surBoutique);
    if (Display.pleinEcranDisponible()) this.brancher("btn-plein-ecran", () => Display.basculerPleinEcran());
  }

  /**
   * Écran de la boutique. @param {Object} donnees - Progression. @param {Object[]} articles - Articles à afficher.
   * @param {Function} surAchat - Appelée avec l'id de l'article. @param {Function} surRetour - Clic « Retour ». @returns {void}
   */
  afficherBoutique(donnees, articles, surAchat, surRetour) {
    const cartes = articles.map((a) => `
      <div class="carte"><strong>${a.nom}</strong>${a.description}
        <div class="touche">Niveau ${a.niveau}/${a.niveauMax}</div>
        ${a.maximum ? '<div class="touche">MAX</div>'
          : `<button class="bouton bouton-achat" data-id="${a.id}" ${a.achetable ? "" : "disabled"}>🪙 ${a.cout}</button>`}
      </div>`).join("");
    this.afficher(`<h2>🛒 Boutique</h2><p>🪙 Pièces : <strong>${donnees.pieces}</strong></p>
      <div class="cartes">${cartes}</div><button class="bouton" id="btn-retour">Retour</button>`);
    this.overlay.querySelectorAll(".bouton-achat").forEach((b) => b.addEventListener("click", () => surAchat(b.dataset.id)));
    this.brancher("btn-retour", surRetour);
  }

  /**
   * Écran de choix d'amélioration. @param {number} niveau - Nouveau niveau. @param {Object[]} choix - Choix proposés.
   * @param {Function} surChoix - Appelée avec le choix retenu. @returns {void}
   */
  afficherChoixAmelioration(niveau, choix, surChoix) {
    const cartes = choix.map((c, i) => `
      <div class="carte" data-index="${i}"><strong>${c.nom}</strong>${c.description}<div class="touche aide-clavier">Touche ${i + 1}</div></div>`).join("");
    this.afficher(`<h2>⬆️ Niveau ${niveau} !</h2><p>Choisis une amélioration</p><div class="cartes">${cartes}</div>`);
    const valider = (index) => { if (choix[index]) surChoix(choix[index]); };
    this.overlay.querySelectorAll(".carte").forEach((el) => el.addEventListener("click", () => valider(Number(el.dataset.index))));
    this.surToucheNumerique = valider;
  }

  /**
   * Écran de fin de partie. @param {Object} bilan - {score, niveau, ennemisTues, duree, piecesGagnees}.
   * @param {Object} sauvegarde - Progression à jour. @param {boolean} nouveauRecord - Record battu ?
   * @param {Function} surRejouer - Clic « Rejouer ». @param {Function} surBoutique - Clic « Boutique ». @returns {void}
   */
  afficherGameOver(bilan, sauvegarde, nouveauRecord, surRejouer, surBoutique) {
    this.afficher(`
      <h2>${bilan.titre}</h2>
      ${nouveauRecord ? "<p>🎉 <strong>Nouveau record !</strong></p>" : ""}
      <p>Score : <strong>${bilan.score}</strong> — 🏆 Record : <strong>${sauvegarde.meilleurScore}</strong></p>
      <p>Niveau ${bilan.niveau} · ${bilan.ennemisTues} ennemis · ${Math.floor(bilan.duree)} s</p>
      <p>🪙 +${bilan.piecesGagnees} pièces (total : ${sauvegarde.pieces})</p>
      <button class="bouton" id="btn-rejouer">Rejouer</button>
      <button class="bouton" id="btn-boutique">🛒 Boutique</button>`);
    this.brancher("btn-rejouer", surRejouer);
    this.brancher("btn-boutique", surBoutique);
  }

  /**
   * Menu de pause (touche Échap) : reprendre ou abandonner (avec confirmation au second clic).
   * @param {Function} surReprendre - Clic « Reprendre ». @param {Function} surAbandonner - Confirmation de l'abandon. @returns {void}
   */
  afficherPause(surReprendre, surAbandonner) {
    this.afficher(`
      <h2>⏸ Pause</h2>
      <p>${Display.detecterTactile() ? "Touche « Reprendre » pour continuer" : "Appuie sur Échap pour reprendre"}</p>
      <div class="cartes"><button class="bouton" id="btn-reprendre">▶ Reprendre</button>
      <button class="bouton" id="btn-abandon">🏳 Abandonner</button></div>`);
    this.brancher("btn-reprendre", surReprendre);
    let confirme = false;
    this.brancher("btn-abandon", (evenement) => {
      if (!confirme) { confirme = true; evenement.target.textContent = "Sûr ? Clique encore"; return; }
      surAbandonner();
    });
  }
}

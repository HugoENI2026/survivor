/**
 * Point d'entrée : choisit la langue (sauvegardée ou celle du navigateur), charge les images, puis crée le jeu.
 */
window.addEventListener("load", () => {
  const canvas = document.getElementById("canvas-jeu");
  const overlay = document.getElementById("overlay");
  I18n.definir(new StorageManager(CONFIG.CLE_SAUVEGARDE).charger().langue || I18n.detecter());
  overlay.innerHTML = `<p>${I18n.t("chargement")}</p>`;
  overlay.classList.add("visible");
  AssetLoader.charger()
    .then(() => {
      overlay.classList.remove("visible");
      new Game(canvas, overlay).demarrer();
    })
    .catch((erreur) => {
      overlay.innerHTML = `<h2>${I18n.t("erreur.titre")}</h2><p>${erreur.message}</p><p>${I18n.t("erreur.aide")}</p>`;
    });
});

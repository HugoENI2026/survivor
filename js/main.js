/**
 * Point d'entrée : charge les images, puis crée le jeu une fois la page prête.
 */
window.addEventListener("load", () => {
  const canvas = document.getElementById("canvas-jeu");
  const overlay = document.getElementById("overlay");
  overlay.innerHTML = "<p>Chargement des images…</p>";
  overlay.classList.add("visible");
  AssetLoader.charger()
    .then(() => {
      overlay.classList.remove("visible");
      new Game(canvas, overlay).demarrer();
    })
    .catch((erreur) => {
      overlay.innerHTML = `<h2>Erreur</h2><p>${erreur.message}</p><p>Vérifie que le dossier assets/ est à côté de index.html.</p>`;
    });
});

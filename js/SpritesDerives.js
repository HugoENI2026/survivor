/**
 * Crée par dérivation les sprites des ennemis de palier 2 et 3 (autre teinte, plus grands) et du boss (un ogre géant).
 */
(() => {
  for (const [type, donnees] of Object.entries(CONFIG.ENNEMIS)) {
    if (donnees.palier > 1) SpriteLibrary.deriver(donnees.base, type, donnees.teinte, donnees.echelle);
  }
  SpriteLibrary.deriver("tank", "boss", 300, 5);
})();

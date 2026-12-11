/**
 * Sprites pixel art des ennemis, gemmes, coffre, potion, hache, épée et flèche (chaque entrée a 1 à 2 images d'animation).
 * Légende commune : k = contour sombre, autres lettres = couleurs définies dans la palette de chaque sprite.
 */
(() => {
  const V = (base, remplacements) => SpriteFactory.variante(base, remplacements);
  // Coffre en bois cerclé d'or (l'image 2 fait briller la serrure)
  const COFFRE = ["..kkkkkkkk..", ".kNNNNNNNNk.", "kNnnnnnnnnNk", "kyyyyyyyyyyk", "kNnnnyynnnNk", "kNnnnyynnnNk",
                  "kNnnnnnnnnNk", "kNNNNNNNNNNk", ".kkkkkkkkkk."];
  const GEMME_A = ["...a...", "..aca..", ".acbba.", "abbbbba", ".abbba.", "..aba..", "...a..."];
  const GEMME_B = ["...c...", "..aca..", ".abbba.", "abbcbba", ".abbba.", "..aba..", "...a..."];
  const SQUELETTE = ["....kkkk....", "...kwwwwk...", "...kwkkwk...", "...kwwwwk...", "....kWWk....", ".....kk.....",
                     "..kwwkkwwk..", "..kWkwwkWk..", "..kwwkkwwk..", "...kwk.kwk..", "...kwk.kwk..", "..kwwk.kwwk."];
  const FANTOME = ["....oooo....", "...obbbbo...", "..obbbbbbo..", "..obeebeeo..", "..obbbbbbo..", "..obbBBbbo..",
                   "..obbbbbbo..", "..oBbbbbBo..", "..obbbbbbo..", "..obobbobo..", "...o.oo.o..."];
  const OGRE = ["......kkkk......", ".....kGGGGk.....", "....kGGGGGGk....", "....kGeGGeGk....", "....kGGGGGGk....", "....kGwGGwGk....",
                ".....kGGGGk.....", "..kkkkggggkkkk..", ".kGGkggggggkGGk.", ".kGGkggggggkGGk.", ".kggkNNNNNNkggk.", "..kkkggggggkkk..",
                "....kggk..kggk..", "....kddk..kddk..", "...kkddk..kddkk.", "..kkkkk...kkkkk."];

  Object.assign(SpriteLibrary.DONNEES, {
    "basique": { echelle: 3, fps: 5,
      palette: { k: "#1a1a24", w: "#eceff1", W: "#b0bec5" },
      frames: [SQUELETTE, V(SQUELETTE, { 9: "..kwk...kwk.", 10: "..kwk...kwk.", 11: ".kwwk...kwwk" })] },
    "rapide": { echelle: 3, fps: 9,
      palette: { p: "#7b1fa2", r: "#ff1744" },
      frames: [["p...pp...p", "pp.pppp.pp", "pppprrpppp", ".pppppppp.", "..pp..pp..", "...p..p..."],
               ["..........", "...pppp...", "pppprrpppp", "pp.pppp.pp", "p...pp...p", ".........."]] },
    "sinueux": { echelle: 3, fps: 4,
      palette: { o: "#5c7fa8", b: "#e3f2fd", B: "#b3d4f5", e: "#0d47a1" },
      frames: [FANTOME, V(FANTOME, { 9: "..obbobbbo..", 10: "...oo.o.oo.." })] },
    "tank": { echelle: 3, fps: 3,
      palette: { k: "#1a1a24", G: "#7cb342", g: "#558b2f", e: "#ff5252", w: "#fff9c4", N: "#6d4c41", d: "#33691e" },
      frames: [OGRE, V(OGRE, { 12: ".....kggk.kggk..", 13: ".....kddk.kddk..", 14: "....kkddk.kddkk.", 15: "...kkkkk..kkkkk." })] },
    "gemmePetite": { echelle: 3, fps: 3, palette: { a: "#0d47a1", b: "#42a5f5", c: "#e3f2fd" }, frames: [GEMME_A, GEMME_B] },
    "gemmeGrosse": { echelle: 4, fps: 3, palette: { a: "#7b1fa2", b: "#e066ff", c: "#fce4ff" }, frames: [GEMME_A, GEMME_B] },
    "coffre": { echelle: 4, fps: 2, palette: { k: "#2a1a0e", n: "#8d6e63", N: "#6d4c41", y: "#ffca28", Y: "#fff59d" },
      frames: [COFFRE, V(COFFRE, { 3: "kyyyyYyyyyyk" })] },
    "hache": { echelle: 4, fps: 1, palette: { a: "#90a4ae", A: "#cfd8dc", h: "#6d4c41" },
      frames: [["..aaa...", ".aaAAa..", ".aAAAa..", "..aAaa..", "...h....", "...h....", "...h....", "...h...."]] },
    // Épée du héros, pointe vers la droite : contour #4a3f2d, lame crème #f2f3c7 / #d7d598 / #c3be8a, garde dorée #e1b26e, poignée brune
    "epee": { echelle: 3, fps: 1,
      palette: { i: "#4a3f2d", l: "#f2f3c7", o: "#d7d598", s: "#c3be8a", r: "#a9a079", g: "#e1b26e", G: "#f6ca74", h: "#552d24", j: "#795048" },
      frames: [["....gg.............", "....ggiiiiiiiiiii..", "GhjhgGllllllloossii", "....ggiiiiiiiiiii..", "....gg............."]] },
    // Flèche de l'arbalète (pointe vers la droite) : mêmes couleurs que l'épée du héros (contour, crème, or, brun)
    "fleche": { echelle: 3, fps: 1,
      palette: { i: "#4a3f2d", F: "#f2f3c7", g: "#e1b26e", G: "#f6ca74", j: "#795048", H: "#d7d598" },
      frames: [[".iFFi.......i..", "iFFFFiiiiiiiHi.", "gGjjjjjjjjjHHHi", "iFFFFiiiiiiiHi.", ".iFFi.......i.."]] },
    // Potion de soin : fiole rouge à bouchon de liège (le liquide brille sur la 2e image)
    "potion": { echelle: 3, fps: 3,
      palette: { i: "#3b2a2a", B: "#a9754f", w: "#e1eaf2", r: "#e53935", R: "#ff8a80" },
      frames: [["...iii...", "...iBi...", "...iwi...", "..iiwii..", ".iwrrrri.", ".iwrRrri.", ".irrrrri.", ".irrrrri.", ".irrrrri.", "..iirii..", "...iii..."],
               ["...iii...", "...iBi...", "...iwi...", "..iiwii..", ".iwrrrri.", ".iwrrRri.", ".irrrrri.", ".irrrrri.", ".irrrrri.", "..iirii..", "...iii..."]] }
  });
})();

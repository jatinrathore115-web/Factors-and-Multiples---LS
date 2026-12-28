/* Ice Cave Maths • asset paths (the single-file build replaces these with embedded data URIs). */
(function (ICM) {
  'use strict';
  ICM.assets = ICM.assets || {
    background: 'assets/background/cave.png',   // supplied cave scene (1052 × 591)
    title: 'assets/title/title.webp',           // supplied start-screen thumbnail (1672 × 941, re-encoded from the PNG)
    bird: 'assets/guide/bird.png'               // guide extracted from the PDF with its transparency
  };
})(window.ICM = window.ICM || {});

/* Maxi Cart 2 — High-Detail 48x48 Portraits, 56x56 8-Angle Karts, 32x32 Items & 48x60 Track Props/Barriers */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var CHARACTERS = [
    // Balanced Class (5)
    {
      id: 'maxi', name: 'Maxi', weightClass: 'Balanced', species: 'dog', number: '01',
      voice: { type: 'bark', pitch: 310, pitchEnd: 210, dur: 0.14 },
      kartColor: '#f5c518', kartTrim: '#b37d00', accentColor: '#fff08a', collarColor: '#e6be12',
      coat: '#f5f0e1', coatShade: '#d8ceb4', coatHi: '#ffffff', earColor: '#d8b17e', earShade: '#b38956',
      stats: { speed: 4, accel: 3, handling: 4, weight: 3 }
    },
    {
      id: 'tito', name: 'Tito', weightClass: 'Balanced', species: 'dog', number: '02',
      voice: { type: 'bark', pitch: 270, pitchEnd: 185, dur: 0.16 },
      kartColor: '#2979ff', kartTrim: '#144499', accentColor: '#82c0ff', collarColor: '#2567d4',
      coat: '#f5f1e4', coatShade: '#d6ccb4', coatHi: '#ffffff', earColor: '#d9b280', earShade: '#b58a57',
      stats: { speed: 4, accel: 3, handling: 3, weight: 4 }
    },
    {
      id: 'lexi', name: 'Lexi', weightClass: 'Balanced', species: 'dog', number: '03',
      voice: { type: 'bark', pitch: 340, pitchEnd: 240, dur: 0.14 },
      kartColor: '#9146e0', kartTrim: '#541e91', accentColor: '#d8adff', collarColor: '#7b2cbf',
      coat: '#d89b44', coatShade: '#b07424', coatHi: '#f2c87d', earColor: '#bf802d', earShade: '#965d18',
      stats: { speed: 3, accel: 4, handling: 4, weight: 3 }
    },
    {
      id: 'lucy', name: 'Lucy', weightClass: 'Balanced', species: 'dog', number: '09',
      voice: { type: 'bark', pitch: 380, pitchEnd: 270, dur: 0.13 },
      kartColor: '#e63946', kartTrim: '#911923', accentColor: '#ffffff', collarColor: '#e63946',
      coat: '#26282e', coatShade: '#17191f', coatHi: '#454957', earColor: '#1d1f26', earShade: '#121318',
      stats: { speed: 3, accel: 4, handling: 4, weight: 3 }
    },
    {
      id: 'ditto', name: 'Ditto', weightClass: 'Balanced', species: 'dog', number: '04',
      voice: { type: 'bark', pitch: 295, pitchEnd: 205, dur: 0.15 },
      kartColor: '#f06622', kartTrim: '#a63908', accentColor: '#ffaa70', collarColor: '#20242b',
      coat: '#f6f5f0', coatShade: '#d4d0c5', coatHi: '#ffffff', earColor: '#a65822', earShade: '#783b12',
      stats: { speed: 3, accel: 4, handling: 3, weight: 4 }
    },
    // Light Class (4)
    {
      id: 'bruno', name: 'Bruno', weightClass: 'Light', species: 'dog', number: '05',
      voice: { type: 'yap', pitch: 540, pitchEnd: 390, dur: 0.11 },
      kartColor: '#1fc495', kartTrim: '#0e7356', accentColor: '#86f7d6', collarColor: '#727b87',
      coat: '#e8cfa4', coatShade: '#c29c65', coatHi: '#faebd0', earColor: '#d1ad79', earShade: '#a88451',
      stats: { speed: 3, accel: 5, handling: 5, weight: 1 }
    },
    {
      id: 'frank', name: 'Frank', weightClass: 'Light', species: 'dog', number: '00',
      voice: { type: 'snort', pitch: 420, pitchEnd: 290, dur: 0.13 },
      kartColor: '#1f3b70', kartTrim: '#d62839', accentColor: '#f5d056', collarColor: '#f2c94c',
      coat: '#e3d2b6', coatShade: '#bfa884', coatHi: '#f5ead6', earColor: '#222228', earShade: '#141418',
      stats: { speed: 3, accel: 5, handling: 4, weight: 2 }
    },
    {
      id: 'bella', name: 'Bella', weightClass: 'Light', species: 'cat', number: '10',
      voice: { type: 'meow', pitch: 620, pitchEnd: 480, dur: 0.22 },
      kartColor: '#4c1d7a', kartTrim: '#b8f230', accentColor: '#dff576', collarColor: '#b8f230',
      coat: '#1a1b22', coatShade: '#0f1016', coatHi: '#383c4d', earColor: '#16171f', earShade: '#0d0e14',
      stats: { speed: 3, accel: 5, handling: 5, weight: 1 }
    },
    {
      id: 'tori', name: 'Tori', weightClass: 'Light', species: 'cat', number: '12',
      voice: { type: 'meow', pitch: 560, pitchEnd: 430, dur: 0.20 },
      kartColor: '#f0876c', kartTrim: '#a84732', accentColor: '#ffe0b5', collarColor: '#b5c95c',
      coat: '#6c707a', coatShade: '#4a4e57', coatHi: '#8b909c', earColor: '#5c606b', earShade: '#3d404a',
      stats: { speed: 3, accel: 5, handling: 5, weight: 2 }
    },
    // Heavy Class (3)
    {
      id: 'charlie', name: 'Charlie', weightClass: 'Heavy', species: 'dog', number: '07',
      voice: { type: 'woof', pitch: 210, pitchEnd: 135, dur: 0.18 },
      kartColor: '#2d8a52', kartTrim: '#175230', accentColor: '#86e8a8', collarColor: '#a8332a',
      coat: '#cf8b3c', coatShade: '#26211d', coatHi: '#e6aa5e', earColor: '#241f1c', earShade: '#141110',
      stats: { speed: 5, accel: 2, handling: 3, weight: 5 }
    },
    {
      id: 'winston', name: 'Winston', weightClass: 'Heavy', species: 'dog', number: '08',
      voice: { type: 'woof', pitch: 165, pitchEnd: 105, dur: 0.21 },
      kartColor: '#b8642d', kartTrim: '#693412', accentColor: '#f2ca74', collarColor: '#363b47',
      coat: '#8d96a3', coatShade: '#606875', coatHi: '#aeb7c4', earColor: '#565e6b', earShade: '#3d4450',
      stats: { speed: 5, accel: 2, handling: 2, weight: 5 }
    },
    {
      id: 'dale', name: 'Dale', weightClass: 'Heavy', species: 'dog', number: '11',
      voice: { type: 'woof', pitch: 245, pitchEnd: 165, dur: 0.16 },
      kartColor: '#20b8d6', kartTrim: '#0f6c80', accentColor: '#e8fbff', collarColor: '#b81d2c',
      coat: '#f5f0e3', coatShade: '#d6ccb8', coatHi: '#ffffff', earColor: '#efe5d0', earShade: '#cfb8a4',
      stats: { speed: 4, accel: 3, handling: 3, weight: 4 }
    }
  ];

  function makeCanvas(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx: ctx };
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function dot(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
  }

  // Helper: Draw shaded rounded pixel block with crisp 1px dark outline
  function boxOut(ctx, x, y, w, h, fill, outline) {
    px(ctx, x + 1, y, w - 2, h, outline || '#10131e');
    px(ctx, x, y + 1, w, h - 2, outline || '#10131e');
    px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
  }

  // --- 48x48 HIGH-DETAIL EXPRESSIVE PET PORTRAITS ---
  function drawPetPortrait(c) {
    var g = makeCanvas(48, 48);
    var ctx = g.ctx;

    // Rich framed arcade portrait backdrop
    px(ctx, 0, 0, 48, 48, '#0c1020');
    px(ctx, 1, 1, 46, 46, c.kartTrim);
    px(ctx, 3, 3, 42, 42, '#18213d');
    // Subtle diagonal racing stripe accent in background
    px(ctx, 3, 3, 42, 8, '#202d54');
    px(ctx, 3, 42, 42, 3, c.kartColor);
    px(ctx, 3, 3, 9, 3, c.kartColor);
    px(ctx, 36, 3, 9, 3, c.kartColor);

    // Continuous Neck + Shoulders (starts at y=29 behind chin so there is ZERO head-to-body gap!)
    boxOut(ctx, 14, 29, 20, 12, c.coatShade, '#10131e');
    px(ctx, 16, 30, 16, 10, c.coat);
    boxOut(ctx, 11, 34, 26, 11, c.coatShade, '#10131e');
    px(ctx, 13, 35, 22, 9, c.coat);
    px(ctx, 16, 31, 16, 10, c.coat);
    px(ctx, 17, 36, 14, 5, c.coatHi);

    if (c.id === 'maxi' || c.id === 'tito') {
      // Creamy white Husky/Pyrenees brothers
      // Floppy tan ears with shading & outline
      boxOut(ctx, 5, 11, 9, 14, c.earShade, '#16141a');
      px(ctx, 7, 12, 6, 11, c.earColor);
      px(ctx, 8, 13, 4, 6, '#e6c597');
      boxOut(ctx, 34, 11, 9, 14, c.earShade, '#16141a');
      px(ctx, 35, 12, 6, 11, c.earColor);
      px(ctx, 36, 13, 4, 6, '#e6c597');

      // Sculpted head with fluffy cheeks
      boxOut(ctx, 11, 9, 26, 25, c.coatShade, '#141620');
      px(ctx, 13, 10, 22, 22, c.coat);
      px(ctx, 15, 11, 18, 9, c.coatHi);
      // Cheek fluff
      px(ctx, 10, 19, 3, 9, c.coat);
      px(ctx, 35, 19, 3, 9, c.coat);
      // Snout / Muzzle
      px(ctx, 16, 22, 16, 10, '#ebe3ce');
      px(ctx, 17, 23, 14, 8, '#faf7ed');
      px(ctx, 19, 22, 10, 2, '#ffffff');

      // Eyes!
      if (c.id === 'maxi') {
        // Maxi's happy relaxed slightly-squinted eyes!
        // Right eye (viewer's LEFT): bright ice blue with warm brow & smiling lower cheek!
        px(ctx, 14, 17, 7, 1, '#c9bfa6'); // soft relaxed brow
        px(ctx, 15, 18, 5, 3, '#171c26');
        px(ctx, 16, 19, 3, 2, '#4fd6ff');
        dot(ctx, 16, 19, '#ffffff');
        dot(ctx, 17, 19, '#0d1a26');
        px(ctx, 15, 21, 5, 1, '#f5f0e1'); // smiling lower cheek push-up!
        // Left eye (viewer's RIGHT): warm dark brown with matching happy squint!
        px(ctx, 27, 17, 7, 1, '#c9bfa6');
        px(ctx, 28, 18, 5, 3, '#1c140e');
        px(ctx, 29, 19, 3, 2, '#7d4720');
        dot(ctx, 29, 19, '#ffffff');
        dot(ctx, 30, 19, '#1a0d05');
        px(ctx, 28, 21, 5, 1, '#f5f0e1');
      } else {
        // Tito: warm amber-brown eyes
        px(ctx, 15, 17, 5, 5, '#26150a');
        px(ctx, 16, 18, 3, 3, '#a66428');
        dot(ctx, 16, 18, '#ffffff');
        px(ctx, 28, 17, 5, 5, '#26150a');
        px(ctx, 29, 18, 3, 3, '#a66428');
        dot(ctx, 29, 18, '#ffffff');
      }

      // Rosy-brown nose with shine
      boxOut(ctx, 20, 23, 8, 5, '#593737', '#261616');
      px(ctx, 22, 24, 4, 2, '#855858');
      dot(ctx, 22, 24, '#b88888');

      // Mouth
      if (c.id === 'tito') {
        px(ctx, 18, 29, 12, 3, '#291717');
        px(ctx, 19, 29, 10, 1, '#ffffff');
        px(ctx, 22, 31, 4, 2, '#ff7b96');
      } else {
        // Maxi's happy open panting doggy smile!
        dot(ctx, 17, 28, '#4f3232'); // upturned left smile corner
        dot(ctx, 30, 28, '#4f3232'); // upturned right smile corner
        px(ctx, 18, 29, 12, 3, '#331c1c'); // open happy mouth
        px(ctx, 19, 29, 10, 1, '#ffffff'); // little upper teeth peek
        px(ctx, 21, 30, 6, 3, '#ff6e91');  // happy pink tongue!
        px(ctx, 22, 31, 4, 1, '#ff9eb5');  // tongue highlight
      }

      // Collar + shiny tag
      boxOut(ctx, 13, 34, 22, 5, c.collarColor, '#141620');
      px(ctx, 15, 35, 18, 2, c.accentColor);
      px(ctx, 22, 38, 4, 4, '#d8e0eb');
      dot(ctx, 23, 39, '#ffffff');
    } else if (c.id === 'lexi') {
      // Golden Retriever with wavy golden ears & purple collar
      boxOut(ctx, 5, 12, 9, 19, c.earShade, '#241608');
      px(ctx, 7, 13, 6, 16, c.earColor);
      px(ctx, 8, 15, 3, 12, c.coat);
      boxOut(ctx, 34, 12, 9, 19, c.earShade, '#241608');
      px(ctx, 35, 13, 6, 16, c.earColor);
      px(ctx, 37, 15, 3, 12, c.coat);

      boxOut(ctx, 11, 8, 26, 26, c.coatShade, '#241608');
      px(ctx, 13, 9, 22, 24, c.coat);
      px(ctx, 16, 10, 16, 8, c.coatHi);
      // Cream chest feathering
      px(ctx, 17, 38, 14, 6, '#f5dca8');
      px(ctx, 19, 39, 10, 4, '#fff0cc');
      // Muzzle
      px(ctx, 16, 22, 16, 11, '#e8b360');
      px(ctx, 18, 23, 12, 8, '#f5cf86');
      // Warm soulful eyes
      px(ctx, 15, 17, 5, 5, '#1c120a');
      px(ctx, 16, 18, 3, 3, '#4a2b14');
      dot(ctx, 16, 18, '#ffffff');
      px(ctx, 28, 17, 5, 5, '#1c120a');
      px(ctx, 29, 18, 3, 3, '#4a2b14');
      dot(ctx, 29, 18, '#ffffff');
      // Nose & friendly smile
      boxOut(ctx, 20, 23, 8, 5, '#2b201c', '#120d0b');
      px(ctx, 22, 24, 3, 2, '#59453e');
      px(ctx, 19, 29, 10, 2, '#3b241c');
      px(ctx, 22, 30, 4, 2, '#ff7d99');
      // Royal purple collar with gold tag
      boxOut(ctx, 13, 34, 22, 5, '#8b35db', '#1e0b36');
      px(ctx, 15, 35, 18, 2, '#c88aff');
      px(ctx, 22, 38, 4, 4, '#ffd54f');
    } else if (c.id === 'ditto') {
      // White & Chestnut patched hound with crisp white blaze
      boxOut(ctx, 5, 12, 9, 16, c.earShade, '#1a0e06');
      px(ctx, 7, 13, 6, 13, c.earColor);
      boxOut(ctx, 34, 12, 9, 16, c.earShade, '#1a0e06');
      px(ctx, 35, 13, 6, 13, c.earColor);

      boxOut(ctx, 11, 9, 26, 25, c.coatShade, '#141620');
      px(ctx, 13, 10, 22, 23, c.coat);
      // Symmetrical chestnut eye patches
      px(ctx, 12, 11, 9, 13, '#a65822');
      px(ctx, 13, 12, 7, 11, '#bf6b2e');
      px(ctx, 27, 11, 9, 13, '#a65822');
      px(ctx, 28, 12, 7, 11, '#bf6b2e');
      // Crisp white forehead blaze
      px(ctx, 21, 10, 6, 16, '#ffffff');
      // Broad white muzzle
      px(ctx, 15, 22, 18, 11, '#ffffff');
      // Pink smudge above black nose
      px(ctx, 20, 22, 8, 2, '#f2b6c0');
      boxOut(ctx, 20, 24, 8, 5, '#1a1c24', '#0b0c10');
      px(ctx, 22, 25, 3, 2, '#474c5e');
      // Expressive dark eyes
      px(ctx, 16, 16, 5, 5, '#17110d');
      dot(ctx, 16, 16, '#ffffff');
      px(ctx, 27, 16, 5, 5, '#17110d');
      dot(ctx, 27, 16, '#ffffff');
      px(ctx, 19, 30, 10, 1, '#2b2326');
      // Black collar + silver ring
      boxOut(ctx, 13, 34, 22, 5, '#1e212b', '#0a0b0f');
      px(ctx, 15, 35, 18, 1, '#474d61');
      px(ctx, 22, 38, 4, 4, '#c8d0e0');
    } else if (c.id === 'bruno') {
      // Fluffy blonde terrier with grey plaid bandana & pink tongue
      boxOut(ctx, 6, 9, 36, 24, c.coatShade, '#2b1e10');
      px(ctx, 8, 8, 32, 24, c.coat);
      px(ctx, 11, 7, 26, 14, c.coatHi);
      // Shaggy cheek & ear tufts
      px(ctx, 5, 14, 4, 14, c.earColor);
      px(ctx, 39, 14, 4, 14, c.earColor);
      px(ctx, 10, 30, 28, 4, c.coatShade);
      // Shaggy muzzle fluff
      px(ctx, 16, 20, 16, 10, '#dbb884');
      px(ctx, 18, 21, 12, 8, '#f2dcba');
      // Bright dark button eyes peeking out
      px(ctx, 14, 16, 5, 5, '#121216');
      dot(ctx, 15, 16, '#ffffff');
      px(ctx, 29, 16, 5, 5, '#121216');
      dot(ctx, 30, 16, '#ffffff');
      // Cute button nose
      boxOut(ctx, 20, 22, 8, 4, '#18181e', '#09090d');
      px(ctx, 22, 23, 3, 1, '#474754');
      // Pink tongue sticking out!
      px(ctx, 19, 27, 10, 3, '#3b1822');
      boxOut(ctx, 20, 27, 8, 6, '#ff698e', '#7a1c36');
      px(ctx, 22, 28, 4, 3, '#ff9eb5');
      // Grey plaid bandana
      boxOut(ctx, 12, 34, 24, 7, '#6d7582', '#262a33');
      px(ctx, 16, 40, 16, 4, '#6d7582');
      px(ctx, 20, 43, 8, 2, '#555c69');
      px(ctx, 14, 36, 20, 1, '#a7b0bf');
      px(ctx, 14, 39, 20, 1, '#49505c');
      px(ctx, 18, 34, 2, 8, '#49505c');
      px(ctx, 24, 34, 2, 10, '#ffffff');
      px(ctx, 30, 34, 2, 7, '#49505c');
    } else if (c.id === 'frank') {
      // Classic Fawn Pug in #00 jersey & shiny gold chain!
      boxOut(ctx, 7, 11, 8, 12, '#1a1a20', '#09090c');
      px(ctx, 9, 12, 4, 9, '#32333d');
      boxOut(ctx, 33, 11, 8, 12, '#1a1a20', '#09090c');
      px(ctx, 35, 12, 4, 9, '#32333d');

      boxOut(ctx, 11, 9, 26, 24, c.coatShade, '#241c12');
      px(ctx, 13, 10, 22, 22, c.coat);
      px(ctx, 16, 11, 16, 6, c.coatHi);
      // Iconic pug forehead wrinkles
      px(ctx, 18, 13, 12, 1, '#9e8868');
      px(ctx, 16, 15, 16, 2, '#8c7658');
      // Dark velvety pug muzzle mask
      boxOut(ctx, 16, 21, 16, 11, '#23232b', '#0f0f14');
      px(ctx, 18, 22, 12, 8, '#343542');
      px(ctx, 21, 22, 6, 4, '#141418');
      // Huge glossy pug eyes
      px(ctx, 13, 17, 6, 6, '#121218');
      px(ctx, 14, 18, 4, 4, '#24222e');
      px(ctx, 14, 18, 2, 2, '#ffffff');
      px(ctx, 29, 17, 6, 6, '#121218');
      px(ctx, 30, 18, 4, 4, '#24222e');
      px(ctx, 30, 18, 2, 2, '#ffffff');
      // #00 Football Jersey + Gold Chain!
      boxOut(ctx, 10, 34, 28, 11, '#1a2f59', '#0a1429');
      px(ctx, 12, 35, 24, 9, '#244178');
      px(ctx, 11, 34, 26, 2, '#d62839'); // crimson collar trim
      // Gold chain links
      px(ctx, 14, 35, 20, 3, '#f2c94c');
      px(ctx, 16, 35, 3, 2, '#fff4b8');
      px(ctx, 23, 36, 3, 2, '#fff4b8');
      px(ctx, 29, 35, 3, 2, '#fff4b8');
      // Crisp white "00" on jersey
      px(ctx, 17, 39, 5, 5, '#ffffff');
      px(ctx, 19, 40, 1, 3, '#244178');
      px(ctx, 26, 39, 5, 5, '#ffffff');
      px(ctx, 28, 40, 1, 3, '#244178');
    } else if (c.id === 'charlie') {
      // German Shepherd: tall pointed ears, black saddle & mask
      boxOut(ctx, 8, 3, 9, 14, '#231e1b', '#0d0b0a');
      px(ctx, 10, 5, 5, 11, '#3b312b');
      px(ctx, 11, 8, 3, 7, '#cf8b3c');
      boxOut(ctx, 31, 3, 9, 14, '#231e1b', '#0d0b0a');
      px(ctx, 33, 5, 5, 11, '#3b312b');
      px(ctx, 34, 8, 3, 7, '#cf8b3c');

      boxOut(ctx, 11, 11, 26, 23, '#a86b24', '#1a120a');
      px(ctx, 13, 12, 22, 21, c.coat);
      // Black forehead cap
      px(ctx, 14, 11, 20, 6, '#231e1b');
      px(ctx, 19, 16, 10, 4, '#231e1b');
      // Dark muzzle mask
      boxOut(ctx, 16, 22, 16, 11, '#29231f', '#120f0d');
      px(ctx, 18, 23, 12, 8, '#3d342e');
      // Alert eyes
      px(ctx, 16, 18, 5, 5, '#17110d');
      px(ctx, 17, 19, 3, 3, '#6e4018');
      dot(ctx, 17, 19, '#ffffff');
      px(ctx, 27, 18, 5, 5, '#17110d');
      px(ctx, 28, 19, 3, 3, '#6e4018');
      dot(ctx, 28, 19, '#ffffff');
      // Nose & smile
      px(ctx, 20, 23, 8, 4, '#121010');
      px(ctx, 21, 30, 6, 2, '#ff7b93');
      // Forest green collar + gold tag
      boxOut(ctx, 13, 34, 22, 5, '#2d8a52', '#0f361e');
      px(ctx, 22, 38, 4, 4, '#ffd54f');
    } else if (c.id === 'winston') {
      // Noble STEEL-GRAY Great Dane!
      boxOut(ctx, 8, 4, 8, 14, '#565e6b', '#1b1f26');
      px(ctx, 10, 6, 4, 10, '#788291');
      boxOut(ctx, 32, 4, 8, 14, '#565e6b', '#1b1f26');
      px(ctx, 34, 6, 4, 10, '#788291');

      boxOut(ctx, 11, 10, 26, 24, '#606875', '#1b1f26');
      px(ctx, 13, 11, 22, 22, '#8d96a3');
      px(ctx, 16, 12, 16, 8, '#aeb7c4');
      // Deep square slate-gray Dane muzzle
      boxOut(ctx, 15, 21, 18, 13, '#58606e', '#1b1f26');
      px(ctx, 17, 22, 14, 10, '#6f7887');
      // Gentle soulful dark eyes
      px(ctx, 16, 16, 5, 5, '#14171f');
      px(ctx, 17, 17, 3, 3, '#3c4352');
      dot(ctx, 17, 17, '#ffffff');
      px(ctx, 27, 16, 5, 5, '#14171f');
      px(ctx, 28, 17, 3, 3, '#3c4352');
      dot(ctx, 28, 17, '#ffffff');
      // Noble charcoal nose
      boxOut(ctx, 19, 23, 10, 5, '#22252b', '#0e1014');
      px(ctx, 21, 24, 5, 2, '#434957');
      px(ctx, 18, 30, 12, 1, '#2b303a');
      // Dark collar with bright gold buckle
      boxOut(ctx, 13, 34, 22, 5, '#333845', '#12141a');
      px(ctx, 21, 34, 6, 5, '#f2ca74');
      px(ctx, 23, 35, 2, 3, '#333845');
    } else if (c.id === 'lucy') {
      // Scruffy black wiry terrier with TWIN RED POLKA-DOT BOWS!
      boxOut(ctx, 6, 12, 8, 14, '#17191f', '#07080a');
      boxOut(ctx, 34, 12, 8, 14, '#17191f', '#07080a');

      boxOut(ctx, 10, 10, 28, 24, '#1b1d24', '#07080a');
      px(ctx, 12, 11, 24, 22, '#282b36');
      // Wiry fur texture & highlights
      px(ctx, 9, 18, 3, 9, '#393d4d');
      px(ctx, 36, 18, 3, 9, '#393d4d');
      px(ctx, 15, 11, 18, 3, '#434859');
      // Slightly frosty beard & muzzle
      px(ctx, 16, 23, 16, 10, '#3a3e4d');
      px(ctx, 18, 24, 12, 8, '#555b6e');
      // Sparkling dark eyes
      px(ctx, 15, 17, 5, 5, '#0a0b0f');
      dot(ctx, 16, 18, '#ffffff');
      dot(ctx, 18, 20, '#8ba6d9');
      px(ctx, 28, 17, 5, 5, '#0a0b0f');
      dot(ctx, 29, 18, '#ffffff');
      dot(ctx, 31, 20, '#8ba6d9');
      // Nose & cute smile
      px(ctx, 20, 23, 8, 4, '#111217');
      px(ctx, 21, 29, 6, 2, '#ff7a92');
      // SIGNATURE TWIN RED POLKA-DOT BOWS!
      boxOut(ctx, 6, 6, 9, 7, '#e62236', '#4d0810');
      dot(ctx, 8, 8, '#ffffff');
      dot(ctx, 12, 10, '#ffffff');
      px(ctx, 10, 8, 1, 3, '#960c1a');
      boxOut(ctx, 33, 6, 9, 7, '#e62236', '#4d0810');
      dot(ctx, 35, 8, '#ffffff');
      dot(ctx, 39, 10, '#ffffff');
      px(ctx, 37, 8, 1, 3, '#960c1a');
      // Red collar
      boxOut(ctx, 13, 34, 22, 5, '#e63946', '#4d0a10');
      px(ctx, 22, 38, 4, 4, '#ffd54f');
    } else if (c.id === 'bella') {
      // Sleek black short-haired cat with glowing yellow-green eyes & tiny white chest tuft
      boxOut(ctx, 8, 4, 9, 13, '#14151c', '#07070a');
      px(ctx, 10, 6, 5, 9, '#2a2d3b');
      px(ctx, 11, 9, 3, 5, '#7c8194');
      boxOut(ctx, 31, 4, 9, 13, '#14151c', '#07070a');
      px(ctx, 33, 6, 5, 9, '#2a2d3b');
      px(ctx, 34, 9, 3, 5, '#7c8194');

      // Sleek cat head
      boxOut(ctx, 10, 11, 28, 22, '#14151c', '#07070a');
      px(ctx, 12, 12, 24, 20, '#20222e');
      px(ctx, 15, 13, 18, 5, '#34384a'); // glossy coat sheen

      // Luminous yellow-green cat eyes with vertical slit pupils!
      boxOut(ctx, 14, 17, 7, 6, '#dcf564', '#090a0e');
      px(ctx, 17, 18, 2, 4, '#090a0e');
      dot(ctx, 15, 18, '#ffffff');
      boxOut(ctx, 27, 17, 7, 6, '#dcf564', '#090a0e');
      px(ctx, 30, 18, 2, 4, '#090a0e');
      dot(ctx, 28, 18, '#ffffff');

      // Cat nose & cute "w" mouth
      px(ctx, 22, 24, 4, 3, '#3f4354');
      px(ctx, 19, 27, 10, 1, '#585d73');
      // Crisp cat whiskers
      px(ctx, 4, 22, 7, 1, '#9ca3ba');
      px(ctx, 4, 25, 7, 1, '#9ca3ba');
      px(ctx, 37, 22, 7, 1, '#9ca3ba');
      px(ctx, 37, 25, 7, 1, '#9ca3ba');
      // Tiny white chest tuft!
      px(ctx, 21, 36, 6, 7, '#edf0f7');
      px(ctx, 23, 35, 2, 9, '#ffffff');
      // Neon lime cat collar
      boxOut(ctx, 14, 33, 20, 4, '#b8f230', '#2b4006');
    } else if (c.id === 'dale') {
      // Dale — Creamy-white Husky with dark charcoal saddle back, upright pointy ears, amber eyes & red snowflake bandana!
      // Dark charcoal/black husky saddle visible behind shoulders
      boxOut(ctx, 9, 28, 30, 14, '#2c2f38', '#0e1017');
      px(ctx, 11, 29, 26, 7, '#3f4452');
      px(ctx, 14, 30, 20, 12, '#f5f0e3');

      // Pointy upright creamy husky ears with warm peachy-pink inner ear
      boxOut(ctx, 8, 4, 9, 14, '#f0e6d2', '#1a1a22');
      px(ctx, 10, 6, 5, 10, '#ffffff');
      px(ctx, 11, 9, 3, 6, '#ddb4a2');
      boxOut(ctx, 31, 4, 9, 14, '#f0e6d2', '#1a1a22');
      px(ctx, 33, 6, 5, 10, '#ffffff');
      px(ctx, 34, 9, 3, 6, '#ddb4a2');

      // Creamy white fluffy husky head & cheeks
      boxOut(ctx, 10, 11, 28, 22, '#e3dac6', '#1a1a22');
      px(ctx, 12, 12, 24, 20, '#f5f0e3');
      px(ctx, 14, 12, 20, 7, '#ffffff');
      // Subtle dark forehead/crown shadowing
      px(ctx, 13, 11, 22, 2, '#d8ceb8');

      // Warm amber-brown husky eyes with dark eyeliner rims!
      boxOut(ctx, 14, 17, 6, 5, '#7a4d23', '#1c1d24');
      px(ctx, 16, 18, 2, 3, '#1a1008');
      dot(ctx, 15, 18, '#ffffff');
      boxOut(ctx, 28, 17, 6, 5, '#7a4d23', '#1c1d24');
      px(ctx, 30, 18, 2, 3, '#1a1008');
      dot(ctx, 29, 18, '#ffffff');

      // Long creamy muzzle with light speckled bridge, dark nose & happy open smile
      boxOut(ctx, 17, 22, 14, 10, '#f5f0e3', '#9e9584');
      px(ctx, 19, 22, 10, 2, '#d6d2cc');
      boxOut(ctx, 21, 23, 6, 4, '#241d1e', '#0d0a0b');
      dot(ctx, 22, 24, '#594c4e');
      // Happy dark lip line + smiling open mouth
      px(ctx, 18, 28, 12, 2, '#241b1c');
      px(ctx, 20, 29, 8, 2, '#4d2128');
      px(ctx, 22, 30, 4, 2, '#ff7a98');

      // Signature RED SNOWFLAKE BANDANA!
      boxOut(ctx, 13, 33, 22, 5, '#b81d2c', '#4d0810');
      boxOut(ctx, 16, 37, 16, 6, '#b81d2c', '#4d0810');
      px(ctx, 19, 42, 10, 2, '#8c121e');
      // Crisp white snowflake pattern on the red bandana
      dot(ctx, 16, 35, '#ffffff');
      dot(ctx, 23, 35, '#ffffff');
      dot(ctx, 24, 34, '#ffffff');
      dot(ctx, 24, 36, '#ffffff');
      dot(ctx, 25, 35, '#ffffff');
      dot(ctx, 31, 35, '#ffffff');
      dot(ctx, 20, 39, '#ffffff');
      dot(ctx, 27, 39, '#ffffff');
      dot(ctx, 24, 41, '#ffffff');
    } else if (c.id === 'tori') {
      // Tori — Dilute Tortoiseshell Cat with slate-gray & peach/cream patches, olive-green slit eyes & white chest!
      // Tall upright tortoiseshell cat ears with warm peachy-pink inner ear
      boxOut(ctx, 7, 4, 10, 14, '#5e626e', '#14161f');
      px(ctx, 9, 6, 6, 10, '#787d8a');
      px(ctx, 10, 8, 4, 7, '#e3b69b');
      boxOut(ctx, 31, 4, 10, 14, '#5e626e', '#14161f');
      px(ctx, 33, 6, 6, 10, '#787d8a');
      px(ctx, 34, 8, 4, 7, '#d9ab91');

      // Round expressive dilute-tortie cat head
      boxOut(ctx, 10, 11, 28, 22, '#4e525c', '#14161f');
      px(ctx, 12, 12, 24, 20, '#6c707a');
      // Warm peach & cream mottled tortie forehead & cheek patches (matching tori_1.jpg!)
      px(ctx, 15, 13, 8, 5, '#ecc59e');
      px(ctx, 17, 14, 5, 3, '#f7dec3');
      px(ctx, 26, 14, 6, 4, '#dfb28c');
      px(ctx, 12, 23, 7, 5, '#e3ba96');
      px(ctx, 30, 24, 5, 5, '#d9ab84');
      // Soft gray nose bridge
      px(ctx, 21, 18, 6, 7, '#7d828f');
      px(ctx, 22, 19, 4, 4, '#959ba8');

      // Gorgeous olive/sage yellow-green almond cat eyes with crisp vertical black slits!
      boxOut(ctx, 13, 17, 7, 6, '#b5c95c', '#121417');
      px(ctx, 14, 18, 5, 4, '#cfe079');
      px(ctx, 16, 18, 1, 4, '#0c0d10');
      dot(ctx, 14, 18, '#ffffff');

      boxOut(ctx, 28, 17, 7, 6, '#b5c95c', '#121417');
      px(ctx, 29, 18, 5, 4, '#cfe079');
      px(ctx, 31, 18, 1, 4, '#0c0d10');
      dot(ctx, 29, 18, '#ffffff');

      // Cute dusty-pink nose & soft white/cream chin
      px(ctx, 22, 24, 4, 3, '#d99595');
      px(ctx, 23, 26, 2, 1, '#523437');
      px(ctx, 18, 27, 12, 5, '#edeef2');
      px(ctx, 20, 28, 8, 3, '#ffffff');

      // Long crisp white cat whiskers!
      px(ctx, 3, 21, 8, 1, '#ffffff');
      px(ctx, 3, 24, 8, 1, '#e6e8f0');
      px(ctx, 37, 21, 8, 1, '#ffffff');
      px(ctx, 37, 24, 8, 1, '#e6e8f0');

      // Snowy white fluffy chest bib!
      boxOut(ctx, 13, 33, 22, 10, '#f2f4f7', '#4a4e57');
      px(ctx, 15, 34, 18, 8, '#ffffff');
      // Subtle sage-green collar trim peeking at sides
      px(ctx, 13, 33, 4, 3, '#b5c95c');
      px(ctx, 31, 33, 4, 3, '#b5c95c');
    }

    return g.canvas;
  }

  // Helper: Draw a 4-frame rolling front/back tire with scrolling tread lugs!
  function drawRollingTire(ctx, x, y, w, h, frame) {
    boxOut(ctx, x, y, w, h, '#1c1f28', '#090a0e');
    px(ctx, x + 2, y + 1, w - 4, h - 2, '#2a2f3d');
    // Subtle specular sheen along tire crown
    px(ctx, x + 2, y + 2, w - 4, 2, '#3d4559');
    // Scrolling tread lugs across 4 smooth rotation phases (0..3)
    var step = 4;
    var phase = (frame % 4);
    for (var ty = y + 1 + phase; ty < y + h - 2; ty += step) {
      px(ctx, x + 2, ty, w - 4, 2, '#545e75');
      if (ty + 2 < y + h - 1) px(ctx, x + 2, ty + 2, w - 4, 1, '#12141b');
      // Alternating side shoulder notches
      dot(ctx, x + 1, ty, '#3f4759');
      dot(ctx, x + w - 2, ty, '#3f4759');
    }
  }

  // Helper: Draw a 4-frame spinning side-profile wheel with rotating spokes & tire tread notches!
  function drawSpinningSideWheel(ctx, cx, cy, r, frame) {
    pixelCircle(ctx, cx, cy, r, '#1d2029', '#08090d');
    // Rotating outer rubber tread notches around perimeter
    var baseAng = (frame % 4) * (Math.PI / 8);
    for (var n = 0; n < 8; n++) {
      var na = baseAng + (n * Math.PI) / 4;
      var nx = Math.round(cx + Math.cos(na) * (r - 1));
      var ny = Math.round(cy + Math.sin(na) * (r - 1));
      dot(ctx, nx, ny, '#475066');
    }
    // Inner metallic alloy rim
    var rimR = Math.max(2, r - 3);
    pixelCircle(ctx, cx, cy, rimR, '#6e798f', '#14171f');
    // 4 rotating bright spokes!
    for (var sp = 0; sp < 4; sp++) {
      var sa = baseAng + (sp * Math.PI) / 2;
      for (var d = 1; d <= rimR; d++) {
        dot(ctx, Math.round(cx + Math.cos(sa) * d), Math.round(cy + Math.sin(sa) * d), '#e6eefc');
      }
    }
    // Center lug cap
    dot(ctx, cx, cy, '#ffffff');
  }

  // --- 56x56 HIGH-DETAIL 8-ANGLE KART + DRIVER SPRITES (4 ROTATING-TIRE FRAMES!) ---
  function drawKartSprite(c, dir, frame) {
    var g = makeCanvas(56, 56);
    var ctx = g.ctx;
    var bob = (frame % 2);

    if (dir >= 5) {
      var mirrored = drawKartSprite(c, 8 - dir, frame);
      ctx.save();
      ctx.translate(56, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(mirrored, 0, 0);
      ctx.restore();
      return g.canvas;
    }

    // Ground shadow is rendered dynamically on the road plane in renderer.js / menus.js
    // so airborne karts never carry a floating rectangular shadow!
    var y = bob;

    // --- SCULPTED KART CHASSIS BY ANGLE ---
    if (dir === 0) {
      // BACK VIEW — Wide rolling rubber tires with 4-frame scrolling treads!
      px(ctx, 12, 41 + y, 32, 3, '#3b4052');
      drawRollingTire(ctx, 5, 33 + y, 11, 16, frame);
      drawRollingTire(ctx, 40, 33 + y, 11, 16, (frame + 2) % 4);

      // Dual Chrome Exhaust Pipes
      boxOut(ctx, 16, 32 + y, 5, 9, '#9aa5ba', '#1a1e29');
      px(ctx, 17, 33 + y, 2, 7, '#dce4f2');
      px(ctx, 17, 37 + y, 3, 3, '#1e222e');
      boxOut(ctx, 35, 32 + y, 5, 9, '#9aa5ba', '#1a1e29');
      px(ctx, 36, 33 + y, 2, 7, '#dce4f2');
      px(ctx, 36, 37 + y, 3, 3, '#1e222e');

      // Main Sculpted Body Shell (rear spoiler drawn after driver & tail so driver never clips through it!)
      boxOut(ctx, 13, 30 + y, 30, 15, c.kartTrim, '#10131e');
      px(ctx, 15, 31 + y, 26, 12, c.kartColor);
      px(ctx, 17, 31 + y, 22, 4, c.accentColor);

      px(ctx, 25, 31 + y, 6, 11, c.kartTrim);
      px(ctx, 26, 32 + y, 4, 9, '#ffffff');
      boxOut(ctx, 14, 42 + y, 28, 5, '#2a2f3d', '#0e1017');
      px(ctx, 16, 43 + y, 5, 3, '#ff3344');
      px(ctx, 17, 43 + y, 2, 1, '#ff99a2');
      px(ctx, 35, 43 + y, 5, 3, '#ff3344');
      px(ctx, 36, 43 + y, 2, 1, '#ff99a2');
    } else if (dir === 1) {
      // BACK-RIGHT 3/4 VIEW (shown while drifting — matches dir===0 stripe, spoiler & twin taillights!)
      drawRollingTire(ctx, 41, 29 + y, 8, 10, frame);
      px(ctx, 11, 41 + y, 30, 3, '#3b4052');
      drawRollingTire(ctx, 5, 34 + y, 10, 15, frame);
      drawRollingTire(ctx, 37, 33 + y, 10, 15, (frame + 1) % 4);
      // Sculpted body shell (rear spoiler drawn after driver & tail so driver never clips through it!)
      boxOut(ctx, 11, 30 + y, 32, 15, c.kartTrim, '#10131e');
      px(ctx, 13, 31 + y, 28, 12, c.kartColor);
      px(ctx, 15, 31 + y, 24, 4, c.accentColor);
      // Center white racing paint stripe (shifted slightly left for 3/4 rear angle)
      px(ctx, 21, 31 + y, 6, 11, c.kartTrim);
      px(ctx, 22, 32 + y, 4, 9, '#ffffff');
      // Rear bumper with BOTH matching red taillights & specular highlights!
      boxOut(ctx, 12, 42 + y, 26, 5, '#2a2f3d', '#0e1017');
      px(ctx, 14, 43 + y, 5, 3, '#ff3344');
      px(ctx, 15, 43 + y, 2, 1, '#ff99a2');
      px(ctx, 31, 43 + y, 5, 3, '#ff3344');
      px(ctx, 32, 43 + y, 2, 1, '#ff99a2');
    } else if (dir === 2) {
      // SIDE PROFILE (facing right) — Spinning 4-spoke alloy wheels!
      boxOut(ctx, 7, 30 + y, 42, 13, c.kartTrim, '#10131e');
      px(ctx, 9, 31 + y, 38, 10, c.kartColor);
      px(ctx, 12, 31 + y, 26, 3, c.accentColor);
      boxOut(ctx, 38, 33 + y, 12, 9, c.kartColor, '#10131e');
      px(ctx, 40, 34 + y, 8, 3, c.accentColor);
      px(ctx, 32, 23 + y, 3, 8, '#262b38');
      px(ctx, 30, 22 + y, 6, 2, '#14171f');
      boxOut(ctx, 6, 25 + y, 8, 6, c.kartTrim, '#10131e');
      px(ctx, 7, 26 + y, 6, 2, c.accentColor);
      // True rotating spoked wheels!
      drawSpinningSideWheel(ctx, 15, 42 + y, 6, frame);
      drawSpinningSideWheel(ctx, 41, 43 + y, 5, frame);
    } else if (dir === 3) {
      // FRONT-RIGHT 3/4 VIEW (rear spoiler peeking behind driver + matches dir===4 hood, headlights & bumper!)
      boxOut(ctx, 8, 25 + y, 33, 5, c.kartColor, '#10131e');
      px(ctx, 10, 26 + y, 29, 1, c.accentColor);
      px(ctx, 9, 27 + y, 2, 2, c.kartTrim);
      drawRollingTire(ctx, 6, 30 + y, 8, 10, (4 - (frame % 4)) % 4);
      drawRollingTire(ctx, 9, 35 + y, 10, 14, (4 - (frame % 4)) % 4);
      drawRollingTire(ctx, 40, 34 + y, 10, 14, (4 - (frame % 4)) % 4);
      boxOut(ctx, 11, 30 + y, 34, 14, c.kartTrim, '#10131e');
      px(ctx, 13, 31 + y, 30, 11, c.kartColor);
      boxOut(ctx, 22, 32 + y, 15, 9, c.accentColor, c.kartTrim);
      px(ctx, 17, 34 + y, 4, 4, '#fff7b2');
      px(ctx, 18, 34 + y, 2, 1, '#ffffff');
      px(ctx, 38, 34 + y, 4, 4, '#fff7b2');
      px(ctx, 39, 34 + y, 2, 1, '#ffffff');
      boxOut(ctx, 14, 42 + y, 30, 4, '#2a2f3d', '#0e1017');
    } else {
      // FRONT VIEW (dir === 4) — rear spoiler peeking cleanly behind driver shoulders!
      boxOut(ctx, 11, 25 + y, 34, 5, c.kartColor, '#10131e');
      px(ctx, 13, 26 + y, 30, 1, c.accentColor);
      px(ctx, 12, 27 + y, 2, 2, c.kartTrim);
      px(ctx, 42, 27 + y, 2, 2, c.kartTrim);
      drawRollingTire(ctx, 6, 35 + y, 10, 14, (4 - (frame % 4)) % 4);
      drawRollingTire(ctx, 40, 35 + y, 10, 14, (4 - (frame % 4)) % 4);
      boxOut(ctx, 12, 30 + y, 32, 14, c.kartTrim, '#10131e');
      px(ctx, 14, 31 + y, 28, 11, c.kartColor);
      boxOut(ctx, 20, 32 + y, 16, 9, c.accentColor, c.kartTrim);
      px(ctx, 15, 34 + y, 4, 4, '#fff7b2');
      px(ctx, 16, 34 + y, 2, 1, '#ffffff');
      px(ctx, 37, 34 + y, 4, 4, '#fff7b2');
      px(ctx, 38, 34 + y, 2, 1, '#ffffff');
      boxOut(ctx, 13, 42 + y, 30, 4, '#2a2f3d', '#0e1017');
    }

    // --- HIGH-DETAIL PET DRIVER ---
    var hx = dir === 1 ? 19 : (dir === 2 ? 17 : (dir === 3 ? 20 : 18));
    var hy = 8 + y;

    // Driver torso / jersey / collar (clamped to cockpit height on rear views so it never pokes below spoiler)
    var torsoH = (dir === 0 || dir === 1) ? 7 : 9;
    boxOut(ctx, hx + 2, hy + 16, 16, torsoH, c.id === 'frank' ? '#1e3a6e' : c.coatShade, '#10131e');
    if (c.id === 'frank' && (dir === 0 || dir === 1)) {
      // Frank's iconic #00 football jersey on his back!
      px(ctx, hx + 3, hy + 17, 14, 1, '#d62839');
      px(ctx, hx + 4, hy + 18, 5, 4, '#ffffff');
      px(ctx, hx + 6, hy + 19, 1, 2, '#1e3a6e');
      px(ctx, hx + 11, hy + 18, 5, 4, '#ffffff');
      px(ctx, hx + 13, hy + 19, 1, 2, '#1e3a6e');
    } else {
      px(ctx, hx + 4, hy + 17, 12, torsoH - 3, c.coat);
      px(ctx, hx + 3, hy + 17, 14, 3, c.collarColor);
    }

    // Tail connected at the lower back/base of the character for side profile (D2 & mirrored D6)
    if (dir === 2) {
      var swag = (frame === 1) ? 1 : (frame === 3 ? -1 : 0);
      if (c.id === 'frank') {
        // Curly pug tail seated at base of lower back (overlaps torso edge at hx+2)
        boxOut(ctx, hx - 2, hy + 18, 6, 6, '#e3d2b6', '#241c12');
        px(ctx, hx, hy + 20, 2, 2, '#bfa884');
      } else if (c.id === 'bella' || c.id === 'tori') {
        var catCol = c.id === 'tori' ? '#5e626e' : '#101118';
        var catTip = c.id === 'tori' ? '#e3ba96' : '#2a2d3b';
        // Solid tail base anchored to character's lower back (hx+2, hy+20..22)
        px(ctx, hx - 1, hy + 20, 5, 3, catCol);
        // Upright curving cat tail stem & swaying tip rising from the base
        px(ctx, hx - 2, hy + 14 + swag, 3, 8 - swag, catCol);
        px(ctx, hx - 4, hy + 12 + swag, 4, 3, catTip);
        if (c.id === 'bella') dot(ctx, hx - 3, hy + 13 + swag, '#484d63');
      } else if (c.id === 'lexi' || c.id === 'maxi' || c.id === 'tito' || c.id === 'dale') {
        var tailCol = c.id === 'dale' ? '#3a3e4a' : c.coat;
        // Solid tail base anchored to character's lower back
        px(ctx, hx - 1, hy + 20, 5, 4, tailCol);
        // Fluffy wagging plume curling up from the base
        boxOut(ctx, hx - 3, hy + 16 + swag, 7, 6, tailCol, '#141620');
        px(ctx, hx - 2, hy + 17 + swag, 4, 3, c.coatHi);
      }
    }

    // Driver Head & Ears
    var headW = c.id === 'bruno' ? 22 : 20;
    var headH = c.id === 'winston' ? 18 : 17;
    var hOff = c.id === 'bruno' ? -1 : 0;

    if (c.id === 'charlie' || c.id === 'bella' || c.id === 'winston' || c.id === 'dale' || c.id === 'tori') {
      var earH = (c.id === 'charlie' || c.id === 'dale' || c.id === 'tori') ? 9 : 8;
      boxOut(ctx, hx + 1, hy - earH + 3, 5, earH, c.earColor, '#0e1017');
      boxOut(ctx, hx + 14, hy - earH + 3, 5, earH, c.earColor, '#0e1017');
      if (dir >= 2) {
        if (c.id === 'charlie') {
          if (dir >= 3) px(ctx, hx + 3, hy - 1, 2, 4, '#cf8b3c');
          px(ctx, hx + 15, hy - 1, 2, 4, '#cf8b3c');
        } else if (c.id === 'dale' || c.id === 'tori') {
          if (dir >= 3) px(ctx, hx + 3, hy - 1, 2, 4, '#dfb4a0');
          px(ctx, hx + 15, hy - 1, 2, 4, '#dfb4a0');
        }
      } else {
        // Rear & diagonal-rear views show the solid shaded backs of upright ears
        px(ctx, hx + 2, hy - earH + 5, 3, earH - 4, c.earShade);
        px(ctx, hx + 15, hy - earH + 5, 3, earH - 4, c.earShade);
      }
    } else {
      boxOut(ctx, hx - 4, hy + 3, 6, 10, c.earColor, '#141620');
      boxOut(ctx, hx + headW - 2 + hOff, hy + 3, 6, 10, c.earColor, '#141620');
    }

    boxOut(ctx, hx + hOff, hy + 1, headW, headH, c.coatShade, '#10131e');
    px(ctx, hx + 2 + hOff, hy + 2, headW - 4, headH - 2, c.coat);
    px(ctx, hx + 4 + hOff, hy + 2, headW - 8, 5, c.coatHi);

    // Character-specific head markings visible on track!
    if (c.id === 'ditto') {
      px(ctx, hx + 1, hy + 2, 6, 11, '#a65822');
      px(ctx, hx + 13, hy + 2, 6, 11, '#a65822');
      px(ctx, hx + 7, hy + 2, 6, 13, '#ffffff');
    } else if (c.id === 'charlie') {
      px(ctx, hx + 2, hy + 2, 16, 6, '#231e1b');
      if (dir === 0) {
        px(ctx, hx + 3, hy + 6, 14, 9, '#2e2722');
      } else if (dir === 1) {
        // Consistent dark Shepherd back-of-head wrapping into 3/4 rear view (tan cheek peeks on right)
        px(ctx, hx + 2, hy + 6, 12, 9, '#2e2722');
      } else if (dir === 2) {
        // Dark back-of-head wrap behind the eye on side profile
        px(ctx, hx + 2, hy + 6, 7, 8, '#2e2722');
      }
    } else if (c.id === 'dale') {
      // Dale's dark charcoal husky saddle on his back + red snowflake bandana!
      if (dir === 0 || dir === 1) px(ctx, hx + 3, hy + 17, 14, 5, '#2e3138');
      boxOut(ctx, hx + 4, hy + 17, 12, 5, '#b81d2c', '#4d0810');
      dot(ctx, hx + 7, hy + 19, '#ffffff');
      dot(ctx, hx + 10, hy + 18, '#ffffff');
      dot(ctx, hx + 13, hy + 19, '#ffffff');
    } else if (c.id === 'tori') {
      // Tori's warm peach/cream dilute-tortie patches — consistent across rear (0) & diagonal rear (1/7)!
      if (dir === 0) {
        px(ctx, hx + 3, hy + 3, 6, 4, '#ecc59e');
        px(ctx, hx + 11, hy + 4, 6, 4, '#dfb28c');
        px(ctx, hx + 6, hy + 10, 8, 5, '#e3ba96');
      } else if (dir === 1) {
        px(ctx, hx + 2, hy + 3, 6, 4, '#ecc59e');
        px(ctx, hx + 10, hy + 4, 6, 4, '#dfb28c');
        px(ctx, hx + 4, hy + 10, 8, 5, '#e3ba96');
      } else {
        px(ctx, hx + 4, hy + 3, 6, 4, '#ecc59e');
        px(ctx, hx + 12, hy + 4, 5, 4, '#dfb28c');
      }
    } else if (c.id === 'lucy') {
      // Twin bright RED POLKA-DOT EAR BOWS!
      boxOut(ctx, hx - 2, hy - 2, 7, 5, '#e62236', '#4d0810');
      dot(ctx, hx, hy, '#ffffff');
      dot(ctx, hx + 2, hy + 1, '#ffffff');
      boxOut(ctx, hx + 15, hy - 2, 7, 5, '#e62236', '#4d0810');
      dot(ctx, hx + 17, hy, '#ffffff');
      dot(ctx, hx + 19, hy + 1, '#ffffff');
    } else if (c.id === 'bruno') {
      px(ctx, hx + 1, hy + 2, 18, 4, '#faebd0');
      boxOut(ctx, hx + 5, hy + 17, 10, 5, '#6d7582', '#262a33');
      px(ctx, hx + 9, hy + 18, 2, 3, '#ffffff');
    } else if (c.id === 'frank') {
      if (dir >= 2) px(ctx, hx + (dir === 2 ? 12 : 5), hy + 8, 10, 7, '#23232b');
      px(ctx, hx + 3, hy + 16, 14, 3, '#f2c94c');
    }

    // Face features for side / 3/4 front / front views
    if (dir === 2) {
      boxOut(ctx, hx + 16, hy + 7, 7, 7, c.id === 'frank' ? '#23232b' : c.coat, '#10131e');
      px(ctx, hx + 20, hy + 8, 3, 3, c.id === 'tori' ? '#d99595' : '#141418');
      px(ctx, hx + 13, hy + 6, 3, 3, (c.id === 'bella' || c.id === 'tori') ? '#c8de68' : ((c.id === 'maxi' || c.id === 'dale') ? '#70441f' : '#141418'));
      if (c.id === 'bruno') px(ctx, hx + 19, hy + 14, 3, 3, '#ff698e');
    } else if (dir === 3 || dir === 4) {
      var sh = dir === 3 ? 2 : 0;
      if (c.id === 'maxi') {
        // Happy squinted blue right eye + brown left eye + open panting smile
        px(ctx, hx + 3 + sh, hy + 7, 4, 2, '#4fd6ff');
        dot(ctx, hx + 4 + sh, hy + 7, '#0d1a26');
        px(ctx, hx + 12 + sh, hy + 7, 4, 2, '#70401c');
        dot(ctx, hx + 13 + sh, hy + 7, '#1a0d05');
        px(ctx, hx + 7 + sh, hy + 13, 6, 2, '#331c1c');
        px(ctx, hx + 8 + sh, hy + 14, 4, 2, '#ff6e91');
      } else if (c.id === 'bella' || c.id === 'tori') {
        var catEye = c.id === 'tori' ? '#b5c95c' : '#dcf564';
        px(ctx, hx + 3 + sh, hy + 6, 5, 4, catEye);
        px(ctx, hx + 5 + sh, hy + 6, 1, 4, '#090a0e');
        px(ctx, hx + 11 + sh, hy + 6, 5, 4, catEye);
        px(ctx, hx + 13 + sh, hy + 6, 1, 4, '#090a0e');
      } else {
        px(ctx, hx + 4 + sh, hy + 6, 3, 3, c.id === 'dale' ? '#70441f' : '#141418');
        dot(ctx, hx + 4 + sh, hy + 6, '#ffffff');
        px(ctx, hx + 12 + sh, hy + 6, 3, 3, c.id === 'dale' ? '#70441f' : '#141418');
        dot(ctx, hx + 12 + sh, hy + 6, '#ffffff');
      }
      px(ctx, hx + 8 + sh, hy + 10, 4, 3, c.id === 'tori' ? '#d99595' : (c.id === 'maxi' || c.id === 'tito' ? '#593737' : '#141418'));
      if (c.id === 'bruno') px(ctx, hx + 8 + sh, hy + 14, 4, 3, '#ff698e');
      if (c.id === 'bella' || c.id === 'tori') px(ctx, hx + 7 + sh, hy + 17, 6, 6, '#ffffff');
    }

    // --- REAR & 3/4 REAR LAYER: RAISED WAGGING TAIL BEHIND SOLID FOREGROUND SPOILER ---
    if (dir === 0 || dir === 1) {
      var rtx = dir === 1 ? hx + 4 : hx + 7;
      var rty = hy + 17; // Raised so the wagging tail clearly peeks above the spoiler!
      var wag = (frame === 1) ? 2 : (frame === 3 ? -2 : 0);
      if (c.id === 'frank') {
        var fw = wag >> 1;
        boxOut(ctx, rtx + fw, rty - 3, 6, 6, '#e3d2b6', '#241c12');
        px(ctx, rtx + 2 + fw, rty - 1, 2, 2, '#bfa884');
      } else if (c.id === 'bella' || c.id === 'tori') {
        var cw = wag >> 1;
        var cxTail = rtx + 1 + cw;
        px(ctx, cxTail, rty - 5, 3, 9, c.id === 'tori' ? '#5e626e' : '#101118');
        px(ctx, cxTail + 2, rty - 7, 4, 3, c.id === 'tori' ? '#e3ba96' : '#2a2d3b');
        if (c.id === 'bella') dot(ctx, cxTail + 3, rty - 6, '#484d63');
      } else if (c.id === 'lexi' || c.id === 'maxi' || c.id === 'tito' || c.id === 'dale') {
        boxOut(ctx, rtx - 1 + wag, rty - 3, 8, 7, c.id === 'dale' ? '#3a3e4a' : c.coat, '#141620');
        px(ctx, rtx + wag, rty - 2, 5, 3, c.coatHi);
      }

      // Foreground Rear Spoiler (drawn in front of driver & tail base so nothing clips through!)
      if (dir === 0) {
        boxOut(ctx, 12, 28 + y, 32, 4, c.kartColor, '#10131e');
        px(ctx, 14, 29 + y, 28, 1, c.accentColor);
      } else {
        boxOut(ctx, 10, 28 + y, 30, 4, c.kartColor, '#10131e');
        px(ctx, 12, 29 + y, 26, 1, c.accentColor);
      }
    }

    return g.canvas;
  }

  // Helper: Draw crisp pixel-art shaded circle with 1px dark outline
  function pixelCircle(ctx, cx, cy, r, fill, outline) {
    var r2 = r * r;
    var ro2 = (r + 1) * (r + 1);
    for (var y = -r - 1; y <= r + 1; y++) {
      for (var x = -r - 1; x <= r + 1; x++) {
        var d2 = x * x + y * y;
        if (d2 <= r2) {
          dot(ctx, cx + x, cy + y, fill);
        } else if (d2 <= ro2) {
          dot(ctx, cx + x, cy + y, outline);
        }
      }
    }
  }

  // --- 32x32 DETAILED POWER-UP ITEM SPRITES ---
  function drawItemSprite(type) {
    var g = makeCanvas(32, 32);
    var ctx = g.ctx;
    if (type === 'box' || type === 'box2') {
      // Isometric 3D Glowing Crystal Item Cube!
      var alt = type === 'box2';
      // 3D Cube Silhouette Outline
      ctx.fillStyle = '#2b1600';
      ctx.beginPath();
      ctx.moveTo(16, 1);
      ctx.lineTo(30, 8);
      ctx.lineTo(30, 23);
      ctx.lineTo(16, 30);
      ctx.lineTo(2, 23);
      ctx.lineTo(2, 8);
      ctx.closePath();
      ctx.fill();

      // Top Sunlit Diamond Face
      ctx.fillStyle = alt ? '#fff394' : '#ffe45c';
      ctx.beginPath();
      ctx.moveTo(16, 3);
      ctx.lineTo(28, 9);
      ctx.lineTo(16, 15);
      ctx.lineTo(4, 9);
      ctx.closePath();
      ctx.fill();
      // Iridescent top crystal sheen
      ctx.fillStyle = alt ? '#9bf6ff' : '#ffffff';
      ctx.beginPath();
      ctx.moveTo(16, 4);
      ctx.lineTo(23, 8);
      ctx.lineTo(16, 11);
      ctx.lineTo(9, 8);
      ctx.closePath();
      ctx.fill();

      // Left Mid-Lit Bevel Face
      ctx.fillStyle = alt ? '#ffad29' : '#ff9914';
      ctx.beginPath();
      ctx.moveTo(4, 10);
      ctx.lineTo(15, 16);
      ctx.lineTo(15, 28);
      ctx.lineTo(4, 22);
      ctx.closePath();
      ctx.fill();
      // Left facet highlight strip
      ctx.fillStyle = alt ? '#ffd670' : '#ffbf47';
      px(ctx, 6, 13, 3, 9, alt ? '#ffd670' : '#ffbf47');

      // Right Deep-Shaded Bevel Face
      ctx.fillStyle = alt ? '#e06400' : '#cc5500';
      ctx.beginPath();
      ctx.moveTo(17, 16);
      ctx.lineTo(28, 10);
      ctx.lineTo(28, 22);
      ctx.lineTo(17, 28);
      ctx.closePath();
      ctx.fill();
      // Iridescent pink/cyan crystal reflection on right face
      px(ctx, 23, 14, 3, 8, alt ? '#ff70c8' : '#5ce8ff');

      // Glowing crisp bevel ridge lines
      ctx.strokeStyle = '#fff9d6';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4, 9);
      ctx.lineTo(16, 15);
      ctx.lineTo(28, 9);
      ctx.moveTo(16, 15);
      ctx.lineTo(16, 29);
      ctx.stroke();

      // Embossed 3D "?" centered with dark drop shadow
      px(ctx, 13, 12, 8, 2, '#4d1f00');
      px(ctx, 19, 14, 2, 4, '#4d1f00');
      px(ctx, 16, 17, 4, 2, '#4d1f00');
      px(ctx, 16, 19, 2, 2, '#4d1f00');
      px(ctx, 16, 23, 2, 2, '#4d1f00');

      px(ctx, 12, 11, 8, 2, '#ffffff');
      px(ctx, 18, 13, 2, 4, '#ffffff');
      px(ctx, 15, 16, 4, 2, '#ffffff');
      px(ctx, 15, 18, 2, 2, '#ffffff');
      px(ctx, 15, 22, 2, 2, '#ffffff');
    } else if (type === 'treat' || type === 'triple_treat') {
      var bone = function (ox, oy) {
        boxOut(ctx, ox + 3, oy + 5, 16, 6, '#f2c97d', '#5c3c14');
        boxOut(ctx, ox, oy + 2, 6, 6, '#f2c97d', '#5c3c14');
        boxOut(ctx, ox, oy + 8, 6, 6, '#f2c97d', '#5c3c14');
        boxOut(ctx, ox + 16, oy + 2, 6, 6, '#f2c97d', '#5c3c14');
        boxOut(ctx, ox + 16, oy + 8, 6, 6, '#f2c97d', '#5c3c14');
        px(ctx, ox + 4, oy + 7, 14, 2, '#fff0c4');
      };
      if (type === 'treat') bone(5, 8);
      else { bone(1, 2); bone(9, 10); bone(3, 17); }
    } else if (type === 'tennis') {
      // Truly round pixel-art Tennis Ball with spherical shading & curved white seams!
      pixelCircle(ctx, 16, 16, 12, '#b8f01f', '#243b06');
      // Spherical shadow along lower-right & bright sunlit upper-left highlight
      for (var ty = -11; ty <= 11; ty++) {
        for (var tx = -11; tx <= 11; tx++) {
          var td2 = tx * tx + ty * ty;
          if (td2 > 121) continue;
          if (tx + ty > 7) dot(ctx, 16 + tx, 16 + ty, '#8cc714');
          else if (tx + ty < -6 && td2 < 95) dot(ctx, 16 + tx, 16 + ty, '#e3ff7a');
        }
      }
      // Glossy fuzzy specular spot
      px(ctx, 10, 9, 4, 2, '#f5ffcc');
      px(ctx, 9, 11, 2, 2, '#f5ffcc');
      // Curved white tennis seams (left arc & right arc)
      var seamL = [[7, 10], [8, 11], [9, 12], [10, 14], [10, 16], [10, 18], [9, 20], [8, 21], [7, 22]];
      var seamR = [[25, 10], [24, 11], [23, 12], [22, 14], [22, 16], [22, 18], [23, 20], [24, 21], [25, 22]];
      for (var si = 0; si < seamL.length; si++) {
        px(ctx, seamL[si][0], seamL[si][1], 2, 2, '#ffffff');
        px(ctx, seamR[si][0] - 1, seamR[si][1], 2, 2, '#ffffff');
      }
    } else if (type === 'squeaky') {
      // Truly round glossy red Squeaky Ball with golden paw/squeaker emblem & shine!
      pixelCircle(ctx, 16, 16, 12, '#f02b42', '#4d0610');
      for (var sy = -11; sy <= 11; sy++) {
        for (var sx = -11; sx <= 11; sx++) {
          var sd2 = sx * sx + sy * sy;
          if (sd2 > 121) continue;
          if (sx + sy > 7) dot(ctx, 16 + sx, 16 + sy, '#b51428');
          else if (sx + sy < -6 && sd2 < 95) dot(ctx, 16 + sx, 16 + sy, '#ff6e7f');
        }
      }
      // Curved specular rubber shine
      px(ctx, 9, 8, 5, 2, '#ffd6dc');
      px(ctx, 8, 10, 3, 2, '#ffffff');
      // Golden center squeaker / paw target
      pixelCircle(ctx, 16, 16, 4, '#ffe066', '#9e1022');
      px(ctx, 15, 15, 2, 2, '#ffffff');
      // Little yellow racing stripe band around equator
      px(ctx, 6, 15, 5, 2, '#ffd54f');
      px(ctx, 21, 15, 5, 2, '#ffd54f');
    } else if (type === 'yarn') {
      // Truly round magenta Yarn Ball with wound yarn strands & trailing string!
      pixelCircle(ctx, 15, 15, 11, '#f042a5', '#4a082d');
      for (var yy = -10; yy <= 10; yy++) {
        for (var yx = -10; yx <= 10; yx++) {
          if (yx * yx + yy * yy > 100) continue;
          if (yx + yy > 6) dot(ctx, 15 + yx, 15 + yy, '#b51b71');
          else if (yx + yy < -5) dot(ctx, 15 + yx, 15 + yy, '#ff80ca');
        }
      }
      // Diagonal wound yarn grooves
      for (var k = -8; k <= 8; k++) {
        if (k * k + (k - 4) * (k - 4) < 92) dot(ctx, 15 + k, 11 + k, '#871052');
        if (k * k + (k + 4) * (k + 4) < 92) dot(ctx, 15 + k, 19 + k, '#871052');
        if (k * k + (-k) * (-k) < 92) dot(ctx, 15 + k, 15 - k, '#871052');
      }
      // Trailing yarn tail
      px(ctx, 22, 23, 5, 2, '#ff66be');
      px(ctx, 25, 25, 5, 2, '#e6399b');
    } else if (type === 'star') {
      boxOut(ctx, 12, 2, 8, 28, '#ffd54f', '#6b4200');
      boxOut(ctx, 2, 11, 28, 8, '#ffd54f', '#6b4200');
      px(ctx, 8, 8, 16, 16, '#ffef85');
      px(ctx, 12, 12, 3, 6, '#141620');
      px(ctx, 17, 12, 3, 6, '#141620');
    } else if (type === 'squirrel') {
      boxOut(ctx, 18, 4, 10, 18, '#a85923', '#3b1c08');
      px(ctx, 20, 6, 6, 14, '#d17838');
      boxOut(ctx, 7, 11, 13, 14, '#b86428', '#3b1c08');
      boxOut(ctx, 6, 6, 11, 10, '#cf7636', '#3b1c08');
      px(ctx, 9, 9, 2, 2, '#111');
      boxOut(ctx, 3, 17, 6, 6, '#6e3b17', '#261206');
    } else if (type === 'coin') {
      boxOut(ctx, 6, 4, 20, 24, '#e69b00', '#593700');
      px(ctx, 8, 6, 16, 20, '#ffd54f');
      px(ctx, 10, 7, 12, 18, '#fff099');
      // Crisp paw print
      px(ctx, 13, 15, 6, 6, '#b86e00');
      px(ctx, 11, 11, 3, 3, '#b86e00');
      px(ctx, 15, 10, 3, 3, '#b86e00');
      px(ctx, 19, 11, 3, 3, '#b86e00');
    } else if (type === 'turkey' || type === 'turkey_flap') {
      // Flying Turkey! Colorful autumn fanned tail feathers + flapping wings + red wattle!
      var flapDown = type === 'turkey_flap';
      // Fanned tail feathers in back
      boxOut(ctx, 8, 2, 16, 14, '#e63946', '#3d0c11');
      px(ctx, 10, 4, 4, 9, '#ff9e00');
      px(ctx, 14, 3, 4, 10, '#ffd54f');
      px(ctx, 18, 4, 4, 9, '#ff6b00');
      px(ctx, 10, 3, 12, 2, '#fff5b8');
      // Flapping wings!
      var wy = flapDown ? 17 : 8;
      boxOut(ctx, 1, wy, 9, 8, '#7a4722', '#261206');
      px(ctx, 2, wy + 2, 6, 3, '#a86534');
      boxOut(ctx, 22, wy, 9, 8, '#7a4722', '#261206');
      px(ctx, 24, wy + 2, 6, 3, '#a86534');
      // Plump turkey body
      boxOut(ctx, 9, 12, 14, 14, '#6e3d1c', '#211005');
      px(ctx, 11, 14, 10, 10, '#96562a');
      px(ctx, 13, 15, 6, 5, '#b87240');
      // Turkey head, beak & red wattle/snood
      boxOut(ctx, 12, 9, 8, 8, '#a64d3a', '#2e0e08');
      px(ctx, 13, 11, 2, 2, '#ffffff');
      dot(ctx, 14, 12, '#111116');
      px(ctx, 17, 11, 2, 2, '#ffffff');
      dot(ctx, 17, 12, '#111116');
      boxOut(ctx, 14, 14, 4, 4, '#ffd54f', '#5c3c00'); // beak
      px(ctx, 17, 16, 3, 5, '#e62236'); // bright red wattle!
      // Little dangling turkey feet
      px(ctx, 12, 26, 2, 4, '#ff9e00');
      px(ctx, 18, 26, 2, 4, '#ff9e00');
    } else if (type === 'egg') {
      // Crisp white/cream Turkey Egg with glossy shine!
      pixelCircle(ctx, 16, 18, 9, '#fff7e6', '#4a3c28');
      pixelCircle(ctx, 16, 13, 7, '#fff7e6', '#4a3c28');
      px(ctx, 10, 13, 12, 9, '#fff7e6');
      px(ctx, 12, 11, 4, 4, '#ffffff');
      px(ctx, 18, 20, 4, 4, '#e6d6b8');
      // Subtle speckle dots
      dot(ctx, 19, 14, '#c7ae87');
      dot(ctx, 13, 21, '#c7ae87');
      dot(ctx, 21, 18, '#c7ae87');
    } else if (type === 'leash') {
      // Retractable Leash! Teal ergonomic handle + coiled cord + shiny golden snap-hook!
      boxOut(ctx, 3, 8, 16, 16, '#14b8a6', '#0a3d38');
      px(ctx, 5, 10, 12, 12, '#2dd4bf');
      // Handle finger cutout
      boxOut(ctx, 6, 13, 5, 7, '#0d2624', '#0a3d38');
      // Red thumb brake button on top
      boxOut(ctx, 11, 5, 6, 5, '#ff4d6d', '#4d0a16');
      // Extending bright neon-yellow leash cord!
      px(ctx, 18, 15, 6, 3, '#ffd54f');
      px(ctx, 18, 16, 6, 1, '#fff8b8');
      // Shiny brass snap-clasp at tip
      boxOut(ctx, 23, 12, 7, 9, '#f5b800', '#4d3200');
      px(ctx, 25, 14, 3, 5, '#1b1d26');
      px(ctx, 24, 13, 5, 2, '#fff5a8');
    } else if (type === 'leash_clasp') {
      // Extending Brass Snap-Hook Clasp for 3D Retractable Leash!
      pixelCircle(ctx, 16, 16, 9, '#ffd54f', '#4d3200');
      pixelCircle(ctx, 16, 16, 5, '#fff7b2', '#8c5e00');
      px(ctx, 14, 14, 4, 4, '#ff4d6d');
    } else if (type === 'spaghetti') {
      // Steaming Bowl of Spaghetti with Marinara & Meatballs!
      // Rising steam wisps
      px(ctx, 10, 2, 2, 4, 'rgba(255,255,255,0.75)');
      px(ctx, 16, 1, 2, 4, 'rgba(255,255,255,0.85)');
      px(ctx, 22, 3, 2, 4, 'rgba(255,255,255,0.75)');
      // Mound of golden spaghetti noodles
      boxOut(ctx, 5, 9, 22, 11, '#ffd54f', '#6b4400');
      px(ctx, 7, 10, 18, 8, '#ffe680');
      // Tangled noodle strand lines
      px(ctx, 8, 12, 14, 1, '#d99b1e');
      px(ctx, 10, 14, 15, 1, '#d99b1e');
      px(ctx, 7, 16, 16, 1, '#c48410');
      // Rich red marinara sauce pool in center
      boxOut(ctx, 9, 9, 14, 7, '#d92626', '#6b0a0a');
      px(ctx, 11, 10, 10, 4, '#f03e3e');
      // Two juicy meatballs!
      pixelCircle(ctx, 12, 11, 3, '#7a3b18', '#2e1305');
      dot(ctx, 11, 10, '#a85a2c');
      pixelCircle(ctx, 20, 12, 3, '#7a3b18', '#2e1305');
      dot(ctx, 19, 11, '#a85a2c');
      // Fresh green basil leaf garnish
      px(ctx, 15, 7, 4, 3, '#2fb84f');
      dot(ctx, 16, 8, '#7cf295');
      // Classic ceramic pasta bowl with cobalt rim stripe
      boxOut(ctx, 3, 17, 26, 5, '#ffffff', '#1b2238');
      px(ctx, 5, 19, 22, 2, '#3b74d9');
      boxOut(ctx, 6, 21, 20, 7, '#f2f5fa', '#1b2238');
      px(ctx, 8, 22, 16, 4, '#ffffff');
      px(ctx, 9, 26, 14, 2, '#cbd5e8');
      // Bowl foot
      boxOut(ctx, 10, 27, 12, 3, '#dce4f2', '#1b2238');
    } else if (type === 'milk') {
      // Classic Pixel-Art Fresh Milk Bottle / Carton!
      // Bottle cap (sky blue)
      boxOut(ctx, 11, 2, 10, 5, '#38bdf8', '#0c2c4a');
      px(ctx, 13, 3, 6, 2, '#9be4ff');
      // Bottle neck
      boxOut(ctx, 12, 6, 8, 5, '#f0f7ff', '#1b2b4a');
      px(ctx, 13, 7, 2, 3, '#ffffff');
      // Tapered shoulder & main glossy milk bottle body
      boxOut(ctx, 9, 10, 14, 5, '#e8f4ff', '#1b2b4a');
      boxOut(ctx, 7, 14, 18, 15, '#ffffff', '#1b2b4a');
      // Subtle cool shading on right & crisp highlight on left
      px(ctx, 9, 15, 3, 12, '#ffffff');
      px(ctx, 21, 15, 3, 12, '#cfe4fa');
      px(ctx, 9, 26, 14, 2, '#d8e8fa');
      // Sky-blue label band with crisp white drop/paw emblem!
      px(ctx, 8, 18, 16, 7, '#2979ff');
      px(ctx, 8, 18, 16, 1, '#7ce8ff');
      px(ctx, 8, 24, 16, 1, '#144499');
      // Tiny cute white paw/milk emblem in label center
      px(ctx, 14, 21, 4, 3, '#ffffff');
      dot(ctx, 13, 20, '#ffffff');
      dot(ctx, 16, 19, '#ffffff');
      dot(ctx, 18, 20, '#ffffff');
    } else if (type === 'biscuit_pack') {
      // Trio of 3 Golden Paw-Print Dog Biscuits (+3 Biscuits!)
      var drawMiniBiscuit = function (ox, oy) {
        boxOut(ctx, ox, oy, 13, 15, '#e69b00', '#593700');
        px(ctx, ox + 2, oy + 2, 9, 11, '#ffd54f');
        px(ctx, ox + 3, oy + 3, 7, 9, '#fff099');
        // Tiny paw print
        px(ctx, ox + 5, oy + 8, 3, 3, '#b86e00');
        dot(ctx, ox + 4, oy + 6, '#b86e00');
        dot(ctx, ox + 6, oy + 5, '#b86e00');
        dot(ctx, ox + 8, oy + 6, '#b86e00');
      };
      drawMiniBiscuit(2, 13);
      drawMiniBiscuit(17, 13);
      drawMiniBiscuit(10, 4);
      // Bright sparkle accents
      px(ctx, 4, 5, 2, 2, '#ffffff');
      px(ctx, 26, 6, 2, 2, '#fff8b8');
    }
    return g.canvas;
  }

  // --- 48x60 RICH TRACKSIDE PROPS & VISIBLE BARRIER PANELS ---
  function drawPropSprite(type) {
    // Visible Barrier Panels (36x28 chunky trackside guardrails!)
    if (type.indexOf('barrier_') === 0) {
      var bg = makeCanvas(36, 28);
      var bctx = bg.ctx;
      px(bctx, 2, 24, 32, 4, 'rgba(0,0,0,0.35)');
      if (type === 'barrier_park') {
        // White & red park guardrail + wooden posts
        boxOut(bctx, 3, 6, 6, 20, '#c48f5a', '#2b1b0e');
        boxOut(bctx, 27, 6, 6, 20, '#c48f5a', '#2b1b0e');
        boxOut(bctx, 1, 9, 34, 9, '#ffffff', '#1a1e29');
        px(bctx, 4, 10, 7, 7, '#e63946');
        px(bctx, 18, 10, 7, 7, '#e63946');
        px(bctx, 2, 10, 32, 2, 'rgba(255,255,255,0.45)');
      } else if (type === 'barrier_kitchen') {
        // Brushed steel & oak kitchen safety gate rail
        boxOut(bctx, 3, 6, 5, 20, '#6e7687', '#1a1e29');
        boxOut(bctx, 28, 6, 5, 20, '#6e7687', '#1a1e29');
        boxOut(bctx, 2, 8, 32, 5, '#d49a62', '#3d2410');
        for (var kb = 9; kb <= 25; kb += 4) px(bctx, kb, 13, 2, 11, '#b8c2d4');
        boxOut(bctx, 2, 21, 32, 4, '#8d96a8', '#1a1e29');
      } else if (type === 'barrier_beach') {
        // Wooden boardwalk posts + thick nautical rope
        boxOut(bctx, 3, 5, 7, 21, '#9c6838', '#2b190a');
        px(bctx, 4, 6, 2, 18, '#c78c52');
        boxOut(bctx, 26, 5, 7, 21, '#9c6838', '#2b190a');
        px(bctx, 27, 6, 2, 18, '#c78c52');
        boxOut(bctx, 8, 11, 20, 4, '#f0d28c', '#5e4418');
        boxOut(bctx, 8, 18, 20, 4, '#f0d28c', '#5e4418');
      } else if (type === 'barrier_mud') {
        // Rustic wooden farm rail + stacked tires
        boxOut(bctx, 2, 6, 6, 20, '#784c28', '#211206');
        boxOut(bctx, 28, 6, 6, 20, '#784c28', '#211206');
        boxOut(bctx, 1, 9, 34, 5, '#a86e3b', '#2b1708');
        boxOut(bctx, 1, 17, 34, 5, '#8f5b2e', '#2b1708');
        boxOut(bctx, 12, 14, 12, 11, '#262933', '#0b0c10');
        px(bctx, 15, 17, 6, 5, '#4c5266');
      } else if (type === 'barrier_snow') {
        // Blue & white alpine ski safety fence
        boxOut(bctx, 3, 5, 5, 21, '#38bdf8', '#0c2c4a');
        boxOut(bctx, 28, 5, 5, 21, '#38bdf8', '#0c2c4a');
        boxOut(bctx, 2, 8, 32, 12, '#0ea5e9', '#0c2c4a');
        px(bctx, 4, 10, 7, 8, '#ffffff');
        px(bctx, 18, 10, 7, 8, '#ffffff');
        px(bctx, 2, 7, 32, 3, '#eef8ff'); // snow cap!
      } else if (type === 'barrier_neon') {
        // Glowing cyan/magenta rooftop guardrail
        boxOut(bctx, 3, 6, 6, 20, '#2b244d', '#0b091a');
        boxOut(bctx, 27, 6, 6, 20, '#2b244d', '#0b091a');
        boxOut(bctx, 1, 9, 34, 5, '#ff2e97', '#3b0622');
        px(bctx, 3, 10, 30, 2, '#ff9ed0');
        boxOut(bctx, 1, 17, 34, 4, '#38f2ff', '#073540');
        px(bctx, 3, 18, 30, 1, '#c4fbff');
      } else if (type === 'barrier_toy') {
        // Interlocking colorful plastic toy bricks!
        boxOut(bctx, 2, 10, 16, 15, '#ff595e', '#4a0d10');
        boxOut(bctx, 18, 10, 16, 15, '#ffca3a', '#594205');
        px(bctx, 5, 7, 4, 4, '#ff595e');
        px(bctx, 11, 7, 4, 4, '#ff595e');
        px(bctx, 21, 7, 4, 4, '#ffca3a');
        px(bctx, 27, 7, 4, 4, '#ffca3a');
      } else {
        // barrier_rainbow — shimmering gold & prism rail
        boxOut(bctx, 3, 5, 6, 21, '#ffd54f', '#543500');
        boxOut(bctx, 27, 5, 6, 21, '#ffd54f', '#543500');
        boxOut(bctx, 2, 10, 32, 6, '#38bdf8', '#141038');
        px(bctx, 4, 11, 10, 4, '#ff4d6d');
        px(bctx, 14, 11, 10, 4, '#ffd54f');
        px(bctx, 24, 11, 8, 4, '#4ade80');
      }
      return bg.canvas;
    }

    // Full 48x60 Detailed Trackside Scenery Props
    var g = makeCanvas(48, 60);
    var ctx = g.ctx;

    if (type === 'start_pylon') {
      // Checkered Start/Finish Arch Pylon
      boxOut(ctx, 16, 8, 16, 50, '#dfe6f5', '#121624');
      for (var sy = 10; sy < 54; sy += 6) {
        px(ctx, 18, sy, 6, 6, ((sy / 6) & 1) ? '#141620' : '#ffffff');
        px(ctx, 24, sy, 6, 6, ((sy / 6) & 1) ? '#ffffff' : '#141620');
      }
      boxOut(ctx, 10, 2, 28, 10, '#ffd54f', '#4d3000');
      px(ctx, 14, 5, 20, 4, '#e63946');
    } else if (type === 'tree_oak') {
      px(ctx, 14, 54, 20, 5, 'rgba(0,0,0,0.32)');
      boxOut(ctx, 18, 34, 12, 24, '#6e4326', '#211208');
      px(ctx, 20, 36, 4, 20, '#8f5b38');
      boxOut(ctx, 6, 14, 36, 24, '#1f6e33', '#0c2e14');
      boxOut(ctx, 10, 6, 28, 26, '#2d9447', '#0c2e14');
      px(ctx, 14, 9, 18, 12, '#4cc466');
      px(ctx, 17, 10, 10, 6, '#7be08f');
    } else if (type === 'tree_blossom') {
      px(ctx, 14, 54, 20, 5, 'rgba(0,0,0,0.32)');
      boxOut(ctx, 18, 34, 12, 24, '#6b4636', '#211208');
      boxOut(ctx, 6, 14, 36, 24, '#d95b8e', '#4d142c');
      boxOut(ctx, 10, 6, 28, 25, '#ff85b3', '#4d142c');
      px(ctx, 14, 9, 18, 10, '#ffb8d4');
      px(ctx, 19, 11, 8, 5, '#ffe3ee');
    } else if (type === 'hydrant') {
      boxOut(ctx, 14, 50, 20, 8, '#8c1620', '#2b060a');
      boxOut(ctx, 16, 24, 16, 28, '#d62839', '#3b080e');
      px(ctx, 19, 26, 5, 23, '#ff5e6c');
      boxOut(ctx, 10, 30, 6, 8, '#a81c28', '#3b080e');
      boxOut(ctx, 32, 30, 6, 8, '#a81c28', '#3b080e');
      boxOut(ctx, 13, 19, 22, 6, '#a81c28', '#3b080e');
      boxOut(ctx, 17, 12, 14, 8, '#d62839', '#3b080e');
      boxOut(ctx, 21, 8, 6, 5, '#ff7582', '#3b080e');
    } else if (type === 'doghouse') {
      boxOut(ctx, 6, 26, 36, 32, '#c27f42', '#2b190a');
      px(ctx, 9, 28, 30, 28, '#de9b5b');
      // Plank seams
      for (var dy = 34; dy < 54; dy += 7) px(ctx, 8, dy, 32, 1, '#a66932');
      // Pitched red roof
      boxOut(ctx, 2, 20, 44, 9, '#b82525', '#3b0a0a');
      boxOut(ctx, 8, 12, 32, 9, '#d93838', '#3b0a0a');
      boxOut(ctx, 15, 6, 18, 7, '#f05454', '#3b0a0a');
      // Doorway + bone plaque
      boxOut(ctx, 16, 35, 16, 23, '#171212', '#3b2412');
      px(ctx, 19, 27, 10, 4, '#fff2c4');
    } else if (type === 'park_bench') {
      boxOut(ctx, 6, 44, 5, 14, '#2a2e3b', '#0d0e14');
      boxOut(ctx, 37, 44, 5, 14, '#2a2e3b', '#0d0e14');
      boxOut(ctx, 4, 28, 40, 8, '#b5743c', '#2b190a');
      boxOut(ctx, 4, 38, 40, 8, '#cf8c4e', '#2b190a');
      px(ctx, 6, 30, 36, 2, '#e8ab6f');
    } else if (type === 'flower_bush') {
      boxOut(ctx, 6, 34, 36, 24, '#237838', '#0c2e14');
      px(ctx, 10, 30, 28, 22, '#35a64e');
      px(ctx, 13, 36, 4, 4, '#ffd54f');
      px(ctx, 26, 33, 4, 4, '#ff5983');
      px(ctx, 33, 42, 4, 4, '#ffffff');
      px(ctx, 18, 46, 4, 4, '#56c2ff');
    } else if (type === 'stool') {
      boxOut(ctx, 11, 30, 5, 28, '#555c6e', '#1a1e29');
      boxOut(ctx, 32, 30, 5, 28, '#555c6e', '#1a1e29');
      px(ctx, 14, 44, 20, 3, '#7e889e');
      boxOut(ctx, 6, 21, 36, 10, '#c77f3c', '#3b210b');
      px(ctx, 9, 22, 30, 4, '#ebaa67');
    } else if (type === 'pet_bowl') {
      boxOut(ctx, 6, 40, 36, 18, '#2979ff', '#0d2659');
      px(ctx, 9, 42, 30, 5, '#6eb0ff');
      // Kibble mound!
      boxOut(ctx, 11, 34, 26, 10, '#8c5326', '#2b1708');
      px(ctx, 15, 36, 4, 3, '#b5723c');
      px(ctx, 24, 35, 5, 3, '#b5723c');
      px(ctx, 21, 47, 6, 4, '#ffffff');
    } else if (type === 'herb_pot') {
      boxOut(ctx, 12, 36, 24, 22, '#c95e34', '#401a0a');
      boxOut(ctx, 9, 32, 30, 7, '#e07246', '#401a0a');
      boxOut(ctx, 12, 12, 24, 22, '#2d9447', '#0c2e14');
      px(ctx, 16, 15, 14, 12, '#52cc6e');
    } else if (type === 'roomba') {
      px(ctx, 4, 52, 40, 6, 'rgba(0,0,0,0.4)');
      boxOut(ctx, 4, 36, 40, 19, '#1f232e', '#090a0f');
      px(ctx, 7, 37, 34, 15, '#3d4559');
      px(ctx, 11, 39, 26, 10, '#5a6580');
      boxOut(ctx, 20, 41, 8, 7, '#38f26e', '#0d401c');
      px(ctx, 10, 48, 28, 3, '#1a1e29');
    } else if (type === 'palm') {
      boxOut(ctx, 21, 22, 8, 36, '#9c6838', '#2b190a');
      for (var py = 26; py < 56; py += 6) px(ctx, 22, py, 6, 2, '#784c24');
      boxOut(ctx, 3, 12, 20, 8, '#288f3d', '#0c2e14');
      boxOut(ctx, 25, 12, 20, 8, '#288f3d', '#0c2e14');
      boxOut(ctx, 8, 5, 32, 9, '#48c45e', '#0c2e14');
      boxOut(ctx, 1, 18, 12, 6, '#1f7030', '#0c2e14');
      boxOut(ctx, 35, 18, 12, 6, '#1f7030', '#0c2e14');
      boxOut(ctx, 18, 19, 6, 6, '#5c3b1e', '#1f1208');
      boxOut(ctx, 25, 19, 6, 6, '#5c3b1e', '#1f1208');
    } else if (type === 'umbrella') {
      px(ctx, 23, 24, 3, 34, '#d9d2c5');
      boxOut(ctx, 4, 14, 40, 12, '#e63946', '#4a0d12');
      px(ctx, 12, 15, 8, 10, '#ffffff');
      px(ctx, 28, 15, 8, 10, '#ffffff');
      boxOut(ctx, 10, 8, 28, 8, '#ff5964', '#4a0d12');
      px(ctx, 19, 9, 10, 6, '#ffffff');
    } else if (type === 'sandcastle') {
      boxOut(ctx, 6, 34, 36, 24, '#e6c585', '#5e4923');
      boxOut(ctx, 8, 22, 10, 16, '#edd093', '#5e4923');
      boxOut(ctx, 30, 22, 10, 16, '#edd093', '#5e4923');
      boxOut(ctx, 18, 16, 12, 22, '#f5dc9f', '#5e4923');
      px(ctx, 23, 8, 2, 9, '#5e4923');
      px(ctx, 25, 8, 8, 5, '#ff4d6d');
      px(ctx, 20, 44, 8, 14, '#5e4923');
    } else if (type === 'surfboard') {
      boxOut(ctx, 16, 6, 16, 52, '#38bdf8', '#0c304a');
      px(ctx, 20, 8, 8, 48, '#ffd54f');
      px(ctx, 17, 26, 14, 6, '#ff595e');
    } else if (type === 'crab') {
      boxOut(ctx, 8, 36, 32, 16, '#e63946', '#4a0d12');
      px(ctx, 12, 38, 24, 10, '#ff636e');
      boxOut(ctx, 2, 28, 9, 10, '#e63946', '#4a0d12');
      boxOut(ctx, 37, 28, 9, 10, '#e63946', '#4a0d12');
      boxOut(ctx, 14, 29, 5, 8, '#ffffff', '#141620');
      boxOut(ctx, 29, 29, 5, 8, '#ffffff', '#141620');
      px(ctx, 16, 31, 2, 3, '#111');
      px(ctx, 31, 31, 2, 3, '#111');
    } else if (type === 'hay_bale') {
      boxOut(ctx, 5, 30, 38, 28, '#d9a43b', '#4d350b');
      px(ctx, 8, 32, 32, 24, '#f0be54');
      for (var hy = 35; hy < 54; hy += 5) px(ctx, 8, hy, 32, 1, '#c48d25');
      px(ctx, 14, 31, 3, 26, '#8c4b1f');
      px(ctx, 31, 31, 3, 26, '#8c4b1f');
    } else if (type === 'mud_sign') {
      boxOut(ctx, 22, 30, 5, 28, '#784c28', '#211206');
      boxOut(ctx, 10, 10, 28, 22, '#ffd54f', '#211206');
      px(ctx, 22, 14, 4, 9, '#141620');
      px(ctx, 22, 25, 4, 4, '#141620');
    } else if (type === 'pine_snow') {
      boxOut(ctx, 19, 44, 10, 14, '#5e3c23', '#1f1208');
      boxOut(ctx, 5, 34, 38, 12, '#1d5e45', '#0a261b');
      boxOut(ctx, 9, 22, 30, 14, '#247556', '#0a261b');
      boxOut(ctx, 14, 11, 20, 13, '#2d8f69', '#0a261b');
      px(ctx, 17, 6, 14, 7, '#eef8ff');
      px(ctx, 10, 22, 28, 4, '#dff2ff');
      px(ctx, 6, 34, 36, 4, '#dff2ff');
    } else if (type === 'snowman') {
      boxOut(ctx, 10, 36, 28, 22, '#dceeff', '#3b5875');
      boxOut(ctx, 13, 21, 22, 18, '#eef8ff', '#3b5875');
      boxOut(ctx, 16, 9, 16, 14, '#ffffff', '#3b5875');
      boxOut(ctx, 14, 21, 20, 5, '#e63946', '#4d0a10');
      px(ctx, 22, 15, 8, 3, '#ff7b00');
      px(ctx, 19, 12, 2, 2, '#111');
      px(ctx, 26, 12, 2, 2, '#111');
      boxOut(ctx, 15, 4, 18, 6, '#1f2330', '#0a0b0f');
    } else if (type === 'ice_crystal') {
      boxOut(ctx, 16, 10, 16, 48, '#38bdf8', '#0c3554');
      boxOut(ctx, 8, 26, 12, 32, '#7dd3fc', '#0c3554');
      boxOut(ctx, 28, 22, 12, 36, '#0ea5e9', '#0c3554');
      px(ctx, 20, 14, 5, 36, '#e0f7ff');
    } else if (type === 'ski_cabin') {
      boxOut(ctx, 5, 26, 38, 32, '#7a4b2a', '#241409');
      boxOut(ctx, 2, 16, 44, 12, '#eef8ff', '#3b5875');
      boxOut(ctx, 10, 8, 28, 10, '#ffffff', '#3b5875');
      boxOut(ctx, 12, 34, 10, 10, '#ffe066', '#241409');
      boxOut(ctx, 27, 36, 10, 22, '#4a2912', '#241409');
    } else if (type === 'neon_cat') {
      boxOut(ctx, 21, 32, 6, 26, '#2d3142', '#0d0e14');
      boxOut(ctx, 5, 8, 38, 26, '#ff2e97', '#140c29');
      px(ctx, 8, 11, 32, 20, '#140e2b');
      px(ctx, 14, 13, 5, 5, '#38f2ff');
      px(ctx, 29, 13, 5, 5, '#38f2ff');
      px(ctx, 14, 16, 20, 11, '#38f2ff');
      px(ctx, 18, 19, 3, 3, '#140e2b');
      px(ctx, 27, 19, 3, 3, '#140e2b');
    } else if (type === 'alley_lamp') {
      boxOut(ctx, 21, 14, 6, 44, '#363b4f', '#0d0e14');
      boxOut(ctx, 13, 6, 22, 11, '#ffe880', '#2b2205');
      px(ctx, 16, 8, 16, 6, '#ffffff');
    } else if (type === 'dumpster') {
      boxOut(ctx, 5, 28, 38, 30, '#2a6b48', '#0c2417');
      boxOut(ctx, 3, 22, 42, 8, '#1f232e', '#090a0f');
      px(ctx, 10, 34, 28, 4, '#3c8f62');
      px(ctx, 10, 44, 28, 4, '#1e4f35');
    } else if (type === 'toy_block') {
      boxOut(ctx, 6, 18, 36, 40, '#e63946', '#4a0d12');
      px(ctx, 9, 21, 30, 34, '#ffd54f');
      px(ctx, 12, 24, 24, 28, '#4cc9f0');
      px(ctx, 15, 28, 4, 20, '#ffffff');
      px(ctx, 29, 28, 4, 20, '#ffffff');
      px(ctx, 19, 31, 4, 6, '#ffffff');
      px(ctx, 25, 31, 4, 6, '#ffffff');
      px(ctx, 22, 34, 4, 6, '#ffffff');
    } else if (type === 'plush_dice') {
      boxOut(ctx, 8, 22, 32, 34, '#ffffff', '#2d3447');
      px(ctx, 14, 28, 5, 5, '#e63946');
      px(ctx, 29, 28, 5, 5, '#e63946');
      px(ctx, 21, 36, 5, 5, '#2979ff');
      px(ctx, 14, 45, 5, 5, '#e63946');
      px(ctx, 29, 45, 5, 5, '#e63946');
    } else if (type === 'crayon_post') {
      boxOut(ctx, 14, 18, 20, 40, '#9b5de5', '#2a0f4d');
      boxOut(ctx, 18, 6, 12, 14, '#c77dff', '#2a0f4d');
      px(ctx, 15, 26, 18, 6, '#1a1a24');
      px(ctx, 15, 44, 18, 6, '#1a1a24');
    } else if (type === 'rainbow_pillar') {
      var cols = ['#ff4d6d', '#ff9e00', '#ffd54f', '#4ade80', '#38bdf8', '#a855f7'];
      boxOut(ctx, 14, 12, 20, 46, '#ffffff', '#141038');
      for (var i = 0; i < 6; i++) px(ctx, 16, 14 + i * 7, 16, 7, cols[i]);
      boxOut(ctx, 10, 4, 28, 10, '#fff6b0', '#594205');
    } else if (type === 'star_crystal') {
      boxOut(ctx, 18, 8, 12, 48, '#ffd54f', '#4d3000');
      boxOut(ctx, 6, 22, 36, 14, '#ffd54f', '#4d3000');
      px(ctx, 14, 18, 20, 22, '#fff5b8');
      px(ctx, 20, 22, 8, 14, '#ffffff');
    } else if (type === 'tree_redwood') {
      // Towering Pacific Northwest Redwood / Giant Douglas Fir!
      boxOut(ctx, 18, 34, 12, 24, '#7a3b22', '#261008');
      px(ctx, 20, 35, 4, 22, '#9e5232');
      px(ctx, 26, 36, 2, 20, '#542514');
      // 4 tall tiered evergreen conifer boughs reaching all the way to the top!
      boxOut(ctx, 4, 30, 40, 11, '#1c5433', '#092112');
      px(ctx, 7, 32, 32, 5, '#2b784a');
      boxOut(ctx, 7, 21, 34, 11, '#1f613a', '#092112');
      px(ctx, 10, 23, 26, 5, '#348c57');
      boxOut(ctx, 11, 12, 26, 11, '#256e43', '#092112');
      px(ctx, 14, 14, 18, 5, '#3fa367');
      boxOut(ctx, 16, 2, 16, 12, '#2d804f', '#092112');
      px(ctx, 20, 4, 7, 6, '#56bf7f');
    } else if (type === 'moss_rock') {
      boxOut(ctx, 6, 32, 36, 24, '#6b7280', '#1f242e');
      px(ctx, 9, 34, 28, 12, '#8b93a3');
      // Lush PNW green moss cap
      boxOut(ctx, 8, 29, 32, 9, '#3b8f48', '#143819');
      px(ctx, 11, 31, 22, 4, '#63c46e');
    } else if (type === 'trail_sign') {
      boxOut(ctx, 21, 24, 6, 34, '#6e4522', '#261508');
      boxOut(ctx, 6, 14, 36, 14, '#245938', '#0c2415');
      px(ctx, 8, 16, 32, 10, '#2e7348');
      px(ctx, 12, 19, 20, 2, '#f5f0d8');
      px(ctx, 12, 23, 14, 2, '#ffd54f');
    } else if (type === 'fern_cluster') {
      boxOut(ctx, 6, 36, 36, 20, '#25703c', '#0b2914');
      px(ctx, 10, 32, 8, 18, '#3ea359');
      px(ctx, 20, 28, 8, 22, '#52bd6e');
      px(ctx, 30, 33, 8, 17, '#3ea359');
    } else if (type === 'cactus') {
      // Texas / Desert Saguaro Cactus with yellow blossom!
      boxOut(ctx, 18, 8, 12, 50, '#2f8c46', '#103619');
      px(ctx, 21, 10, 4, 46, '#4ec46a');
      boxOut(ctx, 7, 22, 11, 8, '#2f8c46', '#103619');
      boxOut(ctx, 7, 14, 7, 14, '#2f8c46', '#103619');
      px(ctx, 9, 16, 2, 10, '#4ec46a');
      boxOut(ctx, 30, 26, 11, 8, '#2f8c46', '#103619');
      boxOut(ctx, 34, 18, 7, 14, '#2f8c46', '#103619');
      px(ctx, 36, 20, 2, 10, '#4ec46a');
      px(ctx, 21, 5, 6, 4, '#ffd54f'); // desert blossom!
    } else if (type === 'windmill') {
      // Classic Tapered Texas Ranch Lattice Windmill Tower + Red Tail Vane (wheel spins live in renderer!)
      ctx.fillStyle = 'rgba(30, 16, 8, 0.36)';
      ctx.beginPath(); ctx.ellipse(24, 57, 15, 3, 0, 0, Math.PI * 2); ctx.fill();
      // Red-and-white ranch wind vane sticking out behind the hub
      ctx.fillStyle = '#261306';
      ctx.beginPath();
      ctx.moveTo(26, 17); ctx.lineTo(46, 12); ctx.lineTo(46, 24); ctx.lineTo(26, 21); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c93b2b';
      ctx.beginPath();
      ctx.moveTo(27, 18); ctx.lineTo(44.5, 13.8); ctx.lineTo(44.5, 22.2); ctx.lineTo(27, 20); ctx.closePath();
      ctx.fill();
      px(ctx, 35, 16, 8, 2, '#f7eed7');
      // Tapered steel/wood A-frame lattice tower (y = 20..57)
      var topL = 20, topR = 28, botL = 12, botR = 36;
      function legX(y, isRight) {
        var f = (y - 20) / 37;
        return isRight ? (topR + (botR - topR) * f) : (topL + (botL - topL) * f);
      }
      // Central vertical water-pump rod
      px(ctx, 23, 21, 2, 36, '#465063');
      // Horizontal crossbars & X-bracing struts across 3 lattice bays
      ctx.lineCap = 'round';
      var tiers = [22, 33, 45, 56];
      for (var ti = 0; ti < tiers.length - 1; ti++) {
        var ty0 = tiers[ti], ty1 = tiers[ti + 1];
        var lx0 = legX(ty0, false), rx0 = legX(ty0, true);
        var lx1 = legX(ty1, false), rx1 = legX(ty1, true);
        ctx.strokeStyle = '#3d4759';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lx0, ty0); ctx.lineTo(rx1, ty1);
        ctx.moveTo(rx0, ty0); ctx.lineTo(lx1, ty1);
        ctx.stroke();
        ctx.strokeStyle = '#242b38';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(lx0, ty0); ctx.lineTo(rx0, ty0);
        ctx.stroke();
        ctx.strokeStyle = '#9aa7ba';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(lx0, ty0); ctx.lineTo(rx0, ty0);
        ctx.stroke();
      }
      // Left & right main tapered legs (dark outline + galvanized steel highlight)
      ctx.strokeStyle = '#1e2430';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(topL, 20); ctx.lineTo(botL, 57);
      ctx.moveTo(topR, 20); ctx.lineTo(botR, 57);
      ctx.stroke();
      ctx.strokeStyle = '#8b99ad';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(topL, 20); ctx.lineTo(botL, 57);
      ctx.moveTo(topR, 20); ctx.lineTo(botR, 57);
      ctx.stroke();
      ctx.strokeStyle = '#d4deed';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(topL - 0.5, 20); ctx.lineTo(botL - 0.5, 57);
      ctx.stroke();
      // Top platform cap + gearbox housing
      boxOut(ctx, 18, 17, 12, 5, '#6c798f', '#1e2430');
    } else if (type === 'windmill_wheel') {
      // 12-Blade Circular Galvanized Texas Windmill Turbine Wheel (36x36 centered at 18,18)
      var ww = makeCanvas(36, 36);
      var wctx = ww.ctx;
      var wc = 18;
      // 12 overlapping angled steel fan blades
      for (var wb = 0; wb < 12; wb++) {
        var wa0 = (wb / 12) * Math.PI * 2;
        var wa1 = wa0 + (Math.PI * 2) / 14.5;
        wctx.fillStyle = (wb % 2 === 0) ? '#dce5f2' : '#9aa9bf';
        wctx.strokeStyle = '#252e40';
        wctx.lineWidth = 1.0;
        wctx.beginPath();
        wctx.moveTo(wc + Math.cos(wa0) * 4.5, wc + Math.sin(wa0) * 4.5);
        wctx.lineTo(wc + Math.cos(wa0) * 15.8, wc + Math.sin(wa0) * 15.8);
        wctx.lineTo(wc + Math.cos(wa1) * 15.8, wc + Math.sin(wa1) * 15.8);
        wctx.lineTo(wc + Math.cos(wa1) * 4.5, wc + Math.sin(wa1) * 4.5);
        wctx.closePath();
        wctx.fill();
        wctx.stroke();
      }
      // Outer & inner concentric steel tension rings
      wctx.strokeStyle = '#1e2430';
      wctx.lineWidth = 2.6;
      wctx.beginPath(); wctx.arc(wc, wc, 15.4, 0, Math.PI * 2); wctx.stroke();
      wctx.strokeStyle = '#e6eef7';
      wctx.lineWidth = 1.1;
      wctx.beginPath(); wctx.arc(wc, wc, 15.4, 0, Math.PI * 2); wctx.stroke();
      wctx.strokeStyle = '#3b465c';
      wctx.lineWidth = 1.4;
      wctx.beginPath(); wctx.arc(wc, wc, 9.2, 0, Math.PI * 2); wctx.stroke();
      // Classic Texas red center hub cap
      wctx.fillStyle = '#3b0c08';
      wctx.beginPath(); wctx.arc(wc, wc, 4.6, 0, Math.PI * 2); wctx.fill();
      wctx.fillStyle = '#d93829';
      wctx.beginPath(); wctx.arc(wc, wc, 3.4, 0, Math.PI * 2); wctx.fill();
      wctx.fillStyle = '#ff9285';
      wctx.beginPath(); wctx.arc(wc - 1.0, wc - 1.0, 1.2, 0, Math.PI * 2); wctx.fill();
      return ww.canvas;
    } else if (type === 'wagon_wheel') {
      // True circular wooden ranch wagon wheel with hollow spokes!
      var wCx = 24, wCy = 41;
      ctx.fillStyle = 'rgba(30, 16, 8, 0.36)';
      ctx.beginPath(); ctx.ellipse(wCx, 56, 15, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      // 8 radial wooden spokes
      ctx.lineCap = 'round';
      for (var ws = 0; ws < 8; ws++) {
        var wa = (ws / 8) * Math.PI * 2;
        ctx.strokeStyle = '#361b09';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(wCx + Math.cos(wa) * 4, wCy + Math.sin(wa) * 4);
        ctx.lineTo(wCx + Math.cos(wa) * 13.5, wCy + Math.sin(wa) * 13.5);
        ctx.stroke();
        ctx.strokeStyle = (ws % 2 === 0) ? '#b8763e' : '#965c2b';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(wCx + Math.cos(wa) * 4, wCy + Math.sin(wa) * 4);
        ctx.lineTo(wCx + Math.cos(wa) * 13.5, wCy + Math.sin(wa) * 13.5);
        ctx.stroke();
      }
      // Circular outer iron tire + wooden felloe rim (hollow ring!)
      ctx.strokeStyle = '#2b1708';
      ctx.lineWidth = 5.4;
      ctx.beginPath(); ctx.arc(wCx, wCy, 14.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#a86934';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(wCx, wCy, 14.2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#d99b5e';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(wCx, wCy, 14.2, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke();
      // Central wooden & iron hub
      ctx.fillStyle = '#2b1708';
      ctx.beginPath(); ctx.arc(wCx, wCy, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#8f592b';
      ctx.beginPath(); ctx.arc(wCx, wCy, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d99b5e';
      ctx.beginPath(); ctx.arc(wCx - 0.8, wCy - 0.8, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'longhorn') {
      // Iconic Texas Longhorn Steer standing guard on sharp ranch turns (wide 64x52 canvas for sweeping horns!)
      var lg = makeCanvas(64, 52);
      var lctx = lg.ctx;
      // Soft ground shadow
      lctx.fillStyle = 'rgba(30, 16, 8, 0.36)';
      lctx.beginPath(); lctx.ellipse(32, 48, 20, 4, 0, 0, Math.PI * 2); lctx.fill();
      // Back & front legs with dark hooves
      boxOut(lctx, 18, 34, 6, 14, '#8c3b16', '#2b1206');
      boxOut(lctx, 40, 34, 6, 14, '#8c3b16', '#2b1206');
      boxOut(lctx, 23, 35, 6, 14, '#b85424', '#2b1206');
      boxOut(lctx, 35, 35, 6, 14, '#b85424', '#2b1206');
      px(lctx, 19, 45, 4, 3, '#221712');
      px(lctx, 24, 46, 4, 3, '#221712');
      px(lctx, 36, 46, 4, 3, '#221712');
      px(lctx, 41, 45, 4, 3, '#221712');
      // Swishing tail peeking out on the side
      lctx.strokeStyle = '#6e2d10';
      lctx.lineWidth = 2;
      lctx.beginPath(); lctx.moveTo(46, 26); lctx.quadraticCurveTo(53, 30, 51, 37); lctx.stroke();
      px(lctx, 49, 36, 4, 4, '#3b1c0b');
      // Broad muscular burnt-orange body + white ranch blaze speckles
      boxOut(lctx, 16, 18, 32, 20, '#b85424', '#2b1206');
      px(lctx, 18, 20, 28, 6, '#d16b36'); // sunlit back ridge
      px(lctx, 22, 28, 20, 8, '#f7eed7'); // creamy-white underbelly / chest blaze
      px(lctx, 19, 24, 5, 4, '#f7eed7');  // white flank patch
      px(lctx, 40, 25, 5, 4, '#f7eed7');  // white flank patch
      // Sweeping wide Texas Longhorn horns (drawn behind head crown, curving dramatically wide & up!)
      lctx.lineCap = 'round';
      lctx.strokeStyle = '#2b1206';
      lctx.lineWidth = 6.2;
      lctx.beginPath();
      lctx.moveTo(26, 17); lctx.quadraticCurveTo(13, 18, 5, 9);
      lctx.moveTo(38, 17); lctx.quadraticCurveTo(51, 18, 59, 9);
      lctx.stroke();
      lctx.strokeStyle = '#f5ebd6';
      lctx.lineWidth = 3.8;
      lctx.beginPath();
      lctx.moveTo(26, 17); lctx.quadraticCurveTo(13, 18, 5, 9);
      lctx.moveTo(38, 17); lctx.quadraticCurveTo(51, 18, 59, 9);
      lctx.stroke();
      // Shaded ivory undersides & dark charcoal horn tips
      lctx.strokeStyle = '#c9b898';
      lctx.lineWidth = 1.4;
      lctx.beginPath();
      lctx.moveTo(25, 18.2); lctx.quadraticCurveTo(14, 19, 7, 11.5);
      lctx.moveTo(39, 18.2); lctx.quadraticCurveTo(50, 19, 57, 11.5);
      lctx.stroke();
      lctx.strokeStyle = '#362315';
      lctx.lineWidth = 3.2;
      lctx.beginPath();
      lctx.moveTo(7.5, 11.5); lctx.lineTo(4.5, 8.2);
      lctx.moveTo(56.5, 11.5); lctx.lineTo(59.5, 8.2);
      lctx.stroke();
      // Ears flanking the head
      boxOut(lctx, 18, 19, 6, 4, '#9c4319', '#2b1206');
      boxOut(lctx, 40, 19, 6, 4, '#9c4319', '#2b1206');
      // Expressive Longhorn head with white forehead blaze & wide muzzle
      boxOut(lctx, 23, 15, 18, 17, '#b85424', '#2b1206');
      px(lctx, 28, 16, 8, 9, '#f7eed7'); // white face blaze
      px(lctx, 25, 21, 3, 3, '#140c06'); // left eye
      px(lctx, 36, 21, 3, 3, '#140c06'); // right eye
      px(lctx, 26, 21, 1, 1, '#ffffff');
      px(lctx, 37, 21, 1, 1, '#ffffff');
      // Broad pink-tan nose / muzzle + nostrils
      boxOut(lctx, 24, 26, 16, 7, '#e6b8a2', '#2b1206');
      px(lctx, 27, 28, 3, 2, '#4a261a');
      px(lctx, 34, 28, 3, 2, '#4a261a');
      return lg.canvas;
    } else if (type === 'texas_star') {
      // Classic Texas Lone Star Barn Medallion on a Rustic Ranch Post!
      px(ctx, 12, 54, 24, 4, 'rgba(30,16,8,0.38)');
      boxOut(ctx, 20, 34, 8, 24, '#7a4923', '#261306');
      px(ctx, 22, 36, 3, 20, '#a66838');
      // Circular weathered iron & Texas red/navy medallion ring
      var sCx = 24, sCy = 22;
      ctx.fillStyle = '#261306';
      ctx.beginPath(); ctx.arc(sCx, sCy, 19.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c93b2b';
      ctx.beginPath(); ctx.arc(sCx, sCy, 17.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7eed7';
      ctx.beginPath(); ctx.arc(sCx, sCy, 15.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#18366e';
      ctx.beginPath(); ctx.arc(sCx, sCy, 13.4, 0, Math.PI * 2); ctx.fill();
      // 3D Faceted 5-Pointed Texas Lone Star (10 bevel triangles: sunlit cream/white + brushed gold!)
      var outerR = 16.2, innerR = 6.5;
      var sPts = [];
      for (var sp = 0; sp < 10; sp++) {
        var sa = -Math.PI * 0.5 + (sp * Math.PI) / 5;
        var sr = (sp % 2 === 0) ? outerR : innerR;
        sPts.push({ x: sCx + Math.cos(sa) * sr, y: sCy + Math.sin(sa) * sr });
      }
      // Crisp dark outline behind star points
      ctx.fillStyle = '#140c06';
      ctx.beginPath();
      for (var so = 0; so < 10; so++) {
        var soA = -Math.PI * 0.5 + (so * Math.PI) / 5;
        var soR = (so % 2 === 0) ? (outerR + 1.5) : (innerR + 1.2);
        var ox = sCx + Math.cos(soA) * soR;
        var oy = sCy + Math.sin(soA) * soR;
        if (so === 0) ctx.moveTo(ox, oy); else ctx.lineTo(ox, oy);
      }
      ctx.closePath();
      ctx.fill();
      // Faceted light/shadow halves on each of the 5 star points
      for (var sf = 0; sf < 10; sf++) {
        var p1 = sPts[sf];
        var p2 = sPts[(sf + 1) % 10];
        ctx.fillStyle = (sf % 2 === 0) ? '#fff8e6' : '#d69e3a';
        ctx.beginPath();
        ctx.moveTo(sCx, sCy);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();
        ctx.fill();
      }
      // Bright center stud glint
      px(ctx, 23, 21, 2, 2, '#ffffff');
    } else if (type === 'tumbleweed') {
      // Rolling Fluffy Pet Furball moving hazard!
      var fCx = 24, fCy = 39;
      var furColors = ['#cbb494', '#e8dac2', '#a6855e', '#f5ede0', '#736150', '#d9c3a3'];
      // Soft darker outline halo for fluffy scalloped silhouette
      ctx.fillStyle = '#4f3f31';
      for (var fo = 0; fo < 10; fo++) {
        var fa0 = (fo / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fCx + Math.cos(fa0) * 10.5, fCy + Math.sin(fa0) * 10.5, 6.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(fCx, fCy, 13.5, 0, Math.PI * 2);
      ctx.fill();
      // Base fluffy warm-tan core
      ctx.fillStyle = '#bfa482';
      ctx.beginPath();
      ctx.arc(fCx, fCy, 12.2, 0, Math.PI * 2);
      ctx.fill();
      // Overlapping multi-tone fur tufts around the ball
      for (var ft = 0; ft < 12; ft++) {
        var fa = (ft / 12) * Math.PI * 2 + 0.2;
        var fd = (ft % 2 === 0) ? 8.8 : 5.4;
        var fr = (ft % 3 === 0) ? 5.2 : 4.2;
        ctx.fillStyle = furColors[ft % furColors.length];
        ctx.beginPath();
        ctx.arc(fCx + Math.cos(fa) * fd, fCy + Math.sin(fa) * fd, fr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Upper-left bright cream fluff highlight & lower-right shaded fur depth
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.arc(fCx - 4.2, fCy - 4.5, 4.6, 0, Math.PI * 2);
      ctx.arc(fCx - 0.5, fCy - 6.2, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(79, 63, 49, 0.35)';
      ctx.beginPath();
      ctx.arc(fCx + 4.5, fCy + 5.0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      // Tangled curly stray hairs inside & sticking out of the furball
      ctx.lineCap = 'round';
      for (var fh = 0; fh < 16; fh++) {
        var ha = (fh / 16) * Math.PI * 2;
        var r0 = (fh % 2 === 0) ? 9.0 : 4.0;
        var len = (fh % 2 === 0) ? 7.8 : 6.4;
        var hx0 = fCx + Math.cos(ha) * r0;
        var hy0 = fCy + Math.sin(ha) * r0;
        var curl = (fh % 2 === 0 ? 1 : -1) * 0.65;
        ctx.strokeStyle = furColors[(fh + 1) % furColors.length];
        ctx.lineWidth = (fh % 3 === 0) ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.moveTo(hx0, hy0);
        ctx.quadraticCurveTo(
          hx0 + Math.cos(ha + curl) * len * 0.55,
          hy0 + Math.sin(ha + curl) * len * 0.55,
          hx0 + Math.cos(ha + curl * 0.6) * len,
          hy0 + Math.sin(ha + curl * 0.6) * len
        );
        ctx.stroke();
      }
    } else if (type === 'traffic_light') {
      // Big City Intersection Traffic Light!
      boxOut(ctx, 21, 24, 6, 34, '#4b5563', '#14171f');
      boxOut(ctx, 15, 4, 18, 26, '#ffd54f', '#261c00');
      px(ctx, 18, 7, 12, 20, '#181a24');
      px(ctx, 21, 9, 6, 4, '#ff3b3b');
      px(ctx, 21, 15, 6, 4, '#ffd54f');
      px(ctx, 21, 21, 6, 4, '#4ade80');
    } else if (type === 'city_hydrant') {
      boxOut(ctx, 15, 24, 18, 32, '#f5b800', '#4d3200');
      px(ctx, 18, 27, 6, 26, '#ffe570');
      boxOut(ctx, 11, 32, 26, 7, '#f5b800', '#4d3200');
      boxOut(ctx, 17, 18, 14, 7, '#d99b00', '#4d3200');
    } else if (type === 'street_tree') {
      boxOut(ctx, 10, 44, 28, 14, '#b8533d', '#3d170f'); // brick planter
      px(ctx, 12, 46, 24, 4, '#d96e57');
      boxOut(ctx, 20, 28, 8, 18, '#7a4b26', '#261508');
      boxOut(ctx, 8, 8, 32, 24, '#2d964b', '#0d3618');
      px(ctx, 12, 11, 22, 12, '#54c973');
    } else if (type === 'city_kiosk') {
      boxOut(ctx, 6, 22, 36, 36, '#334155', '#0f172a');
      px(ctx, 10, 28, 28, 14, '#7ce8ff');
      // Red & white striped city awning!
      for (var aw = 4; aw < 42; aw += 8) {
        px(ctx, aw, 16, 4, 8, '#e63946');
        px(ctx, aw + 4, 16, 4, 8, '#ffffff');
      }
      px(ctx, 4, 15, 40, 2, '#14171f');
    } else if (type === 'obsidian_spire') {
      // Volcanic Basalt Spire with Glowing Magma Veins!
      boxOut(ctx, 10, 26, 28, 32, '#221c2e', '#08060d');
      boxOut(ctx, 15, 10, 18, 24, '#2e263d', '#08060d');
      boxOut(ctx, 20, 3, 8, 12, '#3d3352', '#08060d');
      // Glowing lava cracks
      px(ctx, 22, 14, 3, 28, '#ff5400');
      px(ctx, 23, 18, 2, 16, '#ffd54f');
      px(ctx, 16, 36, 6, 2, '#ff5400');
    } else if (type === 'lava_torch') {
      boxOut(ctx, 18, 26, 12, 32, '#383047', '#0e0b14');
      boxOut(ctx, 12, 20, 24, 9, '#4f4463', '#0e0b14');
      // Roaring pixel flame
      boxOut(ctx, 14, 6, 20, 16, '#ff5400', '#6b1400');
      px(ctx, 17, 9, 14, 11, '#ff9e00');
      px(ctx, 20, 12, 8, 7, '#fff07c');
    } else if (type === 'magma_rock') {
      boxOut(ctx, 6, 30, 36, 26, '#2b2233', '#0a070f');
      px(ctx, 10, 36, 26, 4, '#ff4d00');
      px(ctx, 16, 37, 14, 2, '#ffd54f');
      px(ctx, 20, 44, 12, 3, '#ff5400');
    } else if (type === 'ice_hazard') {
      // Freezing Frost Crystal Hazard on Husky Snow Peaks!
      // Icy base snow mound
      boxOut(ctx, 6, 42, 36, 14, '#bae6fd', '#1e3a5f');
      px(ctx, 9, 44, 30, 6, '#e0f2fe');
      // Jagged glowing ice spikes (center tall crystal + twin side shards)
      boxOut(ctx, 16, 8, 16, 38, '#38bdf8', '#0c4a6e');
      px(ctx, 19, 10, 6, 34, '#bae6fd');
      px(ctx, 21, 12, 3, 22, '#ffffff');
      boxOut(ctx, 8, 22, 10, 24, '#0ea5e9', '#0c4a6e');
      px(ctx, 10, 24, 4, 18, '#7dd3fc');
      boxOut(ctx, 30, 20, 10, 26, '#0ea5e9', '#0c4a6e');
      px(ctx, 32, 22, 4, 20, '#7dd3fc');
      // Frost sparkle dots
      dot(ctx, 12, 14, '#ffffff');
      dot(ctx, 36, 12, '#ffffff');
      dot(ctx, 24, 4, '#e0f2fe');
    } else if (type.indexOf('car_') === 0) {
      // City Traffic Cars (taxi / sedan / van x front / back / side) for Metro Barkway!
      var parts = type.split('_');
      var variant = parts[1] || 'taxi';
      var view = parts[2] || 'front';
      var bodyCol = variant === 'taxi' ? '#f5b800' : (variant === 'van' ? '#2563eb' : '#dc2626');
      var shadeCol = variant === 'taxi' ? '#c98a00' : (variant === 'van' ? '#1d4ed8' : '#991b1b');
      var hiCol = variant === 'taxi' ? '#ffe566' : (variant === 'van' ? '#60a5fa' : '#f87171');

      if (view === 'side') {
        // Side profile city vehicle crossing the intersection!
        var topY = variant === 'van' ? 14 : 18;
        boxOut(ctx, 3, 30, 42, 18, bodyCol, '#12151f');
        px(ctx, 5, 32, 38, 5, hiCol);
        px(ctx, 5, 42, 38, 4, shadeCol);
        // Cabin roof & side windows
        boxOut(ctx, variant === 'van' ? 8 : 11, topY, variant === 'van' ? 32 : 24, 32 - topY, bodyCol, '#12151f');
        boxOut(ctx, variant === 'van' ? 11 : 14, topY + 3, variant === 'van' ? 26 : 18, 10, '#7dd3fc', '#1e293b');
        px(ctx, 22, topY + 3, 3, 10, bodyCol); // door pillar
        if (variant === 'taxi') {
          boxOut(ctx, 20, topY - 4, 8, 5, '#fff5a8', '#261a00');
          for (var ch = 6; ch < 40; ch += 4) px(ctx, ch, 38, 2, 2, ((ch / 4) & 1) ? '#111' : '#fff');
        }
        // Headlight & taillight + wheels
        px(ctx, 41, 34, 3, 4, '#fff5a8');
        px(ctx, 4, 34, 3, 4, '#ff2e2e');
        pixelCircle(ctx, 13, 48, 6, '#1c1f28', '#090a0e');
        pixelCircle(ctx, 13, 48, 3, '#cbd5e1', '#1c1f28');
        pixelCircle(ctx, 35, 48, 6, '#1c1f28', '#090a0e');
        pixelCircle(ctx, 35, 48, 3, '#cbd5e1', '#1c1f28');
      } else {
        // Front (oncoming headlights!) or Back (red taillights!)
        var roofY = variant === 'van' ? 12 : 17;
        // Wheels
        boxOut(ctx, 6, 44, 8, 11, '#1c1f28', '#090a0e');
        boxOut(ctx, 34, 44, 8, 11, '#1c1f28', '#090a0e');
        // Lower chassis
        boxOut(ctx, 5, 29, 38, 19, bodyCol, '#12151f');
        px(ctx, 7, 31, 34, 5, hiCol);
        px(ctx, 7, 42, 34, 4, shadeCol);
        // Roof & windshield
        boxOut(ctx, 9, roofY, 30, 31 - roofY, bodyCol, '#12151f');
        boxOut(ctx, 12, roofY + 3, 24, 10, view === 'front' ? '#93c5fd' : '#334155', '#0f172a');
        px(ctx, 14, roofY + 4, 8, 3, '#e0f2fe');
        if (variant === 'taxi') {
          boxOut(ctx, 18, roofY - 5, 12, 6, '#fff5a8', '#261a00');
          px(ctx, 20, roofY - 3, 8, 2, '#111116');
          for (var tc = 8; tc < 40; tc += 4) px(ctx, tc, 37, 2, 2, ((tc / 4) & 1) ? '#111' : '#fff');
        }
        // Bumper
        boxOut(ctx, 6, 43, 36, 5, '#475569', '#0f172a');
        if (view === 'front') {
          // Bright oncoming headlights + grille!
          boxOut(ctx, 8, 33, 8, 6, '#fff9c4', '#332b00');
          px(ctx, 10, 34, 4, 4, '#ffffff');
          boxOut(ctx, 32, 33, 8, 6, '#fff9c4', '#332b00');
          px(ctx, 34, 34, 4, 4, '#ffffff');
          boxOut(ctx, 18, 34, 12, 6, '#1e293b', '#090a0f');
          px(ctx, 20, 36, 8, 2, '#94a3b8');
        } else {
          // Glowing red taillights + license plate!
          boxOut(ctx, 8, 33, 8, 6, '#ff2e2e', '#4d0808');
          px(ctx, 10, 34, 4, 3, '#ff9494');
          boxOut(ctx, 32, 33, 8, 6, '#ff2e2e', '#4d0808');
          px(ctx, 34, 34, 4, 3, '#ff9494');
          boxOut(ctx, 19, 36, 10, 5, '#f8fafc', '#1e293b');
          px(ctx, 21, 38, 6, 1, '#2563eb');
        }
      }
    }

    return g.canvas;
  }

  function buildSpriteBank() {
    var bank = { portraits: {}, karts: {}, items: {}, props: {} };

    CHARACTERS.forEach(function (c) {
      bank.portraits[c.id] = drawPetPortrait(c);
      bank.karts[c.id] = [];
      for (var dir = 0; dir < 8; dir++) {
        bank.karts[c.id][dir] = [
          drawKartSprite(c, dir, 0),
          drawKartSprite(c, dir, 1),
          drawKartSprite(c, dir, 2),
          drawKartSprite(c, dir, 3)
        ];
      }
    });

    ['box', 'box2', 'treat', 'triple_treat', 'tennis', 'squeaky', 'yarn', 'star', 'squirrel', 'turkey', 'turkey_flap', 'egg', 'leash', 'leash_clasp', 'milk', 'spaghetti', 'biscuit_pack', 'coin'].forEach(function (id) {
      bank.items[id] = drawItemSprite(id);
    });

    [
      'start_pylon',
      'barrier_park', 'barrier_kitchen', 'barrier_beach', 'barrier_mud',
      'barrier_snow', 'barrier_neon', 'barrier_toy', 'barrier_rainbow',
      'tree_oak', 'tree_blossom', 'hydrant', 'doghouse', 'park_bench', 'flower_bush',
      'stool', 'pet_bowl', 'herb_pot', 'roomba',
      'palm', 'umbrella', 'sandcastle', 'surfboard', 'crab',
      'hay_bale', 'mud_sign',
      'pine_snow', 'snowman', 'ice_crystal', 'ski_cabin',
      'neon_cat', 'alley_lamp', 'dumpster',
      'toy_block', 'plush_dice', 'crayon_post',
      'rainbow_pillar', 'star_crystal',
      'tree_redwood', 'moss_rock', 'trail_sign', 'fern_cluster',
      'cactus', 'windmill', 'windmill_wheel', 'wagon_wheel', 'texas_star', 'longhorn', 'tumbleweed',
      'traffic_light', 'city_hydrant', 'street_tree', 'city_kiosk',
      'obsidian_spire', 'lava_torch', 'magma_rock',
      'ice_hazard',
      'car_taxi_front', 'car_taxi_back', 'car_taxi_side',
      'car_sedan_front', 'car_sedan_back', 'car_sedan_side',
      'car_van_front', 'car_van_back', 'car_van_side'
    ].forEach(function (id) {
      bank.props[id] = drawPropSprite(id);
    });

    return bank;
  }

  window.MaxiCart.Characters = CHARACTERS;
  window.MaxiCart.getCharacter = function (id) {
    for (var i = 0; i < CHARACTERS.length; i++) {
      if (CHARACTERS[i].id === id) return CHARACTERS[i];
    }
    return CHARACTERS[0];
  };
  window.MaxiCart.Sprites = null;
  window.MaxiCart.initSprites = function () {
    if (!window.MaxiCart.Sprites) window.MaxiCart.Sprites = buildSpriteBank();
    return window.MaxiCart.Sprites;
  };
})();

/* Maxi Cart 2 — Enhanced 640x360 Mode 7 Renderer with 4-Layer Parallax Backgrounds, Barriers & Drift Effects */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var INTERNAL_W = 640;
  var INTERNAL_H = 360;

  var ITEM_LABELS = {
    biscuit_pack: '3X BISCUITS',
    treat: 'ZOOMIES',
    triple_treat: '3X TREAT',
    tennis: 'TENNIS',
    squeaky: 'SQUEAKY',
    yarn: 'YARN',
    star: 'CATNIP!',
    squirrel: 'SQUIRREL!',
    turkey: 'TURKEY!',
    leash: 'LEASH SWAP',
    milk: 'MILK!',
    spaghetti: 'SPAGHETTI!'
  };

  // --- CRISP 5x7 BITMAP PIXEL FONT (ZERO SUBPIXEL HINTING!) ---
  var FONT_5X7 = {
    'A': [0x0e,0x11,0x11,0x1f,0x11,0x11,0x11], 'B': [0x1e,0x11,0x11,0x1e,0x11,0x11,0x1e],
    'C': [0x0e,0x11,0x10,0x10,0x10,0x11,0x0e], 'D': [0x1c,0x12,0x11,0x11,0x11,0x12,0x1c],
    'E': [0x1f,0x10,0x10,0x1e,0x10,0x10,0x1f], 'F': [0x1f,0x10,0x10,0x1e,0x10,0x10,0x10],
    'G': [0x0e,0x11,0x10,0x17,0x11,0x11,0x0f], 'H': [0x11,0x11,0x11,0x1f,0x11,0x11,0x11],
    'I': [0x0e,0x04,0x04,0x04,0x04,0x04,0x0e], 'J': [0x07,0x02,0x02,0x02,0x12,0x12,0x0c],
    'K': [0x11,0x12,0x14,0x18,0x14,0x12,0x11], 'L': [0x10,0x10,0x10,0x10,0x10,0x10,0x1f],
    'M': [0x11,0x1b,0x15,0x15,0x11,0x11,0x11], 'N': [0x11,0x19,0x15,0x13,0x11,0x11,0x11],
    'O': [0x0e,0x11,0x11,0x11,0x11,0x11,0x0e], 'P': [0x1e,0x11,0x11,0x1e,0x10,0x10,0x10],
    'Q': [0x0e,0x11,0x11,0x11,0x15,0x12,0x0d], 'R': [0x1e,0x11,0x11,0x1e,0x14,0x12,0x11],
    'S': [0x0f,0x10,0x10,0x0e,0x01,0x01,0x1e], 'T': [0x1f,0x04,0x04,0x04,0x04,0x04,0x04],
    'U': [0x11,0x11,0x11,0x11,0x11,0x11,0x0e], 'V': [0x11,0x11,0x11,0x11,0x11,0x0a,0x04],
    'W': [0x11,0x11,0x11,0x15,0x15,0x1b,0x11], 'X': [0x11,0x11,0x0a,0x04,0x0a,0x11,0x11],
    'Y': [0x11,0x11,0x0a,0x04,0x04,0x04,0x04], 'Z': [0x1f,0x01,0x02,0x04,0x08,0x10,0x1f],
    '0': [0x0e,0x11,0x13,0x15,0x19,0x11,0x0e], '1': [0x04,0x0c,0x04,0x04,0x04,0x04,0x0e],
    '2': [0x0e,0x11,0x01,0x06,0x08,0x10,0x1f], '3': [0x1e,0x01,0x01,0x0e,0x01,0x01,0x1e],
    '4': [0x02,0x06,0x0a,0x12,0x1f,0x02,0x02], '5': [0x1f,0x10,0x1e,0x01,0x01,0x11,0x0e],
    '6': [0x0e,0x10,0x1e,0x11,0x11,0x11,0x0e], '7': [0x1f,0x01,0x02,0x04,0x08,0x08,0x08],
    '8': [0x0e,0x11,0x11,0x0e,0x11,0x11,0x0e], '9': [0x0e,0x11,0x11,0x0f,0x01,0x01,0x0e],
    ':': [0x00,0x04,0x04,0x00,0x04,0x04,0x00], '.': [0x00,0x00,0x00,0x00,0x00,0x0c,0x0c],
    '/': [0x01,0x01,0x02,0x04,0x08,0x10,0x10], '!': [0x04,0x04,0x04,0x04,0x04,0x00,0x04],
    '+': [0x00,0x04,0x04,0x1f,0x04,0x04,0x00], '-': [0x00,0x00,0x00,0x1f,0x00,0x00,0x00],
    '(': [0x02,0x04,0x08,0x08,0x08,0x04,0x02], ')': [0x08,0x04,0x02,0x02,0x02,0x04,0x08],
    '=': [0x00,0x00,0x1f,0x00,0x1f,0x00,0x00], '#': [0x0a,0x1f,0x0a,0x0a,0x1f,0x0a,0x00],
    ',': [0x00,0x00,0x00,0x00,0x06,0x06,0x04], "'": [0x06,0x06,0x04,0x00,0x00,0x00,0x00],
    '&': [0x0c,0x12,0x14,0x08,0x15,0x12,0x0d], '%': [0x19,0x19,0x02,0x04,0x08,0x13,0x13],
    '?': [0x0e,0x11,0x01,0x02,0x04,0x00,0x04], '>': [0x10,0x08,0x04,0x02,0x04,0x08,0x10],
    '<': [0x02,0x04,0x08,0x10,0x08,0x04,0x02], '*': [0x00,0x04,0x15,0x0e,0x15,0x04,0x00],
    '_': [0x00,0x00,0x00,0x00,0x00,0x00,0x1f], '|': [0x04,0x04,0x04,0x04,0x04,0x04,0x04],
    ';': [0x00,0x04,0x04,0x00,0x04,0x04,0x08], '\\': [0x10,0x10,0x08,0x04,0x02,0x01,0x01],
    '\u2022': [0x00,0x00,0x06,0x06,0x00,0x00,0x00],
    ' ': [0x00,0x00,0x00,0x00,0x00,0x00,0x00]
  };

  // --- PRE-BAKED COLORED GLYPH ATLAS CACHE FOR drawPixelText (up to 30x fewer Canvas2D calls!) ---
  var GLYPH_KEYS = Object.keys(FONT_5X7);
  var GLYPH_INDEX = {};
  for (var gk = 0; gk < GLYPH_KEYS.length; gk++) GLYPH_INDEX[GLYPH_KEYS[gk]] = gk;
  var GLYPH_SPACE_IDX = GLYPH_INDEX[' '];
  var GLYPH_ATLAS_CACHE = {};
  var GLYPH_ATLAS_KEYS = [];
  var MAX_GLYPH_ATLASES = 96;

  function getGlyphAtlas(color, shadow) {
    var colKey = color || '#ffffff';
    var shKey = shadow || '';
    var key = colKey + '|' + shKey;
    var cached = GLYPH_ATLAS_CACHE[key];
    if (cached) return cached;

    if (GLYPH_ATLAS_KEYS.length >= MAX_GLYPH_ATLASES) {
      var oldest = GLYPH_ATLAS_KEYS.shift();
      delete GLYPH_ATLAS_CACHE[oldest];
    }

    var cv = document.createElement('canvas');
    cv.width = GLYPH_KEYS.length * 6;
    cv.height = 8;
    var gctx = cv.getContext('2d');
    gctx.imageSmoothingEnabled = false;

    if (shKey) {
      gctx.fillStyle = shKey;
      for (var i = 0; i < GLYPH_KEYS.length; i++) {
        var glyphS = FONT_5X7[GLYPH_KEYS[i]];
        var cxS = i * 6;
        for (var rS = 0; rS < 7; rS++) {
          var bS = glyphS[rS];
          if (!bS) continue;
          for (var cS = 0; cS < 5; cS++) {
            if (bS & (1 << (4 - cS))) gctx.fillRect(cxS + cS + 1, rS + 1, 1, 1);
          }
        }
      }
    }

    gctx.fillStyle = colKey;
    for (var j = 0; j < GLYPH_KEYS.length; j++) {
      var glyphF = FONT_5X7[GLYPH_KEYS[j]];
      var cxF = j * 6;
      for (var rF = 0; rF < 7; rF++) {
        var bF = glyphF[rF];
        if (!bF) continue;
        for (var cF = 0; cF < 5; cF++) {
          if (bF & (1 << (4 - cF))) gctx.fillRect(cxF + cF, rF, 1, 1);
        }
      }
    }

    GLYPH_ATLAS_CACHE[key] = cv;
    GLYPH_ATLAS_KEYS.push(key);
    return cv;
  }

  function drawPixelText(ctx, text, x, y, scale, color, align, shadow) {
    var s = Math.max(1, Math.floor(scale || 1));
    var str = String(text || '').toUpperCase();
    var len = str.length;
    var charW = 6 * s;
    var totalW = len > 0 ? (len * charW - s) : 0;
    if (len === 0) return 0;

    var ox = Math.floor(x);
    if (align === 'center') ox = Math.floor(x - totalW * 0.5);
    else if (align === 'right') ox = Math.floor(x - totalW);
    var oy = Math.floor(y);

    var atlas = getGlyphAtlas(color || '#ffffff', shadow || '');
    var dstW = 6 * s;
    var dstH = 8 * s;
    for (var i = 0; i < len; i++) {
      var gIdx = GLYPH_INDEX[str[i]];
      if (gIdx === undefined || gIdx === GLYPH_SPACE_IDX) continue;
      ctx.drawImage(atlas, gIdx * 6, 0, 6, 8, ox + i * charW, oy, dstW, dstH);
    }
    return totalW;
  }

  function Renderer(canvas) {
    this.canvas = canvas;
    this.canvas.width = INTERNAL_W;
    this.canvas.height = INTERNAL_H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.groundBuffers = {};
    this.fogGradCache = {};
    this.tintCanvas = null;
    this.tintCtx = null;
    this.tapZones = { player: null, itemBox: null };
    this.m7gl = this.initMode7GL();
  }

  // Draws a sprite with a crisp silhouette-clipped color flash (no background square!)
  Renderer.prototype.drawFlashedSprite = function (ctx, img, dx, dy, dw, dh, flashColor, flashAlpha) {
    if (!img || !img.width || !img.height) return;
    if (!this.tintCanvas) {
      this.tintCanvas = document.createElement('canvas');
      this.tintCanvas.width = 64;
      this.tintCanvas.height = 64;
      this.tintCtx = this.tintCanvas.getContext('2d');
      this.tintCtx.imageSmoothingEnabled = false;
    }
    var sw = img.width;
    var sh = img.height;
    if (this.tintCanvas.width < sw || this.tintCanvas.height < sh) {
      this.tintCanvas.width = Math.max(this.tintCanvas.width, sw);
      this.tintCanvas.height = Math.max(this.tintCanvas.height, sh);
      this.tintCtx.imageSmoothingEnabled = false;
    }
    var tctx = this.tintCtx;
    tctx.globalCompositeOperation = 'source-over';
    tctx.globalAlpha = 1;
    tctx.clearRect(0, 0, sw, sh);
    tctx.drawImage(img, 0, 0, sw, sh);
    tctx.globalCompositeOperation = 'source-atop';
    tctx.fillStyle = flashColor;
    tctx.globalAlpha = flashAlpha;
    tctx.fillRect(0, 0, sw, sh);
    tctx.globalCompositeOperation = 'source-over';
    tctx.globalAlpha = 1;
    ctx.drawImage(this.tintCanvas, 0, 0, sw, sh, dx, dy, dw, dh);
  };

  // Animated wavy creamy-white & icy-blue power aura behind Giant Milk karts (no boxy square!)
  Renderer.prototype.drawMilkAura = function (ctx, cx, cy, groundY, dw, dh, timeSec, giantTimer, baseAlpha) {
    var fade = giantTimer > 4.75 ? ((5.0 - giantTimer) / 0.25)
      : (giantTimer < 0.55 ? (giantTimer / 0.55) : 1.0);
    fade = Math.max(0, Math.min(1, fade));
    var aMul = fade * baseAlpha;
    if (aMul <= 0.02) return;

    var pulse = 1.0 + Math.sin(timeSec * 11.0) * 0.04;
    var rxOut = dw * 0.56 * pulse;
    var ryOut = dh * 0.54 * pulse;
    var rxIn = dw * 0.45 * pulse;
    var ryIn = dh * 0.44 * pulse;
    var auraCy = cy + dh * 0.02;

    ctx.save();

    // 1. Subtle pulsing milk-power ring beneath the giant kart's tires
    var ringR = dw * (0.48 + 0.06 * Math.sin(timeSec * 9.0));
    ctx.globalAlpha = 0.36 * aMul;
    ctx.strokeStyle = '#7ce8ff';
    ctx.lineWidth = Math.max(1.5, dw * 0.032);
    ctx.beginPath();
    ctx.ellipse(cx, groundY, ringR, Math.max(2, dh * 0.14), 0, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Outer icy-blue wavy aura shell (24-point animated contour with rising crown ripples)
    var pts = 24;
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.32 * aMul;
    ctx.beginPath();
    for (var i = 0; i <= pts; i++) {
      var ang = (i / pts) * Math.PI * 2;
      var sA = Math.sin(ang);
      var cA = Math.cos(ang);
      var w1 = Math.sin(ang * 5.0 - timeSec * 11.5) * 0.11;
      var w2 = Math.cos(ang * 3.0 + timeSec * 7.8) * 0.07;
      var lift = sA < 0 ? (-sA * (0.09 + 0.05 * Math.sin(ang * 4.0 - timeSec * 14.0))) : 0;
      var rMod = 1.0 + w1 + w2 + lift;
      var px = cx + cA * rxOut * rMod;
      var py = auraCy + sA * ryOut * rMod;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // 3. Inner creamy-white shimmering core aura (counter-phased waves)
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.44 * aMul;
    ctx.beginPath();
    for (var j = 0; j <= pts; j++) {
      var ang2 = (j / pts) * Math.PI * 2;
      var s2 = Math.sin(ang2);
      var c2 = Math.cos(ang2);
      var w3 = Math.sin(ang2 * 6.0 + timeSec * 13.0) * 0.09;
      var w4 = Math.cos(ang2 * 4.0 - timeSec * 9.2) * 0.06;
      var lift2 = s2 < 0 ? (-s2 * 0.08) : 0;
      var rMod2 = 1.0 + w3 + w4 + lift2;
      var px2 = cx + c2 * rxIn * rMod2;
      var py2 = auraCy + s2 * ryIn * rMod2;
      if (j === 0) ctx.moveTo(px2, py2);
      else ctx.lineTo(px2, py2);
    }
    ctx.closePath();
    ctx.fill();

    // 4. Rising creamy-white & sky-blue energy wisps streaming upward around the kart
    for (var w = 0; w < 5; w++) {
      var prog = (timeSec * 1.9 + w * 0.23) % 1.0;
      var side = ((w % 2 === 0 ? -1 : 1) * (0.30 + (w % 3) * 0.11));
      var wx = cx + Math.floor((side + Math.sin(timeSec * 8.0 + w * 2.1) * 0.05) * dw);
      var wy = Math.floor(cy + dh * (0.42 - prog * 0.92));
      var wW = Math.max(1.5, dw * 0.045 * (1.0 - prog * 0.4));
      var wH = Math.max(3, dh * 0.14 * (1.0 - prog * 0.35));
      ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.65 * aMul;
      ctx.fillStyle = (w % 2 === 0) ? '#ffffff' : '#9be4ff';
      ctx.fillRect(Math.floor(wx - wW * 0.5), wy, Math.ceil(wW), Math.ceil(wH));
    }

    ctx.restore();
  };

  // --- ELECTRIC EV KART BOOST: CRACKLING LIGHTNING ARCS JUMPING BETWEEN THE TAILLIGHTS ---
  Renderer.prototype.drawElectricBoostArcs = function (ctx, cx, sy, dw, dh, dirIdx, timeSec, boostTimer, baseAlpha) {
    var fade = Math.max(0, Math.min(1, boostTimer / 0.22));
    var aMul = fade * baseAlpha;
    if (aMul <= 0.02 || dw < 8) return;

    var tick = Math.floor(timeSec * 20);
    var glowW = Math.max(1.6, dw * 0.042);
    var coreW = Math.max(0.9, dw * 0.018);

    function drawBolt(x0, y0, x1, y1, segs, amp, seed, alphaScale) {
      var bx = x1 - x0;
      var by = y1 - y0;
      var blen = Math.hypot(bx, by) || 1;
      var nx = -by / blen;
      var ny = bx / blen;
      var pxArr = [x0];
      var pyArr = [y0];
      for (var s = 1; s < segs; s++) {
        var frac = s / segs;
        var h = Math.sin((seed + tick * 1.73) * 12.9898 + s * 78.233) * 43758.5453;
        var rnd = (h - Math.floor(h)) * 2.0 - 1.0;
        var env = Math.sin(frac * Math.PI);
        pxArr.push(x0 + bx * frac + nx * rnd * amp * env);
        pyArr.push(y0 + by * frac + ny * rnd * amp * env);
      }
      pxArr.push(x1);
      pyArr.push(y1);

      var aS = alphaScale || 1.0;
      ctx.strokeStyle = '#38f2ff';
      ctx.lineWidth = glowW * aS;
      ctx.globalAlpha = 0.78 * aMul * aS;
      ctx.beginPath();
      ctx.moveTo(pxArr[0], pyArr[0]);
      for (var i = 1; i <= segs; i++) ctx.lineTo(pxArr[i], pyArr[i]);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = coreW * aS;
      ctx.globalAlpha = 0.94 * aMul * aS;
      ctx.beginPath();
      ctx.moveTo(pxArr[0], pyArr[0]);
      for (var j = 1; j <= segs; j++) ctx.lineTo(pxArr[j], pyArr[j]);
      ctx.stroke();
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    var isRear = (dirIdx === 0 || dirIdx === 1 || dirIdx === 7);
    var amp = Math.max(1.5, dw * 0.068);

    if (isRear) {
      var lx = cx - dw * (dirIdx === 1 ? 0.205 : (dirIdx === 7 ? 0.10 : 0.17));
      var rx = cx + dw * (dirIdx === 1 ? 0.10 : (dirIdx === 7 ? 0.205 : 0.17));
      var ly = sy - dh * 0.205;

      // Subtle electric contact glints on the two taillights
      var nodeR = Math.max(1.2, dw * 0.032) * (0.9 + (tick % 2) * 0.2);
      ctx.fillStyle = '#7ce8ff';
      ctx.globalAlpha = 0.72 * aMul;
      ctx.beginPath();
      ctx.arc(lx, ly, nodeR * 1.4, 0, Math.PI * 2);
      ctx.arc(rx, ly, nodeR * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.92 * aMul;
      ctx.beginPath();
      ctx.arc(lx, ly, nodeR * 0.65, 0, Math.PI * 2);
      ctx.arc(rx, ly, nodeR * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Primary + subtle secondary crackling arcs jumping cleanly between the taillights
      drawBolt(lx, ly, rx, ly, 5, amp, 11, 1.0);
      if (dw >= 20) {
        drawBolt(lx, ly, rx, ly, 4, amp * 1.15, 27, 0.65);
      }
    } else if (dw >= 16) {
      // Subtle single electric arc along the rear edge for side/front rival views
      var rearX = dirIdx === 2 ? (cx - dw * 0.28) : (dirIdx === 6 ? (cx + dw * 0.28) : cx);
      drawBolt(rearX - dw * 0.14, sy - dh * 0.21, rearX + dw * 0.14, sy - dh * 0.18, 4, amp * 0.75, 17, 0.75);
    }

    ctx.restore();
  };

  // --- WEBGL GPU MODE 7 GROUND ACCELERATOR (0.1–0.4ms GPU shader, automatic CPU fallback!) ---
  Renderer.prototype.initMode7GL = function () {
    try {
      var glCanvas = document.createElement('canvas');
      glCanvas.width = INTERNAL_W;
      glCanvas.height = 228;
      var glOpts = {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      };
      var gl = glCanvas.getContext('webgl', glOpts) || glCanvas.getContext('experimental-webgl', glOpts);
      if (!gl) return null;

      var vsSrc = [
        'attribute vec2 a_pos;',
        'void main() {',
        '  gl_Position = vec4(a_pos, 0.0, 1.0);',
        '}'
      ].join('\n');

      var fsSrc = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH',
        'precision highp float;',
        '#else',
        'precision mediump float;',
        '#endif',
        'uniform sampler2D u_tex;',
        'uniform vec2 u_camPos;',
        'uniform vec2 u_fwdDir;',
        'uniform vec2 u_rightDir;',
        'uniform float u_camZ;',
        'uniform float u_focal;',
        'uniform float u_halfW;',
        'uniform float u_groundRows;',
        'uniform float u_texSize;',
        'uniform float u_isRainbow;',
        'uniform vec3 u_fogColor;',
        'uniform vec3 u_fallbackColor;',
        'void main() {',
        '  float sx = floor(gl_FragCoord.x);',
        '  float row = floor(u_groundRows - gl_FragCoord.y);',
        '  float dy = max(1.0, row + 1.0);',
        '  float fwd = (u_camZ * u_focal) / dy;',
        '  float stepScale = u_camZ / dy;',
        '  vec2 world = u_camPos + u_fwdDir * fwd + u_rightDir * (stepScale * (sx - u_halfW));',
        '  vec2 ti = floor(world);',
        '  vec3 col;',
        '  if (u_isRainbow > 0.5) {',
        '    if (ti.x >= 0.0 && ti.x < u_texSize && ti.y >= 0.0 && ti.y < u_texSize) {',
        '      vec4 smp = texture2D(u_tex, (ti + 0.5) / u_texSize);',
        '      if (smp.a < 0.5) {',
        '        float h = fract(sin(dot(ti, vec2(12.9898, 78.233))) * 43758.5453);',
        '        col = (h < 0.0078) ? vec3(1.0) : u_fallbackColor;',
        '      } else {',
        '        col = smp.rgb;',
        '      }',
        '    } else {',
        '      col = u_fallbackColor;',
        '    }',
        '  } else {',
        '    vec2 sampleTi = (ti.x >= 0.0 && ti.x < u_texSize && ti.y >= 0.0 && ti.y < u_texSize) ? ti : mod(ti, 32.0);',
        '    vec2 uv = (sampleTi + 0.5) / u_texSize;',
        '    col = texture2D(u_tex, uv).rgb;',
        '  }',
        '  float fogAmt = row < 34.0 ? (1.0 - row / 34.0) * 0.58 : 0.0;',
        '  col = mix(col, u_fogColor, fogAmt);',
        '  gl_FragColor = vec4(col, 1.0);',
        '}'
      ].join('\n');

      function compile(type, src) {
        var sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      var vs = compile(gl.VERTEX_SHADER, vsSrc);
      var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;

      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

      var vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      var aPos = gl.getAttribLocation(prog, 'a_pos');
      gl.useProgram(prog);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      var tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);

      var state = {
        canvas: glCanvas,
        gl: gl,
        prog: prog,
        tex: tex,
        lost: false,
        curTrackId: null,
        curHeight: 228,
        subBuf32: new Uint32Array(256),
        subBuf8: null,
        u: {
          tex: gl.getUniformLocation(prog, 'u_tex'),
          camPos: gl.getUniformLocation(prog, 'u_camPos'),
          fwdDir: gl.getUniformLocation(prog, 'u_fwdDir'),
          rightDir: gl.getUniformLocation(prog, 'u_rightDir'),
          camZ: gl.getUniformLocation(prog, 'u_camZ'),
          focal: gl.getUniformLocation(prog, 'u_focal'),
          halfW: gl.getUniformLocation(prog, 'u_halfW'),
          groundRows: gl.getUniformLocation(prog, 'u_groundRows'),
          texSize: gl.getUniformLocation(prog, 'u_texSize'),
          isRainbow: gl.getUniformLocation(prog, 'u_isRainbow'),
          fogColor: gl.getUniformLocation(prog, 'u_fogColor'),
          fallbackColor: gl.getUniformLocation(prog, 'u_fallbackColor')
        }
      };
      state.subBuf8 = new Uint8Array(state.subBuf32.buffer);
      gl.uniform1i(state.u.tex, 0);

      glCanvas.addEventListener('webglcontextlost', function (ev) {
        ev.preventDefault();
        state.lost = true;
      }, false);

      return state;
    } catch (e) {
      return null;
    }
  };

  Renderer.prototype.renderMode7GroundGL = function (track, camX, camY, camZ, fx, fy, rx, ry, vy, groundRows, horizonY, focal) {
    var m7 = this.m7gl;
    if (!m7 || m7.lost) return false;
    var gl = m7.gl;
    var W = INTERNAL_W;
    var tSize = track.size;

    if (m7.curHeight !== groundRows) {
      m7.canvas.height = groundRows;
      m7.curHeight = groundRows;
      gl.viewport(0, 0, W, groundRows);
    }

    var dirty = track.texDirty;
    if (m7.curTrackId !== track.id || (dirty && dirty.full)) {
      var fullBytes = new Uint8Array(track.texPixels.buffer, track.texPixels.byteOffset, tSize * tSize * 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tSize, tSize, 0, gl.RGBA, gl.UNSIGNED_BYTE, fullBytes);
      m7.curTrackId = track.id;
      if (dirty) {
        dirty.full = false;
        dirty.boxes.length = 0;
      }
    } else if (dirty && dirty.boxes.length > 0) {
      var boxes = dirty.boxes;
      var texPx = track.texPixels;
      var tShift = (tSize === 2048) ? 11 : 10;
      for (var bi = 0; bi < boxes.length; bi++) {
        var b = boxes[bi];
        var need = b.w * b.h;
        if (need > m7.subBuf32.length) {
          m7.subBuf32 = new Uint32Array(need);
          m7.subBuf8 = new Uint8Array(m7.subBuf32.buffer);
        }
        var dst = m7.subBuf32;
        var outI = 0;
        for (var ry2 = 0; ry2 < b.h; ry2++) {
          var rowBase = ((b.y + ry2) << tShift) + b.x;
          for (var rx2 = 0; rx2 < b.w; rx2++) {
            dst[outI++] = texPx[rowBase + rx2];
          }
        }
        gl.texSubImage2D(gl.TEXTURE_2D, 0, b.x, b.y, b.w, b.h, gl.RGBA, gl.UNSIGNED_BYTE, m7.subBuf8.subarray(0, need * 4));
      }
      boxes.length = 0;
    }

    var fog = track.def.fogColor;
    var u = m7.u;
    gl.uniform2f(u.camPos, camX, camY);
    gl.uniform2f(u.fwdDir, fx, fy);
    gl.uniform2f(u.rightDir, rx, ry);
    gl.uniform1f(u.camZ, camZ);
    gl.uniform1f(u.focal, focal);
    gl.uniform1f(u.halfW, W * 0.5);
    gl.uniform1f(u.groundRows, groundRows);
    gl.uniform1f(u.texSize, tSize);
    gl.uniform1f(u.isRainbow, track.def.isRainbow ? 1.0 : 0.0);
    gl.uniform3f(u.fogColor, fog[0] / 255, fog[1] / 255, fog[2] / 255);
    gl.uniform3f(u.fallbackColor, 16 / 255, 12 / 255, 46 / 255);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.ctx.drawImage(m7.canvas, 0, 0, W, groundRows, 0, vy + horizonY, W, groundRows);
    return true;
  };

  // --- 4-LAYER MULTI-PERSPECTIVE PARALLAX SKYBOX & HORIZON ---
  Renderer.prototype.drawSky = function (ctx, trackDef, camAngle, vy, vw, horizonY, timeSec) {
    // Layer 0: Rich 3-stop atmospheric sky gradient
    var grad = ctx.createLinearGradient(0, vy, 0, vy + horizonY);
    grad.addColorStop(0, trackDef.skyTop);
    grad.addColorStop(0.55, trackDef.skyMid || trackDef.skyBot);
    grad.addColorStop(1, trackDef.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, vy, vw, horizonY);

    var scroll = (((camAngle / (Math.PI * 2)) % 1) + 1) % 1;
    var baseY = vy + horizonY;
    var scaleH = horizonY < 80 ? 0.52 : 1.0;

    // FURTHEST BACKGROUND LAYER: Fixed compass Sun / Moon / Cosmic Planet (1 full 360-deg cycle per 2*PI turn — zero wrap jump!)
    var celSpan = vw * 2.2;
    var celPhase = (((0.28 - scroll) % 1) + 1) % 1;
    var celX = Math.floor(celPhase * celSpan) - Math.floor((celSpan - vw) * 0.5);
    var celY = vy + Math.floor(horizonY * 0.40);

    if (trackDef.horizonType === 'space') {
      // Layer 1 (Space): Deep multi-depth starfield + colorful cosmic nebula bands + ringed planet!
      var nebSpan = vw + 220;
      for (var n = 0; n < 3; n++) {
        var nx = Math.floor((((n / 3 - scroll) % 1) + 1) % 1 * nebSpan) - 110;
        ctx.fillStyle = n === 0 ? 'rgba(255,77,109,0.16)' : (n === 1 ? 'rgba(56,189,248,0.16)' : 'rgba(168,85,247,0.18)');
        ctx.fillRect(nx, vy + Math.floor(horizonY * 0.18), 160, Math.floor(horizonY * 0.45));
      }
      // Ringed Cosmic Planet
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(celX - 14, celY - 12, 28, 24);
      ctx.fillStyle = '#e9d5ff';
      ctx.fillRect(celX - 10, celY - 10, 14, 8);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(celX - 28, celY, 56, 3);
      // Multi-speed twinkling stars (integer wraps per 2*PI turn — zero seam jumps!)
      for (var s = 0; s < 86; s++) {
        var spd = (s % 3 === 0) ? 1 : ((s % 3 === 1) ? 2 : 3);
        var sx = Math.floor((((s * 137 - scroll * vw * spd) % vw) + vw) % vw);
        var sy = vy + 3 + ((s * 67) % Math.max(8, horizonY - 8));
        var tw = ((Math.floor(timeSec * 4 + s) % 6) === 0) ? 2 : 1;
        ctx.fillStyle = (s % 7 === 0) ? '#ffe066' : ((s % 5 === 0) ? '#7ce8ff' : '#ffffff');
        ctx.fillRect(sx, sy, tw, tw);
      }
      // Layer 3 (Space): Distant glowing horizon aurora
      ctx.fillStyle = 'rgba(56,242,255,0.22)';
      ctx.fillRect(0, baseY - Math.floor(10 * scaleH), vw, Math.floor(10 * scaleH));
      return;
    }

    // Round Sun or Round Full Moon!
    if (trackDef.horizonType === 'city') {
      var mr = Math.floor(13 * (scaleH < 0.7 ? 0.78 : 1));
      ctx.fillStyle = 'rgba(255,245,180,0.18)';
      ctx.beginPath();
      ctx.arc(celX, celY, mr + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5c2';
      ctx.beginPath();
      ctx.arc(celX, celY, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e6d899';
      ctx.fillRect(celX - 5, celY - 4, 4, 4);
      ctx.fillRect(celX + 3, celY + 2, 3, 3);
      for (var ns = 0; ns < 44; ns++) {
        var nsx = Math.floor((((ns * 113 - scroll * vw) % vw) + vw) % vw);
        var nsy = vy + 4 + ((ns * 41) % Math.max(8, Math.floor(horizonY * 0.55)));
        ctx.fillStyle = (ns % 4 === 0) ? '#7ce8ff' : '#ffffff';
        ctx.fillRect(nsx, nsy, 1, 1);
      }
    } else if (trackDef.horizonType !== 'kitchen') {
      // Crisp Round Sun with soft round halo!
      var sr = Math.floor(15 * (scaleH < 0.7 ? 0.78 : 1));
      ctx.fillStyle = 'rgba(255,248,180,0.22)';
      ctx.beginPath();
      ctx.arc(celX, celY, sr + 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,245,150,0.35)';
      ctx.beginPath();
      ctx.arc(celX, celY, sr + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff176';
      ctx.beginPath();
      ctx.arc(celX, celY, sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffbd1';
      ctx.beginPath();
      ctx.arc(celX - Math.floor(sr * 0.25), celY - Math.floor(sr * 0.25), Math.floor(sr * 0.45), 0, Math.PI * 2);
      ctx.fill();
      // Layer 1a: Shaded Pixel Clouds drifting gently (exact 1x span per 2*PI turn — zero wrap jump!)
      var cloudSpan = vw + 110;
      for (var c = 0; c < 8; c++) {
        var cx = Math.floor((((c * 94 - scroll * cloudSpan + timeSec * 5) % cloudSpan) + cloudSpan) % cloudSpan) - 55;
        var cy = vy + Math.floor((12 + (c % 3) * 18) * scaleH);
        ctx.fillStyle = 'rgba(210,230,250,0.75)';
        ctx.fillRect(cx, cy + 5, 48, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(cx + 2, cy, 44, 9);
        ctx.fillRect(cx + 10, cy - 6, 26, 7);
      }
    }

    // Seamless 360-degree cylindrical parallax band: exact integer tile count per 2*PI turn = ZERO wrap jumps!
    function drawBand(numTiles, stepW, fn) {
      var period = numTiles * stepW;
      var shift = Math.floor(scroll * period);
      var off = ((shift % stepW) + stepW) % stepW;
      var baseTile = Math.floor(shift / stepW);
      var count = Math.ceil(vw / stepW) + 2;
      for (var k = -1; k <= count; k++) {
        var idx = ((baseTile + k) % numTiles + numTiles) % numTiles;
        fn(k * stepW - off, idx, stepW);
      }
    }

    // --- LAYER 1 (FAR BACKDROP — 6 tiles x 64px = 384px per 360 deg) ---
    drawBand(6, 64, function (x, idx, sw) {
      var h = Math.floor((28 + Math.abs((idx * 43) % 34)) * scaleH);
      if (trackDef.horizonType === 'park' || trackDef.horizonType === 'farm') {
        // Misty blue-green distant mountains
        ctx.fillStyle = '#6da6b8';
        ctx.beginPath();
        ctx.moveTo(x - 10, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(14 * scaleH));
        ctx.lineTo(x + sw + 10, baseY);
        ctx.fill();
      } else if (trackDef.horizonType === 'beach') {
        // Distant misty volcanic islands on ocean horizon
        ctx.fillStyle = '#479bb8';
        ctx.beginPath();
        ctx.moveTo(x, baseY - Math.floor(10 * scaleH));
        ctx.lineTo(x + sw * 0.45, baseY - h);
        ctx.lineTo(x + sw, baseY - Math.floor(10 * scaleH));
        ctx.fill();
      } else if (trackDef.horizonType === 'snow') {
        // Towering distant glacier alps
        ctx.fillStyle = '#4a6e99';
        ctx.beginPath();
        ctx.moveTo(x - 14, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(24 * scaleH));
        ctx.lineTo(x + sw + 14, baseY);
        ctx.fill();
        ctx.fillStyle = '#d9f0ff';
        ctx.beginPath();
        ctx.moveTo(x + sw * 0.5 - 12, baseY - h - Math.floor(4 * scaleH));
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(24 * scaleH));
        ctx.lineTo(x + sw * 0.5 + 12, baseY - h - Math.floor(4 * scaleH));
        ctx.fill();
      } else if (trackDef.horizonType === 'city') {
        // Far skyscraper silhouettes
        ctx.fillStyle = '#1e1642';
        ctx.fillRect(x + 2, baseY - h - Math.floor(18 * scaleH), sw - 8, h + Math.floor(18 * scaleH));
        ctx.fillStyle = '#36276e';
        ctx.fillRect(x + 6, baseY - h - Math.floor(14 * scaleH), 6, 4);
        ctx.fillRect(x + 22, baseY - h - Math.floor(8 * scaleH), 6, 4);
      } else if (trackDef.horizonType === 'kitchen') {
        // Far sunlit kitchen windows & wall molding
        ctx.fillStyle = '#e8dfd3';
        ctx.fillRect(x, vy, sw, horizonY);
        if (idx % 2 === 0) {
          ctx.fillStyle = '#9fd8ff';
          ctx.fillRect(x + 8, vy + Math.floor(10 * scaleH), sw - 16, Math.floor(48 * scaleH));
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 8, vy + Math.floor(10 * scaleH), sw - 16, Math.floor(48 * scaleH));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + sw * 0.5 - 1, vy + Math.floor(10 * scaleH), 3, Math.floor(48 * scaleH));
        }
      } else if (trackDef.horizonType === 'toybox') {
        // Distant giant block castles
        var cols = ['#ff8fa3', '#ffd166', '#72efdd', '#9bf6ff'];
        ctx.fillStyle = cols[Math.abs(idx) % cols.length];
        ctx.fillRect(x + 4, baseY - h - Math.floor(16 * scaleH), sw - 10, h + Math.floor(16 * scaleH));
      } else if (trackDef.horizonType === 'forest') {
        // Misty Pacific Northwest Cascade mountain peaks!
        ctx.fillStyle = '#52808a';
        ctx.beginPath();
        ctx.moveTo(x - 16, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(26 * scaleH));
        ctx.lineTo(x + sw + 16, baseY);
        ctx.fill();
        ctx.fillStyle = 'rgba(220,240,238,0.48)';
        ctx.beginPath();
        ctx.moveTo(x + sw * 0.5 - 10, baseY - h - Math.floor(8 * scaleH));
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(26 * scaleH));
        ctx.lineTo(x + sw * 0.5 + 10, baseY - h - Math.floor(8 * scaleH));
        ctx.fill();
      } else if (trackDef.horizonType === 'ranch') {
        // Sun-baked Texas flat-top red-rock mesas & buttes!
        var mH = Math.floor((22 + Math.abs((idx * 31) % 24)) * scaleH);
        ctx.fillStyle = '#c46c47';
        ctx.beginPath();
        ctx.moveTo(x - 6, baseY);
        ctx.lineTo(x + 10, baseY - mH);
        ctx.lineTo(x + sw - 10, baseY - mH);
        ctx.lineTo(x + sw + 6, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#de885d';
        ctx.fillRect(x + 10, baseY - mH, sw - 20, Math.max(2, Math.floor(5 * scaleH)));
      } else if (trackDef.horizonType === 'metro') {
        // Distant sunlit Big-City skyline glass skyscrapers!
        var skH = Math.floor((34 + Math.abs((idx * 53) % 42)) * scaleH);
        ctx.fillStyle = (idx % 2 === 0) ? '#6e94ba' : '#587da6';
        ctx.fillRect(x + 4, baseY - skH, sw - 10, skH);
        ctx.fillStyle = '#9cc4e8';
        ctx.fillRect(x + 8, baseY - skH + 3, 5, skH - 6);
        if (idx % 3 === 0) {
          ctx.fillStyle = '#87b0d6';
          ctx.fillRect(x + sw * 0.5 - 1, baseY - skH - Math.floor(12 * scaleH), 2, Math.floor(12 * scaleH));
        }
      } else if (trackDef.horizonType === 'lava') {
        // Towering jagged volcanic cones with glowing magma rims!
        ctx.fillStyle = '#38151d';
        ctx.beginPath();
        ctx.moveTo(x - 12, baseY);
        ctx.lineTo(x + sw * 0.36, baseY - h - Math.floor(22 * scaleH));
        ctx.lineTo(x + sw * 0.64, baseY - h - Math.floor(22 * scaleH));
        ctx.lineTo(x + sw + 12, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ff6b00';
        ctx.fillRect(x + sw * 0.38, baseY - h - Math.floor(22 * scaleH), sw * 0.24, Math.max(2, Math.floor(4 * scaleH)));
      }
    });

    // --- LAYER 2 (MIDGROUND LANDMARKS — 16 tiles x 48px = 768px per 360 deg) ---
    drawBand(16, 48, function (x, idx, sw) {
      var h = Math.floor((18 + Math.abs((idx * 29) % 24)) * scaleH);
      if (trackDef.horizonType === 'park') {
        ctx.fillStyle = '#489e48';
        ctx.fillRect(x, baseY - h, sw + 2, h);
        ctx.fillStyle = '#388538';
        ctx.fillRect(x + 8, baseY - h - Math.floor(6 * scaleH), sw - 16, Math.floor(7 * scaleH));
      } else if (trackDef.horizonType === 'farm') {
        ctx.fillStyle = '#5c943e';
        ctx.fillRect(x, baseY - h, sw + 2, h);
        if (idx % 5 === 0) {
          // Distant red barn!
          ctx.fillStyle = '#b82929';
          ctx.fillRect(x + 10, baseY - h - Math.floor(14 * scaleH), 24, Math.floor(16 * scaleH));
          ctx.fillStyle = '#f5f0e1';
          ctx.fillRect(x + 18, baseY - h - Math.floor(6 * scaleH), 8, Math.floor(8 * scaleH));
        }
      } else if (trackDef.horizonType === 'beach') {
        // Ocean band + sailboats & lighthouse!
        var seaH = Math.floor(16 * scaleH);
        ctx.fillStyle = '#1389ad';
        ctx.fillRect(x, baseY - seaH, sw + 2, seaH);
        ctx.fillStyle = '#5cd6eb';
        ctx.fillRect(x + 4, baseY - seaH + 2, 18, 2);
        if (idx % 4 === 0) {
          // Sailboat
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(x + 20, baseY - seaH);
          ctx.lineTo(x + 20, baseY - seaH - Math.floor(14 * scaleH));
          ctx.lineTo(x + 30, baseY - seaH);
          ctx.fill();
        }
      } else if (trackDef.horizonType === 'kitchen') {
        // Upper kitchen cabinets & stainless fridge!
        ctx.fillStyle = (idx % 4 === 0) ? '#8f98a6' : '#f7f3eb';
        ctx.fillRect(x + 2, baseY - Math.floor(54 * scaleH), sw - 4, Math.floor(54 * scaleH));
        ctx.strokeStyle = '#b8b0a4';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, baseY - Math.floor(54 * scaleH), sw - 4, Math.floor(54 * scaleH));
        ctx.fillStyle = '#5d6573';
        ctx.fillRect(x + sw - 10, baseY - Math.floor(34 * scaleH), 3, Math.floor(14 * scaleH));
      } else if (trackDef.horizonType === 'snow') {
        ctx.fillStyle = '#8db4d9';
        ctx.beginPath();
        ctx.moveTo(x - 8, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(8 * scaleH));
        ctx.lineTo(x + sw + 8, baseY);
        ctx.fill();
        ctx.fillStyle = '#eef8ff';
        ctx.fillRect(x, baseY - Math.floor(8 * scaleH), sw + 2, Math.floor(8 * scaleH));
      } else if (trackDef.horizonType === 'city') {
        // Midground neon-lit city towers
        ctx.fillStyle = '#151030';
        ctx.fillRect(x + 1, baseY - h - Math.floor(14 * scaleH), sw - 3, h + Math.floor(14 * scaleH));
        ctx.fillStyle = (idx % 2 === 0) ? '#ff2e97' : '#38f2ff';
        ctx.fillRect(x + 3, baseY - h - Math.floor(14 * scaleH), sw - 7, 2);
        ctx.fillStyle = '#ffe066';
        for (var wy = baseY - h - Math.floor(8 * scaleH); wy < baseY - 6; wy += 7) {
          if (((idx + wy) % 3) !== 0) {
            ctx.fillRect(x + 8, wy, 5, 3);
            ctx.fillRect(x + 24, wy, 5, 3);
          }
        }
      } else if (trackDef.horizonType === 'toybox') {
        var bcols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#9b5de5'];
        ctx.fillStyle = bcols[Math.abs(idx) % bcols.length];
        ctx.fillRect(x + 2, baseY - h, sw - 4, h);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(x + 4, baseY - h + 2, sw - 8, 3);
      } else if (trackDef.horizonType === 'forest') {
        // Towering Pacific Northwest Redwood / Douglas Fir forest canopy!
        var fh = Math.floor((32 + Math.abs((idx * 37) % 34)) * scaleH);
        ctx.fillStyle = '#1f5938';
        ctx.beginPath();
        ctx.moveTo(x - 4, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - fh);
        ctx.lineTo(x + sw + 4, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2d754b';
        ctx.beginPath();
        ctx.moveTo(x + 6, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - fh + Math.floor(6 * scaleH));
        ctx.lineTo(x + sw - 6, baseY);
        ctx.closePath();
        ctx.fill();
      } else if (trackDef.horizonType === 'ranch') {
        // Golden Texas prairie rolling hills & distant ranch silos!
        ctx.fillStyle = '#c48f45';
        ctx.fillRect(x, baseY - Math.floor(h * 0.7), sw + 2, Math.floor(h * 0.7));
        if (idx % 5 === 0) {
          ctx.fillStyle = '#8c4b2b';
          ctx.fillRect(x + 12, baseY - Math.floor(h * 0.7) - Math.floor(14 * scaleH), 14, Math.floor(16 * scaleH));
          ctx.fillStyle = '#d6d9e0';
          ctx.fillRect(x + 14, baseY - Math.floor(h * 0.7) - Math.floor(18 * scaleH), 10, Math.floor(5 * scaleH));
        }
      } else if (trackDef.horizonType === 'metro') {
        // Midground sunny downtown office towers with sky-blue glass windows!
        var mh = Math.floor((26 + Math.abs((idx * 31) % 32)) * scaleH);
        ctx.fillStyle = (idx % 3 === 0) ? '#3b4e6e' : ((idx % 3 === 1) ? '#4a5f82' : '#5e6b80');
        ctx.fillRect(x + 2, baseY - mh, sw - 5, mh);
        ctx.fillStyle = '#9be0ff';
        for (var mwy = baseY - mh + 5; mwy < baseY - 6; mwy += 7) {
          ctx.fillRect(x + 7, mwy, 6, 3);
          ctx.fillRect(x + 19, mwy, 6, 3);
          ctx.fillRect(x + 31, mwy, 6, 3);
        }
      } else if (trackDef.horizonType === 'lava') {
        // Dark volcanic ridges with glowing orange lava falls!
        ctx.fillStyle = '#240f17';
        ctx.fillRect(x, baseY - h, sw + 2, h);
        if (idx % 3 === 0) {
          ctx.fillStyle = '#ff5400';
          ctx.fillRect(x + 18, baseY - h, 6, h);
          ctx.fillStyle = '#ffd54f';
          ctx.fillRect(x + 20, baseY - h, 2, h);
        }
      }
    });

    // --- LAYER 3 (NEAR HORIZON SILHOUETTE DETAIL — 45 tiles x 28px = 1260px per 360 deg) ---
    drawBand(45, 28, function (x, idx, sw) {
      var h = Math.floor((8 + Math.abs((idx * 17) % 10)) * scaleH);
      if (trackDef.horizonType === 'park' || trackDef.horizonType === 'farm') {
        ctx.fillStyle = '#256b2e';
        ctx.fillRect(x, baseY - h, sw + 1, h);
        ctx.fillStyle = '#1d5424';
        ctx.fillRect(x + 4, baseY - h - 3, sw - 8, 4);
      } else if (trackDef.horizonType === 'kitchen') {
        // Countertop edge & tile backsplash
        ctx.fillStyle = '#5c534a';
        ctx.fillRect(x, baseY - Math.floor(12 * scaleH), sw + 1, Math.floor(4 * scaleH));
        ctx.fillStyle = '#cfc7bc';
        ctx.fillRect(x, baseY - Math.floor(8 * scaleH), sw + 1, Math.floor(8 * scaleH));
      } else if (trackDef.horizonType === 'beach') {
        ctx.fillStyle = '#d9b56c';
        ctx.fillRect(x, baseY - Math.floor(6 * scaleH), sw + 1, Math.floor(6 * scaleH));
      } else if (trackDef.horizonType === 'snow') {
        ctx.fillStyle = '#1f5c43';
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - 4);
        ctx.lineTo(x + sw, baseY);
        ctx.fill();
      } else if (trackDef.horizonType === 'city') {
        ctx.fillStyle = '#0e0a21';
        ctx.fillRect(x, baseY - h, sw + 1, h);
      } else if (trackDef.horizonType === 'forest') {
        // Deep close Pacific Northwest conifer treeline silhouette!
        ctx.fillStyle = '#113821';
        ctx.beginPath();
        ctx.moveTo(x - 3, baseY);
        ctx.lineTo(x + sw * 0.5, baseY - h - Math.floor(14 * scaleH));
        ctx.lineTo(x + sw + 3, baseY);
        ctx.closePath();
        ctx.fill();
      } else if (trackDef.horizonType === 'ranch') {
        ctx.fillStyle = '#8f5a2c';
        ctx.fillRect(x, baseY - Math.floor(h * 0.65), sw + 1, Math.floor(h * 0.65));
      } else if (trackDef.horizonType === 'metro') {
        ctx.fillStyle = '#253147';
        ctx.fillRect(x + 1, baseY - h - Math.floor(4 * scaleH), sw - 2, h + Math.floor(4 * scaleH));
      } else if (trackDef.horizonType === 'lava') {
        ctx.fillStyle = '#14080e';
        ctx.fillRect(x, baseY - h, sw + 1, h);
        ctx.fillStyle = 'rgba(255, 84, 0, 0.35)';
        ctx.fillRect(x, baseY - 2, sw + 1, 2);
      }
    });
  };

  // --- MODE 7 GROUND SCANLINE RASTERIZER (WebGL GPU primary + Fixed-Point Branchless CPU fallback!) ---
  Renderer.prototype.renderMode7Ground = function (track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal) {
    var W = INTERNAL_W;
    var groundRows = vh - horizonY;
    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;

    if (this.m7gl && this.renderMode7GroundGL(track, camX, camY, camZ, fx, fy, rx, ry, vy, groundRows, horizonY, focal)) {
      return;
    }

    // Optimized Pure-CPU Fallback: branchless 20.12 fixed-point 4x-unrolled inner loop + 1-call gradient fog!
    var tex = track.texPixels;
    var tSize = track.size;
    var tMask = tSize - 1;
    var tOutMask = ~tMask;
    var tShift = (tSize === 2048) ? 11 : 10;
    var isRainbow = !!track.def.isRainbow;

    var cached = this.groundBuffers[groundRows];
    if (!cached) {
      var img = this.ctx.createImageData(W, groundRows);
      cached = { img: img, out32: new Uint32Array(img.data.buffer) };
      this.groundBuffers[groundRows] = cached;
    }
    var groundImg = cached.img;
    var out32 = cached.out32;
    var halfW = W * 0.5;
    var fallbackPixel = isRainbow ? ((255 << 24) | (46 << 16) | (12 << 8) | 16) : tex[0];

    if (!isRainbow) {
      // Fast Branchless Fixed-Point 4x-Unrolled Loop (11/12 tracks)
      for (var row = 0; row < groundRows; row++) {
        var dy = row + 1;
        var fwd = (camZ * focal) / dy;
        var stepScale = camZ / dy;
        var dWx = rx * stepScale;
        var dWy = ry * stepScale;
        var wxFp = Math.floor((camX + fx * fwd - dWx * halfW) * 4096) | 0;
        var wyFp = Math.floor((camY + fy * fwd - dWy * halfW) * 4096) | 0;
        var dWxFp = Math.round(dWx * 4096) | 0;
        var dWyFp = Math.round(dWy * 4096) | 0;
        var p = row * W;
        var pEnd = p + W;
        while (p < pEnd) {
          var tx0 = wxFp >> 12, ty0 = wyFp >> 12;
          out32[p]     = (((tx0 | ty0) & tOutMask) === 0) ? tex[(ty0 << tShift) | tx0] : tex[((ty0 & 31) << tShift) | (tx0 & 31)]; wxFp = (wxFp + dWxFp) | 0; wyFp = (wyFp + dWyFp) | 0;
          var tx1 = wxFp >> 12, ty1 = wyFp >> 12;
          out32[p + 1] = (((tx1 | ty1) & tOutMask) === 0) ? tex[(ty1 << tShift) | tx1] : tex[((ty1 & 31) << tShift) | (tx1 & 31)]; wxFp = (wxFp + dWxFp) | 0; wyFp = (wyFp + dWyFp) | 0;
          var tx2 = wxFp >> 12, ty2 = wyFp >> 12;
          out32[p + 2] = (((tx2 | ty2) & tOutMask) === 0) ? tex[(ty2 << tShift) | tx2] : tex[((ty2 & 31) << tShift) | (tx2 & 31)]; wxFp = (wxFp + dWxFp) | 0; wyFp = (wyFp + dWyFp) | 0;
          var tx3 = wxFp >> 12, ty3 = wyFp >> 12;
          out32[p + 3] = (((tx3 | ty3) & tOutMask) === 0) ? tex[(ty3 << tShift) | tx3] : tex[((ty3 & 31) << tShift) | (tx3 & 31)]; wxFp = (wxFp + dWxFp) | 0; wyFp = (wyFp + dWyFp) | 0;
          p += 4;
        }
      }
    } else {
      // Rainbow Collar Road CPU Loop (zero per-pixel fog math)
      for (var rRow = 0; rRow < groundRows; rRow++) {
        var rDy = rRow + 1;
        var rFwd = (camZ * focal) / rDy;
        var rStep = camZ / rDy;
        var rdWx = rx * rStep;
        var rdWy = ry * rStep;
        var rWx = camX + fx * rFwd - rdWx * halfW;
        var rWy = camY + fy * rFwd - rdWy * halfW;
        var rBase = rRow * W;
        for (var rsx = 0; rsx < W; rsx++) {
          var ix = Math.floor(rWx);
          var iy = Math.floor(rWy);
          var pixel;
          if (ix >= 0 && ix < tSize && iy >= 0 && iy < tSize) {
            pixel = tex[(iy << tShift) | ix];
            if ((pixel >>> 24) === 0) {
              var hash = ((ix * 73856093) ^ (iy * 19349663)) & 255;
              pixel = (hash < 2) ? 0xffffffff : fallbackPixel;
            }
          } else {
            pixel = fallbackPixel;
          }
          out32[rBase + rsx] = pixel;
          rWx += rdWx;
          rWy += rdWy;
        }
      }
    }

    var topY = vy + horizonY;
    this.ctx.putImageData(groundImg, 0, topY);

    // Single-call GPU-composited Horizon Atmospheric Fog (exact match to 34-row linear fog!)
    var fog = track.def.fogColor;
    var fogKey = topY + ':' + fog[0] + ',' + fog[1] + ',' + fog[2];
    var fogGrad = this.fogGradCache[fogKey];
    if (!fogGrad) {
      fogGrad = this.ctx.createLinearGradient(0, topY, 0, topY + 34);
      fogGrad.addColorStop(0, 'rgba(' + fog[0] + ',' + fog[1] + ',' + fog[2] + ',0.58)');
      fogGrad.addColorStop(1, 'rgba(' + fog[0] + ',' + fog[1] + ',' + fog[2] + ',0)');
      this.fogGradCache[fogKey] = fogGrad;
    }
    this.ctx.fillStyle = fogGrad;
    this.ctx.fillRect(0, topY, W, 34);
  };

  Renderer.prototype.renderViewport = function (opts) {
    var ctx = this.ctx;
    var track = opts.track;
    var sprites = window.MaxiCart.Sprites;
    var vy = opts.vy;
    var vh = opts.vh;
    var vw = INTERNAL_W;
    var horizonY = opts.horizonY;
    var focal = opts.focal;
    var camX = opts.camX;
    var camY = opts.camY;
    var camZ = opts.camZ;
    var camAngle = opts.camAngle;
    var timeSec = opts.timeSec;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, vy, vw, vh);
    ctx.clip();

    var perf = window.MaxiCart.Perf;
    var prof = !!(perf && perf.enabled);

    // 1. 4-Layer Parallax Skybox & Horizon
    var tSky0 = prof ? performance.now() : 0;
    this.drawSky(ctx, track.def, camAngle, vy, vw, horizonY, timeSec);
    if (prof) perf.add('sky', performance.now() - tSky0);

    // 2. Mode 7 Textured Ground (including persistent road tire marks!)
    var tM70 = prof ? performance.now() : 0;
    this.renderMode7Ground(track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal);
    if (prof) perf.add('mode7', performance.now() - tM70);

    // 3. Gather & Depth-Sort All 3D Billboards (Barriers, Props, Movers, Items, Smoke, Karts)
    var tSpr0 = prof ? performance.now() : 0;
    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;
    var halfW = vw * 0.5;
    var drawList = [];

    function projectPush(x, y, z, wWorld, hWorld, maxFwd, drawFn) {
      var dx = x - camX;
      var dy = y - camY;
      var fwd = dx * fx + dy * fy;
      if (fwd < 6 || fwd > maxFwd) return;
      var side = dx * rx + dy * ry;
      var sx = halfW + (side / fwd) * focal;
      var scale = focal / fwd;
      var dw = wWorld * scale;
      if (sx + dw < -16 || sx - dw > vw + 16) return;
      var sy = vy + horizonY + ((camZ - z) / fwd) * focal;
      var groundSy = vy + horizonY + (camZ / fwd) * focal;
      var dh = hWorld * scale;
      drawList.push({ fwd: fwd, sx: sx, sy: sy, groundSy: groundSy, dw: dw, dh: dh, scale: scale, drawFn: drawFn });
    }

    // 3a. True 3D Perspective-Projected SOLID WALL BARRIERS (non-rotating world-space quads!)
    var wallSegs = track.wallSegments || [];
    var wt = track.def.wallTheme || { h: 20, colA: '#e63946', colB: '#f5f7fa', top: '#ffffff', base: '#333847', post: '#1a1e29' };
    var wallH = wt.h || 20;
    var NEAR_WALL = 6;
    var FAR_WALL = 1750;
    var FADE_WALL = 1250;
    for (var wsi = 0; wsi < wallSegs.length; wsi++) {
      var seg = wallSegs[wsi];
      var dx1 = seg.x1 - camX, dy1 = seg.y1 - camY;
      var dx2 = seg.x2 - camX, dy2 = seg.y2 - camY;
      var fwd1 = dx1 * fx + dy1 * fy;
      var fwd2 = dx2 * fx + dy2 * fy;
      if ((fwd1 < NEAR_WALL && fwd2 < NEAR_WALL) || (fwd1 > FAR_WALL && fwd2 > FAR_WALL)) continue;

      var side1 = dx1 * rx + dy1 * ry;
      var side2 = dx2 * rx + dy2 * ry;

      // Exact near-plane clipping so walls right next to the camera stay rock-solid!
      if (fwd1 < NEAR_WALL) {
        var tClip1 = (NEAR_WALL - fwd1) / (fwd2 - fwd1);
        fwd1 = NEAR_WALL;
        side1 = side1 + (side2 - side1) * tClip1;
      } else if (fwd2 < NEAR_WALL) {
        var tClip2 = (NEAR_WALL - fwd2) / (fwd1 - fwd2);
        fwd2 = NEAR_WALL;
        side2 = side2 + (side1 - side2) * tClip2;
      }

      var sx1 = halfW + (side1 / fwd1) * focal;
      var sx2 = halfW + (side2 / fwd2) * focal;
      if (Math.max(sx1, sx2) < -16 || Math.min(sx1, sx2) > vw + 16) continue;

      var sy1b = vy + horizonY + (camZ / fwd1) * focal;
      var sy1t = vy + horizonY + ((camZ - wallH) / fwd1) * focal;
      var sy2b = vy + horizonY + (camZ / fwd2) * focal;
      var sy2t = vy + horizonY + ((camZ - wallH) / fwd2) * focal;

      // Bias sort depth slightly toward farther endpoint so adjacent walls never Z-fight over karts!
      var midFwd = Math.max(fwd1, fwd2) * 0.65 + Math.min(fwd1, fwd2) * 0.35 + 2.5;
      var panelCol = (seg.panelIdx % 2 === 0) ? wt.colA : wt.colB;
      var wallAlpha = midFwd <= FADE_WALL ? 1 : Math.max(0.05, 1 - (midFwd - FADE_WALL) / (FAR_WALL - FADE_WALL));
      var detailWall = Math.max(sy1b - sy1t, sy2b - sy2t) >= 4.5;

      (function (x1, y1t, y1b, x2, y2t, y2b, col, theme, alpha, hasDetail) {
        drawList.push({
          fwd: midFwd,
          drawFn: function () {
            if (alpha < 0.99) {
              ctx.save();
              ctx.globalAlpha = alpha;
            }
            // Main solid wall face
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(x1, y1t);
            ctx.lineTo(x2, y2t);
            ctx.lineTo(x2, y2b);
            ctx.lineTo(x1, y1b);
            ctx.closePath();
            ctx.fill();

            if (hasDetail) {
              // Top coping / highlight rail strip (top 22%)
              var y1cap = y1t + (y1b - y1t) * 0.22;
              var y2cap = y2t + (y2b - y2t) * 0.22;
              ctx.fillStyle = theme.top;
              ctx.beginPath();
              ctx.moveTo(x1, y1t);
              ctx.lineTo(x2, y2t);
              ctx.lineTo(x2, y2cap);
              ctx.lineTo(x1, y1cap);
              ctx.closePath();
              ctx.fill();

              // Bottom curb / base shadow strip (bottom 20%)
              var y1base = y1b - (y1b - y1t) * 0.20;
              var y2base = y2b - (y2b - y2t) * 0.20;
              ctx.fillStyle = theme.base;
              ctx.beginPath();
              ctx.moveTo(x1, y1base);
              ctx.lineTo(x2, y2base);
              ctx.lineTo(x2, y2b);
              ctx.lineTo(x1, y1b);
              ctx.closePath();
              ctx.fill();

              // Crisp dark top outline & vertical support post seam
              ctx.strokeStyle = 'rgba(14, 18, 30, 0.72)';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(x1, y1t);
              ctx.lineTo(x2, y2t);
              ctx.moveTo(x1, y1t);
              ctx.lineTo(x1, y1b);
              ctx.stroke();
            }
            if (alpha < 0.99) ctx.restore();
          }
        });
      })(sx1, sy1t, sy1b, sx2, sy2t, sy2b, panelCol, wt, wallAlpha, detailWall);
    }

    // 3b. Rich Trackside Scenery Props
    var props = track.props;
    var wmWheelImg = sprites.props.windmill_wheel || null;
    for (var pi = 0; pi < props.length; pi++) {
      var pr = props[pi];
      var pImg = sprites.props[pr.type];
      if (!pImg) continue;
      if (pr.type === 'windmill' && wmWheelImg) {
        var wmSpin = timeSec * (1.7 + (pi % 3) * 0.42) + pi * 1.1;
        (function (img, wheelImg, pScale, spinAng) {
          projectPush(pr.x, pr.y, 0, 36 * pScale, 45 * pScale, 980, function (s) {
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
            // Spinning circular 12-blade turbine wheel centered at tower hub (x=24/48, y=19/60)
            var hubX = s.sx;
            var hubY = s.sy - s.dh * (41 / 60);
            var wwW = s.dw * (36 / 48);
            var wwH = s.dh * (36 / 60);
            ctx.save();
            ctx.translate(hubX, hubY);
            ctx.rotate(spinAng);
            ctx.drawImage(wheelImg, -wwW * 0.5, -wwH * 0.5, wwW, wwH);
            ctx.restore();
          });
        })(pImg, wmWheelImg, pr.scale, wmSpin);
      } else {
        (function (img, pScale) {
          projectPush(pr.x, pr.y, 0, 36 * pScale, 45 * pScale, 980, function (s) {
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(pImg, pr.scale);
      }
    }

    // 3c. Moving Track Hazards (Multi-Angle Metro Traffic Cars, Frost Crystal Ice Hazards, Roombas, Crabs, Tumbleweeds)
    var movers = opts.movers || [];
    for (var mi = 0; mi < movers.length; mi++) {
      var mv = movers[mi];
      if (mv.type === 'car') {
        // Use true camera-to-car viewing angle & 3/4 side threshold (~38 deg) so cars crossing intersections show side profile!
        var viewAng = Math.atan2(mv.y - camY, mv.x - camX);
        var relC = (mv.angle || 0) - viewAng;
        var cosR = Math.cos(relC);
        var sinR = Math.sin(relC);
        var cView = cosR > 0.78 ? 'back' : (cosR < -0.78 ? 'front' : 'side');
        var cKey = 'car_' + (mv.variant || 'taxi') + '_' + cView;
        var cImg = sprites.props[cKey] || sprites.props.car_taxi_front;
        if (!cImg) continue;
        (function (img, flipX, isSide) {
          projectPush(mv.x, mv.y, 0, isSide ? 36 : 28, 30, 920, function (s) {
            var shW = Math.max(5, s.dw * 0.46);
            var shH = Math.max(2, s.dh * 0.14);
            ctx.fillStyle = 'rgba(0,0,0,0.44)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), shW, shH, 0, 0, Math.PI * 2);
            ctx.fill();
            if (flipX) {
              ctx.save();
              ctx.translate(Math.floor(s.sx), 0);
              ctx.scale(-1, 1);
              ctx.drawImage(img, Math.floor(-s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
              ctx.restore();
            } else {
              ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
            }
          });
        })(cImg, cView === 'side' && sinR < 0, cView === 'side');
      } else if (mv.type === 'ice_hazard') {
        var iImg = sprites.props.ice_hazard;
        if (!iImg) continue;
        (function (img) {
          projectPush(mv.x, mv.y, 0, 22, 28, 860, function (s) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), Math.max(4, s.dw * 0.48), Math.max(2, s.dh * 0.14), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(iImg);
      } else if (mv.type === 'tumbleweed') {
        var fImg = sprites.props.tumbleweed;
        if (!fImg) continue;
        var fBounce = Math.abs(Math.sin(timeSec * 4.6 + mi * 2.1)) * 3.8;
        var fSpin = timeSec * 4.4 * (mi % 2 === 0 ? 1 : -1) + mi;
        (function (img, bounceZ, spinAng) {
          projectPush(mv.x, mv.y, bounceZ, 24, 26, 820, function (s) {
            var shScale = Math.max(0.65, 1 - bounceZ * 0.06);
            ctx.fillStyle = 'rgba(28, 20, 14, 0.34)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), Math.max(4, s.dw * 0.38 * shScale), Math.max(2, s.dh * 0.11 * shScale), 0, 0, Math.PI * 2);
            ctx.fill();
            // Rotate smoothly around the center of the furball (canvas center is x=24/48, y=39/60 -> 0.65 down)
            var pivotX = s.sx;
            var pivotY = s.sy - s.dh * 0.35;
            ctx.save();
            ctx.translate(pivotX, pivotY);
            ctx.rotate(spinAng);
            ctx.drawImage(img, -s.dw * 0.5, -s.dh * 0.65, s.dw, s.dh);
            ctx.restore();
          });
        })(fImg, fBounce, fSpin);
      } else if (mv.type === 'longhorn') {
        var lhImg = sprites.props.longhorn;
        if (!lhImg) continue;
        var lhFlip = (mv.lane || 0) < 0;
        var lhBreath = 1.0 + Math.sin(timeSec * 2.3 + mi * 2.1) * 0.025;
        (function (img, flipX, breath) {
          projectPush(mv.x, mv.y, 0, 38, 31, 900, function (s) {
            var dwL = Math.ceil(s.dw);
            var dhL = Math.ceil(s.dh * breath);
            if (flipX) {
              ctx.save();
              ctx.translate(Math.floor(s.sx), 0);
              ctx.scale(-1, 1);
              ctx.drawImage(img, Math.floor(-dwL * 0.5), Math.floor(s.sy - dhL), dwL, dhL);
              ctx.restore();
            } else {
              ctx.drawImage(img, Math.floor(s.sx - dwL * 0.5), Math.floor(s.sy - dhL), dwL, dhL);
            }
          });
        })(lhImg, lhFlip, lhBreath);
      } else {
        var mImg = sprites.props[mv.type];
        if (!mImg) continue;
        (function (img) {
          projectPush(mv.x, mv.y, 0, 22, 24, 800, function (s) {
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(mImg);
      }
    }

    // 3d. 3D Crystal Item Boxes with Ground Drop Shadows!
    var boxes = opts.itemBoxes || [];
    var boxBob = Math.sin(timeSec * 5) * 2.4 + 4.4;
    var boxSprite = (Math.floor(timeSec * 4) % 2 === 0) ? sprites.items.box : (sprites.items.box2 || sprites.items.box);
    var boxShScale = 1.0 - (boxBob - 2.0) * 0.03;
    for (var bi = 0; bi < boxes.length; bi++) {
      var bx = boxes[bi];
      if (bx.cooldown > 0) continue;
      projectPush(bx.x, bx.y, boxBob, 16, 16, 850, function (s) {
        // Ground drop shadow ellipse right beneath floating 3D crystal cube
        var shW = Math.max(4, s.dw * 0.42 * boxShScale);
        var shH = Math.max(2, s.dh * 0.14 * boxShScale);
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        ctx.beginPath();
        ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), shW, shH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(boxSprite, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3e. Collectible Dog Biscuits with Ground Drop Shadows!
    var coins = opts.coins || [];
    var coinBob = Math.sin(timeSec * 6.5) * 1.5 + 3.0;
    var coinShScale = 1.0 - (coinBob - 1.5) * 0.04;
    for (var ci = 0; ci < coins.length; ci++) {
      var cn = coins[ci];
      if (cn.cooldown > 0) continue;
      projectPush(cn.x, cn.y, coinBob, 10, 10, 750, function (s) {
        // Ground drop shadow right underneath floating biscuit
        var shW = Math.max(3, s.dw * 0.40 * coinShScale);
        var shH = Math.max(1.5, s.dh * 0.14 * coinShScale);
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.beginPath();
        ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), shW, shH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(sprites.items.coin, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3f. Dropped Hazards, Projectiles, Flying Turkey, Falling Egg & 3D Retractable Leash!
    var hazards = opts.hazards || [];
    for (var hi = 0; hi < hazards.length; hi++) {
      var hz = hazards[hi];
      if (hz.type === 'turkey') {
        var hovering = (hz.hoverTimer || 0) > 0;
        var flapHz = hovering ? 22 : 12;
        var tImg = (Math.floor(timeSec * flapHz) % 2 === 0) ? sprites.items.turkey : (sprites.items.turkey_flap || sprites.items.turkey);
        (function (img, zH, isHover) {
          projectPush(hz.x, hz.y, zH, 20, 20, 960, function (s) {
            var shW = Math.max(4, s.dw * 0.44);
            var shH = Math.max(2, s.dh * 0.14);
            if (isHover) {
              // Pulsing red/gold danger target ring on the road directly underneath the hovering turkey!
              var pulse = 1 + Math.sin(timeSec * 24) * 0.18;
              ctx.strokeStyle = (Math.floor(timeSec * 14) % 2 === 0) ? '#ff3b3b' : '#ffd54f';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), shW * 1.45 * pulse, shH * 1.45 * pulse, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), shW, shH, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(tImg, (hz.z || 18) + Math.sin(timeSec * (hovering ? 18 : 10)) * 1.8, hovering);
      } else if (hz.type === 'egg') {
        (function (img) {
          projectPush(hz.x, hz.y, hz.z || 0, 12, 12, 900, function (s) {
            ctx.fillStyle = 'rgba(0,0,0,0.36)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), Math.max(3, s.dw * 0.36), Math.max(1.5, s.dh * 0.12), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(sprites.items.egg || sprites.items.yarn);
      } else if (hz.type === 'leash') {
        // Project a continuous perspective-tapered 3D retractable leash cord from owner kart to brass clasp!
        if (hz.owner) {
          var ox = hz.owner.x, oy = hz.owner.y, oz = (hz.owner.z || 0) + 7;
          var cz = (hz.z || 5) + 5.5;
          var segCount = 14;
          var NEAR_L = 6;
          var lSegs = [];
          var minFwd = Infinity;
          var maxFwd = 0;
          for (var ls = 0; ls < segCount; ls++) {
            var f0 = ls / segCount;
            var f1 = (ls + 1) / segCount;
            var wx0 = ox + (hz.x - ox) * f0;
            var wy0 = oy + (hz.y - oy) * f0;
            var wz0 = oz + (cz - oz) * f0 + Math.sin(f0 * Math.PI) * 1.4;
            var wx1 = ox + (hz.x - ox) * f1;
            var wy1 = oy + (hz.y - oy) * f1;
            var wz1 = oz + (cz - oz) * f1 + Math.sin(f1 * Math.PI) * 1.4;

            var d0x = wx0 - camX, d0y = wy0 - camY;
            var d1x = wx1 - camX, d1y = wy1 - camY;
            var lf0 = d0x * fx + d0y * fy;
            var lf1 = d1x * fx + d1y * fy;
            if ((lf0 < NEAR_L && lf1 < NEAR_L) || (lf0 > 960 && lf1 > 960)) continue;
            var ls0 = d0x * rx + d0y * ry;
            var ls1 = d1x * rx + d1y * ry;

            if (lf0 < NEAR_L) {
              var tc0 = (NEAR_L - lf0) / (lf1 - lf0);
              lf0 = NEAR_L;
              ls0 = ls0 + (ls1 - ls0) * tc0;
              wz0 = wz0 + (wz1 - wz0) * tc0;
            } else if (lf1 < NEAR_L) {
              var tc1 = (NEAR_L - lf1) / (lf0 - lf1);
              lf1 = NEAR_L;
              ls1 = ls1 + (ls0 - ls1) * tc1;
              wz1 = wz1 + (wz0 - wz1) * tc1;
            }

            var lx0 = halfW + (ls0 / lf0) * focal;
            var ly0 = vy + horizonY + ((camZ - wz0) / lf0) * focal;
            var lx1 = halfW + (ls1 / lf1) * focal;
            var ly1 = vy + horizonY + ((camZ - wz1) / lf1) * focal;
            var avgF = (lf0 + lf1) * 0.5;
            var lw = Math.max(1.8, Math.min(7.5, (2.9 * focal) / avgF));
            lSegs.push({ x0: lx0, y0: ly0, x1: lx1, y1: ly1, lw: lw });
            if (avgF < minFwd) minFwd = avgF;
            if (avgF > maxFwd) maxFwd = avgF;
          }
          if (lSegs.length > 0) {
            var cordFwd = minFwd + Math.min(18, (maxFwd - minFwd) * 0.35) + 1.5;
            (function (segs) {
              drawList.push({
                fwd: cordFwd,
                drawFn: function () {
                  ctx.save();
                  ctx.lineCap = 'round';
                  ctx.lineJoin = 'round';
                  ctx.strokeStyle = '#0f2e2b';
                  for (var a = 0; a < segs.length; a++) {
                    var sg = segs[a];
                    ctx.lineWidth = sg.lw + 2.2;
                    ctx.beginPath();
                    ctx.moveTo(sg.x0, sg.y0);
                    ctx.lineTo(sg.x1, sg.y1);
                    ctx.stroke();
                  }
                  ctx.strokeStyle = '#ffd54f';
                  for (var b = 0; b < segs.length; b++) {
                    var sg2 = segs[b];
                    ctx.lineWidth = sg2.lw;
                    ctx.beginPath();
                    ctx.moveTo(sg2.x0, sg2.y0);
                    ctx.lineTo(sg2.x1, sg2.y1);
                    ctx.stroke();
                  }
                  ctx.strokeStyle = '#fff6b8';
                  for (var c = 0; c < segs.length; c++) {
                    var sg3 = segs[c];
                    ctx.lineWidth = Math.max(1, sg3.lw * 0.32);
                    ctx.beginPath();
                    ctx.moveTo(sg3.x0, sg3.y0);
                    ctx.lineTo(sg3.x1, sg3.y1);
                    ctx.stroke();
                  }
                  ctx.restore();
                }
              });
            })(lSegs);
          }
        }
        (function (img) {
          projectPush(hz.x, hz.y, hz.z || 5, 13, 13, 920, function (s) {
            ctx.fillStyle = 'rgba(0,0,0,0.32)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), Math.max(3, s.dw * 0.36), Math.max(1.5, s.dh * 0.12), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(sprites.items.leash_clasp || sprites.items.leash);
      } else if (hz.type === 'tennis' || hz.type === 'squeaky') {
        var pImg = sprites.items[hz.type] || sprites.items.tennis;
        var pZ = hz.z || 0;
        (function (img, zVal) {
          projectPush(hz.x, hz.y, zVal, 13, 13, 880, function (s) {
            if (zVal >= 0) {
              var shScale = Math.max(0.45, 1 - zVal * 0.055);
              ctx.fillStyle = 'rgba(0,0,0,' + (0.38 * shScale).toFixed(2) + ')';
              ctx.beginPath();
              ctx.ellipse(
                Math.floor(s.sx),
                Math.floor(s.groundSy),
                Math.max(2.5, s.dw * 0.36 * shScale),
                Math.max(1.2, s.dh * 0.12 * shScale),
                0, 0, Math.PI * 2
              );
              ctx.fill();
            }
            var drawW = s.dw;
            var drawH = s.dh;
            var alpha = 1;
            if (zVal < 0) {
              var fallFrac = Math.max(0, Math.min(1, (-zVal) / 72));
              var fScale = Math.max(0.28, 1 - fallFrac * 0.68);
              drawW *= fScale;
              drawH *= fScale;
              alpha = Math.max(0, 1 - fallFrac * 0.92);
            } else if (zVal < 1.3) {
              var sq = 1 + (1.3 - zVal) * 0.11;
              drawW *= sq;
              drawH /= sq;
            }
            if (alpha < 0.99) {
              ctx.save();
              ctx.globalAlpha = alpha;
              ctx.drawImage(img, Math.floor(s.sx - drawW * 0.5), Math.floor(s.sy - drawH), Math.ceil(drawW), Math.ceil(drawH));
              ctx.restore();
            } else {
              ctx.drawImage(img, Math.floor(s.sx - drawW * 0.5), Math.floor(s.sy - drawH), Math.ceil(drawW), Math.ceil(drawH));
            }
          });
        })(pImg, pZ);
      } else {
        var hImg = sprites.items[hz.type] || sprites.items.yarn;
        (function (img) {
          projectPush(hz.x, hz.y, hz.z || 0, 13, 13, 850, function (s) {
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(hImg);
      }
    }

    // 3g. Drift Tire Smoke, Spark & Popped Biscuit Particles
    var particles = opts.particles || [];
    for (var pti = 0; pti < particles.length; pti++) {
      var pt = particles[pti];
      (function (part) {
        projectPush(part.x, part.y, part.z, part.size, part.size, 520, function (s) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, part.life / part.maxLife));
          if (part.sprite === 'sparkle') {
            var cxP = Math.floor(s.sx);
            var cyP = Math.floor(s.sy - s.dh * 0.5);
            var arm = Math.max(2, Math.round(s.dw * 0.55));
            var thick = Math.max(1, Math.round(arm * 0.34));
            var halfT = Math.floor(thick * 0.5);
            ctx.fillStyle = part.color;
            ctx.fillRect(cxP - arm, cyP - halfT, arm * 2 + 1, thick);
            ctx.fillRect(cxP - halfT, cyP - arm, thick, arm * 2 + 1);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cxP - halfT, cyP - halfT, Math.max(1, thick), Math.max(1, thick));
          } else if (part.sprite === 'fur') {
            var fxP = s.sx;
            var fyP = s.sy - s.dh * 0.5;
            var frP = Math.max(1.8, s.dw * 0.42);
            ctx.fillStyle = part.color;
            ctx.beginPath();
            ctx.arc(fxP, fyP, frP, 0, Math.PI * 2);
            ctx.arc(fxP - frP * 0.65, fyP + frP * 0.25, frP * 0.72, 0, Math.PI * 2);
            ctx.arc(fxP + frP * 0.65, fyP - frP * 0.15, frP * 0.68, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff8ec';
            ctx.lineWidth = Math.max(1, frP * 0.26);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(fxP - frP * 0.9, fyP - frP * 0.2);
            ctx.quadraticCurveTo(fxP, fyP - frP * 1.15, fxP + frP * 1.05, fyP - frP * 0.35);
            ctx.stroke();
          } else if (part.sprite && sprites.items[part.sprite]) {
            ctx.drawImage(sprites.items[part.sprite], Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          } else {
            ctx.fillStyle = part.color;
            ctx.fillRect(Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.max(2, Math.ceil(s.dw)), Math.max(2, Math.ceil(s.dh)));
          }
          ctx.restore();
        });
      })(pt);
    }

    // 3h. Time Trial Ghost
    if (opts.ghost && opts.ghost.visible) {
      var gh = opts.ghost;
      var ghSprites = sprites.karts[gh.charId];
      if (ghSprites) {
        var relG = gh.angle - camAngle;
        var gDir = ((Math.round((relG / (Math.PI * 2)) * 8) % 8) + 8) % 8;
        projectPush(gh.x, gh.y, 0, 19, 19, 920, function (s) {
          ctx.save();
          ctx.globalAlpha = 0.45;
          ctx.drawImage(ghSprites[gDir][0], Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          ctx.restore();
        });
      }
    }

    // 3i. All 12 High-Detail 56x56 Pet Karts (4-frame rotating tires + held Yarn shield!)
    var selfRenderer = this;
    var karts = opts.karts || [];
    for (var ki = 0; ki < karts.length; ki++) {
      var k = karts[ki];
      // Render trailed held item (Yarn Ball, Tennis Ball, or Squeaky Toy) behind kart as a live rear shield!
      if (k.holdingYarn && (k.item === 'yarn' || k.item === 'tennis' || k.item === 'squeaky')) {
        var heldImg = sprites.items[k.item] || sprites.items.yarn;
        var yAng = k.angle + k.driftSlip * 0.72;
        var yx = k.x - Math.cos(yAng) * 16.5;
        var yy = k.y - Math.sin(yAng) * 16.5;
        (function (img) {
          projectPush(yx, yy, 2.2, 12, 12, 850, function (s) {
            ctx.fillStyle = 'rgba(0,0,0,0.36)';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), Math.floor(s.groundSy), Math.max(3, s.dw * 0.38), Math.max(1.5, s.dh * 0.14), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
          });
        })(heldImg);
      }
      (function (kart) {
        var fallSpin = kart.fallTimer > 0 ? kart.fallTimer * 16 : 0;
        var lavaSpin = kart.lavaSpinTimer > 0 ? kart.lavaSpinTimer * 24 : 0;
        var visualAngle = kart.angle + (kart.spinTimer > 0 ? kart.spinTimer * 18 : 0) + fallSpin + lavaSpin + (kart.driftSlip * 0.72);
        var rel = visualAngle - camAngle;
        var dirIdx = ((Math.round((rel / (Math.PI * 2)) * 8) % 8) + 8) % 8;
        var frameIdx = ((Math.floor(kart.animPhase) % 4) + 4) % 4;
        var kImg = sprites.karts[kart.charId][dirIdx][frameIdx];
        var scaleW = 1.0;
        var scaleH = 1.0;
        var fallAlpha = 1.0;
        if (kart.fallTimer > 0) {
          var fallFrac = Math.max(0, Math.min(1, kart.fallTimer / 0.90));
          var fallScale = 0.25 + 0.75 * fallFrac;
          scaleW *= fallScale;
          scaleH *= fallScale;
          fallAlpha = Math.max(0.15, Math.min(1, fallFrac * 1.45));
        }
        if (kart.giantTimer > 0) {
          var growFrac = kart.giantTimer > 4.75 ? ((5.0 - kart.giantTimer) / 0.25)
            : (kart.giantTimer < 0.45 ? (kart.giantTimer / 0.45) : 1.0);
          var gScale = 1.0 + 0.56 * Math.max(0, Math.min(1, growFrac));
          scaleW *= gScale;
          scaleH *= gScale;
        }
        if (kart.flattenTimer > 0) {
          var flatFrac = kart.flattenTimer < 0.22 ? (kart.flattenTimer / 0.22) : 1.0;
          scaleW *= (1.0 + 0.28 * flatFrac);
          scaleH *= (1.0 - 0.58 * flatFrac);
        }
        if (kart.squirrelTimer > 0) {
          scaleW *= 0.68;
          scaleH *= 0.68;
        }
        var susp = (kart.fallTimer <= 0 && kart.flattenTimer <= 0) ? (kart.suspY || 0) : 0;
        if (susp > 0.01) {
          // Launch stretch: pulls slightly taller & sleeker as vertical momentum lifts the kart!
          scaleW *= (1.0 - susp * 0.09);
          scaleH *= (1.0 + susp * 0.13);
        } else if (susp < -0.01) {
          // Landing compression: volume-preserving squash wide & low as suspension absorbs impact!
          var comp = -susp;
          scaleW *= (1.0 + comp * 0.16);
          scaleH *= (1.0 - comp * 0.14);
        }

        projectPush(kart.x, kart.y, kart.z, 19 * scaleW, 19 * scaleH, 950, function (s) {
          var dx0 = Math.floor(s.sx - s.dw * 0.5);
          var dw = Math.ceil(s.dw);
          var dh = Math.ceil(s.dh);
          var dy0 = Math.floor(s.sy - s.dh);
          // Prevent falling kart from clipping past the bottom of the viewport
          if (kart.fallTimer > 0 && dy0 + dh > vy + vh - 4) {
            dy0 = vy + vh - 4 - dh;
          }

          // Record exact tap hitbox for tapping the player kart to honk!
          if (opts.hudKart && kart === opts.hudKart && kart.playerIdx === 0) {
            selfRenderer.tapZones.player = { x: dx0 - 14, y: dy0 - 12, w: dw + 28, h: dh + 22 };
          }

          // Single grounded elliptical shadow on the road plane (shrinks & softens smoothly when airborne!)
          if (kart.fallTimer <= 0) {
            var zAir = Math.max(0, kart.z || 0);
            var shAir = Math.max(0.42, 1.0 - zAir * 0.016);
            var shY = Math.floor(s.groundSy - dh * 0.09);
            ctx.fillStyle = 'rgba(0,0,0,' + (0.40 * shAir).toFixed(2) + ')';
            ctx.beginPath();
            ctx.ellipse(Math.floor(s.sx), shY, Math.max(4, dw * 0.42 * shAir), Math.max(2, dh * 0.10 * shAir), 0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (fallAlpha < 0.99) ctx.globalAlpha = fallAlpha;
          if (kart.giantTimer > 0 && kart.starTimer <= 0) {
            selfRenderer.drawMilkAura(ctx, s.sx, dy0 + dh * 0.5, s.groundSy, dw, dh, timeSec, kart.giantTimer, fallAlpha);
          }

          if (kart.starTimer > 0) {
            var starCols = ['#ff4d6d', '#ff9e00', '#ffe84d', '#4ade80', '#38f2ff', '#c084fc', '#ffffff'];
            var flashHz = kart.starTimer < 1.15 ? 10 : 18;
            var starCol = starCols[Math.floor(timeSec * flashHz) % starCols.length];
            var starAlpha = (starCol === '#ffffff') ? 0.62 : 0.54;
            selfRenderer.drawFlashedSprite(ctx, kImg, dx0, dy0, dw, dh, starCol, starAlpha);
          } else if (kart.charId === 'lexi' && kart.lexiGlitchTimer > 0) {
            var gFrac = Math.min(1, kart.lexiGlitchTimer / Math.max(0.25, kart.lexiGlitchDur || 0.95));
            selfRenderer.drawJpegGlitchSprite(ctx, kImg, dx0, dy0, dw, dh, timeSec, kart.lexiGlitchSeed || 1, gFrac);
          } else if (Math.abs(susp) > 0.04 && dh >= 16) {
            // Continuous zero-gap suspension compression/extension:
            // Upper sprung mass (driver + spoiler, rows 0..33) meets lower wheels/bumper (rows 34..55) flush at seamY!
            var splitSrc = 34;
            var baseSplitH = Math.round(dh * (splitSrc / 56));
            var shiftPx = Math.round(susp * dh * (susp > 0 ? 0.065 : 0.085));
            var seamH = Math.max(4, Math.min(dh - 4, baseSplitH - shiftPx));
            var botH = dh - seamH;

            // Upper sprung body & driver (0..33 -> dy0 .. dy0+seamH)
            ctx.drawImage(kImg, 0, 0, 56, splitSrc, dx0, dy0, dw, seamH);
            // Lower wheels & bumper (34..55 -> dy0+seamH .. dy0+dh, stretches on takeoff & compresses on landing with ZERO gap!)
            ctx.drawImage(kImg, 0, splitSrc, 56, 56 - splitSrc, dx0, dy0 + seamH, dw, botH);
          } else {
            ctx.drawImage(kImg, dx0, dy0, dw, dh);
          }
          ctx.globalAlpha = 1;

          // Sticky Mud Globs Clinging to Kart (Backyard Mudway — fades & sheds over ~2.6s!)
          if (kart.mudTimer > 0 && kart.fallTimer <= 0) {
            var mudFrac = Math.min(1, kart.mudTimer / 0.7);
            var mudSpots = [
              { fx: 0.22, fy: 0.62, fw: 0.22, fh: 0.16, col: '#4f2f15' },
              { fx: 0.54, fy: 0.58, fw: 0.24, fh: 0.18, col: '#69401d' },
              { fx: 0.34, fy: 0.76, fw: 0.32, fh: 0.15, col: '#4a2b12' },
              { fx: 0.16, fy: 0.78, fw: 0.18, fh: 0.14, col: '#784b24' },
              { fx: 0.66, fy: 0.75, fw: 0.18, fh: 0.15, col: '#59371c' },
              { fx: 0.42, fy: 0.48, fw: 0.16, fh: 0.11, col: '#6e4320' }
            ];
            ctx.save();
            ctx.globalAlpha = Math.max(0.35, mudFrac * 0.92);
            for (var ms2 = 0; ms2 < mudSpots.length; ms2++) {
              var msp = mudSpots[ms2];
              if (mudFrac < 0.55 && ms2 >= 4) continue;
              var mx0 = Math.floor(dx0 + dw * msp.fx);
              var my0 = Math.floor(dy0 + dh * msp.fy);
              var mw0 = Math.max(2, Math.floor(dw * msp.fw * (0.7 + 0.3 * mudFrac)));
              var mh0 = Math.max(2, Math.floor(dh * msp.fh * (0.7 + 0.3 * mudFrac)));
              ctx.fillStyle = msp.col;
              ctx.fillRect(mx0, my0, mw0, mh0);
              ctx.fillStyle = '#8c5c32';
              ctx.fillRect(mx0 + 1, my0 + 1, Math.max(1, mw0 - 3), Math.max(1, Math.floor(mh0 * 0.35)));
            }
            ctx.restore();
          }

          // Frozen Translucent Pixel Ice Block Encasing Kart (Husky Snow Peaks!)
          if (kart.freezeTimer > 0 && kart.fallTimer <= 0) {
            var frzShake = kart.freezeTimer < 0.45 ? ((Math.floor(timeSec * 36) % 2 === 0) ? 1 : -1) : 0;
            var ix0 = dx0 - 2 + frzShake;
            var iy0 = dy0 - 2;
            var iw0 = dw + 4;
            var ih0 = dh + 4;
            ctx.save();
            ctx.fillStyle = 'rgba(100, 210, 255, 0.46)';
            ctx.fillRect(ix0, iy0, iw0, ih0);
            ctx.fillStyle = 'rgba(224, 246, 255, 0.52)';
            ctx.fillRect(ix0 + 2, iy0 + 2, Math.max(3, Math.floor(iw0 * 0.34)), Math.max(3, Math.floor(ih0 * 0.24)));
            ctx.fillRect(ix0 + 2, iy0 + Math.floor(ih0 * 0.34), Math.max(2, Math.floor(iw0 * 0.16)), Math.max(2, Math.floor(ih0 * 0.34)));
            ctx.strokeStyle = '#e0f7ff';
            ctx.lineWidth = Math.max(1, Math.min(2, Math.floor(s.scale * 0.9)));
            ctx.strokeRect(ix0 + 0.5, iy0 + 0.5, iw0 - 1, ih0 - 1);
            ctx.restore();
          }

          // 3-Tier Powerslide Drift Sparks! (Cyan -> Orange -> Magenta/Purple — only when tires are on the road!)
          if (kart.driftDir !== 0 && kart.z <= 1 && kart.driftCharge > 0.35) {
            var sparkCol = kart.driftCharge >= 2.0 ? '#e85dff' : (kart.driftCharge >= 1.15 ? '#ff8800' : '#38f2ff');
            var sparkCore = '#ffffff';
            var spSize = Math.max(3, Math.floor(s.scale * 2.4));
            for (var sp = 0; sp < 4; sp++) {
              var jx = Math.sin(timeSec * 34 + sp * 1.9) * 0.36 * dw;
              var jy = Math.abs(Math.cos(timeSec * 28 + sp * 2.3)) * spSize * 1.8;
              ctx.fillStyle = sparkCol;
              ctx.fillRect(Math.floor(s.sx + jx), Math.floor(s.sy - spSize - jy), spSize, spSize);
              ctx.fillStyle = sparkCore;
              ctx.fillRect(Math.floor(s.sx + jx + 1), Math.floor(s.sy - spSize - jy + 1), Math.max(1, spSize - 2), Math.max(1, spSize - 2));
            }
          }

          // Electric Boost Crackling Lightning Arcs!
          if (kart.boostTimer > 0 && kart.fallTimer <= 0) {
            selfRenderer.drawElectricBoostArcs(ctx, s.sx, s.sy, dw, dh, dirIdx, timeSec, kart.boostTimer, fallAlpha);
          }

          if (kart.squirrelTimer > 0) {
            var sqSz = Math.max(10, Math.floor(dw * 0.45));
            ctx.drawImage(sprites.items.squirrel, Math.floor(s.sx - sqSz * 0.5), Math.floor(dy0 - sqSz - 2), sqSz, sqSz);
          } else if (kart.sauceTimer > 0 && kart !== opts.hudKart) {
            // Visible spaghetti & sauce splat floating over sauced rivals so you can watch them weave!
            var saSz = Math.max(10, Math.floor(dw * 0.42));
            ctx.drawImage(sprites.items.spaghetti, Math.floor(s.sx - saSz * 0.5), Math.floor(dy0 - saSz - 2), saSz, saSz);
          }

          if (kart.hornTimer > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.floor(s.sx - 20), Math.floor(dy0 - 15), 40, 11);
            drawPixelText(ctx, kart.charDef.species === 'cat' ? 'MEOW!' : 'WOOF!', s.sx, dy0 - 13, 1, '#111116', 'center');
          } else if (opts.race && (opts.race.mode === 'net_host' || opts.race.mode === 'net_client') && kart.isHuman && kart !== opts.hudKart && s.fwd < 540) {
            // Remote human friend tag (P1..P4) floating over their kart!
            var pTag = 'P' + ((kart.playerIdx || 0) + 1);
            var tagCols = ['#ffd54f', '#56c2ff', '#4ade80', '#ff70c8'];
            var tCol = tagCols[(kart.playerIdx || 0) % tagCols.length];
            var tagW = pTag.length * 6 + 6;
            ctx.fillStyle = 'rgba(9,12,24,0.84)';
            ctx.fillRect(Math.floor(s.sx - tagW * 0.5), Math.floor(dy0 - 13), tagW, 10);
            ctx.strokeStyle = tCol;
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.floor(s.sx - tagW * 0.5) + 0.5, Math.floor(dy0 - 13) + 0.5, tagW - 1, 9);
            drawPixelText(ctx, pTag, s.sx, dy0 - 11, 1, tCol, 'center', '#000');
          }

          // Item-Hit Character Celebration!
          if (kart.celebrateTimer > 0) {
            var celCols = ['#ffd700', '#fff5a8', '#38f2ff', '#ff70c8'];
            var cRad = dw * 0.55;
            for (var cs = 0; cs < 6; cs++) {
              var cAng = timeSec * 8 + (cs / 6) * Math.PI * 2;
              var cx2 = s.sx + Math.cos(cAng) * cRad;
              var cy2 = dy0 + dh * 0.35 + Math.sin(cAng) * (dh * 0.32);
              var cSz = Math.max(3, Math.floor(s.scale * 2.2));
              ctx.fillStyle = celCols[cs % celCols.length];
              ctx.fillRect(Math.floor(cx2 - cSz * 0.5), Math.floor(cy2 - cSz * 0.5), cSz, cSz);
            }
            var bobC = Math.abs(Math.sin(timeSec * 14)) * 4;
            ctx.fillStyle = '#ffd700';
            ctx.fillRect(Math.floor(s.sx - 30), Math.floor(dy0 - 19 - bobC), 60, 12);
            ctx.strokeStyle = '#5c3400';
            ctx.lineWidth = 1;
            ctx.strokeRect(Math.floor(s.sx - 30), Math.floor(dy0 - 19 - bobC), 60, 12);
            drawPixelText(ctx, 'NICE HIT!', s.sx, dy0 - 16 - bobC, 1, '#14141c', 'center');
          }
        });
      })(k);
    }

    drawList.sort(function (a, b) { return b.fwd - a.fwd; });
    for (var di = 0; di < drawList.length; di++) drawList[di].drawFn(drawList[di]);
    if (prof) {
      perf.add('spr', performance.now() - tSpr0);
      perf.drawListCount += drawList.length;
    }

    var tHud0 = prof ? performance.now() : 0;
    // 3D Debug Visuals Overlay (Checkpoints, Waypoint Spine, Tracked Tether & Patch Hitboxes!)
    if (opts.debugVisuals && opts.hudKart) {
      this.drawDebugWorldOverlay(ctx, opts, vy, vh, vw, horizonY, focal, camX, camY, camZ, camAngle);
    }

    // Dripping Spaghetti & Marinara Screen Splatter Overlay (covers road view, slides down screen, clears fast on boost!)
    if (opts.hudKart && opts.hudKart.sauceTimer > 0) {
      this.drawSpaghettiOverlay(ctx, opts.hudKart, vy, vh, vw);
    }

    // Fluffy Pet Fur Cloud Screen Overlay (Kitchen Tile Dash fur piles — bursts onto lens then dissipates!)
    if (opts.hudKart && opts.hudKart.furTimer > 0) {
      this.drawFurOverlay(ctx, opts.hudKart, vy, vh, vw);
    }

    if (opts.hudKart) this.drawHUD(ctx, opts, vy, vh, vw);
    if (prof) perf.add('hud', performance.now() - tHud0);
    ctx.restore();
  };

  // --- 3D WORLD-SPACE DEBUG VISUALS (Checkpoints, Waypoint Spine, Tether, Patch Hitboxes) ---
  Renderer.prototype.drawDebugWorldOverlay = function (ctx, opts, vy, vh, vw, horizonY, focal, camX, camY, camZ, camAngle) {
    var track = opts.track;
    var kart = opts.hudKart;
    if (!track || !kart || !track.waypoints || track.waypoints.length === 0) return;

    var wps = track.waypoints;
    var n = wps.length;
    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;
    var halfW = vw * 0.5;
    var NEAR = 8;

    function projectPoint(wx, wy, wz) {
      var dx = wx - camX, dy = wy - camY;
      var fwd = dx * fx + dy * fy;
      if (fwd < NEAR || fwd > 780) return null;
      var side = dx * rx + dy * ry;
      return {
        fwd: fwd,
        sx: halfW + (side / fwd) * focal,
        sy: vy + horizonY + ((camZ - wz) / fwd) * focal,
        scale: focal / fwd
      };
    }

    function drawSeg3D(ax, ay, az, bx, by, bz, color, width, maxFwd) {
      var d1x = ax - camX, d1y = ay - camY;
      var d2x = bx - camX, d2y = by - camY;
      var f1 = d1x * fx + d1y * fy;
      var f2 = d2x * fx + d2y * fy;
      var limit = maxFwd || 720;
      if ((f1 < NEAR && f2 < NEAR) || (f1 > limit && f2 > limit)) return;
      var s1 = d1x * rx + d1y * ry;
      var s2 = d2x * rx + d2y * ry;
      var z1 = az, z2 = bz;
      if (f1 < NEAR) {
        var t1 = (NEAR - f1) / (f2 - f1);
        f1 = NEAR;
        s1 = s1 + (s2 - s1) * t1;
        z1 = z1 + (z2 - z1) * t1;
      } else if (f2 < NEAR) {
        var t2 = (NEAR - f2) / (f1 - f2);
        f2 = NEAR;
        s2 = s2 + (s1 - s2) * t2;
        z2 = z2 + (z1 - z2) * t2;
      }
      var x1 = halfW + (s1 / f1) * focal;
      var y1 = vy + horizonY + ((camZ - z1) / f1) * focal;
      var x2 = halfW + (s2 / f2) * focal;
      var y2 = vy + horizonY + ((camZ - z2) / f2) * focal;
      ctx.strokeStyle = color;
      ctx.lineWidth = width || 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.save();

    // 1. Nearby Waypoint Centerline Spine (-8 .. +24 around kart.wpIdx)
    var curIdx = kart.wpIdx || 0;
    for (var o = -8; o < 24; o++) {
      var wa = wps[(curIdx + o + n) % n];
      var wb = wps[(curIdx + o + 1 + n) % n];
      var colSp = (o >= 0 && o < 10) ? 'rgba(56, 242, 255, 0.85)' : 'rgba(130, 175, 255, 0.45)';
      drawSeg3D(wa.x, wa.y, 1.5, wb.x, wb.y, 1.5, colSp, o >= 0 && o < 10 ? 2 : 1, 640);
      if ((o % 2) === 0) {
        var pt = projectPoint(wa.x, wa.y, 1.5);
        if (pt && pt.sx > -10 && pt.sx < vw + 10) {
          ctx.fillStyle = (o === 10) ? '#ffd54f' : '#38f2ff';
          var dSz = o === 10 ? 4 : 2;
          ctx.fillRect(Math.floor(pt.sx - dSz * 0.5), Math.floor(pt.sy - dSz * 0.5), dSz, dSz);
        }
      }
    }

    // 2. Tracked Nearest Waypoint Tether + Forward Tangent Vector + Lookahead Marker (+10)
    var curWp = wps[curIdx];
    drawSeg3D(kart.x, kart.y, Math.max(2, kart.z + 2), curWp.x, curWp.y, 2, '#ff2ef5', 2, 520);
    drawSeg3D(curWp.x, curWp.y, 2.5, curWp.x + curWp.tx * 28, curWp.y + curWp.ty * 28, 2.5, '#4ade80', 2.5, 520);
    var curPt = projectPoint(curWp.x, curWp.y, 2.5);
    if (curPt) {
      ctx.strokeStyle = '#ff2ef5';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.floor(curPt.sx - 4), Math.floor(curPt.sy - 4), 8, 8);
    }
    var ahdWp = wps[(curIdx + 10) % n];
    var ahdPt = projectPoint(ahdWp.x, ahdWp.y, 6);
    if (ahdPt && ahdPt.fwd < 540) {
      drawPixelText(ctx, 'AHD', ahdPt.sx, ahdPt.sy - 9, 1, '#ffd54f', 'center', '#000');
    }

    // 3. Exact Wall-to-Wall 3D Checkpoint Sector Gates (FINISH + CP 1 / CP 2 / CP 3)
    var cpList = track.checkpoints || [];
    for (var ci = 0; ci < cpList.length; ci++) {
      var cp = cpList[ci];
      var cleared = (cp.sec === 0) ? ((kart.sectorMask & 7) === 7)
        : (cp.sec === 1 ? !!(kart.sectorMask & 1) : (cp.sec === 2 ? !!(kart.sectorMask & 2) : !!(kart.sectorMask & 4)));
      var col = cleared ? '#4ade80' : cp.baseCol;
      var lxFull = cp.lx, lyFull = cp.ly;
      var rxFull = cp.rx, ryFull = cp.ry;
      var lxRoad = cp.x - cp.nx * cp.roadHalf, lyRoad = cp.y - cp.ny * cp.roadHalf;
      var rxRoad = cp.x + cp.nx * cp.roadHalf, ryRoad = cp.y + cp.ny * cp.roadHalf;

      // Ground line & elevated gate beam spanning exact wall-to-wall corridor!
      drawSeg3D(lxFull, lyFull, 1.5, rxFull, ryFull, 1.5, col, 2.5, 780);
      drawSeg3D(lxFull, lyFull, 26,  rxFull, ryFull, 26,  col, 1.5, 780);
      // Road-edge & outer wall-touching posts
      drawSeg3D(lxRoad, lyRoad, 0, lxRoad, lyRoad, 26, '#ffffff', 1.5, 780);
      drawSeg3D(rxRoad, ryRoad, 0, rxRoad, ryRoad, 26, '#ffffff', 1.5, 780);
      drawSeg3D(lxFull, lyFull, 0, lxFull, lyFull, 26, col, 2, 780);
      drawSeg3D(rxFull, ryFull, 0, rxFull, ryFull, 26, col, 2, 780);

      var lblPt = projectPoint(cp.x, cp.y, 30);
      if (lblPt && lblPt.fwd < 700 && lblPt.sx > -20 && lblPt.sx < vw + 20) {
        var tag = cp.label + (cleared ? ' OK' : '');
        var tw = tag.length * 6 + 6;
        ctx.fillStyle = 'rgba(9,12,24,0.85)';
        ctx.fillRect(Math.floor(lblPt.sx - tw * 0.5), Math.floor(lblPt.sy - 5), tw, 11);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.floor(lblPt.sx - tw * 0.5) + 0.5, Math.floor(lblPt.sy - 5) + 0.5, tw - 1, 10);
        drawPixelText(ctx, tag, lblPt.sx, lblPt.sy - 3, 1, col, 'center', '#000');
      }
    }

    // 4. Nearby Ground Patch Trigger Radii (Mud / Water / Lava / Paint / Fur)
    var patches = track.patches || [];
    var patchCols = { water: '#38bdf8', mud: '#c48a52', lava: '#ff5400', paint: '#ff70c8', fur: '#e8dac2' };
    for (var pi = 0; pi < patches.length; pi++) {
      var ptch = patches[pi];
      if (Math.hypot(ptch.x - camX, ptch.y - camY) > 460) continue;
      var pCol = patchCols[ptch.kind] || '#ffffff';
      var pr = (ptch.r || 32) + 6;
      for (var seg = 0; seg < 10; seg++) {
        var a0 = (seg / 10) * Math.PI * 2;
        var a1 = ((seg + 1) / 10) * Math.PI * 2;
        drawSeg3D(
          ptch.x + Math.cos(a0) * pr, ptch.y + Math.sin(a0) * pr, 1.5,
          ptch.x + Math.cos(a1) * pr, ptch.y + Math.sin(a1) * pr, 1.5,
          pCol, 1.5, 480
        );
      }
    }

    ctx.restore();
  };

  // Purely cosmetic momentary JPEG compression artifact glitch (Lexi max-biscuit Easter egg!)
  Renderer.prototype.drawJpegGlitchSprite = function (ctx, img, dx, dy, dw, dh, timeSec, seed, frac) {
    var sw = img.width || 56;
    var sh = img.height || 56;
    // Stepped ~14fps bitstream hiccup cadence
    var step = Math.floor(timeSec * 14);
    var base = (seed || 1) * 19.37 + step * 41.13;
    function h01(n) {
      var v = Math.sin(base + n * 127.1) * 43758.5453;
      return v - Math.floor(v);
    }

    // Brief fade-out near tail of the glitch burst
    var intensity = frac < 0.2 ? (frac / 0.2) : 1.0;

    ctx.save();

    // 1. Horizontal MCU Strip Desync (sliced rows shifting slightly like a corrupted JPEG scan!)
    var bands = 7;
    var srcBandH = sh / bands;
    var dstBandH = dh / bands;
    for (var b = 0; b < bands; b++) {
      var r = h01(b * 3 + 1);
      var shiftX = 0;
      if (r > 0.48) {
        var maxShift = Math.max(2, Math.floor(dw * 0.13 * intensity));
        shiftX = Math.round((h01(b * 3 + 2) * 2 - 1) * maxShift);
      }
      var sy0 = Math.floor(b * srcBandH);
      var sy1 = (b === bands - 1) ? sh : Math.floor((b + 1) * srcBandH);
      var dy0 = Math.floor(dy + b * dstBandH);
      var dy1 = (b === bands - 1) ? (dy + dh) : Math.floor(dy + (b + 1) * dstBandH);
      ctx.drawImage(img, 0, sy0, sw, Math.max(1, sy1 - sy0), dx + shiftX, dy0, dw, Math.max(1, dy1 - dy0));
    }

    // 2. Chroma-Subsampling Horizontal Bleed Ghost on alternating ticks
    if ((step % 2) === 0 && intensity > 0.3) {
      ctx.globalAlpha = 0.28 * intensity;
      var cOff = ((step % 4 === 0) ? 1 : -1) * Math.max(1, Math.floor(dw * 0.05));
      ctx.drawImage(img, dx + cOff, dy, dw, dh);
      ctx.globalAlpha = 1;
    }

    // 3. Chunky 8x8-Style Quantized Macroblock Smears (low-bitrate blocky DCT patches from sprite)
    var blk = Math.max(3, Math.floor(dw / 7));
    var numMacro = 6;
    for (var m = 0; m < numMacro; m++) {
      var gx = Math.floor(h01(30 + m * 5) * 6);
      var gy = Math.floor(h01(31 + m * 5) * 6);
      var bx = dx + gx * blk + Math.round((h01(32 + m * 5) - 0.5) * blk * 0.8);
      var by = dy + gy * blk;
      // Sample a tiny 3x3 pixel block and stretch it across an entire macroblock cell for flat DCT quantization!
      var srcX = Math.max(4, Math.min(sw - 8, Math.floor((gx / 6) * (sw - 8) + 4)));
      var srcY = Math.max(4, Math.min(sh - 8, Math.floor((gy / 6) * (sh - 8) + 4)));
      var bw = blk * (h01(33 + m * 5) > 0.65 ? 2 : 1);
      ctx.drawImage(img, srcX, srcY, 3, 3, bx, by, bw, blk);
    }

    // 4. Corrupted YCbCr Chroma Blocks & DCT Ringing Mosquito Noise (clustered over Lexi & kart)
    var jpegCols = ['#35ff6e', '#ff2fa8', '#38f2ff', '#d946ef', '#ffd54f', '#14b8a6'];
    var numChroma = 5;
    for (var c = 0; c < numChroma; c++) {
      var cgx = 1 + Math.floor(h01(70 + c * 4) * 5);
      var cgy = 1 + Math.floor(h01(71 + c * 4) * 5);
      var cbx = dx + cgx * blk;
      var cby = dy + cgy * blk;
      var cbw = blk * (h01(72 + c * 4) > 0.55 ? 2 : 1);
      var cbh = Math.max(2, Math.floor(blk * (h01(73 + c * 4) > 0.5 ? 1 : 0.55)));
      ctx.globalAlpha = (0.28 + h01(90 + c) * 0.24) * intensity;
      ctx.fillStyle = jpegCols[Math.floor(h01(110 + c) * jpegCols.length)];
      ctx.fillRect(cbx, cby, cbw, cbh);

      // Tiny 2x2 DCT checkerboard ringing pixels inside block
      if (cbw >= 4 && cbh >= 3) {
        ctx.fillStyle = (c % 2 === 0) ? '#ffffff' : '#090d1c';
        ctx.globalAlpha = 0.40 * intensity;
        ctx.fillRect(cbx, cby, 2, 2);
        ctx.fillRect(cbx + Math.floor(cbw * 0.5), cby + Math.floor(cbh * 0.5), 2, 2);
      }
    }

    ctx.restore();
  };

  Renderer.prototype.drawSpaghettiOverlay = function (ctx, kart, vy, vh, vw) {
    var sMax = kart.sauceMax || 8.5;
    var rem = kart.sauceTimer;
    var elapsed = Math.max(0, sMax - rem);
    var prog = Math.min(1, elapsed / sMax);
    var splatPop = elapsed < 0.14 ? (0.68 + 0.32 * (elapsed / 0.14)) : 1.0;
    var alpha = rem < 1.0 ? Math.max(0, rem / 1.0) : 1.0;
    var seed = kart.sauceSeed || 17;
    var compact = vh < 220;
    var sc = (compact ? 0.56 : 1.0) * splatPop;

    function h01(n) {
      var x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function drawNoodleCurve(x1, y1, cx1, cy1, cx2, cy2, x2, y2, thick) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#8c5a06';
      ctx.lineWidth = Math.max(4, Math.floor(thick * sc));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffd84d';
      ctx.lineWidth = Math.max(2, Math.floor((thick - 2.4) * sc));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
      ctx.stroke();

      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = Math.max(1, Math.floor((thick - 4.4) * sc));
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 1);
      ctx.bezierCurveTo(cx1, cy1 - 1, cx2, cy2 - 1, x2, y2 - 1);
      ctx.stroke();
    }

    // Sauce & pasta slowly run down the viewport over 8.5s (accelerating faster if boosting!)
    var slideY = (prog * 0.22 + prog * prog * 0.60) * vh;

    // 9 organic splattery marinara + heavy pasta clusters covering key sightlines
    var blobs = [
      { fx: 0.16, fy: 0.22, r: 46, meatball: true,  drip: 1.15 },
      { fx: 0.37, fy: 0.20, r: 54, meatball: false, drip: 1.28 },
      { fx: 0.56, fy: 0.25, r: 58, meatball: true,  drip: 1.35 },
      { fx: 0.77, fy: 0.21, r: 50, meatball: false, drip: 1.12 },
      { fx: 0.86, fy: 0.42, r: 44, meatball: true,  drip: 1.24 },
      { fx: 0.14, fy: 0.46, r: 46, meatball: false, drip: 1.18 },
      { fx: 0.34, fy: 0.48, r: 56, meatball: false, drip: 1.28 },
      { fx: 0.54, fy: 0.52, r: 58, meatball: true,  drip: 1.22 },
      { fx: 0.72, fy: 0.47, r: 50, meatball: false, drip: 1.30 }
    ];

    ctx.save();
    ctx.globalAlpha = alpha * 0.95;

    // Pass 1: Loose flying marinara micro-droplets scattered across the whole screen!
    for (var d0 = 0; d0 < 46; d0++) {
      var dx = Math.floor((0.06 + h01(d0 * 3 + 1) * 0.88) * vw);
      var dy = Math.floor(vy + (0.08 + h01(d0 * 3 + 2) * 0.70) * vh + slideY * (0.75 + h01(d0 * 3 + 3) * 0.65));
      var dr = Math.max(2, Math.floor((2 + h01(d0 * 3 + 4) * 6.5) * sc));
      ctx.fillStyle = (d0 % 3 === 0) ? '#9e1313' : '#d62424';
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
      if (dr >= 4) {
        var tinyDrip = Math.floor((4 + prog * 26 * h01(d0 + 99)) * sc);
        ctx.fillRect(dx - Math.floor(dr * 0.45), dy, Math.max(2, Math.floor(dr * 0.9)), tinyDrip);
      }
    }

    // Pass 2: Jagged organic marinara splashes, running drip rivulets & satellite splatters
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var jx = (h01(i * 19 + 1) - 0.5) * 44 * sc;
      var jy = (h01(i * 19 + 2) - 0.5) * 28 * sc;
      var cx = Math.floor(b.fx * vw + jx);
      var cy = Math.floor(vy + b.fy * vh + jy + slideY * b.drip);
      var r = Math.floor(b.r * sc);
      b._cx = cx; b._cy = cy; b._r = r;

      // 4 uneven running marinara drip trails with bulbous droplet tips!
      for (var drp = 0; drp < 4; drp++) {
        var dOffX = Math.floor((-0.68 + drp * 0.45 + (h01(i * 11 + drp) - 0.5) * 0.16) * r);
        var dW = Math.max(3, Math.floor((5 + h01(i * 13 + drp) * 7) * sc));
        var dLen = Math.floor((16 + prog * (68 + h01(i * 17 + drp) * 85) * b.drip) * sc);
        ctx.fillStyle = (drp % 2 === 0) ? '#9c1212' : '#cf2121';
        ctx.fillRect(cx + dOffX - Math.floor(dW * 0.5), cy, dW, dLen);
        ctx.beginPath();
        ctx.arc(cx + dOffX, cy + dLen, Math.max(2, Math.floor(dW * 0.65)), 0, Math.PI * 2);
        ctx.fill();
      }

      // Smooth rounded organic marinara splash lobes (closed quadratic curves — no sharp spikes!)
      var pts = 16;
      var outX = [], outY = [];
      var inX = [], inY = [];
      for (var v = 0; v < pts; v++) {
        var ang = (v / pts) * Math.PI * 2;
        var ca2 = Math.cos(ang);
        var sa2 = Math.sin(ang);
        var lobe = (v % 2 === 0)
          ? (0.94 + h01(i * 41 + v) * 0.36)
          : (0.68 + h01(i * 41 + v) * 0.20);
        outX.push(cx + ca2 * (r * lobe + 2));
        outY.push(cy + sa2 * (r * lobe * 0.88 + 2));
        inX.push(cx + ca2 * (r * (lobe - 0.03)));
        inY.push(cy + sa2 * (r * (lobe - 0.03) * 0.86));
      }

      ctx.fillStyle = '#7a0d0d';
      ctx.beginPath();
      ctx.moveTo((outX[pts - 1] + outX[0]) * 0.5, (outY[pts - 1] + outY[0]) * 0.5);
      for (var vo = 0; vo < pts; vo++) {
        var vn = (vo + 1) % pts;
        ctx.quadraticCurveTo(outX[vo], outY[vo], (outX[vo] + outX[vn]) * 0.5, (outY[vo] + outY[vn]) * 0.5);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#d42222';
      ctx.beginPath();
      ctx.moveTo((inX[pts - 1] + inX[0]) * 0.5, (inY[pts - 1] + inY[0]) * 0.5);
      for (var vi = 0; vi < pts; vi++) {
        var vn2 = (vi + 1) % pts;
        ctx.quadraticCurveTo(inX[vi], inY[vi], (inX[vi] + inX[vn2]) * 0.5, (inY[vi] + inY[vn2]) * 0.5);
      }
      ctx.closePath();
      ctx.fill();

      // Radial flung satellite splash droplets around each blob
      for (var sat = 0; sat < 6; sat++) {
        var sAng = (sat / 6) * Math.PI * 2 + h01(i * 23 + sat) * 0.7;
        var sDist = r * (1.15 + h01(i * 29 + sat) * 0.55);
        var sRad = Math.max(3, Math.floor((4 + h01(i * 31 + sat) * 8) * sc));
        ctx.fillStyle = (sat % 2 === 0) ? '#c91c1c' : '#e03131';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(sAng) * sDist, cy + Math.sin(sAng) * sDist * 0.86, sRad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glossy marinara highlights
      ctx.fillStyle = '#ff7261';
      ctx.fillRect(cx - Math.floor(r * 0.42), cy - Math.floor(r * 0.36), Math.floor(r * 0.34), Math.max(3, Math.floor(5 * sc)));
      ctx.fillRect(cx + Math.floor(r * 0.14), cy + Math.floor(r * 0.18), Math.floor(r * 0.22), Math.max(2, Math.floor(4 * sc)));
    }

    // Pass 3: HEAPS of tangled golden spaghetti noodles bridging & smothering every splash!
    for (var ln = 0; ln < 18; ln++) {
      var lx1 = Math.floor((0.08 + h01(ln * 7 + 501) * 0.80) * vw);
      var ly1 = Math.floor(vy + (0.10 + h01(ln * 7 + 502) * 0.52) * vh + slideY * (0.95 + h01(ln + 600) * 0.35));
      var spanX = ((h01(ln * 7 + 503) - 0.5) * 180) * sc;
      var spanY = (35 + h01(ln * 7 + 504) * 75 + prog * 36) * sc;
      drawNoodleCurve(
        lx1, ly1,
        lx1 + spanX * 0.35 + ((ln % 2 === 0 ? 34 : -34) * sc), ly1 + spanY * 0.25,
        lx1 + spanX * 0.70 + ((ln % 2 === 0 ? -36 : 36) * sc), ly1 + spanY * 0.75,
        lx1 + spanX, ly1 + spanY,
        6.5
      );
    }

    // Pass 4: Dense tangled pasta nests, dangling noodles, meatballs, parmesan & basil on each splash!
    for (var j = 0; j < blobs.length; j++) {
      var bb = blobs[j];
      var bcx = bb._cx, bcy = bb._cy, br = bb._r;

      // 8 criss-crossing squiggly spaghetti strands piled right on each marinara splash!
      for (var n = 0; n < 8; n++) {
        var na = (n / 8) * Math.PI + (h01(j * 53 + n) - 0.5) * 0.55;
        var len = br * (1.05 + h01(j * 59 + n) * 0.55);
        var ox1 = bcx - Math.cos(na) * len;
        var oy1 = bcy - Math.sin(na) * len * 0.8;
        var ox2 = bcx + Math.cos(na) * len;
        var oy2 = bcy + Math.sin(na) * len * 0.8 + Math.floor(prog * 22 * sc);
        var bend = ((n % 2 === 0 ? 1 : -1) * (16 + h01(j * 61 + n) * 26)) * sc;
        var px = -Math.sin(na), py = Math.cos(na);
        drawNoodleCurve(
          ox1, oy1,
          bcx - Math.cos(na) * len * 0.35 + px * bend, bcy - Math.sin(na) * len * 0.3 + py * bend,
          bcx + Math.cos(na) * len * 0.35 - px * bend, bcy + Math.sin(na) * len * 0.3 - py * bend + prog * 14 * sc,
          ox2, oy2,
          6.8
        );
      }

      // 3 long dangling wavy spaghetti strands sliding downward from each splash!
      for (var dn = 0; dn < 3; dn++) {
        var dx0 = bcx + Math.floor((-0.55 + dn * 0.55) * br);
        var dy0 = bcy + Math.floor((h01(j * 71 + dn) - 0.3) * br * 0.5);
        var dLen2 = Math.floor((34 + h01(j * 73 + dn) * 44 + prog * 78) * sc);
        var sway = ((dn % 2 === 0 ? 1 : -1) * 18) * sc;
        drawNoodleCurve(
          dx0, dy0,
          dx0 + sway, dy0 + dLen2 * 0.34,
          dx0 - sway, dy0 + dLen2 * 0.68,
          dx0 + sway * 0.4, dy0 + dLen2,
          6.2
        );
      }

      // Chunky meatball + marinara glaze!
      if (bb.meatball) {
        var mr = Math.max(6, Math.floor(14 * sc));
        var mx = bcx + Math.floor((h01(j * 83) - 0.5) * br * 0.45);
        var my = bcy + Math.floor((h01(j * 89) - 0.5) * br * 0.35);
        ctx.fillStyle = '#3b1906';
        ctx.beginPath();
        ctx.arc(mx, my, mr + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7a3b18';
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#a85a2c';
        ctx.fillRect(mx - Math.floor(mr * 0.45), my - Math.floor(mr * 0.45), Math.floor(mr * 0.5), Math.max(2, Math.floor(4 * sc)));
        // Red sauce dab on top of meatball
        ctx.fillStyle = '#d92626';
        ctx.fillRect(mx - Math.floor(mr * 0.2), my + Math.floor(mr * 0.1), Math.floor(mr * 0.6), Math.max(3, Math.floor(5 * sc)));
      }

      // Grated parmesan cheese flecks & fresh green basil bits!
      for (var p = 0; p < 7; p++) {
        var pmx = bcx + Math.floor((h01(j * 97 + p * 2) - 0.5) * br * 1.4);
        var pmy = bcy + Math.floor((h01(j * 97 + p * 2 + 1) - 0.5) * br * 1.2);
        ctx.fillStyle = (p < 5) ? '#fff6d1' : '#2fb84f';
        var psz = Math.max(2, Math.floor((p < 5 ? 3 : 6) * sc));
        ctx.fillRect(pmx, pmy, psz, Math.max(2, Math.floor((p < 5 ? 3 : 4) * sc)));
      }
    }

    ctx.restore();
  };

  Renderer.prototype.drawFurOverlay = function (ctx, kart, vy, vh, vw) {
    var fMax = kart.furMax || 3.2;
    var rem = kart.furTimer;
    var elapsed = Math.max(0, fMax - rem);
    var prog = Math.min(1, elapsed / fMax);
    var popIn = elapsed < 0.16 ? (elapsed / 0.16) : 1.0;
    var seed = kart.furSeed || 13;
    var compact = vh < 220;
    var sc = compact ? 0.58 : 1.0;

    function h01(n) {
      var x = Math.sin(n * 127.1 + seed * 269.5) * 43758.5453;
      return x - Math.floor(x);
    }

    var furTones = ['#f5ede0', '#e8dac2', '#cbb494', '#a88964', '#dcd5cc', '#786554', '#fff9ef'];

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, vy, vw, vh);
    ctx.clip();

    // Brief fluffy dust-cloud haze on initial poof that quickly clears
    if (elapsed < 0.75) {
      var hazeA = (1 - elapsed / 0.75) * 0.34 * popIn;
      ctx.fillStyle = 'rgba(235, 222, 200, ' + hazeA.toFixed(3) + ')';
      ctx.fillRect(0, vy, vw, vh);
    }

    // 13 fluffy fur clumps scattered across the viewport, drifting & dissipating at staggered times
    var clumps = [
      { fx: 0.16, fy: 0.24, r: 44, col: 0, accent: 2 },
      { fx: 0.36, fy: 0.20, r: 52, col: 1, accent: 3 },
      { fx: 0.56, fy: 0.26, r: 56, col: 2, accent: 0 },
      { fx: 0.78, fy: 0.22, r: 46, col: 4, accent: 5 },
      { fx: 0.87, fy: 0.45, r: 42, col: 1, accent: 2 },
      { fx: 0.13, fy: 0.50, r: 44, col: 3, accent: 0 },
      { fx: 0.31, fy: 0.46, r: 58, col: 0, accent: 1 },
      { fx: 0.52, fy: 0.50, r: 62, col: 1, accent: 5 },
      { fx: 0.72, fy: 0.48, r: 54, col: 2, accent: 6 },
      { fx: 0.24, fy: 0.70, r: 46, col: 4, accent: 1 },
      { fx: 0.46, fy: 0.73, r: 50, col: 2, accent: 0 },
      { fx: 0.66, fy: 0.72, r: 48, col: 0, accent: 3 },
      { fx: 0.84, fy: 0.68, r: 40, col: 5, accent: 1 }
    ];

    for (var i = 0; i < clumps.length; i++) {
      var c = clumps[i];
      var fadeStart = 0.32 + h01(i * 19 + 1) * 0.32;
      var fadeEnd = Math.min(1.0, fadeStart + 0.34);
      var localA = prog < fadeStart ? 1.0 : Math.max(0, 1 - (prog - fadeStart) / Math.max(0.08, fadeEnd - fadeStart));
      localA *= popIn;
      if (localA <= 0.01) continue;

      // Clumps expand from center-bottom on impact, then drift outward & upward in the wind as they dissipate
      var spread = 0.62 + 0.38 * popIn;
      var driftT = Math.max(0, prog - 0.18);
      var driftAng = Math.atan2(c.fy - 0.55, c.fx - 0.5) + (h01(i * 23) - 0.5) * 0.5;
      var driftMag = driftT * driftT * (110 + h01(i * 31) * 85) * sc;
      var flutterX = Math.sin(elapsed * (3.2 + h01(i * 7) * 2.4) + i * 1.9) * (6 + driftT * 14) * sc;
      var flutterY = Math.cos(elapsed * (2.6 + h01(i * 11) * 2.0) + i * 2.3) * (4 + driftT * 10) * sc - driftT * 26 * sc;

      var baseFx = 0.5 + (c.fx - 0.5) * spread + (h01(i * 5) - 0.5) * 0.08;
      var baseFy = 0.62 + (c.fy - 0.62) * spread + (h01(i * 9) - 0.5) * 0.08;
      var cx = Math.floor(baseFx * vw + Math.cos(driftAng) * driftMag + flutterX);
      var cy = Math.floor(vy + baseFy * vh + Math.sin(driftAng) * driftMag + flutterY);
      var r = c.r * sc * (0.72 + 0.28 * popIn) * (0.76 + 0.24 * localA);

      // Soft translucent outer halo
      ctx.globalAlpha = localA * 0.42;
      ctx.fillStyle = furTones[c.col];
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // Fluffy scalloped tuft silhouette (overlapping soft fur puffs)
      ctx.globalAlpha = localA * 0.88;
      ctx.fillStyle = furTones[c.col];
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
      for (var lb = 0; lb < 7; lb++) {
        var la = (lb / 7) * Math.PI * 2 + h01(i * 41 + lb) * 0.55;
        var ld = r * (0.36 + h01(i * 43 + lb) * 0.34);
        var lr = r * (0.34 + h01(i * 47 + lb) * 0.22);
        ctx.moveTo(cx + Math.cos(la) * ld + lr, cy + Math.sin(la) * ld);
        ctx.arc(cx + Math.cos(la) * ld, cy + Math.sin(la) * ld, lr, 0, Math.PI * 2);
      }
      ctx.fill();

      // Secondary mixed-coat accent fluff inside the clump
      ctx.globalAlpha = localA * 0.75;
      ctx.fillStyle = furTones[c.accent];
      ctx.beginPath();
      for (var al = 0; al < 4; al++) {
        var aa = (al / 4) * Math.PI * 2 + h01(i * 53 + al) * 1.1;
        var ad = r * (0.16 + h01(i * 59 + al) * 0.28);
        var ar = r * (0.22 + h01(i * 61 + al) * 0.16);
        ctx.moveTo(cx + Math.cos(aa) * ad + ar, cy + Math.sin(aa) * ad);
        ctx.arc(cx + Math.cos(aa) * ad, cy + Math.sin(aa) * ad, ar, 0, Math.PI * 2);
      }
      ctx.fill();

      // Radiating curly pet hairs sticking out of each tuft
      ctx.globalAlpha = localA * 0.92;
      ctx.lineCap = 'round';
      for (var hs = 0; hs < 9; hs++) {
        var ha = (hs / 9) * Math.PI * 2 + h01(i * 67 + hs) * 0.6;
        var hd0 = r * (0.28 + h01(i * 71 + hs) * 0.45);
        var hLen = r * (0.42 + h01(i * 73 + hs) * 0.48);
        var hx0 = cx + Math.cos(ha) * hd0;
        var hy0 = cy + Math.sin(ha) * hd0;
        var bend = (h01(i * 79 + hs) < 0.5 ? -1 : 1) * (0.45 + h01(i * 83 + hs) * 0.45);
        var hcx = hx0 + Math.cos(ha + bend) * hLen * 0.55;
        var hcy = hy0 + Math.sin(ha + bend) * hLen * 0.55;
        var hx1 = hx0 + Math.cos(ha + bend * 0.62) * hLen;
        var hy1 = hy0 + Math.sin(ha + bend * 0.62) * hLen;
        ctx.strokeStyle = furTones[(c.col + hs) % furTones.length];
        ctx.lineWidth = Math.max(1, (hs % 3 === 0 ? 2.2 : 1.3) * sc);
        ctx.beginPath();
        ctx.moveTo(hx0, hy0);
        ctx.quadraticCurveTo(hcx, hcy, hx1, hy1);
        ctx.stroke();
      }
    }

    // Floating wispy stray hairs drifting across the whole lens
    var strayCount = compact ? 24 : 38;
    ctx.lineCap = 'round';
    for (var sIdx = 0; sIdx < strayCount; sIdx++) {
      var sFadeStart = 0.20 + h01(sIdx * 37 + 500) * 0.45;
      var sFadeEnd = Math.min(1.0, sFadeStart + 0.30);
      var sA = prog < sFadeStart ? 1.0 : Math.max(0, 1 - (prog - sFadeStart) / Math.max(0.08, sFadeEnd - sFadeStart));
      sA *= popIn;
      if (sA <= 0.02) continue;

      var sx0 = h01(sIdx * 13 + 700) * vw + Math.sin(elapsed * 3.5 + sIdx) * 14 * sc + (prog * prog * (h01(sIdx * 17 + 700) - 0.5) * 140 * sc);
      var sy0 = vy + h01(sIdx * 29 + 700) * vh - prog * prog * (45 + h01(sIdx * 31 + 700) * 65) * sc;
      var sAng = h01(sIdx * 41 + 700) * Math.PI * 2 + elapsed * (h01(sIdx * 43 + 700) - 0.5) * 2.2;
      var sLen = (18 + h01(sIdx * 47 + 700) * 26) * sc;
      var sCurl = (sIdx % 2 === 0 ? 1 : -1) * 0.65;
      ctx.globalAlpha = sA * 0.85;
      ctx.strokeStyle = furTones[sIdx % furTones.length];
      ctx.lineWidth = Math.max(1, (sIdx % 4 === 0 ? 2.0 : 1.2) * sc);
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.quadraticCurveTo(
        sx0 + Math.cos(sAng + sCurl) * sLen * 0.55,
        sy0 + Math.sin(sAng + sCurl) * sLen * 0.55,
        sx0 + Math.cos(sAng + sCurl * 0.5) * sLen,
        sy0 + Math.sin(sAng + sCurl * 0.5) * sLen
      );
      ctx.stroke();
    }

    ctx.restore();
  };

  Renderer.prototype.drawHUD = function (ctx, opts, vy, vh, vw) {
    var kart = opts.hudKart;
    var race = opts.race;
    var sprites = window.MaxiCart.Sprites;
    var compact = vh < 220;

    // Position Badge (Bottom-Left — Crisp Bitmap Pixel Font!)
    var pos = kart.rank || 1;
    var suffix = pos === 1 ? 'ST' : (pos === 2 ? 'ND' : (pos === 3 ? 'RD' : 'TH'));
    var posColors = { 1: '#ffd700', 2: '#e2e8f0', 3: '#e09153' };
    var pBoxW = compact ? 58 : 78;
    var pBoxH = compact ? 30 : 44;
    ctx.fillStyle = 'rgba(10,14,28,0.78)';
    ctx.fillRect(8, vy + vh - pBoxH - 8, pBoxW, pBoxH);
    ctx.strokeStyle = posColors[pos] || '#7aa6ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, vy + vh - pBoxH - 8, pBoxW, pBoxH);

    var posStr = String(pos);
    var pScale = compact ? 2 : 3;
    var numW = drawPixelText(ctx, posStr, 15, vy + vh - pBoxH + (compact ? 1 : 4), pScale, posColors[pos] || '#ffffff', 'left', '#000');
    drawPixelText(ctx, suffix, 18 + numW, vy + vh - pBoxH + (compact ? 3 : 6), compact ? 1 : 2, posColors[pos] || '#ffffff', 'left', '#000');

    // Character Portrait + Lap & Dog Biscuit Speed-Bonus Counter (Top-Left)
    var cardW = compact ? 186 : 232;
    var cardH = compact ? 38 : 50;
    ctx.fillStyle = 'rgba(10,14,28,0.80)';
    ctx.fillRect(8, vy + 8, cardW, cardH);
    ctx.strokeStyle = kart.charDef.kartColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(8, vy + 8, cardW, cardH);

    var pSize = compact ? 30 : 40;
    if (kart.celebrateTimer > 0 && Math.floor(opts.timeSec * 12) % 2 === 0) {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(10, vy + 10, pSize + 4, pSize + 4);
    }
    if (kart.starTimer > 0) {
      var pStarCols = ['#ff4d6d', '#ff9e00', '#ffe84d', '#4ade80', '#38f2ff', '#c084fc', '#ffffff'];
      var pStarCol = pStarCols[Math.floor((opts.timeSec || 0) * (kart.starTimer < 1.15 ? 10 : 18)) % pStarCols.length];
      this.drawFlashedSprite(ctx, sprites.portraits[kart.charId], 12, vy + 13, pSize, pSize, pStarCol, 0.45);
    } else if (kart.charId === 'lexi' && kart.lexiGlitchTimer > 0) {
      var pFrac = Math.min(1, kart.lexiGlitchTimer / Math.max(0.25, kart.lexiGlitchDur || 0.95));
      this.drawJpegGlitchSprite(ctx, sprites.portraits[kart.charId], 12, vy + 13, pSize, pSize, opts.timeSec || 0, (kart.lexiGlitchSeed || 1) + 7, pFrac);
    } else {
      ctx.drawImage(sprites.portraits[kart.charId], 12, vy + 13, pSize, pSize);
    }

    var dispLap = Math.min(kart.lap, race.totalLaps);
    drawPixelText(ctx, 'LAP ' + dispLap + '/' + race.totalLaps, 18 + pSize, vy + (compact ? 13 : 14), compact ? 1 : 2, '#ffffff', 'left', '#000');

    ctx.drawImage(sprites.items.coin, 17 + pSize, vy + (compact ? 27 : 34), 13, 13);
    var biscLabel = kart.coins + '/10 ' + (kart.coins >= 10 ? 'MAX!' : 'SPD+');
    drawPixelText(ctx, biscLabel, 33 + pSize, vy + (compact ? 29 : 37), 1, kart.coins >= 10 ? '#4ade80' : '#ffd54f', 'left', '#000');

    // Speed & 3-Tier Drift Gauge (doubles as Live Timed-Start Rev Gauge during 3-2-1 countdown!)
    var barX = 16 + pBoxW;
    var barY = vy + vh - (compact ? 22 : 26);
    var barW = compact ? 96 : 132;
    var barH = compact ? 12 : 14;
    ctx.fillStyle = 'rgba(10,14,28,0.78)';
    ctx.fillRect(barX, barY, barW, barH);
    if (race.countdownTimer > 0) {
      var revMax = 2.45;
      var rev = kart.startRevTime || 0;
      var sweetX0 = barX + 1 + Math.floor((barW - 2) * (1.05 / revMax));
      var sweetX1 = barX + 1 + Math.floor((barW - 2) * (2.05 / revMax));
      // Subtle sweet-spot & redline background bands
      ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
      ctx.fillRect(sweetX0, barY + 1, sweetX1 - sweetX0, barH - 2);
      ctx.fillStyle = 'rgba(255, 59, 59, 0.28)';
      ctx.fillRect(sweetX1, barY + 1, (barX + barW - 1) - sweetX1, barH - 2);

      var revFrac = Math.max(0, Math.min(1, rev / revMax));
      var revHot = rev > 2.05;
      ctx.fillStyle = revHot
        ? ((Math.floor(opts.timeSec * 18) % 2 === 0) ? '#ff3b3b' : '#ff9e00')
        : (rev >= 1.05 ? '#4ade80' : (rev >= 0.35 ? '#ffd54f' : '#56c2ff'));
      ctx.fillRect(barX + 1, barY + 1, Math.floor((barW - 2) * revFrac), barH - 2);
      // Crisp sweet-spot tick lines
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sweetX0, barY, 1, barH);
      ctx.fillRect(sweetX1, barY, 1, barH);
      if (!compact) {
        var rLbl = revHot ? 'OVERHEAT!' : (rev >= 1.05 ? 'ROCKET ZONE!' : 'START REV');
        drawPixelText(ctx, rLbl, barX, barY - 10, 1, revHot ? '#ff5e5e' : (rev >= 1.05 ? '#4ade80' : '#a8c4ff'), 'left', '#000');
      }
    } else {
      var spdFrac = Math.max(0, Math.min(1, kart.speed / (kart.maxSpeed * 1.15)));
      ctx.fillStyle = kart.boostTimer > 0 ? '#38f2ff'
        : (kart.driftCharge >= 2.0 ? '#e85dff'
        : (kart.driftCharge >= 1.15 ? '#ff9e00'
        : (kart.driftCharge > 0.35 ? '#38f2ff' : '#4ade80')));
      ctx.fillRect(barX + 1, barY + 1, Math.floor((barW - 2) * spdFrac), barH - 2);
    }
    ctx.strokeStyle = '#7aa6ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Item Roulette Box (Top-Center — also directly tappable to use/hold item; hidden in Time Trial or No-Items mode!)
    var hasItemsEnabled = race.mode !== 'tt' && (!race.allowedItems || race.allowedItems.length > 0);
    if (hasItemsEnabled) {
      var boxSz = compact ? 36 : 48;
      var bx0 = Math.floor(vw * 0.5 - boxSz * 0.5);
      var by0 = vy + 7;
      if (kart.playerIdx === 0) {
        this.tapZones.itemBox = { x: bx0 - 12, y: by0 - 6, w: boxSz + 24, h: boxSz + 20 };
      }
      ctx.fillStyle = 'rgba(12,18,36,0.85)';
      ctx.fillRect(bx0, by0, boxSz, boxSz);
      var holdCol = kart.item === 'tennis' ? '#b8f01f' : (kart.item === 'squeaky' ? '#ff5a6e' : '#ff66be');
      ctx.strokeStyle = kart.holdingYarn ? holdCol : (kart.itemSpinTimer > 0 ? '#ffd54f' : '#a8c4ff');
      ctx.lineWidth = 2;
      ctx.strokeRect(bx0, by0, boxSz, boxSz);

      var showItem = kart.itemSpinTimer > 0 ? kart.itemSpinPreview : kart.item;
      if (showItem && sprites.items[showItem]) {
        ctx.drawImage(sprites.items[showItem], bx0 + 5, by0 + 5, boxSz - 10, boxSz - 10);
        if (kart.itemCharges > 1 && kart.itemSpinTimer <= 0) {
          drawPixelText(ctx, 'X' + kart.itemCharges, bx0 + boxSz - 3, by0 + boxSz - 10, 1, '#ffd54f', 'right', '#000');
        }
        if (!compact && kart.itemSpinTimer <= 0 && ITEM_LABELS[showItem]) {
          var lbl = kart.holdingYarn ? 'HOLDING!' : ITEM_LABELS[showItem];
          drawPixelText(ctx, lbl, bx0 + boxSz * 0.5, by0 + boxSz + 4, 1, kart.holdingYarn ? holdCol : '#ffe880', 'center', '#000');
        }
      }
    } else if (kart.playerIdx === 0) {
      this.tapZones.itemBox = null;
    }

    // Race Timer & Live Score Counter (Freezes cleanly at kart.finishTimeMs when player crosses the finish line!)
    var displayMs = kart.finished ? (kart.finishTimeMs || race.elapsedMs) : race.elapsedMs;
    var tStr = formatMs(displayMs);
    var topR = vy + (compact ? 6 : 32);
    ctx.fillStyle = 'rgba(10,14,28,0.80)';
    ctx.fillRect(vw - 128, topR, 120, compact ? 32 : 42);
    ctx.strokeStyle = kart.finished ? '#4ade80' : '#485e99';
    ctx.lineWidth = 1;
    ctx.strokeRect(vw - 128, topR, 120, compact ? 32 : 42);
    drawPixelText(ctx, tStr, vw - 13, topR + (compact ? 5 : 6), compact ? 1 : 2, kart.finished ? '#4ade80' : '#ffffff', 'right', '#000');

    var scVal = Math.floor(kart.score || 0);
    drawPixelText(ctx, 'PTS ' + scVal, vw - 13, topR + (compact ? 19 : 26), 1, '#ffd54f', 'right', '#000');
    if (!compact && kart.placeHoldSec > 3) {
      var holdM = (1 + Math.min(1.5, kart.placeHoldSec * 0.06)).toFixed(1);
      drawPixelText(ctx, 'X' + holdM, vw - 123, topR + 26, 1, '#8ce99a', 'left', '#000');
    }
    if (kart.scorePopTimer > 0 && kart.scorePopText) {
      var popOff = Math.floor((1.4 - kart.scorePopTimer) * 8);
      drawPixelText(ctx, kart.scorePopText, vw - 13, topR + (compact ? 36 : 48) - popOff, 1, '#8ce99a', 'right', '#000');
    }

    // Network Multiplayer Status & Live Ping Pill (LAN / ONLINE)
    if (race && (race.mode === 'net_host' || race.mode === 'net_client') && window.MaxiCart.Net) {
      var netObj = window.MaxiCart.Net;
      var netTag = (netObj.transport === 'online' ? 'NET ' : 'LAN ') + 'P' + ((netObj.localSlot || 0) + 1);
      var pingTxt = (race.mode === 'net_host')
        ? ('HOST ' + netObj.getConnectedCount() + 'P')
        : ((netObj.pingMs || 0) + 'MS');
      var netCol = (race.mode === 'net_client' && netObj.pingMs > 120) ? '#ffd54f' : '#38f2ff';
      var npY = topR + (compact ? 35 : 46);
      ctx.fillStyle = 'rgba(10,14,28,0.82)';
      ctx.fillRect(vw - 128, npY, 120, 14);
      ctx.strokeStyle = netCol;
      ctx.lineWidth = 1;
      ctx.strokeRect(vw - 127.5, npY + 0.5, 119, 13);
      drawPixelText(ctx, netTag, vw - 123, npY + 4, 1, '#ffffff', 'left', '#000');
      drawPixelText(ctx, pingTxt, vw - 13, npY + 4, 1, netCol, 'right', '#000');
    }

    // Upgraded Corner Minimap (Bottom-Right): Character Portraits + Bouncing Player Arrow + Checkered Finish Line!
    if (opts.showMinimap) {
      var mmSz = compact ? 74 : 112;
      var mmX = vw - mmSz - 10;
      var mmY = vy + vh - mmSz - 8;
      ctx.fillStyle = 'rgba(8,12,24,0.78)';
      ctx.fillRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.strokeStyle = '#5c78c2';
      ctx.lineWidth = 2;
      ctx.strokeRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.drawImage(opts.track.minimap, mmX, mmY, mmSz, mmSz);

      // Debug Checkpoint Gates & Tracked Waypoint Tether on Minimap!
      if (opts.debugVisuals && opts.track && opts.track.waypoints) {
        var tSzM = opts.track.size || 2048;
        var mmCps = opts.track.checkpoints || [];
        ctx.save();
        for (var mci = 0; mci < mmCps.length; mci++) {
          var mcp = mmCps[mci];
          var mCleared = (mcp.sec === 0) ? ((kart.sectorMask & 7) === 7)
            : (mcp.sec === 1 ? !!(kart.sectorMask & 1) : (mcp.sec === 2 ? !!(kart.sectorMask & 2) : !!(kart.sectorMask & 4)));
          ctx.strokeStyle = mCleared ? '#4ade80' : mcp.baseCol;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mmX + (mcp.lx / tSzM) * mmSz, mmY + (mcp.ly / tSzM) * mmSz);
          ctx.lineTo(mmX + (mcp.rx / tSzM) * mmSz, mmY + (mcp.ry / tSzM) * mmSz);
          ctx.stroke();
        }
        var kw = opts.track.waypoints[kart.wpIdx || 0];
        if (kw) {
          var kwx = mmX + (kw.x / tSzM) * mmSz;
          var kwy = mmY + (kw.y / tSzM) * mmSz;
          var kxM = mmX + (kart.x / tSzM) * mmSz;
          var kyM = mmY + (kart.y / tSzM) * mmSz;
          ctx.strokeStyle = '#ff2ef5';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(kxM, kyM);
          ctx.lineTo(kwx, kwy);
          ctx.stroke();
          ctx.fillStyle = '#38f2ff';
          ctx.fillRect(Math.floor(kwx - 2), Math.floor(kwy - 2), 4, 4);
        }
        ctx.restore();
      }

      // Draw AI portraits first, then player portrait + bright pointing arrow on top!
      var karts = opts.karts;
      var meX = 0, meY = 0;
      var aiSz = compact ? 9 : 12;
      var meSz = compact ? 13 : 16;
      for (var k = 0; k < karts.length; k++) {
        var rk = karts[k];
        var dxM = Math.floor(mmX + (rk.x / opts.track.size) * mmSz);
        var dyM = Math.floor(mmY + (rk.y / opts.track.size) * mmSz);
        if (rk === kart) {
          meX = dxM;
          meY = dyM;
          continue;
        }
        ctx.drawImage(sprites.portraits[rk.charId], Math.floor(dxM - aiSz * 0.5), Math.floor(dyM - aiSz * 0.5), aiSz, aiSz);
      }

      // Draw Player Portrait highlighted with bold golden-white border
      var px0 = Math.floor(meX - meSz * 0.5);
      var py0 = Math.floor(meY - meSz * 0.5);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(px0 - 1, py0 - 1, meSz + 2, meSz + 2);
      ctx.drawImage(sprites.portraits[kart.charId], px0, py0, meSz, meSz);

      // Bright animated downward arrow pointing straight at the player!
      var arrBounce = Math.round(Math.abs(Math.sin(opts.timeSec * 8)) * 3);
      var ay = py0 - 3 - arrBounce;
      ctx.fillStyle = '#090c18';
      ctx.beginPath();
      ctx.moveTo(meX, ay + 1);
      ctx.lineTo(meX - 6, ay - 6);
      ctx.lineTo(meX + 6, ay - 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe84d';
      ctx.beginPath();
      ctx.moveTo(meX, ay);
      ctx.lineTo(meX - 5, ay - 5);
      ctx.lineTo(meX + 5, ay - 5);
      ctx.closePath();
      ctx.fill();
    }

    // Countdown Lights (Crisp Pixel Bitmap Numbers!)
    if (race.countdownTimer > 0 || race.goBannerTimer > 0) {
      var msg = race.goBannerTimer > 0 ? 'GO!' : String(Math.ceil(race.countdownTimer));
      var col = race.goBannerTimer > 0 ? '#4ade80' : (msg === '1' ? '#ffd54f' : '#ff595e');
      drawPixelText(ctx, msg, vw * 0.5, vy + vh * 0.36, compact ? 4 : 6, col, 'center', '#000');
    }

    // Incoming Flying Turkey Warning for Targeted Player!
    var incomingTurkey = null;
    var hzList = opts.hazards || [];
    for (var ti = 0; ti < hzList.length; ti++) {
      var thz = hzList[ti];
      if (thz.type === 'turkey' && thz.target === kart) {
        if ((thz.hoverTimer || 0) > 0 || (thz.distToTarget !== undefined && thz.distToTarget < 540)) {
          incomingTurkey = thz;
          break;
        }
      } else if (thz.type === 'egg' && thz.target === kart) {
        incomingTurkey = thz;
        break;
      }
    }
    if (incomingTurkey) {
      var isHovering = incomingTurkey.type === 'egg' || (incomingTurkey.hoverTimer || 0) > 0;
      var prox = isHovering ? 1 : Math.max(0, Math.min(1, 1 - ((incomingTurkey.distToTarget || 0) / 540)));
      var blinkRate = isHovering ? 18 : (6 + prox * 10);
      var blinkOn = (Math.floor(opts.timeSec * blinkRate) % 2) === 0;
      var warnW = compact ? 174 : 254;
      var warnH = compact ? 28 : 38;
      var wx0 = Math.floor(vw * 0.5 - warnW * 0.5);
      var wy0 = vy + (compact ? 48 : 74);

      ctx.fillStyle = blinkOn ? 'rgba(180, 22, 32, 0.88)' : 'rgba(26, 16, 40, 0.88)';
      ctx.fillRect(wx0, wy0, warnW, warnH);
      ctx.strokeStyle = blinkOn ? '#ffe84d' : '#ff4d6d';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx0, wy0, warnW, warnH);

      var tIcon = (Math.floor(opts.timeSec * (isHovering ? 22 : 12)) % 2 === 0)
        ? sprites.items.turkey
        : (sprites.items.turkey_flap || sprites.items.turkey);
      var icSz = compact ? 22 : 30;
      if (tIcon) ctx.drawImage(tIcon, wx0 + 6, wy0 + Math.floor((warnH - icSz) * 0.5), icSz, icSz);

      var warnTitle = isHovering ? 'LOOK OUT! EGG!!' : 'TURKEY COMING!';
      drawPixelText(ctx, warnTitle, wx0 + icSz + 12, wy0 + (compact ? 6 : 8), compact ? 1 : 2, blinkOn ? '#fff5a8' : '#ff7a8a', 'left', '#000');

      // Live proximity / suspense-countdown bar!
      var pBarX = wx0 + icSz + 12;
      var pBarY = wy0 + warnH - (compact ? 7 : 10);
      var pBarW = warnW - icSz - 20;
      var pBarH = compact ? 4 : 5;
      ctx.fillStyle = '#120d1c';
      ctx.fillRect(pBarX, pBarY, pBarW, pBarH);
      var fillFrac = isHovering
        ? Math.max(0, Math.min(1, 1 - ((incomingTurkey.hoverTimer || 0) / (incomingTurkey.hoverDuration || 1.45))))
        : prox;
      ctx.fillStyle = isHovering ? '#ff3b3b' : '#ffd54f';
      ctx.fillRect(pBarX, pBarY, Math.floor(pBarW * fillFrac), pBarH);
    }

    // Majority Finish Time Limit Countdown (visible to unfinished human racers!)
    if (race && race.cutoffActive && !kart.finished) {
      var cRem = Math.max(0, race.cutoffTimer || 0);
      var urgent = cRem <= 10.0;
      var cBlink = urgent && (Math.floor(opts.timeSec * 8) % 2 === 0);
      var cw = compact ? 156 : 210;
      var ch = compact ? 20 : 26;
      var cx0 = Math.floor(vw * 0.5 - cw * 0.5);
      var cy0 = vy + (compact ? 46 : 74) + (incomingTurkey ? (compact ? 32 : 44) : 0);

      ctx.fillStyle = cBlink ? 'rgba(175, 24, 38, 0.90)' : 'rgba(16, 22, 46, 0.88)';
      ctx.fillRect(cx0, cy0, cw, ch);
      ctx.strokeStyle = urgent ? '#ff4d6d' : '#ffd54f';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx0, cy0, cw, ch);

      var cLabel = 'FINISH IN ' + cRem.toFixed(1) + 'S';
      drawPixelText(ctx, cLabel, vw * 0.5, cy0 + (compact ? 6 : 6), compact ? 1 : 2, urgent ? (cBlink ? '#fff5a8' : '#ff758a') : '#ffd54f', 'center', '#000');
    }

    // Wrong Way / Lap / Finish Banners
    if (kart.wrongWayTimer > 0.7 && !kart.finished) {
      drawPixelText(ctx, 'WRONG WAY!', vw * 0.5, vy + vh * 0.28, compact ? 2 : 3, '#ff3b3b', 'center', '#000');
    } else if (kart.bannerTimer > 0 && kart.bannerText) {
      drawPixelText(ctx, kart.bannerText, vw * 0.5, vy + vh * 0.28, compact ? 2 : 3, kart.bannerColor || '#ffd54f', 'center', '#000');
    }

    // Compact Live Debug Telemetry Readout (Top-Left below lap card when Debug Visuals enabled!)
    if (opts.debugVisuals && opts.track) {
      var TER = window.MaxiCart.TERRAIN;
      if (!this._terrNames) {
        var tn = {};
        tn[TER.ROAD] = 'ROAD'; tn[TER.CURB] = 'CURB'; tn[TER.OFFROAD] = 'OFFRD';
        tn[TER.WALL] = 'WALL'; tn[TER.BOOST] = 'BOOST'; tn[TER.JUMP] = 'JUMP';
        tn[TER.HAZARD_SLOW] = 'HAZRD'; tn[TER.START] = 'START'; tn[TER.FALL_VOID] = 'VOID';
        tn[TER.ICE] = 'ICE';
        this._terrNames = tn;
      }
      var curTerr = opts.track.getTerrain(kart.x, kart.y);
      var tName = this._terrNames[curTerr] || String(curTerr);
      var wLen = opts.track.waypoints ? opts.track.waypoints.length : 0;
      var curSVal = (opts.track.waypoints && opts.track.waypoints[kart.wpIdx || 0]) ? opts.track.waypoints[kart.wpIdx || 0].s : 0;
      var secStr = ((kart.sectorMask & 1) ? '1' : '-') + ((kart.sectorMask & 2) ? '2' : '-') + ((kart.sectorMask & 4) ? '3' : '-');
      var tanStr = ((kart.debugDotTan || 0) >= 0 ? '+' : '') + (kart.debugDotTan || 0).toFixed(2);
      var ahdStr = ((kart.debugDotAhead || 0) >= 0 ? '+' : '') + (kart.debugDotAhead || 0).toFixed(2);
      var distStr = Math.round(kart.debugDistToWp || 0);
      var wwStr = (kart.wrongWayTimer || 0).toFixed(1);

      var dbX = 8;
      var dbY = vy + (compact ? 49 : 62);
      var dbW = compact ? 236 : 268;
      var dbH = 26;
      ctx.fillStyle = 'rgba(8,12,26,0.82)';
      ctx.fillRect(dbX, dbY, dbW, dbH);
      ctx.strokeStyle = kart.wrongWayTimer > 0.1 ? '#ff4d6d' : '#38f2ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(dbX + 0.5, dbY + 0.5, dbW - 1, dbH - 1);

      var fpsVal = window.MaxiCart.liveFps || 0;
      var fpsCol = fpsVal >= 55 ? '#4ade80' : (fpsVal >= 35 ? '#ffd54f' : '#ff5e5e');
      var lineA = 'DBG WP:' + (kart.wpIdx || 0) + '/' + wLen + ' S:' + curSVal.toFixed(2) + ' CP:' + secStr;
      var lineB = 'TAN:' + tanStr + ' AHD:' + ahdStr + ' D:' + distStr + ' ' + tName + ' WW:' + wwStr;
      drawPixelText(ctx, lineA, dbX + 5, dbY + 4, 1, '#38f2ff', 'left', '#000');
      drawPixelText(ctx, 'FPS:' + fpsVal, dbX + dbW - 5, dbY + 4, 1, fpsCol, 'right', '#000');
      drawPixelText(ctx, lineB, dbX + 5, dbY + 15, 1, kart.wrongWayTimer > 0.1 ? '#ff758a' : (curTerr === TER.OFFROAD ? '#ffd54f' : '#a8f0c6'), 'left', '#000');

      // Live Per-Function Frame Time Profiler (shows exact ms & % breakdown to spot optimization targets!)
      var perf = window.MaxiCart.Perf;
      if (perf && perf.avg && (!compact || kart.playerIdx === 0)) {
        var rows = [
          { key: 'mode7', label: 'MODE7' },
          { key: 'spr',   label: 'SPR3D' },
          { key: 'crt',   label: 'CRTGL' },
          { key: 'karts', label: 'KARTS' },
          { key: 'hud',   label: 'HUD'   },
          { key: 'sky',   label: 'SKY'   },
          { key: 'phys',  label: 'PHYS'  },
          { key: 'aud',   label: 'AUDIO' }
        ];
        var totAvg = perf.avg.tot || 0;
        var totPeak = perf.peak.tot || 0;
        var denom = Math.max(0.1, totAvg);
        var hotKey = '';
        var hotVal = -1;
        for (var hi = 0; hi < rows.length; hi++) {
          var hv = perf.avg[rows[hi].key] || 0;
          if (hv > hotVal) { hotVal = hv; hotKey = rows[hi].key; }
        }

        var showRows = compact ? 5 : rows.length;
        if (compact) {
          rows.sort(function (a, b) { return (perf.avg[b.key] || 0) - (perf.avg[a.key] || 0); });
        }

        var pfX = 8;
        var pfY = dbY + dbH + 3;
        var pfW = compact ? 186 : 196;
        var rowH = 10;
        var pfH = 15 + showRows * rowH + 3;

        ctx.fillStyle = 'rgba(8,12,26,0.82)';
        ctx.fillRect(pfX, pfY, pfW, pfH);
        ctx.strokeStyle = totAvg > 16.6 ? '#ff4d6d' : (totAvg > 12.0 ? '#ffd54f' : '#38f2ff');
        ctx.lineWidth = 1;
        ctx.strokeRect(pfX + 0.5, pfY + 0.5, pfW - 1, pfH - 1);

        var totCol = totAvg > 16.6 ? '#ff5e5e' : (totAvg > 12.0 ? '#ffd54f' : '#4ade80');
        drawPixelText(ctx, 'CPU:' + totAvg.toFixed(1) + 'MS PK:' + totPeak.toFixed(1), pfX + 5, pfY + 4, 1, totCol, 'left', '#000');
        drawPixelText(ctx, 'DL:' + (perf.drawListCount || 0), pfX + pfW - 5, pfY + 4, 1, '#9ab2ed', 'right', '#000');

        var barX = pfX + 76;
        var barW = pfW - 110;
        for (var ri = 0; ri < showRows; ri++) {
          var r = rows[ri];
          var ms = perf.avg[r.key] || 0;
          var pct = Math.min(100, Math.round((ms / denom) * 100));
          var ry = pfY + 15 + ri * rowH;
          var isHot = (r.key === hotKey && ms > 0.2);
          var barCol = ms >= 4.0 ? '#ff5e5e' : (ms >= 1.5 ? '#ffd54f' : (ms >= 0.5 ? '#38f2ff' : '#4ade80'));

          drawPixelText(ctx, r.label, pfX + 5, ry + 1, 1, isHot ? '#ffe84d' : '#c8d6ff', 'left', '#000');
          drawPixelText(ctx, ms.toFixed(1), pfX + 70, ry + 1, 1, barCol, 'right', '#000');

          ctx.fillStyle = '#111830';
          ctx.fillRect(barX, ry + 2, barW, 5);
          var fillW = Math.min(barW, Math.round((ms / denom) * barW));
          if (fillW > 0) {
            ctx.fillStyle = barCol;
            ctx.fillRect(barX, ry + 2, fillW, 5);
          }

          drawPixelText(ctx, pct + '%', pfX + pfW - 5, ry + 1, 1, isHot ? '#ffe84d' : '#9ab2ed', 'right', '#000');
        }
      }
    }
  };

  function formatMs(ms) {
    var totalSec = Math.max(0, ms / 1000);
    var mins = Math.floor(totalSec / 60);
    var secs = Math.floor(totalSec % 60);
    var hund = Math.floor((totalSec * 100) % 100);
    return mins + ':' + (secs < 10 ? '0' : '') + secs + '.' + (hund < 10 ? '0' : '') + hund;
  }

  Renderer.prototype.renderSplitDivider = function () {
    this.ctx.fillStyle = '#0b0e1a';
    this.ctx.fillRect(0, 179, INTERNAL_W, 2);
    this.ctx.fillStyle = '#ffd54f';
    this.ctx.fillRect(0, 179, INTERNAL_W, 1);
  };

  window.MaxiCart.Renderer = Renderer;
  window.MaxiCart.formatMs = formatMs;
  window.MaxiCart.drawPixelText = drawPixelText;
  window.MaxiCart.FONT_5X7 = FONT_5X7;
  window.MaxiCart.measurePixelText = function (text, scale) {
    var s = Math.max(1, Math.floor(scale || 1));
    var len = String(text || '').length;
    return len > 0 ? (len * 6 * s - s) : 0;
  };
})();

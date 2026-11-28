/* Maxi Cart 2 — Enhanced 640x360 Mode 7 Renderer with 4-Layer Parallax Backgrounds, Barriers & Drift Effects */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var INTERNAL_W = 640;
  var INTERNAL_H = 360;

  var ITEM_LABELS = {
    treat: 'ZOOMIES',
    triple_treat: '3x TREAT',
    tennis: 'TENNIS',
    squeaky: 'SQUEAKY',
    yarn: 'YARN',
    star: 'CATNIP!',
    squirrel: 'SQUIRREL!'
  };

  function Renderer(canvas) {
    this.canvas = canvas;
    this.canvas.width = INTERNAL_W;
    this.canvas.height = INTERNAL_H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;
    this.groundBuffers = {};
  }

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

    // Celestial Anchor (Sun / Moon / Ringed Planet) — ultra-slow 0.14x parallax!
    var celX = Math.floor((((0.25 - scroll * 1.0) % 1) + 1) % 1 * (vw + 120)) - 60;
    var celY = vy + Math.floor(horizonY * 0.28);

    if (trackDef.horizonType === 'space') {
      // Layer 1 (Space): Deep multi-depth starfield + colorful cosmic nebula bands + ringed planet!
      for (var n = 0; n < 3; n++) {
        var nx = Math.floor((((n * 0.35 - scroll * 0.45) % 1) + 1) % 1 * (vw + 220)) - 110;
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
      // Multi-speed twinkling stars (Layer 1 & Layer 2)
      for (var s = 0; s < 86; s++) {
        var spd = (s % 3 === 0) ? 0.6 : ((s % 3 === 1) ? 1.2 : 2.1);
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

    // Sun or Full Moon
    if (trackDef.horizonType === 'city') {
      ctx.fillStyle = 'rgba(255,245,180,0.18)';
      ctx.fillRect(celX - 20, celY - 20, 40, 40);
      ctx.fillStyle = '#fff5c2';
      ctx.fillRect(celX - 12, celY - 12, 24, 24);
      ctx.fillStyle = '#e6d899';
      ctx.fillRect(celX - 6, celY - 5, 5, 5);
      ctx.fillRect(celX + 3, celY + 2, 4, 4);
      // Night stars
      for (var ns = 0; ns < 44; ns++) {
        var nsx = Math.floor((((ns * 113 - scroll * vw * 0.5) % vw) + vw) % vw);
        var nsy = vy + 4 + ((ns * 41) % Math.max(8, Math.floor(horizonY * 0.55)));
        ctx.fillStyle = (ns % 4 === 0) ? '#7ce8ff' : '#ffffff';
        ctx.fillRect(nsx, nsy, 1, 1);
      }
    } else if (trackDef.horizonType !== 'kitchen') {
      ctx.fillStyle = 'rgba(255,248,180,0.25)';
      ctx.fillRect(celX - 22, celY - 22, 44, 44);
      ctx.fillStyle = '#fff394';
      ctx.fillRect(celX - 13, celY - 13, 26, 26);
      // Layer 1a: Shaded Pixel Clouds drifting gently (0.35x parallax)
      for (var c = 0; c < 8; c++) {
        var cx = Math.floor((((c * 145 - scroll * vw * 0.7 + timeSec * 5) % (vw + 110)) + (vw + 110)) % (vw + 110)) - 55;
        var cy = vy + Math.floor((12 + (c % 3) * 18) * scaleH);
        ctx.fillStyle = 'rgba(210,230,250,0.75)';
        ctx.fillRect(cx, cy + 5, 48, 8);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(cx + 2, cy, 44, 9);
        ctx.fillRect(cx + 10, cy - 6, 26, 7);
      }
    }

    // Helper for crisp multi-layer parallax scrolling bands
    function drawBand(speedMult, stepW, fn) {
      var shift = Math.floor(scroll * vw * speedMult);
      var off = shift % stepW;
      for (var x = -stepW; x < vw + stepW; x += stepW) {
        var idx = Math.floor((x + shift) / stepW);
        fn(x - off, idx, stepW);
      }
    }

    // --- LAYER 1 (FAR BACKDROP — 0.55x parallax) ---
    drawBand(0.55, 64, function (x, idx, sw) {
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
      }
    });

    // --- LAYER 2 (MIDGROUND LANDMARKS — 1.15x parallax) ---
    drawBand(1.15, 48, function (x, idx, sw) {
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
      }
    });

    // --- LAYER 3 (NEAR HORIZON SILHOUETTE DETAIL — 1.95x parallax) ---
    drawBand(1.95, 28, function (x, idx, sw) {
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
      }
    });
  };

  // --- MODE 7 GROUND SCANLINE RASTERIZER (640px wide, zero-GC cached buffers!) ---
  Renderer.prototype.renderMode7Ground = function (track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal) {
    var W = INTERNAL_W;
    var tex = track.texPixels;
    var tSize = track.size;
    var tMask = tSize - 1;
    var tShift = (tSize === 2048) ? 11 : 10;
    var isRainbow = !!track.def.isRainbow;
    var fog = track.def.fogColor;
    var fogR = fog[0], fogG = fog[1], fogB = fog[2];

    var fx = Math.cos(camAngle);
    var fy = Math.sin(camAngle);
    var rx = -fy;
    var ry = fx;

    var groundRows = vh - horizonY;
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

    for (var row = 0; row < groundRows; row++) {
      var dy = row + 1;
      var fwd = (camZ * focal) / dy;
      var stepScale = fwd / focal;
      var dWx = rx * stepScale;
      var dWy = ry * stepScale;

      var wx = camX + fx * fwd - dWx * halfW;
      var wy = camY + fy * fwd - dWy * halfW;

      var fogAmt = row < 34 ? (1 - row / 34) * 0.58 : 0;
      var invFog = 1 - fogAmt;
      var rowOffset = row * W;

      for (var sx = 0; sx < W; sx++) {
        var ix = wx | 0;
        var iy = wy | 0;
        var pixel;
        if (ix >= 0 && ix < tSize && iy >= 0 && iy < tSize) {
          pixel = tex[(iy << tShift) | ix];
          if (isRainbow && (pixel >>> 24) === 0) {
            var hash = ((ix * 73856093) ^ (iy * 19349663)) & 255;
            pixel = (hash < 2) ? 0xffffffff : fallbackPixel;
          }
        } else if (isRainbow) {
          pixel = fallbackPixel;
        } else {
          pixel = tex[((iy & tMask) << tShift) | (ix & tMask)];
        }

        if (fogAmt > 0.01) {
          var r = pixel & 255;
          var g = (pixel >> 8) & 255;
          var b = (pixel >> 16) & 255;
          r = (r * invFog + fogR * fogAmt) | 0;
          g = (g * invFog + fogG * fogAmt) | 0;
          b = (b * invFog + fogB * fogAmt) | 0;
          pixel = (255 << 24) | (b << 16) | (g << 8) | r;
        }

        out32[rowOffset + sx] = pixel;
        wx += dWx;
        wy += dWy;
      }
    }

    this.ctx.putImageData(groundImg, 0, vy + horizonY);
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

    // 1. 4-Layer Parallax Skybox & Horizon
    this.drawSky(ctx, track.def, camAngle, vy, vw, horizonY, timeSec);

    // 2. Mode 7 Textured Ground (including persistent road tire marks!)
    this.renderMode7Ground(track, camX, camY, camZ, camAngle, vy, vh, horizonY, focal);

    // 3. Gather & Depth-Sort All 3D Billboards (Barriers, Props, Movers, Items, Smoke, Karts)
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
      var dh = hWorld * scale;
      drawList.push({ fwd: fwd, sx: sx, sy: sy, dw: dw, dh: dh, scale: scale, drawFn: drawFn });
    }

    // 3a. True 3D Perspective-Projected SOLID WALL BARRIERS (non-rotating world-space quads!)
    var wallSegs = track.wallSegments || [];
    var wt = track.def.wallTheme || { h: 20, colA: '#e63946', colB: '#f5f7fa', top: '#ffffff', base: '#333847', post: '#1a1e29' };
    var wallH = wt.h || 20;
    var NEAR_WALL = 6;
    for (var wsi = 0; wsi < wallSegs.length; wsi++) {
      var seg = wallSegs[wsi];
      var dx1 = seg.x1 - camX, dy1 = seg.y1 - camY;
      var dx2 = seg.x2 - camX, dy2 = seg.y2 - camY;
      var fwd1 = dx1 * fx + dy1 * fy;
      var fwd2 = dx2 * fx + dy2 * fy;
      if ((fwd1 < NEAR_WALL && fwd2 < NEAR_WALL) || (fwd1 > 820 && fwd2 > 820)) continue;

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

      var midFwd = (fwd1 + fwd2) * 0.5;
      var panelCol = (seg.panelIdx % 2 === 0) ? wt.colA : wt.colB;

      (function (x1, y1t, y1b, x2, y2t, y2b, col, theme) {
        drawList.push({
          fwd: midFwd,
          drawFn: function () {
            // Main solid wall face
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(x1, y1t);
            ctx.lineTo(x2, y2t);
            ctx.lineTo(x2, y2b);
            ctx.lineTo(x1, y1b);
            ctx.closePath();
            ctx.fill();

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
        });
      })(sx1, sy1t, sy1b, sx2, sy2t, sy2b, panelCol, wt);
    }

    // 3b. Rich Trackside Scenery Props
    var props = track.props;
    for (var pi = 0; pi < props.length; pi++) {
      var pr = props[pi];
      var pImg = sprites.props[pr.type];
      if (!pImg) continue;
      (function (img, pScale) {
        projectPush(pr.x, pr.y, 0, 36 * pScale, 45 * pScale, 980, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(pImg, pr.scale);
    }

    // 3c. Moving Track Hazards
    var movers = opts.movers || [];
    for (var mi = 0; mi < movers.length; mi++) {
      var mv = movers[mi];
      var mImg = sprites.props[mv.type];
      if (!mImg) continue;
      (function (img) {
        projectPush(mv.x, mv.y, 0, 22, 24, 800, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(mImg);
    }

    // 3d. Item Boxes
    var boxes = opts.itemBoxes || [];
    var boxBob = Math.sin(timeSec * 5) * 2.5 + 3.8;
    for (var bi = 0; bi < boxes.length; bi++) {
      var bx = boxes[bi];
      if (bx.cooldown > 0) continue;
      projectPush(bx.x, bx.y, boxBob, 15, 15, 850, function (s) {
        ctx.drawImage(sprites.items.box, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3e. Collectible Paw Treats / Coins
    var coins = opts.coins || [];
    var coinBob = Math.sin(timeSec * 6.5) * 1.5 + 2.4;
    for (var ci = 0; ci < coins.length; ci++) {
      var cn = coins[ci];
      if (cn.cooldown > 0) continue;
      projectPush(cn.x, cn.y, coinBob, 10, 10, 750, function (s) {
        ctx.drawImage(sprites.items.coin, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
      });
    }

    // 3f. Dropped Hazards & Projectiles
    var hazards = opts.hazards || [];
    for (var hi = 0; hi < hazards.length; hi++) {
      var hz = hazards[hi];
      var hImg = sprites.items[hz.type] || sprites.items.yarn;
      (function (img) {
        projectPush(hz.x, hz.y, hz.z || 0, 13, 13, 850, function (s) {
          ctx.drawImage(img, Math.floor(s.sx - s.dw * 0.5), Math.floor(s.sy - s.dh), Math.ceil(s.dw), Math.ceil(s.dh));
        });
      })(hImg);
    }

    // 3g. Drift Tire Smoke, Spark & Popped Biscuit Particles
    var particles = opts.particles || [];
    for (var pti = 0; pti < particles.length; pti++) {
      var pt = particles[pti];
      (function (part) {
        projectPush(part.x, part.y, part.z, part.size, part.size, 520, function (s) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, part.life / part.maxLife));
          if (part.sprite && sprites.items[part.sprite]) {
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

    // 3i. All 10 High-Detail 56x56 Pet Karts!
    var karts = opts.karts || [];
    for (var ki = 0; ki < karts.length; ki++) {
      var k = karts[ki];
      (function (kart) {
        // Notice visualAngle includes smooth driftSlip yaw so the kart visibly slides sideways into turns!
        var visualAngle = kart.angle + (kart.spinTimer > 0 ? kart.spinTimer * 18 : 0) + (kart.driftSlip * 0.72);
        var rel = visualAngle - camAngle;
        var dirIdx = ((Math.round((rel / (Math.PI * 2)) * 8) % 8) + 8) % 8;
        var frameIdx = Math.floor(kart.animPhase) % 2;
        var kImg = sprites.karts[kart.charId][dirIdx][frameIdx];
        var shrink = kart.squirrelTimer > 0 ? 0.68 : 1.0;

        projectPush(kart.x, kart.y, kart.z, 19 * shrink, 19 * shrink, 950, function (s) {
          var dx0 = Math.floor(s.sx - s.dw * 0.5);
          var dy0 = Math.floor(s.sy - s.dh);
          var dw = Math.ceil(s.dw);
          var dh = Math.ceil(s.dh);

          if (kart.starTimer > 0) {
            var starCols = ['#ff4d6d', '#ffd54f', '#4ade80', '#38bdf8', '#c084fc'];
            ctx.fillStyle = starCols[Math.floor(timeSec * 16) % starCols.length];
            ctx.globalAlpha = 0.44;
            ctx.fillRect(dx0 - 2, dy0 - 2, dw + 4, dh + 4);
            ctx.globalAlpha = 1;
          }

          ctx.drawImage(kImg, dx0, dy0, dw, dh);

          // 3-Tier Powerslide Drift Sparks! (Cyan -> Orange -> Magenta/Purple!)
          if (kart.driftDir !== 0 && kart.driftCharge > 0.35) {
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

          // Twin Boost Exhaust Flames!
          if (kart.boostTimer > 0 && (dirIdx === 0 || dirIdx === 1 || dirIdx === 7)) {
            ctx.fillStyle = (Math.floor(timeSec * 28) % 2 === 0) ? '#ffea00' : '#ff5400';
            var fw = Math.max(4, Math.floor(dw * 0.14));
            var fh = Math.max(4, Math.floor(dh * 0.22));
            ctx.fillRect(Math.floor(s.sx - dw * 0.20), Math.floor(s.sy - fh - 1), fw, fh);
            ctx.fillRect(Math.floor(s.sx + dw * 0.08), Math.floor(s.sy - fh - 1), fw, fh);
          }

          if (kart.squirrelTimer > 0) {
            var sqSz = Math.max(10, Math.floor(dw * 0.45));
            ctx.drawImage(sprites.items.squirrel, Math.floor(s.sx - sqSz * 0.5), Math.floor(dy0 - sqSz - 2), sqSz, sqSz);
          }

          if (kart.hornTimer > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.floor(s.sx - 20), Math.floor(dy0 - 15), 40, 12);
            ctx.fillStyle = '#111116';
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(kart.charDef.species === 'cat' ? 'MEOW!' : 'WOOF!', Math.floor(s.sx), Math.floor(dy0 - 6));
          }
        });
      })(k);
    }

    drawList.sort(function (a, b) { return b.fwd - a.fwd; });
    for (var di = 0; di < drawList.length; di++) drawList[di].drawFn(drawList[di]);

    if (opts.hudKart) this.drawHUD(ctx, opts, vy, vh, vw);
    ctx.restore();
  };

  Renderer.prototype.drawHUD = function (ctx, opts, vy, vh, vw) {
    var kart = opts.hudKart;
    var race = opts.race;
    var sprites = window.MaxiCart.Sprites;
    var compact = vh < 220;

    // Position Badge (Bottom-Left)
    var pos = kart.rank || 1;
    var suffix = pos === 1 ? 'st' : (pos === 2 ? 'nd' : (pos === 3 ? 'rd' : 'th'));
    var posColors = { 1: '#ffd700', 2: '#e2e8f0', 3: '#e09153' };
    var pBoxW = compact ? 54 : 74;
    var pBoxH = compact ? 30 : 44;
    ctx.fillStyle = 'rgba(10,14,28,0.76)';
    ctx.fillRect(8, vy + vh - pBoxH - 8, pBoxW, pBoxH);
    ctx.strokeStyle = posColors[pos] || '#7aa6ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, vy + vh - pBoxH - 8, pBoxW, pBoxH);

    ctx.fillStyle = posColors[pos] || '#ffffff';
    ctx.font = compact ? 'bold 19px monospace' : 'bold 28px monospace';
    ctx.textAlign = 'left';
    var posStr = String(pos);
    ctx.fillText(posStr, 14, vy + vh - (compact ? 15 : 19));
    var numW = ctx.measureText(posStr).width;
    ctx.font = compact ? 'bold 10px monospace' : 'bold 14px monospace';
    ctx.fillText(suffix, 16 + numW, vy + vh - (compact ? 22 : 29));

    // Character Portrait + Lap & Dog Biscuit Speed-Bonus Counter (Top-Left)
    var cardW = compact ? 182 : 226;
    var cardH = compact ? 36 : 48;
    ctx.fillStyle = 'rgba(10,14,28,0.78)';
    ctx.fillRect(8, vy + 8, cardW, cardH);
    ctx.strokeStyle = kart.charDef.kartColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(8, vy + 8, cardW, cardH);

    var pSize = compact ? 30 : 40;
    ctx.drawImage(sprites.portraits[kart.charId], 12, vy + 12, pSize, pSize);

    ctx.fillStyle = '#ffffff';
    ctx.font = compact ? 'bold 11px monospace' : 'bold 14px monospace';
    ctx.textAlign = 'left';
    var dispLap = Math.min(kart.lap, race.totalLaps);
    ctx.fillText('LAP ' + dispLap + '/' + race.totalLaps, 18 + pSize, vy + (compact ? 22 : 27));

    ctx.drawImage(sprites.items.coin, 17 + pSize, vy + (compact ? 26 : 33), 13, 13);
    ctx.fillStyle = kart.coins >= 10 ? '#4ade80' : '#ffd54f';
    ctx.font = compact ? 'bold 10px monospace' : 'bold 12px monospace';
    var biscLabel = kart.coins + '/10 ' + (kart.coins >= 10 ? 'MAX SPD!' : 'SPD+');
    ctx.fillText(biscLabel, 33 + pSize, vy + (compact ? 36 : 44));

    // Speed & 3-Tier Drift Gauge (Bottom-Center-Left)
    var barX = 16 + pBoxW;
    var barY = vy + vh - (compact ? 22 : 26);
    var barW = compact ? 96 : 132;
    var barH = compact ? 12 : 14;
    ctx.fillStyle = 'rgba(10,14,28,0.78)';
    ctx.fillRect(barX, barY, barW, barH);
    var spdFrac = Math.max(0, Math.min(1, kart.speed / (kart.maxSpeed * 1.15)));
    ctx.fillStyle = kart.boostTimer > 0 ? '#ff6b00'
      : (kart.driftCharge >= 2.0 ? '#e85dff'
      : (kart.driftCharge >= 1.15 ? '#ff9e00'
      : (kart.driftCharge > 0.35 ? '#38f2ff' : '#4ade80')));
    ctx.fillRect(barX + 1, barY + 1, Math.floor((barW - 2) * spdFrac), barH - 2);
    ctx.strokeStyle = '#7aa6ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Item Roulette Box (Top-Center)
    if (race.mode !== 'tt') {
      var boxSz = compact ? 36 : 48;
      var bx0 = Math.floor(vw * 0.5 - boxSz * 0.5);
      var by0 = vy + 7;
      ctx.fillStyle = 'rgba(12,18,36,0.85)';
      ctx.fillRect(bx0, by0, boxSz, boxSz);
      ctx.strokeStyle = kart.itemSpinTimer > 0 ? '#ffd54f' : '#a8c4ff';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx0, by0, boxSz, boxSz);

      var showItem = kart.itemSpinTimer > 0 ? kart.itemSpinPreview : kart.item;
      if (showItem && sprites.items[showItem]) {
        ctx.drawImage(sprites.items[showItem], bx0 + 5, by0 + 5, boxSz - 10, boxSz - 10);
        if (kart.itemCharges > 1 && kart.itemSpinTimer <= 0) {
          ctx.fillStyle = '#ffd54f';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'right';
          ctx.fillText('x' + kart.itemCharges, bx0 + boxSz - 3, by0 + boxSz - 3);
        }
        if (!compact && kart.itemSpinTimer <= 0 && ITEM_LABELS[showItem]) {
          ctx.fillStyle = '#ffe880';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(ITEM_LABELS[showItem], bx0 + boxSz * 0.5, by0 + boxSz + 12);
        }
      }
    }

    // Race Timer (Top-Right)
    var tStr = formatMs(race.elapsedMs);
    ctx.fillStyle = 'rgba(10,14,28,0.76)';
    ctx.fillRect(vw - 114, vy + (compact ? 8 : 34), 106, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(tStr, vw - 14, vy + (compact ? 23 : 49));

    // Corner Minimap (Bottom-Right)
    if (opts.showMinimap) {
      var mmSz = compact ? 68 : 98;
      var mmX = vw - mmSz - 10;
      var mmY = vy + vh - mmSz - 8;
      ctx.fillStyle = 'rgba(8,12,24,0.72)';
      ctx.fillRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.strokeStyle = '#5c78c2';
      ctx.lineWidth = 1;
      ctx.strokeRect(mmX - 2, mmY - 2, mmSz + 4, mmSz + 4);
      ctx.drawImage(opts.track.minimap, mmX, mmY, mmSz, mmSz);

      var karts = opts.karts;
      for (var k = 0; k < karts.length; k++) {
        var rk = karts[k];
        var dotX = mmX + (rk.x / opts.track.size) * mmSz;
        var dotY = mmY + (rk.y / opts.track.size) * mmSz;
        var isMe = rk === kart;
        ctx.fillStyle = isMe ? '#ffffff' : rk.charDef.kartColor;
        var rSz = isMe ? 5 : 4;
        ctx.fillRect(Math.floor(dotX - rSz * 0.5), Math.floor(dotY - rSz * 0.5), rSz, rSz);
      }
    }

    // Countdown Lights
    if (race.countdownTimer > 0 || race.goBannerTimer > 0) {
      var msg = race.goBannerTimer > 0 ? 'GO!' : String(Math.ceil(race.countdownTimer));
      var col = race.goBannerTimer > 0 ? '#4ade80' : (msg === '1' ? '#ffd54f' : '#ff595e');
      ctx.fillStyle = '#000000';
      ctx.font = compact ? 'bold 36px monospace' : 'bold 56px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(msg, vw * 0.5 + 3, vy + vh * 0.45 + 3);
      ctx.fillStyle = col;
      ctx.fillText(msg, vw * 0.5, vy + vh * 0.45);
    }

    // Wrong Way / Lap / Finish Banners
    if (kart.wrongWayTimer > 0.7 && !kart.finished) {
      ctx.fillStyle = '#ff3b3b';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WRONG WAY!', vw * 0.5, vy + vh * 0.35);
    } else if (kart.bannerTimer > 0 && kart.bannerText) {
      ctx.fillStyle = '#000';
      ctx.font = compact ? 'bold 18px monospace' : 'bold 24px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(kart.bannerText, vw * 0.5 + 2, vy + vh * 0.34 + 2);
      ctx.fillStyle = kart.bannerColor || '#ffd54f';
      ctx.fillText(kart.bannerText, vw * 0.5, vy + vh * 0.34);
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
})();

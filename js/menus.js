/* Maxi Cart 2 — 100% Canvas-Rendered Pixel Arcade Menus (640x360)
 * Every screen, modal, slider, sprite grid, podium & corner HUD button renders
 * directly onto #race-canvas so the WebGL RGB Phosphor CRT shader covers the entire game!
 */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var W = 640;
  var H = 360;

  var ITEMS_GUIDE = [
    { id: 'biscuit_pack', name: 'BISCUIT PACK', desc: '+3 DOG BISCUITS (+150 PTS)' },
    { id: 'treat', name: 'ZOOMIES TREAT', desc: 'INSTANT TURBO SPEED BURST' },
    { id: 'triple_treat', name: 'TRIPLE TREATS', desc: '3X TURBO BOOST CHARGES' },
    { id: 'tennis', name: 'TENNIS BALL', desc: '5-BOUNCE SHOT (BACK+USE=REAR)' },
    { id: 'squeaky', name: 'SQUEAKY TOY', desc: 'CHASES RIVAL AHEAD (BACK+USE=REAR)' },
    { id: 'yarn', name: 'YARN BALL', desc: 'HOLD TO BLOCK; RELEASE=TRAP' },
    { id: 'star', name: 'CATNIP STAR', desc: 'INVINCIBLE RAINBOW SPEED!' },
    { id: 'squirrel', name: 'SQUIRREL!', desc: 'DISTRACTS LEADERS + BISCUITS' },
    { id: 'turkey', name: 'FLYING TURKEY', desc: 'TARGETS 1ST & DROPS BLAST EGG' },
    { id: 'leash', name: 'RETRACT LEASH', desc: 'SNAGS RIVAL AHEAD TO SWAP' },
    { id: 'milk', name: 'MILK', desc: 'GROW GIANT 5S & FLATTEN RIVALS' },
    { id: 'spaghetti', name: 'SPAGHETTI', desc: 'SPLATTERS RIVALS AHEAD (BOOST CLEARS)' }
  ];

  function txt(ctx, text, x, y, scale, color, align, shadow) {
    window.MaxiCart.drawPixelText(ctx, text, x, y, scale || 1, color || '#ffffff', align || 'left', shadow);
  }

  function measure(text, scale) {
    return window.MaxiCart.measurePixelText(text, scale || 1);
  }

  function wrapLines(text, maxWidth, scale) {
    var words = String(text || '').toUpperCase().split(/\s+/);
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w) continue;
      var test = cur ? (cur + ' ' + w) : w;
      if (measure(test, scale) <= maxWidth || !cur) {
        cur = test;
      } else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawWrapped(ctx, text, x, y, maxWidth, scale, lineH, color, align, shadow, maxLines) {
    var lines = wrapLines(text, maxWidth, scale);
    var limit = maxLines ? Math.min(lines.length, maxLines) : lines.length;
    for (var i = 0; i < limit; i++) {
      txt(ctx, lines[i], x, y + i * lineH, scale, color, align, shadow);
    }
    return limit;
  }

  function CanvasMenus() {
    this.hitboxes = [];
    this.hoverId = null;
    this.focusId = null;
    this.draggingId = null;
    this.animTime = 0;
    this.controlsTab = 'controls'; // 'controls' | 'items'
    this.resetFlashTimer = 0;
    this.minimapCache = {};
    this.podiumState = null;
    this.resultsData = null;
    this.resultsTab = 'standings'; // 'standings' | 'awards'
    this.debugCharDir = null; // null = auto-spin, 0..7 = locked direction when Debug Visuals is ON
  }

  CanvasMenus.prototype.stepDebugCharDir = function (delta) {
    var cur = (this.debugCharDir === null || this.debugCharDir === undefined)
      ? (Math.floor(this.animTime * 2.2) % 8)
      : this.debugCharDir;
    this.debugCharDir = ((cur + delta) % 8 + 8) % 8;
  };

  CanvasMenus.prototype.toggleDebugCharAuto = function () {
    if (this.debugCharDir === null || this.debugCharDir === undefined) {
      this.debugCharDir = Math.floor(this.animTime * 2.2) % 8;
    } else {
      this.debugCharDir = null;
    }
  };

  CanvasMenus.prototype.getTrackMinimap = function (tid) {
    if (!this.minimapCache[tid]) {
      if (window.MaxiCart.buildTrackMinimap) {
        this.minimapCache[tid] = window.MaxiCart.buildTrackMinimap(tid);
      } else {
        var built = window.MaxiCart.buildTrack(tid);
        this.minimapCache[tid] = built ? built.minimap : null;
      }
    }
    return this.minimapCache[tid];
  };

  CanvasMenus.prototype.setScreen = function (screen, defaultFocusId) {
    this.focusId = defaultFocusId || null;
    this.hoverId = null;
    this.draggingId = null;
    if (screen === 'controls') {
      this.controlsTab = 'controls';
    }
  };

  CanvasMenus.prototype.beginFrame = function (dt) {
    this.hitboxes = [];
    this.animTime += dt || 0.016;
    if (this.resetFlashTimer > 0) {
      this.resetFlashTimer = Math.max(0, this.resetFlashTimer - (dt || 0.016));
    }
  };

  CanvasMenus.prototype.addHit = function (id, x, y, w, h, opts) {
    var hObj = {
      id: id,
      x: Math.round(x),
      y: Math.round(y),
      w: Math.round(w),
      h: Math.round(h),
      focusable: opts && opts.focusable !== false,
      isDefault: !!(opts && opts.isDefault),
      type: (opts && opts.type) || 'button',
      onClick: (opts && opts.onClick) || null,
      onLeft: (opts && opts.onLeft) || null,
      onRight: (opts && opts.onRight) || null,
      onDrag: (opts && opts.onDrag) || null,
      onFocus: (opts && opts.onFocus) || null
    };
    this.hitboxes.push(hObj);
    return hObj;
  };

  CanvasMenus.prototype.getFocusableHits = function () {
    var list = [];
    for (var i = 0; i < this.hitboxes.length; i++) {
      if (this.hitboxes[i].focusable) list.push(this.hitboxes[i]);
    }
    return list;
  };

  CanvasMenus.prototype.ensureValidFocus = function () {
    var list = this.getFocusableHits();
    if (list.length === 0) {
      this.focusId = null;
      return;
    }
    if (this.focusId) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === this.focusId) return;
      }
    }
    for (var j = 0; j < list.length; j++) {
      if (list[j].isDefault) {
        this.focusId = list[j].id;
        return;
      }
    }
    this.focusId = list[0].id;
  };

  CanvasMenus.prototype.findHitAt = function (cx, cy) {
    for (var i = this.hitboxes.length - 1; i >= 0; i--) {
      var hb = this.hitboxes[i];
      if (cx >= hb.x && cx <= hb.x + hb.w && cy >= hb.y && cy <= hb.y + hb.h) {
        return hb;
      }
    }
    return null;
  };

  CanvasMenus.prototype.findHitById = function (id) {
    for (var i = 0; i < this.hitboxes.length; i++) {
      if (this.hitboxes[i].id === id) return this.hitboxes[i];
    }
    return null;
  };

  CanvasMenus.prototype.moveFocus = function (dx, dy) {
    var list = this.getFocusableHits();
    if (list.length === 0) return false;
    this.ensureValidFocus();
    var cur = this.findHitById(this.focusId) || list[0];

    // Sliders respond directly to Left / Right!
    if (cur && dy === 0 && dx < 0 && cur.onLeft) {
      cur.onLeft();
      window.MaxiCart.Audio.sfxClick();
      return true;
    }
    if (cur && dy === 0 && dx > 0 && cur.onRight) {
      cur.onRight();
      window.MaxiCart.Audio.sfxClick();
      return true;
    }

    var cx0 = cur.x + cur.w * 0.5;
    var cy0 = cur.y + cur.h * 0.5;
    var best = null;
    var bestScore = Infinity;

    for (var i = 0; i < list.length; i++) {
      var cand = list[i];
      if (cand.id === cur.id) continue;
      var cx = cand.x + cand.w * 0.5;
      var cy = cand.y + cand.h * 0.5;
      var vx = cx - cx0;
      var vy = cy - cy0;
      var primary = vx * dx + vy * dy;
      if (primary <= 4) continue;
      var perp = Math.abs(vx * dy - vy * dx);
      var score = primary + perp * 2.3;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    if (best) {
      this.focusId = best.id;
      window.MaxiCart.Audio.sfxClick();
      if (best.onFocus) best.onFocus();
      return true;
    }

    // Wrap fallback
    var curIdx = list.indexOf(cur);
    var step = (dy !== 0 ? dy : dx);
    var next = list[(curIdx + step + list.length) % list.length];
    if (next && next.id !== cur.id) {
      this.focusId = next.id;
      window.MaxiCart.Audio.sfxClick();
      if (next.onFocus) next.onFocus();
      return true;
    }
    return false;
  };

  CanvasMenus.prototype.activateFocused = function () {
    this.ensureValidFocus();
    var cur = this.findHitById(this.focusId);
    if (!cur) return false;
    window.MaxiCart.Audio.unlock();
    if (cur.onClick) {
      cur.onClick(cur.x + cur.w * 0.5, cur.y + cur.h * 0.5, true);
      return true;
    }
    return false;
  };

  CanvasMenus.prototype.handlePointerMove = function (cx, cy) {
    if (this.draggingId) {
      var dragHit = this.findHitById(this.draggingId);
      if (dragHit && dragHit.onDrag) {
        dragHit.onDrag(cx, cy);
        return true;
      }
    }
    var hit = this.findHitAt(cx, cy);
    this.hoverId = hit ? hit.id : null;
    return !!hit;
  };

  CanvasMenus.prototype.handlePointerDown = function (cx, cy) {
    var hit = this.findHitAt(cx, cy);
    if (!hit) return false;
    window.MaxiCart.Audio.unlock();
    if (hit.focusable) this.focusId = hit.id;
    if (hit.onDrag) {
      this.draggingId = hit.id;
      hit.onDrag(cx, cy);
    } else if (hit.onClick) {
      hit.onClick(cx, cy, false);
    }
    return true;
  };

  CanvasMenus.prototype.handlePointerUp = function () {
    this.draggingId = null;
  };

  // --- DRAWING PRIMITIVES ---
  CanvasMenus.prototype.drawBackdrop = function (ctx, alpha) {
    ctx.fillStyle = 'rgba(7, 10, 22, ' + (alpha || 0.56) + ')';
    ctx.fillRect(0, 0, W, H);
  };

  CanvasMenus.prototype.drawPanel = function (ctx, x, y, w, h, borderCol) {
    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x + 4, y + 4, w, h);
    // Main panel body
    ctx.fillStyle = 'rgba(13, 19, 40, 0.94)';
    ctx.fillRect(x, y, w, h);
    // Subtle top gloss band
    ctx.fillStyle = 'rgba(92, 128, 214, 0.10)';
    ctx.fillRect(x + 2, y + 2, w - 4, 24);
    // Pixel border
    ctx.strokeStyle = borderCol || '#5c78c2';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  };

  CanvasMenus.prototype.drawFocusOutline = function (ctx, x, y, w, h, active) {
    if (!active) return;
    var pulse = (Math.floor(this.animTime * 6) % 2) === 0;
    ctx.strokeStyle = pulse ? '#ffe84d' : '#fff8b0';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  };

  CanvasMenus.prototype.drawButton = function (ctx, id, x, y, w, h, label, style, opts) {
    var disabled = !!(opts && opts.disabled);
    var hovered = !disabled && this.hoverId === id;
    var focused = !disabled && this.focusId === id;
    var active = !disabled && !!(opts && opts.active);
    var scale = (opts && opts.scale) || 1;

    var bg = '#27376b';
    var border = '#7c9ce8';
    var bottom = '#141e42';
    var fg = '#ffffff';

    if (disabled) {
      bg = '#141a2e';
      border = '#323d5e';
      bottom = '#0b0e1a';
      fg = '#647399';
    } else if (style === 'primary' || active) {
      bg = hovered ? '#ffbe2e' : '#f0a500';
      border = '#fff3b8';
      bottom = '#7a4b00';
      fg = '#111116';
    } else if (style === 'accent') {
      bg = hovered ? '#30a4e8' : '#1f83c7';
      border = '#9be0ff';
      bottom = '#0f4770';
      fg = '#ffffff';
    } else if (style === 'danger') {
      bg = hovered ? '#cf344a' : '#a82336';
      border = '#ff9aa8';
      bottom = '#5c101b';
      fg = '#ffffff';
    } else if (style === 'success') {
      bg = hovered ? '#28b85c' : '#1b9447';
      border = '#9bf6b8';
      bottom = '#0c4f24';
      fg = '#ffffff';
    } else if (style === 'mini') {
      bg = hovered ? '#28396e' : 'rgba(13, 19, 40, 0.86)';
      border = hovered ? '#ffe84d' : '#5874ba';
      bottom = '#080c1a';
      fg = '#ffffff';
    } else if (style === 'tab') {
      bg = active ? '#f0a500' : (hovered ? '#27386d' : '#182242');
      border = active ? '#fff2b2' : '#4a609e';
      bottom = active ? '#7a4b00' : '#0e152b';
      fg = active ? '#111116' : '#c6d5ff';
    } else if (hovered) {
      bg = '#364c8f';
      border = '#b5ccff';
    }

    var dy = hovered ? -1 : 0;
    // Bottom 3D bevel
    ctx.fillStyle = bottom;
    ctx.fillRect(x, y + 2, w, h);
    // Button face
    ctx.fillStyle = bg;
    ctx.fillRect(x, y + dy, w, h - 1);
    // Inner top highlight
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x + 2, y + dy + 2, w - 4, 2);
    // Border
    ctx.strokeStyle = border;
    ctx.lineWidth = (style === 'mini') ? 1 : 2;
    ctx.strokeRect(x + 0.5, y + dy + 0.5, w - 1, h - 2);

    var textY = Math.floor(y + dy + (h - 7 * scale) * 0.5);
    txt(ctx, label, Math.floor(x + w * 0.5), textY, scale, fg, 'center', (fg === '#ffffff') ? '#090c18' : null);

    if (focused && style !== 'mini') {
      this.drawFocusOutline(ctx, x, y + dy, w, h - 1, true);
    }

    if (!disabled) this.addHit(id, x, y, w, h, opts || {});
  };

  CanvasMenus.prototype.drawPill = function (ctx, x, y, w, h, label, bg, fg, border) {
    ctx.fillStyle = bg || '#203063';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = border || '#5c78c2';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    txt(ctx, label, Math.floor(x + w * 0.5), Math.floor(y + (h - 7) * 0.5), 1, fg || '#ffd54f', 'center', '#090c18');
  };

  // --- SCREEN 0: IN-RACE CORNER MINI BUTTONS ---
  CanvasMenus.prototype.renderRaceHUDControls = function (ctx, app, actions) {
    var s = window.MaxiCart.Storage.getSettings();
    var is2P = app.mode === '2p';
    var hasTouchPause = !!s.touchControls && !is2P;
    var px = is2P ? 386 : 512;
    var mx = is2P ? 454 : (hasTouchPause ? 468 : 580);
    var by = 6;
    if (!hasTouchPause) {
      this.drawButton(ctx, 'hud_pause', px, by, 64, 18, 'II PAUSE', 'mini', {
        focusable: false,
        onClick: function () { actions.togglePause(); }
      });
    }
    this.drawButton(ctx, 'hud_mute', mx, by, 52, 18, s.muted ? 'SFX OFF' : 'SFX ON', 'mini', {
      focusable: false,
      onClick: function () { actions.toggleMute(); }
    });
  };

  // --- 16-BIT ARCADE BEVELED PIXEL LOGO HELPER ---
  function drawArcadeWord(ctx, word, x, y, scale, palette, outlineCol, extrudeCol, glintX) {
    var font = window.MaxiCart.FONT_5X7;
    if (!font) {
      txt(ctx, word, x, y, scale, palette[1], 'left', outlineCol);
      return;
    }
    var s = Math.max(1, Math.floor(scale || 4));
    var str = String(word || '').toUpperCase();
    var charW = 6 * s;
    var ox = Math.floor(x);
    var oy = Math.floor(y);

    // 1. Deep 3D arcade drop extrusion (+1..+3 px)
    ctx.fillStyle = extrudeCol || '#090c18';
    for (var depth = 3; depth >= 1; depth--) {
      for (var i = 0; i < str.length; i++) {
        var g0 = font[str[i]] || font[' '];
        var gx0 = ox + i * charW;
        for (var r0 = 0; r0 < 7; r0++) {
          var b0 = g0[r0];
          if (!b0) continue;
          for (var c0 = 0; c0 < 5; c0++) {
            if (b0 & (1 << (4 - c0))) {
              ctx.fillRect(gx0 + c0 * s + depth, oy + r0 * s + depth, s, s);
            }
          }
        }
      }
    }

    // 2. Crisp 1px dark outline around every glyph pixel
    ctx.fillStyle = outlineCol || '#090c18';
    var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (var i1 = 0; i1 < str.length; i1++) {
      var g1 = font[str[i1]] || font[' '];
      var gx1 = ox + i1 * charW;
      for (var r1 = 0; r1 < 7; r1++) {
        var b1 = g1[r1];
        if (!b1) continue;
        for (var c1 = 0; c1 < 5; c1++) {
          if (b1 & (1 << (4 - c1))) {
            var px1 = gx1 + c1 * s;
            var py1 = oy + r1 * s;
            for (var d = 0; d < dirs.length; d++) {
              ctx.fillRect(px1 + dirs[d][0], py1 + dirs[d][1], s, s);
            }
          }
        }
      }
    }

    // 3. Multi-band 16-bit glossy vertical gradient + subtle specular glint
    for (var i2 = 0; i2 < str.length; i2++) {
      var g2 = font[str[i2]] || font[' '];
      var gx2 = ox + i2 * charW;
      for (var r2 = 0; r2 < 7; r2++) {
        var b2 = g2[r2];
        if (!b2) continue;
        var rowCol = r2 <= 1 ? palette[0] : (r2 <= 3 ? palette[1] : (r2 === 4 ? palette[2] : palette[3]));
        for (var c2 = 0; c2 < 5; c2++) {
          if (b2 & (1 << (4 - c2))) {
            var px2 = gx2 + c2 * s;
            var py2 = oy + r2 * s;
            var inGlint = (glintX !== undefined) && Math.abs((px2 + r2 * 3) - glintX) < 7;
            ctx.fillStyle = inGlint ? '#ffffff' : rowCol;
            ctx.fillRect(px2, py2, s, s);
          }
        }
      }
    }
  }

  function drawPixelSparkle(ctx, cx, cy, phase, color) {
    var p = (Math.sin(phase) + 1) * 0.5;
    if (p < 0.25) return;
    var arm = p > 0.72 ? 3 : 2;
    ctx.fillStyle = color || '#fff9bd';
    ctx.fillRect(cx, cy - arm, 1, arm * 2 + 1);
    ctx.fillRect(cx - arm, cy, arm * 2 + 1, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx, cy, 1, 1);
  }

  // --- SCREEN 1: TITLE SCREEN + LIVE SIDE-PROFILE PARADE ---
  CanvasMenus.prototype.renderTitle = function (ctx, app, actions, dt) {
    this.drawBackdrop(ctx, 0.44);
    var px = 86, py = 8, pw = 468, ph = 344;
    this.drawPanel(ctx, px, py, pw, ph, '#ffd54f');

    // Centered 16-Bit SNES Arcade Title Marquee (MAXI CART 2)
    var mx = px + 14, my = py + 8, mw = pw - 28, mh = 48;
    ctx.save();
    ctx.beginPath();
    ctx.rect(mx, my, mw, mh);
    ctx.clip();

    // Deep arcade marquee plate + subtle top/bottom racing sheen
    ctx.fillStyle = '#111a3a';
    ctx.fillRect(mx, my, mw, mh);
    ctx.fillStyle = '#192756';
    ctx.fillRect(mx, my, mw, Math.floor(mh * 0.5));
    ctx.fillStyle = 'rgba(255, 213, 79, 0.08)';
    ctx.fillRect(mx, my + 2, mw, 6);

    // Subtle animated diagonal arcade sweep across marquee plate
    var sweepX = mx - 60 + ((this.animTime * 95) % (mw + 180));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(sweepX, my);
    ctx.lineTo(sweepX + 26, my);
    ctx.lineTo(sweepX + 8, my + mh);
    ctx.lineTo(sweepX - 18, my + mh);
    ctx.closePath();
    ctx.fill();

    // Symmetric Left & Right Checkered Racing Flags + Speed Wings
    var chkSz = 4;
    for (var cr = 0; cr < 12; cr++) {
      for (var cc = 0; cc < 4; cc++) {
        var light = ((cr + cc) & 1) === 0;
        ctx.fillStyle = light ? '#e8efff' : '#182242';
        ctx.fillRect(mx + 2 + cc * chkSz, my + cr * chkSz, chkSz, chkSz);
        ctx.fillRect(mx + mw - 18 + cc * chkSz, my + cr * chkSz, chkSz, chkSz);
      }
    }
    // Tapering symmetric racing speed bars flanking the logo
    var wingBars = [
      { y: my + 12, len: 52, col: '#ffd54f' },
      { y: my + 21, len: 64, col: '#56c2ff' },
      { y: my + 30, len: 46, col: '#ff4d6d' }
    ];
    for (var wb = 0; wb < wingBars.length; wb++) {
      var bar = wingBars[wb];
      ctx.fillStyle = bar.col;
      // Left wing (points inward toward MAXI)
      ctx.fillRect(mx + 24, bar.y, bar.len, 3);
      // Right wing (mirrored symmetrically outward from 2)
      ctx.fillRect(mx + mw - 24 - bar.len, bar.y, bar.len, 3);
    }
    ctx.restore();

    // Marquee gold/blue racing border frame
    ctx.strokeStyle = '#4860a8';
    ctx.lineWidth = 2;
    ctx.strokeRect(mx + 1, my + 1, mw - 2, mh - 2);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(mx + 2, my + 2, mw - 4, 2);
    ctx.fillStyle = '#56c2ff';
    ctx.fillRect(mx + 2, my + mh - 4, mw - 4, 2);

    // Mathematically centered MAXI + CART + Turbo [2] Badge around cx = 320!
    var wMaxi = measure('MAXI', 4);
    var wCart = measure('CART', 4);
    var gapMC = 12;
    var gapC2 = 10;
    var badgeW = 34;
    var totalLogoW = wMaxi + gapMC + wCart + gapC2 + badgeW;
    var logoStartX = Math.round(320 - totalLogoW * 0.5);
    var logoY = my + 10;

    // Periodic specular glint sweeping smoothly across MAXI CART
    var glintCycle = (this.animTime * 0.45) % 2.4;
    var glintX = glintCycle < 1.0 ? (logoStartX - 20 + glintCycle * (totalLogoW + 60)) : -999;

    drawArcadeWord(
      ctx, 'MAXI', logoStartX, logoY, 4,
      ['#fff8b8', '#ffd54f', '#f5a600', '#d46b00'],
      '#090c18', '#3d1c00', glintX
    );
    drawArcadeWord(
      ctx, 'CART', logoStartX + wMaxi + gapMC, logoY, 4,
      ['#d6f6ff', '#56c2ff', '#2896e8', '#1560b8'],
      '#090c18', '#082047', glintX
    );

    // Popped-out Crimson & Gold Turbo [2] Emblem Badge
    var bx2 = logoStartX + wMaxi + gapMC + wCart + gapC2;
    var by2 = logoY - 4;
    var bh2 = 36;
    // Badge drop shadow
    ctx.fillStyle = '#090c18';
    ctx.fillRect(bx2 + 3, by2 + 3, badgeW, bh2);
    // Stepped pixel badge outer gold rim
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(bx2 + 2, by2, badgeW - 4, bh2);
    ctx.fillRect(bx2, by2 + 2, badgeW, bh2 - 4);
    // Inner crimson shield fill with two-tone gloss
    ctx.fillStyle = '#ff4d6d';
    ctx.fillRect(bx2 + 2, by2 + 2, badgeW - 4, Math.floor((bh2 - 4) * 0.5));
    ctx.fillStyle = '#cc1b3b';
    ctx.fillRect(bx2 + 2, by2 + 2 + Math.floor((bh2 - 4) * 0.5), badgeW - 4, Math.ceil((bh2 - 4) * 0.5));
    // Crisp top shine line
    ctx.fillStyle = '#ffb3c1';
    ctx.fillRect(bx2 + 4, by2 + 3, badgeW - 8, 2);

    // Extruded glossy '2' centered inside the crimson badge
    var twoW = measure('2', 4);
    var twoX = Math.round(bx2 + (badgeW - twoW) * 0.5);
    drawArcadeWord(
      ctx, '2', twoX, by2 + 4, 4,
      ['#ffffff', '#fff5b8', '#ffd54f', '#ffae00'],
      '#4d0715', '#2b030b', glintX
    );

    // Subtle animated arcade star sparkles around the logo
    drawPixelSparkle(ctx, logoStartX - 6, logoY + 2, this.animTime * 4.2, '#fff8b8');
    drawPixelSparkle(ctx, bx2 + badgeW + 4, by2 + 4, this.animTime * 4.2 + 2.1, '#ffffff');
    drawPixelSparkle(ctx, logoStartX + wMaxi + 4, logoY + 28, this.animTime * 3.6 + 4.0, '#9be0ff');

    // Live Side-Profile Driving Parade Stage (drawn directly on #race-canvas!)
    var sx = px + 14, sy = py + 62, sw = pw - 28, sh = 70;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    var sprites = window.MaxiCart.Sprites;
    var racers = app.paradeRacers || [];
    var totalLoop = racers.length * 88;

    // Grass + red/white curbs + road + dashed centerline
    ctx.fillStyle = '#3b9640';
    ctx.fillRect(sx, sy, sw, 14);
    var scrollPx = Math.floor(app.demoTime * 80);
    for (var cx = -24; cx < sw + 24; cx += 24) {
      var rx = sx + cx - (scrollPx % 24);
      ctx.fillStyle = ((Math.floor((cx + scrollPx) / 24)) & 1) ? '#e63946' : '#f7f7f7';
      ctx.fillRect(rx, sy + 12, 24, 4);
      ctx.fillRect(rx, sy + sh - 5, 24, 5);
    }
    ctx.fillStyle = '#525a69';
    ctx.fillRect(sx, sy + 16, sw, sh - 21);
    ctx.fillStyle = 'rgba(255,255,255,0.52)';
    for (var dx = -44; dx < sw + 44; dx += 44) {
      ctx.fillRect(sx + dx - (scrollPx % 44), sy + 38, 22, 3);
    }

    for (var i = 0; i < racers.length; i++) {
      var r = racers[i];
      r.x += r.speed * dt;
      if (r.x > totalLoop - 110) r.x -= totalLoop;
      r.wheelPhase += dt * (r.speed * 0.19);
      if (r.hopZ > 0 || r.hopVz !== 0) {
        r.hopZ += r.hopVz * dt;
        r.hopVz -= 260 * dt;
        if (r.hopZ <= 0) { r.hopZ = 0; r.hopVz = 0; }
      }
    }

    var sorted = racers.slice().sort(function (a, b) { return a.laneY - b.laneY; });
    for (var j = 0; j < sorted.length; j++) {
      var pr = sorted[j];
      if (pr.x < -56 || pr.x > sw + 10) continue;
      var fIdx = ((Math.floor(pr.wheelPhase) % 4) + 4) % 4;
      var sp = sprites.karts[pr.charDef.id][2][fIdx];
      var drawX = Math.floor(sx + pr.x);
      var drawY = Math.floor(sy + pr.laneY - 5 - pr.hopZ);
      var pSh = Math.max(0.55, 1.0 - (pr.hopZ || 0) * 0.025);
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.beginPath();
      ctx.ellipse(drawX + 24, Math.floor(sy + pr.laneY + 39), 18 * pSh, 4 * pSh, 0, 0, Math.PI * 2);
      ctx.fill();
      if (sp) ctx.drawImage(sp, drawX, drawY, 48, 48);
      txt(ctx, pr.charDef.name, drawX + 24, Math.max(sy + 2, drawY - 3), 1, pr.charDef.accentColor, 'center', '#090c18');
    }
    ctx.restore();

    ctx.strokeStyle = '#5974b8';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, sh);

    // Clickable Parade Stage (tap any pet to hop & bark/meow!)
    this.addHit('title_parade', sx, sy, sw, sh, {
      focusable: false,
      onClick: function (mxClick) {
        var relX = mxClick - sx;
        for (var k = 0; k < racers.length; k++) {
          var rr = racers[k];
          if (Math.abs(relX - (rr.x + 24)) < 30) {
            window.MaxiCart.Audio.sfxPetVoice(rr.charDef.voice);
            rr.hopVz = 88;
            break;
          }
        }
      }
    });

    // Main Menu Stack
    var bx = 188, bw = 264;
    this.drawButton(ctx, 'title_gp', bx, py + 140, bw, 28, 'GRAND PRIX', 'primary', {
      scale: 2, isDefault: true,
      onClick: function () { actions.action('start-gp'); }
    });
    this.drawButton(ctx, 'title_quick', bx, py + 174, bw, 26, 'QUICK RACE', 'default', {
      scale: 2,
      onClick: function () { actions.action('start-quick'); }
    });
    this.drawButton(ctx, 'title_tt', bx, py + 206, bw, 26, 'TIME TRIAL', 'default', {
      scale: 2,
      onClick: function () { actions.action('start-tt'); }
    });
    this.drawButton(ctx, 'title_mp', bx, py + 238, bw, 26, 'MULTIPLAYER', 'accent', {
      scale: 2,
      onClick: function () { actions.action('open-mp'); }
    });

    this.drawButton(ctx, 'title_controls', bx, py + 272, 128, 24, 'CONTROLS', 'default', {
      scale: 1,
      onClick: function () { actions.action('open-controls'); }
    });
    this.drawButton(ctx, 'title_settings', bx + 136, py + 272, 128, 24, 'SETTINGS', 'default', {
      scale: 1,
      onClick: function () { actions.action('open-settings'); }
    });

    // Clickable MADE WITH ANTIGRAVITY footer link
    ctx.fillStyle = 'rgba(92, 120, 194, 0.35)';
    ctx.fillRect(px + 28, py + 307, pw - 56, 1);
    var linkHovered = this.hoverId === 'title_antigravity' || this.focusId === 'title_antigravity';
    var linkX = 320, linkY = py + 318;
    var fullStr = 'MADE WITH ANTIGRAVITY';
    var fullW = measure(fullStr, 1);
    var startX = Math.floor(linkX - fullW * 0.5);
    txt(ctx, 'MADE WITH ', startX, linkY, 1, linkHovered ? '#ffffff' : '#9bb4f0', 'left', '#090c18');
    txt(ctx, 'ANTIGRAVITY', startX + measure('MADE WITH ', 1) + 1, linkY, 1, linkHovered ? '#fff2a8' : '#ffd54f', 'left', '#090c18');
    if (linkHovered) {
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(startX, linkY + 9, fullW, 1);
    }
    this.addHit('title_antigravity', startX - 6, linkY - 4, fullW + 12, 16, {
      focusable: false,
      onClick: function () {
        try { window.open('https://antigravity.google', '_blank', 'noopener,noreferrer'); } catch (e) {}
      }
    });

    // Small Fullscreen Toggle Button (bottom-left of Title Panel, when supported by browser)
    if (actions.canFullscreen && actions.canFullscreen()) {
      var fsOn = !!(actions.isFullscreen && actions.isFullscreen());
      this.drawButton(ctx, 'title_fullscreen', px + 14, py + 313, 80, 18, fsOn ? 'EXIT FULL' : 'FULLSCREEN', 'mini', {
        focusable: false,
        onClick: function () { actions.toggleFullscreen(); }
      });
    }

    // Small Main Menu Music Toggle Button (bottom-right of Title Panel)
    var stTitle = window.MaxiCart.Storage ? window.MaxiCart.Storage.getSettings() : {};
    var menuBgmOn = stTitle.menuMusic !== false;
    this.drawButton(ctx, 'title_menu_bgm', px + pw - 86, py + 313, 72, 18, menuBgmOn ? 'MUSIC ON' : 'MUSIC OFF', 'mini', {
      focusable: false,
      onClick: function () { actions.toggleMenuMusic(); }
    });
  };

  // --- SCREEN 1B: MULTIPLAYER MODE SELECT ---
  CanvasMenus.prototype.renderMultiplayer = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.58);
    var px = 36, py = 18, pw = 568, ph = 324;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    this.drawButton(ctx, 'mp_back', px + 14, py + 12, 62, 22, 'BACK', 'default', {
      onClick: function () { actions.action('back'); }
    });
    txt(ctx, 'MULTIPLAYER', 320, py + 15, 2, '#ffd54f', 'center', '#090c18');
    var mpNet = window.MaxiCart.Net;
    var mpRelayLbl = (mpNet && mpNet.getSignalRelayLabel) ? mpNet.getSignalRelayLabel() : 'GCP';
    var mpIsBackup = mpRelayLbl === 'BACKUP';
    this.drawPill(ctx, px + pw - 108, py + 13, 94, 20, 'RELAY: ' + mpRelayLbl, '#141c38', mpIsBackup ? '#ffd54f' : '#8ce99a', mpIsBackup ? '#b89428' : '#2e6e48');

    var cards = [
      {
        id: 'mp_2p',
        pill: 'LOCAL 2P',
        pillBg: '#0f3d24',
        pillBorder: '#4ade80',
        pillText: '#8ce99a',
        title: '2P SPLIT',
        sub: 'SAME SCREEN',
        desc: 'TWO PLAYERS ON ONE DEVICE WITH KEYBOARD OR GAMEPADS.',
        border: '#ffd54f',
        titleCol: '#ffd54f',
        action: 'start-2p',
        isDefault: !app.mpJoinMode
      },
      {
        id: 'mp_host',
        pill: 'ONLINE 1-4P',
        pillBg: '#2b1647',
        pillBorder: '#c084fc',
        pillText: '#e9d5ff',
        title: 'HOST ROOM',
        sub: 'CREATE CODE',
        desc: 'CREATE A 5-CHAR ROOM CODE AND PICK TRACK, CC & RULES.',
        border: '#c084fc',
        titleCol: '#d8adff',
        action: 'mp-host-online',
        isDefault: false
      },
      {
        id: 'mp_join',
        pill: 'ONLINE P2-P4',
        pillBg: '#0d2b45',
        pillBorder: '#38bdf8',
        pillText: '#7ce8ff',
        title: 'JOIN ROOM',
        sub: 'ENTER CODE',
        desc: 'ENTER A HOST ROOM CODE BELOW TO JOIN A FRIEND ONLINE.',
        border: '#38bdf8',
        titleCol: '#56c2ff',
        action: 'mp-join-prompt',
        isDefault: !!app.mpJoinMode
      }
    ];

    var cw = 172, ch = 186, gap = 12, startX = px + 14, cardY = py + 52;
    for (var i = 0; i < cards.length; i++) {
      (function (self, c, idx) {
        var cx = startX + idx * (cw + gap);
        var hovered = self.hoverId === c.id;
        var focused = self.focusId === c.id;
        var activeJoin = (c.id === 'mp_join' && app.mpJoinMode);
        var dy = (hovered || activeJoin) ? -2 : 0;

        ctx.fillStyle = '#0e152b';
        ctx.fillRect(cx, cardY + 3, cw, ch);
        ctx.fillStyle = (hovered || activeJoin) ? '#243568' : '#18244a';
        ctx.fillRect(cx, cardY + dy, cw, ch - 2);
        ctx.strokeStyle = (hovered || activeJoin) ? '#ffffff' : c.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx + 1, cardY + dy + 1, cw - 2, ch - 4);

        self.drawPill(ctx, cx + 30, cardY + dy + 12, 112, 14, c.pill, c.pillBg, c.pillBorder, c.pillText);

        txt(ctx, c.title, cx + cw * 0.5, cardY + dy + 42, 2, c.titleCol, 'center', '#090c18');
        txt(ctx, c.sub, cx + cw * 0.5, cardY + dy + 68, 1, '#ffffff', 'center', '#090c18');
        drawWrapped(ctx, c.desc, cx + cw * 0.5, cardY + dy + 94, cw - 20, 1, 12, '#b9ccff', 'center', '#090c18', 4);

        self.drawFocusOutline(ctx, cx, cardY + dy, cw, ch - 2, focused);
        self.addHit(c.id, cx, cardY, cw, ch, {
          isDefault: c.isDefault,
          onClick: function () { actions.action(c.action); }
        });
      })(this, cards[i], i);
    }

    // Bottom info / status bar (hidden while #mp-code-overlay Join Room input is open in this bay!)
    if (!app.mpOverlayVisible) {
      var fx = px + 14, fy = py + 252, fw = pw - 28, fh = 56;
      ctx.fillStyle = '#101833';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeStyle = '#3a4e8c';
      ctx.lineWidth = 1;
      ctx.strokeRect(fx + 0.5, fy + 0.5, fw - 1, fh - 1);

      var noteTitle = app.mpStatusTitle || 'CHOOSE A MULTIPLAYER MODE';
      var noteDesc = app.mpStatusDesc || '2P SPLIT-SCREEN ON ONE DEVICE, OR HOST / JOIN AN ONLINE ROOM CODE (UP TO 4 PLAYERS).';
      txt(ctx, noteTitle, fx + 12, fy + 11, 1, '#ffd54f', 'left', '#090c18');
      drawWrapped(ctx, noteDesc, fx + 12, fy + 26, fw - 24, 1, 11, '#c8d8ff', 'left', '#090c18', 2);
    }
  };

  // --- SCREEN 1C: ONLINE ROOM CODE LOBBY ---
  CanvasMenus.prototype.renderMultiplayerLobby = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.62);
    var px = 16, py = 8, pw = 608, ph = 344;
    var net = window.MaxiCart.Net;
    var accent = '#c084fc';
    this.drawPanel(ctx, px, py, pw, ph, accent);

    this.drawButton(ctx, 'mpl_leave', px + 10, py + 8, 66, 20, 'LEAVE', 'danger', {
      onClick: function () { actions.action('mp-leave'); }
    });
    var lobRelay = (net && net.getSignalRelayLabel) ? net.getSignalRelayLabel() : 'GCP';
    var lobBackup = lobRelay === 'BACKUP';
    this.drawPill(ctx, px + 82, py + 8, 86, 20, 'RELAY:' + lobRelay, '#141c38', lobBackup ? '#ffd54f' : '#8ce99a', lobBackup ? '#b89428' : '#2e6e48');
    txt(ctx, 'ONLINE ROOM LOBBY', 320, py + 11, 2, '#ffd54f', 'center', '#090c18');

    var rightPill = net.roomCode ? ('ROOM ' + net.roomCode) : 'ONLINE ROOM';
    this.drawPill(ctx, px + pw - 118, py + 8, 108, 20, rightPill, '#17244d', accent, '#e9d5ff');

    // Connecting / Disconnected fallback state (Host/Join selection now lives on the Multiplayer menu!)
    if (net.role === 'none') {
      ctx.fillStyle = '#101834';
      ctx.fillRect(px + 24, py + 84, pw - 48, 138);
      ctx.strokeStyle = net.error ? '#ff758a' : accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 25, py + 85, pw - 50, 136);
      txt(ctx, net.error ? 'CONNECTION FAILED' : 'CONNECTING TO ROOM...', 320, py + 112, 2, net.error ? '#ff758a' : '#ffd54f', 'center', '#090c18');
      drawWrapped(ctx, net.error || net.status || 'PLEASE WAIT...', 320, py + 144, pw - 88, 1, 12, '#c8d8ff', 'center', '#090c18', 3);
      this.drawButton(ctx, 'mpl_back_mp', 236, py + 184, 168, 26, 'BACK TO MULTIPLAYER', 'primary', {
        isDefault: true,
        onClick: function () { actions.action('mp-leave'); }
      });
    } else {
      // STATE B: ACTIVE HOST OR CLIENT LOBBY
      var isHost = (net.role === 'host');
      var lobby = net.lobby;
      var sprites = window.MaxiCart.Sprites;

      // Left Column: Connected Racers (1..4) + Local Character Picker
      var lx = px + 10, ly = py + 36, lw = 278;
      var pCnt = net.getConnectedCount();
      var rCnt = net.getReadyCount ? net.getReadyCount() : pCnt;
      var allReady = (pCnt > 1 && rCnt >= pCnt);
      ctx.fillStyle = '#101834';
      ctx.fillRect(lx, ly, lw, 148);
      ctx.strokeStyle = '#3a4e8c';
      ctx.strokeRect(lx + 0.5, ly + 0.5, lw - 1, 147);
      txt(ctx, 'RACERS (' + pCnt + '/4)', lx + 8, ly + 6, 1, '#ffd54f', 'left', '#090c18');
      if (pCnt > 1) {
        txt(ctx, 'READY ' + rCnt + '/' + pCnt, lx + lw - 8, ly + 6, 1, allReady ? '#4ade80' : '#ffd54f', 'right', '#090c18');
      }

      var slotCols = ['#ffd54f', '#56c2ff', '#4ade80', '#ff70c8'];
      for (var sl = 0; sl < 4; sl++) {
        (function (self, slotIdx) {
          var ry = ly + 20 + slotIdx * 31;
          var pl = null;
          for (var pi = 0; pi < lobby.players.length; pi++) {
            if (lobby.players[pi].slot === slotIdx) { pl = lobby.players[pi]; break; }
          }
          var isMe = (slotIdx === net.localSlot);
          ctx.fillStyle = isMe ? '#1f2f63' : '#141e40';
          ctx.fillRect(lx + 6, ry, lw - 12, 27);
          ctx.strokeStyle = pl ? slotCols[slotIdx] : '#283663';
          ctx.strokeRect(lx + 6.5, ry + 0.5, lw - 13, 26);

          if (pl) {
            var pChar = window.MaxiCart.getCharacter(pl.charId);
            if (sprites.portraits[pChar.id]) {
              ctx.drawImage(sprites.portraits[pChar.id], lx + 9, ry + 2, 23, 23);
            }
            txt(ctx, 'P' + (slotIdx + 1) + (slotIdx === 0 ? ' HOST' : (isMe ? ' YOU' : '')), lx + 37, ry + 5, 1, slotCols[slotIdx], 'left', '#090c18');
            txt(ctx, pChar.name, lx + 37, ry + 16, 1, '#ffffff', 'left', '#090c18');

            if (slotIdx === 0) {
              self.drawPill(ctx, lx + lw - 48, ry + 6, 40, 15, 'HOST', '#2e2408', '#ffd54f', '#ffd54f');
            } else {
              var pingVal = pl.pingMs || (isMe ? net.pingMs : 0);
              var rdyBg = pl.ready ? '#0f3d24' : '#3b2d00';
              var rdyFg = pl.ready ? '#4ade80' : '#ffd54f';
              var rdyBdr = pl.ready ? '#4ade80' : '#f59e0b';
              var rdyTxt = pl.ready ? 'READY' : 'WAIT';
              if (isHost) {
                if (pingVal > 0) txt(ctx, pingVal + 'MS', lx + lw - 97, ry + 10, 1, '#8ce99a', 'right', '#090c18');
                self.drawPill(ctx, lx + lw - 92, ry + 6, 42, 15, rdyTxt, rdyBg, rdyFg, rdyBdr);
                self.drawButton(ctx, 'mpl_kick_' + slotIdx, lx + lw - 46, ry + 4, 38, 19, 'KICK', 'danger', {
                  focusable: true,
                  onClick: function () { actions.mpKickPlayer(slotIdx); }
                });
              } else {
                if (pingVal > 0) txt(ctx, pingVal + 'MS', lx + lw - 57, ry + 10, 1, '#8ce99a', 'right', '#090c18');
                self.drawPill(ctx, lx + lw - 52, ry + 6, 44, 15, rdyTxt, rdyBg, rdyFg, rdyBdr);
              }
            }
          } else {
            txt(ctx, 'P' + (slotIdx + 1) + ' - OPEN SLOT (AI FILL)', lx + 14, ry + 10, 1, '#6c7ea8', 'left', '#090c18');
          }
        })(this, sl);
      }

      // Your Character Selector Bar
      var myCharId = app.p1Char;
      for (var mc = 0; mc < lobby.players.length; mc++) {
        if (lobby.players[mc].slot === net.localSlot) { myCharId = lobby.players[mc].charId; break; }
      }
      var myChar = window.MaxiCart.getCharacter(myCharId);
      var cyBar = ly + 154;
      ctx.fillStyle = '#101834';
      ctx.fillRect(lx, cyBar, lw, 34);
      ctx.strokeStyle = myChar.kartColor;
      ctx.strokeRect(lx + 0.5, cyBar + 0.5, lw - 1, 33);
      txt(ctx, 'YOUR PET:', lx + 8, cyBar + 13, 1, '#a8c4ff', 'left', '#090c18');
      this.drawButton(ctx, 'mpl_char_prev', lx + 74, cyBar + 5, 24, 24, '<', 'default', {
        onClick: function () { actions.mpCycleChar(-1); }
      });
      txt(ctx, myChar.name, lx + 174, cyBar + 13, 1, myChar.accentColor, 'center', '#090c18');
      this.drawButton(ctx, 'mpl_char_next', lx + lw - 30, cyBar + 5, 24, 24, '>', 'default', {
        onClick: function () { actions.mpCycleChar(1); }
      });

      // Right Column: Track, Speed Class & Connection / Launch Controls
      var rx = lx + lw + 10, rw = pw - (rx - px) - 10;
      var tDef = window.MaxiCart.getTrackDef(lobby.trackId);
      var mm = this.getTrackMinimap(lobby.trackId);

      // Track & CC Box
      ctx.fillStyle = '#101834';
      ctx.fillRect(rx, ly, rw, 94);
      ctx.strokeStyle = '#3a4e8c';
      ctx.strokeRect(rx + 0.5, ly + 0.5, rw - 1, 93);

      ctx.fillStyle = '#090d1f';
      ctx.fillRect(rx + 8, ly + 8, 42, 42);
      if (mm) ctx.drawImage(mm, rx + 8, ly + 8, 42, 42);
      txt(ctx, 'TRACK', rx + 56, ly + 8, 1, '#9ab2ed', 'left', '#090c18');
      drawWrapped(ctx, tDef.name, rx + 56, ly + 20, rw - 122, 1, 10, '#ffd54f', 'left', '#090c18', 2);

      if (isHost) {
        this.drawButton(ctx, 'mpl_trk_prev', rx + rw - 58, ly + 14, 24, 24, '<', 'default', {
          onClick: function () { actions.mpCycleTrack(-1); }
        });
        this.drawButton(ctx, 'mpl_trk_next', rx + rw - 30, ly + 14, 24, 24, '>', 'default', {
          onClick: function () { actions.mpCycleTrack(1); }
        });
      }

      // Speed Class Row (50CC / 100CC / 150CC)
      var ccList = [50, 100, 150];
      txt(ctx, 'SPEED:', rx + 8, ly + 67, 1, '#9ab2ed', 'left', '#090c18');
      for (var ci = 0; ci < ccList.length; ci++) {
        (function (self, ccV, idx) {
          var cbx = rx + 60 + idx * 78;
          if (isHost) {
            self.drawButton(ctx, 'mpl_cc_' + ccV, cbx, ly + 59, 72, 24, ccV + 'CC', 'tab', {
              active: lobby.cc === ccV,
              onClick: function () { actions.mpSetCC(ccV); }
            });
          } else {
            self.drawPill(ctx, cbx, ly + 62, 72, 18, ccV + 'CC', lobby.cc === ccV ? '#293e7c' : '#121a36', lobby.cc === ccV ? '#ffd54f' : '#2e3e6e', lobby.cc === ccV ? '#ffe84d' : '#7386b5');
          }
        })(this, ccList[ci], ci);
      }

      // Actions / Room Box
      var ay = ly + 100;
      ctx.fillStyle = '#101834';
      ctx.fillRect(rx, ay, rw, 88);
      ctx.strokeStyle = accent;
      ctx.strokeRect(rx + 0.5, ay + 0.5, rw - 1, 87);

      if (isHost) {
        txt(ctx, 'SHARE ROOM CODE:', rx + 10, ay + 10, 1, '#c8d8ff', 'left', '#090c18');
        txt(ctx, net.roomCode || '.....', rx + 126, ay + 7, 2, '#ffd54f', 'left', '#090c18');
        this.drawButton(ctx, 'mpl_copy_room', rx + rw - 66, ay + 6, 58, 22, 'COPY', 'accent', {
          onClick: function () { actions.action('mp-copy-room'); }
        });
        var startLbl = pCnt <= 1
          ? 'START RACE (SOLO/WAIT)'
          : (allReady ? ('START ' + pCnt + 'P RACE!') : ('START (' + rCnt + '/' + pCnt + ' READY)'));
        this.drawButton(ctx, 'mpl_start', rx + 8, ay + 44, rw - 16, 34, startLbl, 'primary', {
          scale: allReady ? 2 : 1, isDefault: true,
          onClick: function () { actions.action('mp-start-race'); }
        });
      } else {
        var isConn = !!(net.clientLink && net.clientLink.connected);
        if (isConn) {
          var meReady = net.isLocalReady ? net.isLocalReady() : false;
          var rdyHint = meReady
            ? ('WAITING FOR HOST (' + rCnt + '/' + pCnt + ') - TAP TO UNREADY')
            : ('PICK PET & CLICK READY! (' + rCnt + '/' + pCnt + ')');
          txt(ctx, rdyHint, rx + rw * 0.5, ay + 12, 1, meReady ? '#4ade80' : '#ffd54f', 'center', '#090c18');
          this.drawButton(
            ctx, 'mpl_ready', rx + 10, ay + 34, rw - 20, 42,
            meReady ? 'READY!' : 'READY UP!',
            meReady ? 'success' : 'primary',
            {
              scale: 2, isDefault: true,
              onClick: function () { actions.mpToggleReady(); }
            }
          );
        } else {
          txt(ctx, 'HANDSHAKING...', rx + rw * 0.5, ay + 16, 2, '#ffd54f', 'center', '#090c18');
          drawWrapped(ctx, 'CONNECTING TO HOST OVER WEBRTC...', rx + rw * 0.5, ay + 46, rw - 24, 1, 11, '#c8d8ff', 'center', '#090c18', 3);
        }
      }

      // Bottom Bay (y = py + 232..306): reserved cleanly for #mp-code-overlay when open!
      if (!app.mpOverlayVisible) {
        ctx.fillStyle = '#0d152e';
        ctx.fillRect(px + 10, py + 232, pw - 20, 74);
        ctx.strokeStyle = '#2d3f75';
        ctx.strokeRect(px + 10.5, py + 232.5, pw - 21, 73);

        // Live Race Rules Summary Bar (with RACE RULES editor button for Host!)
        var stL = window.MaxiCart.Storage ? window.MaxiCart.Storage.getSettings() : {};
        var rLaps = Math.max(1, Math.min(9, parseInt(lobby.laps !== undefined ? lobby.laps : stL.laps, 10) || 3));
        var rMaxC = window.MaxiCart.Characters ? window.MaxiCart.Characters.length : 12;
        var rRacers = Math.max(2, Math.min(rMaxC, parseInt(lobby.racerCount !== undefined ? lobby.racerCount : stL.racerCount, 10) || rMaxC));
        var rFin = (lobby.finishTimeLimit !== undefined && lobby.finishTimeLimit !== null)
          ? Math.max(0, parseInt(lobby.finishTimeLimit, 10) || 0)
          : ((stL.finishTimeLimit === undefined || stL.finishTimeLimit === null) ? 30 : Math.max(0, parseInt(stL.finishTimeLimit, 10) || 0));
        var rLimTxt = rFin > 0 ? (rFin + 'S LIMIT') : 'NO LIMIT';
        var rDis = Array.isArray(lobby.disabledItems) ? lobby.disabledItems : (Array.isArray(stL.disabledItems) ? stL.disabledItems : []);
        var rMeta = window.MaxiCart.ITEM_META || [];
        var rEnCnt = rMeta.filter(function (it) { return rDis.indexOf(it.id) === -1; }).length;
        var rItTxt = rEnCnt === rMeta.length ? 'ALL ITEMS' : (rEnCnt === 0 ? 'NO ITEMS' : (rEnCnt + '/' + rMeta.length + ' ITEMS'));
        var rSummary = rLaps + (rLaps === 1 ? ' LAP' : ' LAPS') + ' \u2022 ' + rRacers + ' RACERS \u2022 ' + rLimTxt + ' \u2022 ' + rItTxt;

        if (isHost) {
          this.drawPill(ctx, px + 18, py + 240, 438, 22, 'RULES: ' + rSummary, '#1a2548', '#ffd54f', '#4d64a6');
          this.drawButton(ctx, 'mpl_rules', px + 464, py + 239, 126, 24, 'RACE RULES', 'accent', {
            onClick: function () { actions.action('open-rules'); }
          });
        } else {
          this.drawPill(ctx, px + 18, py + 240, pw - 36, 22, 'HOST RULES: ' + rSummary, '#1a2548', '#ffd54f', '#4d64a6');
        }

        var bTip = isHost
          ? 'FRIENDS ENTER YOUR 5-LETTER ROOM CODE UNDER MULTIPLAYER -> JOIN ROOM.'
          : 'CONNECTED DIRECTLY PEER-TO-PEER! USE YOUR NORMAL CONTROLS (WASD / ARROWS / GAMEPAD / TOUCH).';
        drawWrapped(ctx, bTip, px + 22, py + 271, pw - 44, 1, 11, '#a8c4ff', 'left', '#090c18', 2);
      }
    }

    // Bottom Live Status + Live WebRTC ICE Diagnostics Footer
    var stCol = net.error ? '#ff758a' : '#8ce99a';
    var stText = net.error ? ('ERROR: ' + net.error + ' (' + net.status + ')') : ('STATUS: ' + (net.status || 'READY'));
    var diagLine = net.getDiagLine ? net.getDiagLine() : '';
    txt(ctx, stText, px + 14, py + ph - 29, 1, stCol, 'left', '#090c18');
    if (net.role !== 'none' && diagLine) {
      var dCol = net.diag && net.diag.iceState === 'FAILED' ? '#ff758a' : (net.diag && net.diag.iceState === 'CONNECTED' ? '#4ade80' : '#7ce8ff');
      txt(ctx, diagLine + (net.diag && net.diag.hint ? (' - ' + net.diag.hint) : ''), px + 14, py + ph - 17, 1, dCol, 'left', '#090c18');
    }
  };

  // --- SCREEN 2: SPEED CLASS (CC) SELECT ---
  CanvasMenus.prototype.renderCC = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.58);
    var px = 36, py = 18, pw = 568, ph = 324;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    this.drawButton(ctx, 'cc_back', px + 14, py + 12, 62, 22, 'BACK', 'default', {
      onClick: function () { actions.action('back'); }
    });
    txt(ctx, 'SELECT SPEED CLASS', 320, py + 15, 2, '#ffd54f', 'center', '#090c18');

    var cards = [
      { cc: 50, badge: '50CC', name: 'PUPPY CLASS', desc: 'RELAXED PACE & FRIENDLY RIVALS.', border: '#5c78c2', badgeCol: '#8ce99a' },
      { cc: 100, badge: '100CC', name: 'GOOD BOY CLASS', desc: 'CLASSIC ARCADE SPEED & SHARP RIVALS.', border: '#ffd54f', badgeCol: '#ffd54f', rec: true },
      { cc: 150, badge: '150CC', name: 'ZOOMIES CLASS', desc: 'BLISTERING TOP SPEED & TURBO DRIFTS!', border: '#ff5d73', badgeCol: '#ff758a' }
    ];

    var cw = 172, ch = 158, gap = 12, startX = px + 14, cardY = py + 52;
    for (var i = 0; i < cards.length; i++) {
      (function (self, c, idx) {
        var cx = startX + idx * (cw + gap);
        var id = 'cc_' + c.cc;
        var hovered = self.hoverId === id;
        var focused = self.focusId === id;
        var dy = hovered ? -2 : 0;

        ctx.fillStyle = '#0e152b';
        ctx.fillRect(cx, cardY + 3, cw, ch);
        ctx.fillStyle = hovered ? '#243568' : '#18244a';
        ctx.fillRect(cx, cardY + dy, cw, ch - 2);
        ctx.strokeStyle = hovered ? '#ffffff' : c.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx + 1, cardY + dy + 1, cw - 2, ch - 4);

        if (c.rec) {
          self.drawPill(ctx, cx + 36, cardY + dy + 10, 100, 14, 'RECOMMENDED', '#3b2d00', '#ffe84d', '#ffd54f');
        }

        txt(ctx, c.badge, cx + cw * 0.5, cardY + dy + 34, 3, c.badgeCol, 'center', '#090c18');
        txt(ctx, c.name, cx + cw * 0.5, cardY + dy + 72, 1, '#ffffff', 'center', '#090c18');
        drawWrapped(ctx, c.desc, cx + cw * 0.5, cardY + dy + 94, cw - 20, 1, 12, '#b9ccff', 'center', '#090c18', 3);

        self.drawFocusOutline(ctx, cx, cardY + dy, cw, ch - 2, focused);
        self.addHit(id, cx, cardY, cw, ch, {
          isDefault: c.cc === 100,
          onClick: function () { actions.pickCC(c.cc); }
        });
      })(this, cards[i], i);
    }

    // Bottom Bar: AI Difficulty + Race Rules Summary & Customize Button
    var barY = py + 224;
    ctx.fillStyle = '#121a33';
    ctx.fillRect(px + 14, barY, pw - 28, 84);
    ctx.strokeStyle = '#3b4f8c';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 15, barY + 1, pw - 30, 82);

    var s = window.MaxiCart.Storage.getSettings();
    var diff = s.aiDifficulty || 'normal';
    txt(ctx, 'AI DIFFICULTY:', px + 26, barY + 16, 1, '#a8c4ff', 'left', '#090c18');
    var diffs = ['easy', 'normal', 'hard'];
    for (var d = 0; d < diffs.length; d++) {
      (function (self, dv, di) {
        self.drawButton(ctx, 'cc_diff_' + dv, px + 126 + di * 74, barY + 10, 68, 22, dv.toUpperCase(), 'tab', {
          active: diff === dv,
          onClick: function () { actions.setDifficulty(dv); }
        });
      })(this, diffs[d], d);
    }

    var laps = Math.max(1, Math.min(9, parseInt(s.laps, 10) || 3));
    var maxChars = window.MaxiCart.Characters.length;
    var racers = Math.max(2, Math.min(maxChars, parseInt(s.racerCount, 10) || maxChars));
    var finLimit = (s.finishTimeLimit === undefined || s.finishTimeLimit === null) ? 30 : Math.max(0, parseInt(s.finishTimeLimit, 10) || 0);
    var limTxt = finLimit > 0 ? (finLimit + 'S LIMIT') : 'NO LIMIT';
    var disabled = Array.isArray(s.disabledItems) ? s.disabledItems : [];
    var meta = window.MaxiCart.ITEM_META || [];
    var enabledCount = meta.filter(function (it) { return disabled.indexOf(it.id) === -1; }).length;
    var itTxt = enabledCount === meta.length ? 'ALL ITEMS' : (enabledCount === 0 ? 'NO ITEMS' : (enabledCount + '/' + meta.length + ' ITEMS'));
    var summary = laps + (laps === 1 ? ' LAP' : ' LAPS') + ' \u2022 ' + racers + ' RACERS \u2022 ' + limTxt + ' \u2022 ' + itTxt;

    this.drawPill(ctx, px + 26, barY + 46, 360, 24, summary, '#1a2548', '#ffd54f', '#4d64a6');
    this.drawButton(ctx, 'cc_rules', px + 398, barY + 46, 144, 24, 'RACE RULES', 'accent', {
      onClick: function () { actions.action('open-rules'); }
    });
  };

  // --- SCREEN 3: CHARACTER SELECT ---
  CanvasMenus.prototype.renderChars = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.58);
    var px = 14, py = 10, pw = 612, ph = 340;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    var is2P = app.mode === '2p';
    this.drawButton(ctx, 'char_back', px + 10, py + 10, 58, 20, 'BACK', 'default', {
      onClick: function () { actions.action('back'); }
    });
    txt(ctx, 'CHOOSE YOUR RACER', 284, py + 12, 2, '#ffd54f', 'center', '#090c18');

    var pillText = is2P
      ? (app.charPickStage === 1 ? 'P1 CHOOSE RACER' : 'P2 CHOOSE RACER')
      : (app.mode === 'tt' ? 'TIME TRIAL' : (app.cc + 'CC'));
    var pillBg = (is2P && app.charPickStage === 2) ? '#144263' : '#3a2d05';
    var pillCol = (is2P && app.charPickStage === 2) ? '#56c2ff' : '#ffd54f';
    this.drawPill(ctx, px + pw - 134, py + 10, 124, 20, pillText, pillBg, pillCol, pillCol);

    // 4x3 Character Grid on Left
    var chars = window.MaxiCart.Characters;
    var sprites = window.MaxiCart.Sprites;
    var gx0 = px + 10, gy0 = py + 40, cw = 94, ch = 92, gap = 6;

    for (var i = 0; i < chars.length; i++) {
      (function (self, c, idx) {
        var col = idx % 4;
        var row = Math.floor(idx / 4);
        var cx = gx0 + col * (cw + gap);
        var cy = gy0 + row * (ch + gap);
        var id = 'char_' + c.id;
        var isP1 = app.p1Char === c.id;
        var isP2 = is2P && app.p2Char === c.id;
        var hovered = self.hoverId === id;
        var focused = self.focusId === id;

        ctx.fillStyle = (isP1 || isP2) ? '#253870' : (hovered ? '#1f2e5e' : '#141d3c');
        ctx.fillRect(cx, cy, cw, ch);
        ctx.strokeStyle = isP1 ? '#ffd54f' : (isP2 ? '#56c2ff' : (hovered ? '#9ab6ff' : '#3a4e8c'));
        ctx.lineWidth = (isP1 || isP2) ? 2 : 1;
        ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);

        // Portrait 48x48
        var port = sprites.portraits[c.id];
        if (port) {
          ctx.drawImage(port, cx + Math.floor((cw - 48) * 0.5), cy + 10, 48, 48);
        }
        // P1 / P2 corner badge
        if (isP1) {
          ctx.fillStyle = '#ffd54f';
          ctx.fillRect(cx + 3, cy + 3, 18, 11);
          txt(ctx, 'P1', cx + 12, cy + 5, 1, '#111116', 'center');
        }
        if (isP2) {
          ctx.fillStyle = '#56c2ff';
          ctx.fillRect(cx + cw - 21, cy + 3, 18, 11);
          txt(ctx, 'P2', cx + cw - 12, cy + 5, 1, '#111116', 'center');
        }

        txt(ctx, c.name, cx + cw * 0.5, cy + 64, 1, c.accentColor, 'center', '#090c18');
        txt(ctx, c.weightClass, cx + cw * 0.5, cy + 77, 1, '#9cb0e8', 'center', '#090c18');

        self.drawFocusOutline(ctx, cx, cy, cw, ch, focused);
        self.addHit(id, cx, cy, cw, ch, {
          isDefault: isP1,
          onFocus: function () { actions.previewChar(c.id); },
          onClick: function (_mx, _my, fromKeyboard) {
            actions.selectChar(c.id, !!fromKeyboard);
          }
        });
      })(this, chars[i], i);
    }

    // Right Sidebar: Preview(s) + Stat Bars + Confirm Button
    var sx = px + 414, sy = gy0, sw = 188;
    if (!is2P) {
      this.drawCharPreviewBox(ctx, sx, sy, sw, 240, app.p1Char, '', true);
    } else {
      this.drawCharPreviewBox(ctx, sx, sy, sw, 116, app.p1Char, 'P1', false);
      this.drawCharPreviewBox(ctx, sx, sy + 122, sw, 118, app.p2Char, 'P2', false);
    }

    var confirmTxt = is2P
      ? (app.charPickStage === 1 ? 'LOCK P1 -> P2' : 'CONFIRM RACERS')
      : 'NEXT: TRACKS';
    this.drawButton(ctx, 'char_confirm', sx, sy + 248, sw, 40, confirmTxt, 'primary', {
      scale: 1,
      onClick: function () { actions.confirmChar(); }
    });
  };

  CanvasMenus.prototype.drawCharPreviewBox = function (ctx, x, y, w, h, charId, tag, showKart) {
    var c = window.MaxiCart.getCharacter(charId);
    var sprites = window.MaxiCart.Sprites;
    ctx.fillStyle = '#101834';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = tag === 'P2' ? '#56c2ff' : c.kartColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    var pSz = showKart ? 48 : 38;
    ctx.fillStyle = '#1b264d';
    ctx.fillRect(x + 8, y + 8, pSz + 2, pSz + 2);
    if (sprites.portraits[c.id]) {
      ctx.drawImage(sprites.portraits[c.id], x + 9, y + 9, pSz, pSz);
    }

    var title = (tag ? (tag + ': ') : '') + c.name;
    txt(ctx, title, x + pSz + 16, y + 12, showKart ? 2 : 1, c.accentColor, 'left', '#090c18');
    txt(ctx, c.weightClass + ' CLASS', x + pSz + 16, y + (showKart ? 32 : 26), 1, '#a9beff', 'left', '#090c18');

    var stats = [
      ['SPD', c.stats.speed, '#ffd54f'],
      ['ACC', c.stats.accel, '#4ade80'],
      ['HND', c.stats.handling, '#56c2ff'],
      ['WGT', c.stats.weight, '#ff758a']
    ];
    var barStartY = y + (showKart ? 68 : 52);
    var rowStep = showKart ? 20 : 15;
    for (var i = 0; i < stats.length; i++) {
      var st = stats[i];
      var ry = barStartY + i * rowStep;
      txt(ctx, st[0], x + 10, ry + 1, 1, '#c8d6ff', 'left', '#090c18');
      var bx = x + 42, bw = w - 54, bh = showKart ? 10 : 8;
      ctx.fillStyle = '#090d1e';
      ctx.fillRect(bx, ry, bw, bh);
      // 5 crisp segments
      var segW = Math.floor((bw - 8) / 5);
      for (var seg = 0; seg < 5; seg++) {
        ctx.fillStyle = seg < st[1] ? st[2] : '#1d274a';
        ctx.fillRect(bx + 2 + seg * (segW + 1), ry + 2, segW, bh - 4);
      }
    }

    // Animated rotating kart showcase in 1P preview!
    if (showKart) {
      var debugOn = !!(window.MaxiCart.Storage && window.MaxiCart.Storage.getSettings().debugVisuals);
      var isLocked = debugOn && this.debugCharDir !== null && this.debugCharDir !== undefined;
      var dir = isLocked ? this.debugCharDir : (Math.floor(this.animTime * 2.2) % 8);
      var fr = Math.floor(this.animTime * 8) % 4;
      var ksp = sprites.karts[c.id][dir][fr];
      var stageX = x + 10;
      var stageW = w - 20;
      var stageY = y + 152;
      ctx.fillStyle = '#182246';
      ctx.fillRect(stageX, stageY, stageW, 78);
      ctx.strokeStyle = debugOn ? '#ffd54f' : '#384c88';
      ctx.lineWidth = 1;
      ctx.strokeRect(stageX + 0.5, stageY + 0.5, stageW - 1, 77);
      // Ground ellipse shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x + 60, stageY + 60, 68, 8);
      if (ksp) {
        ctx.drawImage(ksp, x + Math.floor((w - 64) * 0.5), stageY + 8, 64, 64);
      }

      if (debugOn) {
        var dirLabels = ['BACK', 'BK-R', 'RIGHT', 'FR-R', 'FRONT', 'FR-L', 'LEFT', 'BK-L'];
        var self = this;
        txt(ctx, 'D' + dir + ' ' + dirLabels[dir], stageX + 4, stageY + 4, 1, isLocked ? '#ffd54f' : '#7ef5ff', 'left', '#090c18');
        this.drawButton(ctx, 'char_dir_auto', stageX + stageW - 38, stageY + 2, 36, 14, isLocked ? 'AUTO' : 'LOCK', 'mini', {
          focusable: false,
          onClick: function () {
            self.toggleDebugCharAuto();
            window.MaxiCart.Audio.sfxClick();
          }
        });
        this.drawButton(ctx, 'char_dir_prev', stageX + 4, stageY + 28, 22, 24, '<', 'mini', {
          focusable: false,
          onClick: function () {
            self.stepDebugCharDir(-1);
            window.MaxiCart.Audio.sfxClick();
          }
        });
        this.drawButton(ctx, 'char_dir_next', stageX + stageW - 26, stageY + 28, 22, 24, '>', 'mini', {
          focusable: false,
          onClick: function () {
            self.stepDebugCharDir(1);
            window.MaxiCart.Audio.sfxClick();
          }
        });
        txt(ctx, 'Q/E', stageX + 4, stageY + 67, 1, '#8da3d9', 'left', '#090c18');
        txt(ctx, 'R:AUTO', stageX + stageW - 4, stageY + 67, 1, '#8da3d9', 'right', '#090c18');
      }
    }
  };

  // --- SCREEN 4: CUP & TRACK SELECT ---
  CanvasMenus.prototype.renderTracks = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.58);
    var px = 10, py = 8, pw = 620, ph = 344;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    var isGP = app.mode === 'gp';
    var showRulesBtn = app.mode !== 'tt';
    this.drawButton(ctx, 'trk_back', px + 10, py + 8, 56, 20, 'BACK', 'default', {
      onClick: function () { actions.action('back'); }
    });
    txt(ctx, isGP ? 'SELECT GRAND PRIX CUP' : 'SELECT TRACK', showRulesBtn ? 248 : 300, py + 11, 2, '#ffd54f', 'center', '#090c18');

    if (showRulesBtn) {
      this.drawButton(ctx, 'trk_rules', px + pw - 208, py + 8, 94, 20, 'RACE RULES', 'accent', {
        onClick: function () { actions.action('open-rules'); }
      });
    }

    var modeLabel = isGP ? ('GP ' + app.cc + 'CC')
      : (app.mode === 'tt' ? 'TIME TRIAL' : (app.mode === '2p' ? ('2P ' + app.cc + 'CC') : ('QUICK ' + app.cc + 'CC')));
    this.drawPill(ctx, px + pw - 108, py + 8, 98, 20, modeLabel, '#203063', '#56c2ff', '#56c2ff');

    // 3 Cup Columns
    var cups = window.MaxiCart.CUPS;
    var colW = 196, colGap = 6, colY = py + 36, colH = 248, startX = px + 10;

    for (var ci = 0; ci < cups.length; ci++) {
      var cup = cups[ci];
      var cx = startX + ci * (colW + colGap);
      var cupSel = isGP && app.selectedCup === cup.id;

      ctx.fillStyle = cupSel ? '#1c2a59' : '#111936';
      ctx.fillRect(cx, colY, colW, colH);
      ctx.strokeStyle = cupSel ? '#ffd54f' : '#3a4e8a';
      ctx.lineWidth = cupSel ? 2 : 1;
      ctx.strokeRect(cx + 0.5, colY + 0.5, colW - 1, colH - 1);

      // Cup Header + Trophy
      ctx.fillStyle = cupSel ? '#2d4185' : '#18234a';
      ctx.fillRect(cx + 2, colY + 2, colW - 4, 28);
      txt(ctx, cup.name, cx + 7, colY + 6, 1, cupSel ? '#ffe84d' : '#ffffff', 'left', '#090c18');
      var trophy = isGP
        ? window.MaxiCart.Storage.getTrophy(cup.id, app.cc)
        : window.MaxiCart.Storage.getBestCupTrophy(cup.id);
      var trCol = trophy === 'gold' ? '#ffd700' : (trophy === 'silver' ? '#dbe4f0' : (trophy === 'bronze' ? '#e09a52' : '#6e80b3'));
      txt(ctx, trophy ? (trophy.toUpperCase() + ' TROPHY') : 'NO TROPHY YET', cx + 7, colY + 18, 1, trCol, 'left', '#090c18');

      // 4 Tracks inside Cup
      for (var ti = 0; ti < cup.tracks.length; ti++) {
        (function (self, cupObj, tid, rowIdx) {
          var def = window.MaxiCart.getTrackDef(tid);
          var mm = self.getTrackMinimap(tid);
          var ty = colY + 34 + rowIdx * 52;
          var tx = cx + 5, tw = colW - 10, th = 48;
          var id = 'trk_' + tid;
          var selected = isGP ? (app.selectedCup === cupObj.id) : (app.selectedTrack === tid);
          var hovered = self.hoverId === id;
          var focused = self.focusId === id;

          ctx.fillStyle = selected ? '#293e7c' : (hovered ? '#1f2f61' : '#162044');
          ctx.fillRect(tx, ty, tw, th);
          ctx.strokeStyle = selected ? '#ffd54f' : (hovered ? '#8aa8f5' : '#344780');
          ctx.lineWidth = selected ? 2 : 1;
          ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, th - 1);

          // Minimap 36x36
          ctx.fillStyle = '#090d1f';
          ctx.fillRect(tx + 5, ty + 6, 36, 36);
          if (mm) ctx.drawImage(mm, tx + 5, ty + 6, 36, 36);

          // Track Name (wraps cleanly to 2 lines max) & Best Record
          var textX = tx + 46;
          var maxTW = tw - 50;
          var lines = drawWrapped(ctx, def.name, textX, ty + 7, maxTW, 1, 10, selected ? '#ffe84d' : '#ffffff', 'left', '#090c18', 2);
          var rec = window.MaxiCart.Storage.getRecord(tid);
          var recStr = rec && rec.bestRaceMs ? ('BEST ' + window.MaxiCart.formatMs(rec.bestRaceMs)) : '3 LAPS';
          txt(ctx, recStr, textX, ty + (lines > 1 ? 31 : 24), 1, '#9ab2ed', 'left', '#090c18');

          self.drawFocusOutline(ctx, tx, ty, tw, th, focused);
          self.addHit(id, tx, ty, tw, th, {
            isDefault: (!isGP && app.selectedTrack === tid) || (isGP && app.selectedCup === cupObj.id && rowIdx === 0),
            onFocus: function () { actions.selectTrack(cupObj.id, tid, false); },
            onClick: function (_mx, _my, fromKeyboard) {
              actions.selectTrack(cupObj.id, tid, !!fromKeyboard);
            }
          });
        })(this, cup, cup.tracks[ti], ti);
      }
    }

    // Bottom Track/Cup Detail Footer + START RACE button
    var fy = py + 292, fh = 44;
    ctx.fillStyle = '#101833';
    ctx.fillRect(px + 10, fy, 424, fh);
    ctx.strokeStyle = '#3a4e8c';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 10.5, fy + 0.5, 423, fh - 1);

    if (isGP) {
      var cObj = window.MaxiCart.getCup(app.selectedCup);
      txt(ctx, cObj.name + ' (4 RACES)', px + 18, fy + 7, 1, '#ffd54f', 'left', '#090c18');
      drawWrapped(ctx, cObj.subtitle, px + 18, fy + 20, 408, 1, 10, '#c8d8ff', 'left', '#090c18', 2);
      this.drawButton(ctx, 'trk_start', px + 442, fy, 168, fh, 'START CUP!', 'primary', {
        scale: 2,
        onClick: function () { actions.startSelected(); }
      });
    } else {
      var tdef = window.MaxiCart.getTrackDef(app.selectedTrack);
      var rec2 = window.MaxiCart.Storage.getRecord(app.selectedTrack);
      var line2 = tdef.tagline;
      var line3 = '';
      if (rec2 && rec2.bestRaceMs) {
        line3 = 'BEST: ' + window.MaxiCart.formatMs(rec2.bestRaceMs) + ' | LAP: ' + window.MaxiCart.formatMs(rec2.bestLapMs);
      }
      if (rec2 && rec2.bestScore) {
        line3 += (line3 ? ' | ' : '') + 'HI: ' + rec2.bestScore + ' PTS';
      }
      txt(ctx, tdef.name, px + 18, fy + 5, 1, '#ffd54f', 'left', '#090c18');
      if (line3) {
        drawWrapped(ctx, line2, px + 18, fy + 17, 412, 1, 9, '#c8d8ff', 'left', '#090c18', 1);
        txt(ctx, line3, px + 18, fy + 30, 1, '#8ce99a', 'left', '#090c18');
      } else {
        drawWrapped(ctx, line2, px + 18, fy + 17, 412, 1, 10, '#c8d8ff', 'left', '#090c18', 2);
      }
      this.drawButton(ctx, 'trk_start', px + 442, fy, 168, fh, 'START RACE!', 'primary', {
        scale: 2,
        onClick: function () { actions.startSelected(); }
      });
    }
  };

  // --- SCREEN 5: PAUSE MODAL ---
  CanvasMenus.prototype.renderPause = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.72);
    var isNetClient = !!(app.race && app.race.mode === 'net_client');
    var isHostPaused = !!(isNetClient && app.race.hostPaused);
    var isNetHost = !!(app.race && app.race.mode === 'net_host');

    var px = 176, py = isHostPaused ? 80 : 60, pw = 288, ph = isHostPaused ? 200 : (isNetClient ? 204 : 240);
    this.drawPanel(ctx, px, py, pw, ph, isHostPaused ? '#38f2ff' : '#ffd54f');

    var title = isHostPaused ? 'PAWSED BY HOST' : 'RACE PAWSED';
    txt(ctx, title, 320, py + 20, 2, isHostPaused ? '#38f2ff' : '#ffd54f', 'center', '#090c18');

    var bx = px + 34, bw = pw - 68;
    var quitLabel = (isNetHost || isNetClient) ? 'QUIT TO LOBBY' : 'QUIT TO MENU';

    if (isHostPaused) {
      txt(ctx, 'WAITING FOR HOST TO RESUME...', 320, py + 54, 1, '#c8d8ff', 'center', '#090c18');
      this.drawButton(ctx, 'pause_settings', bx, py + 86, bw, 32, 'SETTINGS', 'default', {
        scale: 1, isDefault: true,
        onClick: function () { actions.action('open-settings-pause'); }
      });
      this.drawButton(ctx, 'pause_quit', bx, py + 132, bw, 32, quitLabel, 'danger', {
        scale: 1,
        onClick: function () { actions.action('quit-menu'); }
      });
      return;
    }

    var y = py + 62;
    this.drawButton(ctx, 'pause_resume', bx, y, bw, 32, 'RESUME RACE', 'primary', {
      scale: 2, isDefault: true,
      onClick: function () { actions.action('resume'); }
    });
    y += 42;
    if (!isNetClient) {
      this.drawButton(ctx, 'pause_restart', bx, y, bw, 30, 'RESTART TRACK', 'default', {
        scale: 1,
        onClick: function () { actions.action('restart-race'); }
      });
      y += 40;
    }
    this.drawButton(ctx, 'pause_settings', bx, y, bw, 30, 'SETTINGS', 'default', {
      scale: 1,
      onClick: function () { actions.action('open-settings-pause'); }
    });
    y += 40;
    this.drawButton(ctx, 'pause_quit', bx, y, bw, 30, quitLabel, 'danger', {
      scale: 1,
      onClick: function () { actions.action('quit-menu'); }
    });
  };

  // --- SCREEN 6: POST-RACE RESULTS (STANDINGS + AWARDS + WATCH REEL) ---
  CanvasMenus.prototype.renderResults = function (ctx, app, actions) {
    var hasReel = !!(app.race && app.race.hasHighlightReel && app.race.hasHighlightReel());
    this.drawBackdrop(ctx, hasReel ? 0.58 : 0.74);
    var px = 20, py = 12, pw = 600, ph = 336;
    this.drawPanel(ctx, px, py, pw, ph, '#ffd54f');

    var data = this.resultsData;
    if (!data) return;

    var awards = data.awards || [];
    if (awards.length === 0 && this.resultsTab === 'awards') this.resultsTab = 'standings';

    txt(ctx, data.title, 320, py + 10, 2, '#ffd54f', 'center', '#090c18');
    txt(ctx, data.subtitle, 320, py + 30, 1, '#c8d8ff', 'center', '#090c18');

    // Toggleable STANDINGS / AWARDS tab strip when awards exist
    var hasTabs = awards.length > 0;
    if (hasTabs) {
      var tabW = 126, tabH = 19, tabGap = 8;
      var tabX0 = Math.floor(320 - (tabW * 2 + tabGap) * 0.5);
      var tabY = py + 43;
      this.drawButton(ctx, 'res_tab_standings', tabX0, tabY, tabW, tabH, 'STANDINGS',
        this.resultsTab === 'standings' ? 'primary' : 'default',
        { scale: 1, onClick: function () { actions.setResultsTab('standings'); } }
      );
      this.drawButton(ctx, 'res_tab_awards', tabX0 + tabW + tabGap, tabY, tabW, tabH, 'AWARDS (' + awards.length + ')',
        this.resultsTab === 'awards' ? 'primary' : 'default',
        { scale: 1, onClick: function () { actions.setResultsTab('awards'); } }
      );
    }

    var sprites = window.MaxiCart.Sprites;

    if (this.resultsTab === 'awards' && awards.length > 0) {
      // 2-Column x 3-Row Race Awards Showcase Grid
      var colW = 282, cardH = 64, gapX = 12, gapY = 7;
      var gx0 = px + 12, gy0 = py + 68;
      for (var ai = 0; ai < awards.length && ai < 6; ai++) {
        var aw = awards[ai];
        var acol = ai % 2;
        var arow = Math.floor(ai / 2);
        var ax = gx0 + acol * (colW + gapX);
        var ay = gy0 + arow * (cardH + gapY);
        var accent = aw.color || '#ffd54f';

        ctx.fillStyle = aw.isHuman ? '#252312' : '#131b38';
        ctx.fillRect(ax, ay, colW, cardH);
        ctx.fillStyle = accent;
        ctx.fillRect(ax, ay, 4, cardH);
        ctx.strokeStyle = accent;
        ctx.lineWidth = aw.isHuman ? 2 : 1;
        ctx.strokeRect(ax + 0.5, ay + 0.5, colW - 1, cardH - 1);

        // Portrait frame
        var pBoxX = ax + 11, pBoxY = ay + 12, pBoxSz = 40;
        ctx.fillStyle = '#0c1228';
        ctx.fillRect(pBoxX, pBoxY, pBoxSz, pBoxSz);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;
        ctx.strokeRect(pBoxX + 0.5, pBoxY + 0.5, pBoxSz - 1, pBoxSz - 1);
        var aPort = sprites.portraits[aw.charId];
        if (aPort) ctx.drawImage(aPort, pBoxX + 2, pBoxY + 2, pBoxSz - 4, pBoxSz - 4);

        var tx = ax + 60;
        txt(ctx, aw.title, tx, ay + 7, 1, accent, 'left', '#090c18');

        var statStr = String(aw.stat || '');
        var statScale = measure(statStr, 2) <= (colW - 68) ? 2 : 1;
        txt(ctx, statStr, tx, statScale === 2 ? (ay + 22) : (ay + 26), statScale, '#ffffff', 'left', '#090c18');

        var pTag = aw.isHuman ? (' (P' + ((aw.playerIdx || 0) + 1) + ')') : '';
        txt(ctx, (aw.name || '') + pTag, tx, ay + 48, 1, aw.isHuman ? '#ffe84d' : '#c8d8ff', 'left', '#090c18');
        if (aw.sub) {
          txt(ctx, aw.sub, ax + colW - 8, ay + 48, 1, '#8ea6e6', 'right', '#090c18');
        }
      }
    } else {
      // 2-Column Results Standings Table (up to 12 racers = 6 rows x 2 cols)
      var rows = data.rows || [];
      var sColW = 282, rowH = hasTabs ? 32 : 34, sGapX = 12, sGapY = hasTabs ? 3 : 4;
      var tx0 = px + 12, ty0 = hasTabs ? (py + 68) : (py + 52);

      for (var i = 0; i < rows.length && i < 12; i++) {
        var r = rows[i];
        var col = Math.floor(i / 6);
        var row = i % 6;
        var rx = tx0 + col * (sColW + sGapX);
        var ry = ty0 + row * (rowH + sGapY);

        ctx.fillStyle = r.isHuman ? '#2b2a10' : '#131b38';
        ctx.fillRect(rx, ry, sColW, rowH);
        ctx.strokeStyle = r.isHuman ? '#ffd54f' : '#354882';
        ctx.lineWidth = r.isHuman ? 2 : 1;
        ctx.strokeRect(rx + 0.5, ry + 0.5, sColW - 1, rowH - 1);

        var posCol = r.pos === 1 ? '#ffd700' : (r.pos === 2 ? '#e2e8f0' : (r.pos === 3 ? '#e09a52' : '#9bb4f0'));
        txt(ctx, '#' + r.pos, rx + 7, ry + (hasTabs ? 9 : 10), 2, posCol, 'left', '#090c18');

        var port = sprites.portraits[r.charId];
        if (port) ctx.drawImage(port, rx + 46, ry + (hasTabs ? 4 : 5), 24, 24);

        var nm = r.name + (r.isHuman ? (' (P' + ((r.playerIdx || 0) + 1) + ')') : '');
        txt(ctx, nm, rx + 76, ry + (hasTabs ? 5 : 6), 1, r.isHuman ? '#ffe84d' : '#ffffff', 'left', '#090c18');
        var timeStr = r.dnf ? 'DNF' : window.MaxiCart.formatMs(r.timeMs);
        txt(ctx, timeStr + ' \u2022 ' + (r.score || 0) + ' PTS', rx + 76, ry + (hasTabs ? 18 : 19), 1, r.dnf ? '#ff7a8a' : '#9ab2ed', 'left', '#090c18');

        if (data.mode === 'gp') {
          txt(ctx, (app.gpTotals[r.charId] || 0) + ' PTS', rx + sColW - 8, ry + (hasTabs ? 12 : 13), 1, '#8ce99a', 'right', '#090c18');
        }
      }
    }

    // Action buttons at bottom
    var btnY = py + 292, btnH = 32;
    var btns = [];
    if (data.showNext) {
      btns.push({ id: 'res_next', label: data.nextLabel || 'NEXT TRACK', style: 'primary', isDefault: true, fn: function () { actions.resultsNext(); } });
    }
    if (data.showRetry) {
      btns.push({ id: 'res_retry', label: 'RACE AGAIN', style: data.showNext ? 'default' : 'primary', isDefault: !data.showNext, fn: function () { actions.resultsRetry(); } });
    }
    if (hasReel) {
      var reelPrimary = !data.showNext && !data.showRetry;
      btns.push({ id: 'res_reel', label: 'WATCH REEL', style: reelPrimary ? 'primary' : 'default', isDefault: reelPrimary, fn: function () { actions.openHighlights(); } });
    }
    var isOnline = (data.mode === 'net_host' || data.mode === 'net_client');
    btns.push({ id: 'res_menu', label: isOnline ? 'LOBBY' : 'MAIN MENU', style: 'default', isDefault: false, fn: function () { actions.resultsMenu(); } });

    var bgap = btns.length >= 4 ? 10 : 14;
    var bw = btns.length >= 4 ? 136 : (btns.length === 3 ? 166 : 176);
    var totalW = btns.length * bw + (btns.length - 1) * bgap;
    var bx0 = Math.floor(320 - totalW * 0.5);
    for (var b = 0; b < btns.length; b++) {
      this.drawButton(ctx, btns[b].id, bx0 + b * (bw + bgap), btnY, bw, btnH, btns[b].label, btns[b].style, {
        scale: 1,
        isDefault: btns[b].isDefault,
        onClick: btns[b].fn
      });
    }
  };

  // --- SCREEN 6B: FULL-SCREEN 3D MAXI TV HIGHLIGHT REEL ---
  CanvasMenus.prototype.renderHighlights = function (ctx, app, actions) {
    var race = app.race;
    var hr = race && race.highlightReel;
    if (!hr || !hr.clips || hr.clips.length === 0) {
      actions.closeHighlights();
      return;
    }

    var clip = hr.clips[hr.idx] || hr.clips[0];

    // Quick broadcast cut flash between clips
    if (hr.cutFade > 0.02) {
      ctx.fillStyle = 'rgba(8, 12, 26, ' + (hr.cutFade * 0.55).toFixed(2) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    // Top Cinema Broadcast Bar (24px)
    ctx.fillStyle = 'rgba(7, 10, 22, 0.86)';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillStyle = '#354882';
    ctx.fillRect(0, 24, W, 1);

    // Blinking Live Replay Indicator + Clip Counter + Slow-Mo Badge
    var blink = (Math.floor(this.animTime * 2.5) % 2) === 0;
    ctx.fillStyle = blink ? '#ff3b5c' : '#7a1c2d';
    ctx.beginPath();
    ctx.arc(14, 12, 4, 0, Math.PI * 2);
    ctx.fill();

    txt(ctx, 'MAXI TV REPLAY', 24, 8, 1, '#ffffff', 'left', '#000000');
    var clipTag = 'CLIP ' + (hr.idx + 1) + '/' + hr.clips.length;
    txt(ctx, clipTag, 120, 8, 1, '#ffd54f', 'left', '#000000');

    if (hr.slowMoActive) {
      var smPulse = 0.72 + 0.28 * Math.sin(this.animTime * 12);
      ctx.save();
      ctx.globalAlpha = smPulse;
      ctx.fillStyle = '#0e4f66';
      ctx.fillRect(190, 4, 58, 15);
      ctx.strokeStyle = '#38f2ff';
      ctx.lineWidth = 1;
      ctx.strokeRect(190.5, 4.5, 57, 14);
      txt(ctx, 'SLO-MO', 219, 8, 1, '#38f2ff', 'center', '#000000');
      ctx.restore();
    }

    // Top-right Navigation Controls
    this.drawButton(ctx, 'hl_prev', 416, 3, 62, 18, '< PREV', 'default', {
      scale: 1,
      onClick: function () { actions.stepHighlight(-1); }
    });
    this.drawButton(ctx, 'hl_next', 482, 3, 62, 18, 'NEXT >', 'default', {
      scale: 1,
      onClick: function () { actions.stepHighlight(1); }
    });
    this.drawButton(ctx, 'hl_back', 548, 3, 84, 18, 'RESULTS', 'primary', {
      scale: 1, isDefault: true,
      onClick: function () { actions.closeHighlights(); }
    });

    // Bottom Cinema Caption Bar (38px) + Clip Progress Strip
    var barY = H - 38;
    ctx.fillStyle = 'rgba(7, 10, 22, 0.86)';
    ctx.fillRect(0, barY, W, 38);
    ctx.fillStyle = '#253463';
    ctx.fillRect(0, barY, W, 2);

    var prog = Math.max(0, Math.min(1, (hr.playT - clip.t0) / Math.max(0.01, clip.t1 - clip.t0)));
    ctx.fillStyle = hr.slowMoActive ? '#38f2ff' : '#ffd54f';
    ctx.fillRect(0, barY, Math.floor(W * prog), 2);

    txt(ctx, clip.title || 'HIGHLIGHT!', 320, barY + 6, 2, '#ffd54f', 'center', '#090c18');
    if (clip.sub) {
      txt(ctx, clip.sub, 320, barY + 25, 1, '#c8d8ff', 'center', '#090c18');
    }
  };

  // --- SCREEN 7: GRAND PRIX TROPHY PODIUM ---
  CanvasMenus.prototype.renderPodium = function (ctx, app, actions, dt) {
    this.drawBackdrop(ctx, 0.76);
    var px = 34, py = 12, pw = 572, ph = 336;
    this.drawPanel(ctx, px, py, pw, ph, '#ffd54f');

    var ps = this.podiumState;
    if (!ps) return;
    ps.t += dt || 0.016;

    txt(ctx, ps.title, 320, py + 10, 2, '#ffd54f', 'center', '#090c18');

    // Animated Podium Stage (460x192 directly on #race-canvas!)
    var sx = 90, sy = py + 38, sw = 460, sh = 192;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    ctx.fillStyle = '#141c3b';
    ctx.fillRect(sx, sy, sw, sh);

    // Golden spotlight cone
    ctx.fillStyle = 'rgba(255, 215, 0, 0.11)';
    ctx.beginPath();
    ctx.moveTo(sx + 230, sy);
    ctx.lineTo(sx + 135, sy + sh);
    ctx.lineTo(sx + 325, sy + sh);
    ctx.closePath();
    ctx.fill();

    var sprites = window.MaxiCart.Sprites;
    var blocks = [
      { idx: 1, x: 86, y: 120, w: 92, h: 72, col: '#b8c4d8', label: '2ND' },
      { idx: 0, x: 184, y: 94, w: 92, h: 98, col: '#f5c518', label: '1ST' },
      { idx: 2, x: 282, y: 136, w: 92, h: 56, col: '#cd7f32', label: '3RD' }
    ];

    for (var bi = 0; bi < blocks.length; bi++) {
      var b = blocks[bi];
      var bx = sx + b.x, by = sy + b.y;
      ctx.fillStyle = b.col;
      ctx.fillRect(bx, by, b.w, b.h);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(bx, by + b.h - 10, b.w, 10);
      txt(ctx, b.label, bx + b.w * 0.5, by + 10, 2, '#111116', 'center');

      var pet = ps.top3[b.idx];
      if (pet) {
        var jump = Math.abs(Math.sin(ps.t * 4.5 + b.idx)) * (b.idx === 0 ? 10 : 6);
        var sp = sprites.karts[pet.id][4][Math.floor(ps.t * 6) % 4];
        var jSh = Math.max(0.55, 1.0 - jump * 0.03);
        ctx.fillStyle = 'rgba(0,0,0,0.36)';
        ctx.beginPath();
        ctx.ellipse(Math.floor(bx + 46), Math.floor(by - 2), 24 * jSh, 5 * jSh, 0, 0, Math.PI * 2);
        ctx.fill();
        if (sp) ctx.drawImage(sp, Math.floor(bx + 13), Math.floor(by - 62 - jump), 66, 66);
        txt(ctx, pet.name, bx + b.w * 0.5, by + 32, 1, '#ffffff', 'center', '#111116');
      }
    }

    // Falling pixel confetti
    for (var ci = 0; ci < ps.confetti.length; ci++) {
      var cf = ps.confetti[ci];
      cf.y += cf.vy * (dt || 0.016);
      if (cf.y > sh) cf.y = -4;
      ctx.fillStyle = cf.col;
      ctx.fillRect(Math.floor(sx + cf.x + Math.sin(ps.t * 3 + cf.y * 0.04) * 5), Math.floor(sy + cf.y), 4, 4);
    }
    ctx.restore();

    ctx.strokeStyle = '#5c78c2';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, sh);

    txt(ctx, ps.line1, 320, py + 242, 1, '#e6eeff', 'center', '#090c18');
    txt(ctx, ps.line2, 320, py + 258, 1, ps.medal ? '#ffd54f' : '#a8c4ff', 'center', '#090c18');

    this.drawButton(ctx, 'podium_menu', 220, py + 286, 200, 34, 'RETURN TO TITLE', 'primary', {
      scale: 1, isDefault: true,
      onClick: function () { actions.action('podium-menu'); }
    });
  };

  // --- SCREEN 8: SETTINGS MODAL ---
  CanvasMenus.prototype.renderSettings = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.72);
    var px = 94, py = 4, pw = 452, ph = 352;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    this.drawButton(ctx, 'set_done', px + 14, py + 6, 62, 22, 'DONE', 'default', {
      onClick: function () { actions.action('close-settings'); }
    });
    txt(ctx, 'SETTINGS', 320, py + 9, 2, '#ffd54f', 'center', '#090c18');
    if (actions.canFullscreen && actions.canFullscreen()) {
      var sFsOn = !!(actions.isFullscreen && actions.isFullscreen());
      this.drawButton(ctx, 'set_fullscreen', px + pw - 102, py + 6, 88, 22, sFsOn ? 'EXIT FULL' : 'FULLSCREEN', sFsOn ? 'primary' : 'default', {
        onClick: function () { actions.toggleFullscreen(); }
      });
    }

    var s = window.MaxiCart.Storage.getSettings();
    var canPhosphor = app.canUsePhosphor !== false;
    var rawCrtMode = s.crtMode || (s.crt ? 'phosphor' : 'off');
    var crtMode = (rawCrtMode === 'phosphor' && !canPhosphor) ? 'off' : rawCrtMode;
    var soundMode = s.soundMode === 'retro' ? 'retro' : 'hifi';
    var signalRelay = s.signalRelay === 'backup' ? 'backup' : 'gcp';
    var diff = s.aiDifficulty || 'normal';
    var rx = px + 14, rw = pw - 28, rh = 23, gap = 3, ry0 = py + 34;

    function rowBg(idx, label) {
      var y = ry0 + idx * (rh + gap);
      ctx.fillStyle = '#141c38';
      ctx.fillRect(rx, y, rw, rh);
      ctx.strokeStyle = '#304173';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, y + 0.5, rw - 1, rh - 1);
      txt(ctx, label, rx + 10, y + 8, 1, '#e8efff', 'left', '#090c18');
      return y;
    }

    // 1. Music Volume Slider
    var y0 = rowBg(0, 'MUSIC VOLUME');
    this.drawSlider(ctx, 'set_music', rx + rw - 186, y0 + 4, 144, 15, s.musicVol, function (val) {
      actions.setMusicVol(val);
    });
    txt(ctx, Math.round(s.musicVol * 100) + '%', rx + rw - 10, y0 + 8, 1, '#ffd54f', 'right', '#090c18');

    // 2. SFX Volume Slider
    var y1 = rowBg(1, 'SFX VOLUME');
    this.drawSlider(ctx, 'set_sfx', rx + rw - 186, y1 + 4, 144, 15, s.sfxVol, function (val) {
      actions.setSfxVol(val);
    });
    txt(ctx, Math.round(s.sfxVol * 100) + '%', rx + rw - 10, y1 + 8, 1, '#ffd54f', 'right', '#090c18');

    // 3. Sound Style (HI-FI Synth + EV Growl vs Classic RETRO Chiptune)
    var y2 = rowBg(2, 'SOUND ENGINE');
    this.drawButton(ctx, 'set_snd_hifi', rx + rw - 194, y2 + 2, 94, 19, 'HI-FI', 'tab', {
      active: soundMode === 'hifi',
      onClick: function () { actions.setSoundMode('hifi'); }
    });
    this.drawButton(ctx, 'set_snd_retro', rx + rw - 96, y2 + 2, 88, 19, 'RETRO', 'tab', {
      active: soundMode === 'retro',
      onClick: function () { actions.setSoundMode('retro'); }
    });

    // 4. CRT Phosphor Display (OFF / SCAN / PHOSPHOR — Phosphor requires >1X resolution)
    var y3 = rowBg(3, 'CRT PHOSPHOR DISPLAY');
    var crtOpts = [['off', 'OFF', 50], ['scanlines', 'SCAN', 56], ['phosphor', canPhosphor ? 'PHOSPHOR' : '>1X ONLY', 76]];
    var cx = rx + rw - 194;
    for (var ci = 0; ci < crtOpts.length; ci++) {
      (function (self, opt, bx) {
        var isDis = (opt[0] === 'phosphor' && !canPhosphor);
        self.drawButton(ctx, 'set_crt_' + opt[0], bx, y3 + 2, opt[2], 19, opt[1], 'tab', {
          active: !isDis && crtMode === opt[0],
          disabled: isDis,
          isDefault: !isDis && opt[0] === crtMode,
          onClick: function () { actions.setCrtMode(opt[0]); }
        });
      })(this, crtOpts[ci], cx);
      cx += crtOpts[ci][2] + 4;
    }

    // 5. Pixel Snap (Integer 1:1 Hardware Pixel Ratio)
    var y4 = rowBg(4, 'PIXEL SNAP (INTEGER)');
    var snapOn = !!s.pixelSnap;
    var snapLbl = snapOn ? (app.pixelSnapScale >= 1 ? ('ON (' + app.pixelSnapScale + 'X)') : 'ON (FIT)') : 'OFF';
    this.drawButton(ctx, 'set_snap', rx + rw - 98, y4 + 2, 90, 19, snapLbl, snapOn ? 'primary' : 'default', {
      onClick: function () { actions.setPixelSnap(!snapOn); }
    });

    // 6. Online Signal Relay (GCP Primary vs Backup NeonFlume)
    var y5 = rowBg(5, 'ONLINE SIGNAL RELAY');
    this.drawButton(ctx, 'set_relay_gcp', rx + rw - 194, y5 + 2, 94, 19, 'GCP', 'tab', {
      active: signalRelay === 'gcp',
      onClick: function () { actions.setSignalRelay('gcp'); }
    });
    this.drawButton(ctx, 'set_relay_backup', rx + rw - 96, y5 + 2, 88, 19, 'BACKUP', 'tab', {
      active: signalRelay === 'backup',
      onClick: function () { actions.setSignalRelay('backup'); }
    });

    // 7. Show Minimap Toggle
    var y6 = rowBg(6, 'SHOW MINIMAP');
    var mmOn = s.minimap !== false;
    this.drawButton(ctx, 'set_minimap', rx + rw - 88, y6 + 2, 80, 19, mmOn ? 'ON' : 'OFF', mmOn ? 'primary' : 'default', {
      onClick: function () { actions.setMinimap(!mmOn); }
    });

    // 8. Debug Overlay (F3) Toggle
    var y7 = rowBg(7, 'DEBUG VISUALS (F3)');
    var dbgOn = !!s.debugVisuals;
    this.drawButton(ctx, 'set_debug', rx + rw - 88, y7 + 2, 80, 19, dbgOn ? 'ON' : 'OFF', dbgOn ? 'primary' : 'default', {
      onClick: function () { actions.setDebugVisuals(!dbgOn); }
    });

    // 9. Touch Controls (Phone) Toggle
    var y8 = rowBg(8, 'TOUCH CONTROLS (PHONE)');
    var tcOn = !!s.touchControls;
    this.drawButton(ctx, 'set_touch', rx + rw - 88, y8 + 2, 80, 19, tcOn ? 'ON' : 'OFF', tcOn ? 'primary' : 'default', {
      onClick: function () { actions.setTouchControls(!tcOn); }
    });

    // 10. AI Difficulty
    var y9 = rowBg(9, 'AI DIFFICULTY');
    var diffOpts = ['easy', 'normal', 'hard'];
    for (var di = 0; di < diffOpts.length; di++) {
      (function (self, dv, idx) {
        self.drawButton(ctx, 'set_diff_' + dv, rx + rw - 194 + idx * 64, y9 + 2, 60, 19, dv.toUpperCase(), 'tab', {
          active: diff === dv,
          onClick: function () { actions.setDifficulty(dv); }
        });
      })(this, diffOpts[di], di);
    }

    // 11. Race Rules
    var y10 = rowBg(10, 'RACE RULES (LAPS, RACERS, ITEMS)');
    this.drawButton(ctx, 'set_rules', rx + rw - 110, y10 + 2, 102, 19, 'CUSTOMIZE', 'accent', {
      onClick: function () { actions.action('open-rules'); }
    });

    // 12. Saved Trophies & Times
    var y11 = rowBg(11, 'SAVED TROPHIES & TIMES');
    var rstLabel = this.resetFlashTimer > 0 ? 'CLEARED!' : 'RESET DATA';
    this.drawButton(ctx, 'set_reset', rx + rw - 110, y11 + 2, 102, 19, rstLabel, 'danger', {
      onClick: function () { actions.resetSave(); }
    });
  };

  CanvasMenus.prototype.drawSlider = function (ctx, id, x, y, w, h, value, onChange) {
    var v = Math.max(0, Math.min(1, value));
    var focused = this.focusId === id;
    var hovered = this.hoverId === id || this.draggingId === id;

    // Track
    var ty = y + Math.floor(h * 0.5) - 3;
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(x, ty, w, 6);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(x + 1, ty + 1, Math.round((w - 2) * v), 4);
    ctx.strokeStyle = hovered ? '#a8c4ff' : '#4a609e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, ty + 0.5, w - 1, 5);

    // Thumb
    var thumbX = Math.round(x + (w - 10) * v);
    ctx.fillStyle = hovered || focused ? '#fff3a8' : '#ffd54f';
    ctx.fillRect(thumbX, y + 2, 10, h - 4);
    ctx.strokeStyle = '#7a4b00';
    ctx.strokeRect(thumbX + 0.5, y + 2.5, 9, h - 5);

    this.drawFocusOutline(ctx, x - 2, y, w + 4, h, focused);

    var applyPos = function (mx) {
      var frac = Math.max(0, Math.min(1, (mx - x) / w));
      onChange(Math.round(frac * 20) / 20);
    };
    this.addHit(id, x - 4, y - 2, w + 8, h + 4, {
      type: 'slider',
      onClick: function (mx) { applyPos(mx); },
      onDrag: function (mx) { applyPos(mx); },
      onLeft: function () { onChange(Math.max(0, Math.round((v - 0.1) * 10) / 10)); },
      onRight: function () { onChange(Math.min(1, Math.round((v + 0.1) * 10) / 10)); }
    });
  };

  // --- SCREEN 9: RACE RULES CUSTOMIZATION MODAL ---
  CanvasMenus.prototype.renderRules = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.72);
    var px = 14, py = 10, pw = 612, ph = 340;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    this.drawButton(ctx, 'rules_done', px + 12, py + 10, 62, 22, 'DONE', 'default', {
      isDefault: true,
      onClick: function () { actions.action('close-rules'); }
    });
    txt(ctx, 'RACE RULES', 320, py + 13, 2, '#ffd54f', 'center', '#090c18');
    this.drawButton(ctx, 'rules_defaults', px + pw - 96, py + 10, 84, 22, 'DEFAULTS', 'danger', {
      onClick: function () { actions.resetRules(); }
    });

    var s = window.MaxiCart.Storage.getSettings();
    var maxChars = window.MaxiCart.Characters.length;
    var laps = Math.max(1, Math.min(9, parseInt(s.laps, 10) || 3));
    var racers = Math.max(2, Math.min(maxChars, parseInt(s.racerCount, 10) || maxChars));
    var dropItem = s.dropItemOnHit !== false;
    var finLimit = (s.finishTimeLimit === undefined || s.finishTimeLimit === null) ? 30 : Math.max(0, parseInt(s.finishTimeLimit, 10) || 0);
    var disabled = Array.isArray(s.disabledItems) ? s.disabledItems : [];
    var meta = window.MaxiCart.ITEM_META || [];
    var enabledCount = meta.filter(function (it) { return disabled.indexOf(it.id) === -1; }).length;

    // Top 4 Rule Controls Row (Laps, Racers, Drop Item on Hit, Finish Time Limit)
    var topY = py + 42, boxH = 34;
    // Box 1: Laps
    ctx.fillStyle = '#141c38';
    ctx.fillRect(px + 12, topY, 126, boxH);
    ctx.strokeStyle = '#304173';
    ctx.strokeRect(px + 12.5, topY + 0.5, 125, boxH - 1);
    txt(ctx, 'LAPS', px + 19, topY + 13, 1, '#e8efff', 'left', '#090c18');
    this.drawButton(ctx, 'rules_laps_dec', px + 54, topY + 6, 22, 22, '-', 'default', {
      onClick: function () { actions.setLaps(laps - 1); }
    });
    txt(ctx, String(laps), px + 92, topY + 10, 2, '#ffd54f', 'center', '#090c18');
    this.drawButton(ctx, 'rules_laps_inc', px + 109, topY + 6, 22, 22, '+', 'default', {
      onClick: function () { actions.setLaps(laps + 1); }
    });

    // Box 2: Total Racers
    ctx.fillStyle = '#141c38';
    ctx.fillRect(px + 144, topY, 140, boxH);
    ctx.strokeStyle = '#304173';
    ctx.strokeRect(px + 144.5, topY + 0.5, 139, boxH - 1);
    txt(ctx, 'RACERS', px + 150, topY + 13, 1, '#e8efff', 'left', '#090c18');
    this.drawButton(ctx, 'rules_rac_dec', px + 196, topY + 6, 22, 22, '-', 'default', {
      onClick: function () { actions.setRacers(racers - 1); }
    });
    txt(ctx, String(racers), px + 237, topY + 10, 2, '#ffd54f', 'center', '#090c18');
    this.drawButton(ctx, 'rules_rac_inc', px + 256, topY + 6, 22, 22, '+', 'default', {
      onClick: function () { actions.setRacers(racers + 1); }
    });

    // Box 3: Lose Held Item When Hit
    ctx.fillStyle = '#141c38';
    ctx.fillRect(px + 290, topY, 146, boxH);
    ctx.strokeStyle = '#304173';
    ctx.strokeRect(px + 290.5, topY + 0.5, 145, boxH - 1);
    txt(ctx, 'DROP ITEM', px + 298, topY + 13, 1, '#e8efff', 'left', '#090c18');
    this.drawButton(ctx, 'rules_drop', px + 388, topY + 6, 42, 22, dropItem ? 'ON' : 'OFF', dropItem ? 'primary' : 'default', {
      onClick: function () { actions.setDropItem(!dropItem); }
    });

    // Box 4: Majority Finish Time Limit (default 30s)
    ctx.fillStyle = '#141c38';
    ctx.fillRect(px + 442, topY, 158, boxH);
    ctx.strokeStyle = '#304173';
    ctx.strokeRect(px + 442.5, topY + 0.5, 157, boxH - 1);
    txt(ctx, 'FINISH LIMIT', px + 449, topY + 13, 1, '#e8efff', 'left', '#090c18');
    var limLbl = finLimit > 0 ? (finLimit + 'S') : 'OFF';
    this.drawButton(ctx, 'rules_limit', px + 548, topY + 6, 46, 22, limLbl, finLimit > 0 ? 'primary' : 'default', {
      onClick: function () { actions.cycleFinishLimit(); }
    });

    // Allowed Items Box (6x2 Grid)
    var ibX = px + 12, ibY = py + 84, ibW = pw - 24, ibH = 244;
    ctx.fillStyle = '#101833';
    ctx.fillRect(ibX, ibY, ibW, ibH);
    ctx.strokeStyle = '#3b4f8c';
    ctx.lineWidth = 2;
    ctx.strokeRect(ibX + 1, ibY + 1, ibW - 2, ibH - 2);

    txt(ctx, 'ALLOWED ITEMS (' + enabledCount + '/' + meta.length + ')', ibX + 12, ibY + 13, 1, '#a8c4ff', 'left', '#090c18');
    this.drawButton(ctx, 'rules_all_on', ibX + ibW - 166, ibY + 6, 74, 22, 'ALL ON', 'tab', {
      active: enabledCount === meta.length,
      onClick: function () { actions.setAllItems(true); }
    });
    this.drawButton(ctx, 'rules_all_off', ibX + ibW - 86, ibY + 6, 76, 22, 'NO ITEMS', 'tab', {
      active: enabledCount === 0,
      onClick: function () { actions.setAllItems(false); }
    });

    var sprites = window.MaxiCart.Sprites;
    var cw = 90, ch = 96, cgap = 6, gx0 = ibX + 10, gy0 = ibY + 36;
    for (var i = 0; i < meta.length; i++) {
      (function (self, it, idx) {
        var col = idx % 6;
        var row = Math.floor(idx / 6);
        var cx = gx0 + col * (cw + cgap);
        var cy = gy0 + row * (ch + cgap);
        var id = 'item_tog_' + it.id;
        var isOff = disabled.indexOf(it.id) !== -1;
        var hovered = self.hoverId === id;
        var focused = self.focusId === id;

        ctx.fillStyle = isOff ? '#13182b' : (hovered ? '#293e7a' : '#1e2d59');
        ctx.fillRect(cx, cy, cw, ch);
        ctx.strokeStyle = hovered ? '#ffd54f' : (isOff ? '#363e5c' : '#60a5fa');
        ctx.lineWidth = isOff ? 1 : 2;
        ctx.strokeRect(cx + 0.5, cy + 0.5, cw - 1, ch - 1);

        if (isOff) ctx.globalAlpha = 0.42;
        if (sprites.items[it.id]) {
          ctx.drawImage(sprites.items[it.id], cx + Math.floor((cw - 32) * 0.5), cy + 8, 32, 32);
        }
        drawWrapped(ctx, it.name, cx + cw * 0.5, cy + 45, cw - 8, 1, 10, '#ffffff', 'center', '#090c18', 2);
        ctx.globalAlpha = 1;

        // ON / OFF pill
        ctx.fillStyle = isOff ? '#5c1922' : '#1e7a44';
        ctx.fillRect(cx + 22, cy + 74, cw - 44, 14);
        txt(ctx, isOff ? 'OFF' : 'ON', cx + cw * 0.5, cy + 77, 1, isOff ? '#ffb3ba' : '#b7ffcf', 'center');

        self.drawFocusOutline(ctx, cx, cy, cw, ch, focused);
        self.addHit(id, cx, cy, cw, ch, {
          onClick: function () { actions.toggleItem(it.id); }
        });
      })(this, meta[i], i);
    }
  };

  // --- SCREEN 10: CONTROLS & ITEMS GUIDE MODAL ---
  CanvasMenus.prototype.renderControls = function (ctx, app, actions) {
    this.drawBackdrop(ctx, 0.74);
    var px = 12, py = 10, pw = 616, ph = 340;
    this.drawPanel(ctx, px, py, pw, ph, '#5c78c2');

    this.drawButton(ctx, 'ctrl_close', px + 10, py + 10, 64, 22, 'CLOSE', 'default', {
      isDefault: true,
      onClick: function () { actions.action('close-controls'); }
    });
    txt(ctx, 'CONTROLS & ITEMS', 260, py + 13, 2, '#ffd54f', 'center', '#090c18');

    var self = this;
    this.drawButton(ctx, 'ctrl_tab_controls', px + pw - 208, py + 10, 94, 22, 'CONTROLS', 'tab', {
      active: this.controlsTab === 'controls',
      onClick: function () { self.controlsTab = 'controls'; window.MaxiCart.Audio.sfxClick(); }
    });
    this.drawButton(ctx, 'ctrl_tab_items', px + pw - 108, py + 10, 98, 22, 'ITEMS GUIDE', 'tab', {
      active: this.controlsTab === 'items',
      onClick: function () { self.controlsTab = 'items'; window.MaxiCart.Audio.sfxClick(); }
    });

    if (this.controlsTab === 'controls') {
      // Left box: 1P Keyboard & Phone Touch
      var lx = px + 12, by = py + 44, bw = 290, bh = 282;
      ctx.fillStyle = '#121a36';
      ctx.fillRect(lx, by, bw, bh);
      ctx.strokeStyle = '#3a4f8a';
      ctx.strokeRect(lx + 0.5, by + 0.5, bw - 1, bh - 1);

      txt(ctx, '1-PLAYER (KEYBOARD / PHONE)', lx + 10, by + 10, 1, '#ffd54f', 'left', '#090c18');
      var p1Lines = [
        ['DRIVE & STEER:', 'ARROWS OR WASD. ON PHONE USE THE BOTTOM-LEFT JOYSTICK (UP=GAS, DOWN=BRAKE, L/R=STEER).'],
        ['HOP & DRIFT:', 'SPACE, SHIFT, OR DRIFT BUTTON. RELEASE ON CYAN / ORANGE / PURPLE SPARKS FOR BOOST!'],
        ['ROCKET START:', 'HOLD GAS NEAR COUNTDOWN 2 TO HIT THE GREEN ROCKET ZONE FOR A LAUNCH BOOST!'],
        ['USE ITEM:', 'X, E, ENTER, USE BUTTON, OR TAP THE TOP ITEM BOX. BACK+USE FIRES TENNIS REARWARD!'],
        ['HONK / REAR / PAUSE:', 'TAP YOUR KART OR H/C TO HONK. V OR BACK TO LOOK BEHIND. ESC OR P TO PAUSE.']
      ];
      var cy1 = by + 28;
      for (var i = 0; i < p1Lines.length; i++) {
        txt(ctx, p1Lines[i][0], lx + 10, cy1, 1, '#8ce99a', 'left', '#090c18');
        cy1 += 12;
        var ln = drawWrapped(ctx, p1Lines[i][1], lx + 10, cy1, bw - 20, 1, 10, '#d8e4ff', 'left', '#090c18', 4);
        cy1 += ln * 10 + 9;
      }

      // Right box: 2P Split-Screen & Gamepads
      var rx = lx + bw + 12;
      ctx.fillStyle = '#121a36';
      ctx.fillRect(rx, by, bw, bh);
      ctx.strokeStyle = '#3a4f8a';
      ctx.strokeRect(rx + 0.5, by + 0.5, bw - 1, bh - 1);

      txt(ctx, '2-PLAYER & GAMEPADS', rx + 10, by + 10, 1, '#ffd54f', 'left', '#090c18');
      var p2Lines = [
        ['P1 (TOP SCREEN):', 'W/A/S/D DRIVE, L-SHIFT/SPACE DRIFT, E/F ITEM, Q HORN, R REARVIEW.'],
        ['P2 (BOTTOM SCREEN):', 'ARROWS DRIVE, R-SHIFT OR / DRIFT, ENTER OR . ITEM, \' HORN, \\ REARVIEW.'],
        ['GAMEPAD RACING:', 'STICK/D-PAD STEER, A/RT GAS, B/LT BRAKE, RB DRIFT, X/LB ITEM, Y REVERSE VIEW, L3/R3 HORN.'],
        ['REAR TENNIS SHOT:', 'HOLD D-PAD DOWN + ITEM (OR BRAKE/REAR + ITEM) TO THROW TENNIS BALL BACKWARDS!'],
        ['MENU NAVIGATION:', 'ARROWS, WASD, GAMEPAD STICK/D-PAD + ENTER/A CONFIRM, ESC/B BACK, OR MOUSE/TOUCH.']
      ];
      var cy2 = by + 28;
      for (var j = 0; j < p2Lines.length; j++) {
        txt(ctx, p2Lines[j][0], rx + 10, cy2, 1, '#56c2ff', 'left', '#090c18');
        cy2 += 12;
        var ln2 = drawWrapped(ctx, p2Lines[j][1], rx + 10, cy2, bw - 20, 1, 10, '#d8e4ff', 'left', '#090c18', 4);
        cy2 += ln2 * 10 + 9;
      }
    } else {
      // ITEMS GUIDE TAB
      // Top Dog Biscuits & Score Banner
      var bx = px + 12, by2 = py + 42, bw2 = pw - 24;
      ctx.fillStyle = '#162144';
      ctx.fillRect(bx, by2, bw2, 34);
      ctx.strokeStyle = '#ffd54f';
      ctx.strokeRect(bx + 0.5, by2 + 0.5, bw2 - 1, 33);
      txt(ctx, 'DOG BISCUITS: COLLECT UP TO 10 FOR TOP SPEED (+50 PTS EACH; HITS DROP UP TO 3).', bx + 8, by2 + 6, 1, '#ffd54f', 'left', '#090c18');
      txt(ctx, 'RACE SCORE: CLIMBS FASTER IN TOP PLACES & STREAKS, PLUS DRIFTS & RIVAL KOS (+300)!', bx + 8, by2 + 19, 1, '#c8d8ff', 'left', '#090c18');

      // 2-Column 12-Item Sprite Guide
      var sprites = window.MaxiCart.Sprites;
      var colW = 290, rowH = 38, gy = by2 + 42;
      for (var k = 0; k < ITEMS_GUIDE.length; k++) {
        var it = ITEMS_GUIDE[k];
        var col = Math.floor(k / 6);
        var row = k % 6;
        var ix = bx + col * (colW + 12);
        var iy = gy + row * (rowH + 4);

        ctx.fillStyle = '#121a36';
        ctx.fillRect(ix, iy, colW, rowH);
        ctx.strokeStyle = '#354882';
        ctx.strokeRect(ix + 0.5, iy + 0.5, colW - 1, rowH - 1);

        if (sprites.items[it.id]) {
          ctx.drawImage(sprites.items[it.id], ix + 5, iy + 6, 26, 26);
        }
        txt(ctx, it.name, ix + 36, iy + 6, 1, '#ffd54f', 'left', '#090c18');
        drawWrapped(ctx, it.desc, ix + 36, iy + 18, colW - 42, 1, 9, '#d6e2ff', 'left', '#090c18', 2);
      }
    }
  };

  // --- MASTER DISPATCHER ---
  CanvasMenus.prototype.render = function (ctx, app, actions, dt) {
    this.beginFrame(dt);
    ctx.imageSmoothingEnabled = false;

    if (app.screen === 'race') {
      this.renderRaceHUDControls(ctx, app, actions);
    } else if (app.screen === 'title') {
      this.renderTitle(ctx, app, actions, dt);
    } else if (app.screen === 'mp') {
      this.renderMultiplayer(ctx, app, actions);
    } else if (app.screen === 'mp_lobby') {
      this.renderMultiplayerLobby(ctx, app, actions);
    } else if (app.screen === 'cc') {
      this.renderCC(ctx, app, actions);
    } else if (app.screen === 'chars') {
      this.renderChars(ctx, app, actions);
    } else if (app.screen === 'tracks') {
      this.renderTracks(ctx, app, actions);
    } else if (app.screen === 'pause') {
      this.renderPause(ctx, app, actions);
    } else if (app.screen === 'results') {
      this.renderResults(ctx, app, actions);
    } else if (app.screen === 'highlights') {
      this.renderHighlights(ctx, app, actions);
    } else if (app.screen === 'podium') {
      this.renderPodium(ctx, app, actions, dt);
    } else if (app.screen === 'settings') {
      this.renderSettings(ctx, app, actions);
    } else if (app.screen === 'rules') {
      this.renderRules(ctx, app, actions);
    } else if (app.screen === 'controls') {
      this.renderControls(ctx, app, actions);
    }

    this.ensureValidFocus();
  };

  window.MaxiCart.CanvasMenus = CanvasMenus;
})();

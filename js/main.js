/* Maxi Cart 2 — Main UI Controller: Side-Profile Driving Parade, Keyboard/Gamepad Nav, Phone Touch & Podium */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var app = {
    screen: 'title',
    prevScreen: 'title',
    mode: 'gp',
    cc: 100,
    p1Char: 'maxi',
    p2Char: 'tito',
    charPickStage: 1,
    selectedCup: 'puppy',
    selectedTrack: 'bark_park',

    gpTrackIdx: 0,
    gpTotals: {},

    race: null,
    renderer: null,
    demoTrack: null,
    demoS: 0,
    demoTime: 0,
    podiumAnimId: null,

    // Side-profile Title Parade racers!
    paradeRacers: [],
    // Unified Keyboard / Gamepad focus index on active screen
    focusIdx: 0,
    padPrev: { up: false, down: false, left: false, right: false, a: false, b: false, start: false }
  };

  function $(id) { return document.getElementById(id); }

  // --- FOCUSABLE MENU NAVIGATION (KEYBOARD + GAMEPAD) ---
  function getFocusables() {
    if (app.screen === 'race') return [];
    var screenEl = $('screen-' + app.screen);
    if (!screenEl) return [];
    var nodes = screenEl.querySelectorAll('button:not(.hidden), input:not(.hidden)');
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.offsetParent === null) continue;
      if (el.closest('.hidden')) continue;
      list.push(el);
    }
    return list;
  }

  function applyFocusHighlight() {
    var prev = document.querySelectorAll('.nav-focus');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('nav-focus');
    var list = getFocusables();
    if (list.length === 0) return;
    if (app.focusIdx < 0) app.focusIdx = list.length - 1;
    if (app.focusIdx >= list.length) app.focusIdx = 0;
    var active = list[app.focusIdx];
    active.classList.add('nav-focus');
    if (active.scrollIntoView) {
      try { active.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
  }

  function moveFocus(dx, dy) {
    var list = getFocusables();
    if (list.length === 0) return;

    // If focused on a range slider, Left/Right adjusts value cleanly!
    var cur = list[app.focusIdx];
    if (cur && cur.tagName === 'INPUT' && cur.type === 'range' && dx !== 0 && dy === 0) {
      cur.value = Math.max(0, Math.min(100, Number(cur.value) + dx * 10));
      cur.dispatchEvent(new Event('input', { bubbles: true }));
      window.MaxiCart.Audio.sfxClick();
      return;
    }

    // Spatial 2D nearest-element jump (works seamlessly on Character Grid, CC cards, Track Grid & vertical menus!)
    if (cur) {
      var r0 = cur.getBoundingClientRect();
      var cx0 = r0.left + r0.width * 0.5;
      var cy0 = r0.top + r0.height * 0.5;
      var bestIdx = -1;
      var bestScore = Infinity;

      for (var i = 0; i < list.length; i++) {
        if (i === app.focusIdx) continue;
        var r = list[i].getBoundingClientRect();
        var cx = r.left + r.width * 0.5;
        var cy = r.top + r.height * 0.5;
        var vx = cx - cx0;
        var vy = cy - cy0;

        var primary = vx * dx + vy * dy;
        if (primary <= 8) continue; // must be in intended direction
        var perp = Math.abs(vx * dy - vy * dx);
        var score = primary + perp * 2.2;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx !== -1) {
        app.focusIdx = bestIdx;
        window.MaxiCart.Audio.sfxClick();
        applyFocusHighlight();
        // On Character Select, hovering a pet card via keyboard/gamepad previews it immediately!
        if (app.screen === 'chars' && list[bestIdx].classList.contains('char-card')) {
          list[bestIdx].click();
        }
        return;
      }
    }

    // Wrap fallback
    var step = (dy !== 0 ? dy : dx);
    app.focusIdx = (app.focusIdx + step + list.length) % list.length;
    window.MaxiCart.Audio.sfxClick();
    applyFocusHighlight();
  }

  function activateFocused() {
    var list = getFocusables();
    if (list.length === 0) return;
    var cur = list[app.focusIdx];
    if (!cur) return;
    window.MaxiCart.Audio.unlock();
    if (cur.tagName === 'INPUT' && cur.type === 'checkbox') {
      cur.checked = !cur.checked;
      cur.dispatchEvent(new Event('change', { bubbles: true }));
      window.MaxiCart.Audio.sfxClick();
    } else if (app.screen === 'chars' && cur.classList.contains('char-card')) {
      // Pressing Enter/A on a selected character card advances straight to Confirm!
      cur.click();
      $('btn-char-confirm').click();
    } else if (app.screen === 'tracks' && cur.classList.contains('track-btn')) {
      cur.click();
      $('btn-race-start').click();
    } else {
      cur.click();
    }
  }

  function triggerBackAction() {
    if (app.screen === 'race' || app.screen === 'pause') {
      togglePause();
      return;
    }
    var backBtn = document.querySelector('#screen-' + app.screen + ' [data-action="back"], #screen-' + app.screen + ' [data-action="close-settings"], #screen-' + app.screen + ' [data-action="close-controls"], #screen-' + app.screen + ' [data-action="close-rules"]');
    if (backBtn) backBtn.click();
  }

  function updateTouchControlsVisibility() {
    var s = window.MaxiCart.Storage.getSettings();
    var show = (app.screen === 'race') && !!s.touchControls && app.mode !== '2p';
    $('touch-controls').classList.toggle('hidden', !show);
    if (!show) {
      var ts = window.MaxiCart.TouchState;
      Object.keys(ts).forEach(function (k) { ts[k] = false; });
    }
  }

  function showScreen(name) {
    app.screen = name;
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    if (name !== 'race') {
      var el = $('screen-' + name);
      if (el) el.classList.add('active');
    }
    var inRace = (name === 'race');
    window.MaxiCart.inRace = inRace;
    $('race-overlay-controls').classList.toggle('hidden', !inRace);
    updateTouchControlsVisibility();

    // Pick smart initial focus button for keyboard/gamepad nav
    app.focusIdx = 0;
    var list = getFocusables();
    for (var f = 0; f < list.length; f++) {
      if (list[f].classList.contains('primary') || list[f].classList.contains('recommended') || list[f].classList.contains('selected-p1')) {
        app.focusIdx = f;
        break;
      }
    }
    applyFocusHighlight();
  }

  function applySettingsToUI() {
    var s = window.MaxiCart.Storage.getSettings();
    window.MaxiCart.Audio.setSettings(s);
    $('crt-overlay').classList.toggle('hidden', !s.crt);
    $('set-music').value = Math.round(s.musicVol * 100);
    $('set-sfx').value = Math.round(s.sfxVol * 100);
    $('set-crt').checked = !!s.crt;
    $('set-minimap').checked = s.minimap !== false;
    $('set-touch').checked = !!s.touchControls;
    var diff = s.aiDifficulty || 'normal';
    var diffBtns = document.querySelectorAll('[data-ai-diff]');
    for (var db = 0; db < diffBtns.length; db++) {
      diffBtns[db].classList.toggle('active', diffBtns[db].getAttribute('data-ai-diff') === diff);
    }
    $('btn-mute-quick').textContent = s.muted ? 'SFX OFF' : 'SFX ON';
    renderRaceRulesUI();
    updateTouchControlsVisibility();
  }

  function renderRaceRulesUI() {
    var s = window.MaxiCart.Storage.getSettings();
    var laps = Math.max(1, Math.min(9, parseInt(s.laps, 10) || 3));
    var maxChars = window.MaxiCart.Characters.length;
    var racers = Math.max(2, Math.min(maxChars, parseInt(s.racerCount, 10) || maxChars));
    var dropItem = s.dropItemOnHit !== false;
    var disabled = Array.isArray(s.disabledItems) ? s.disabledItems : [];
    var meta = window.MaxiCart.ITEM_META || [];
    var enabledCount = meta.filter(function (it) { return disabled.indexOf(it.id) === -1; }).length;

    if ($('val-laps')) $('val-laps').textContent = String(laps);
    if ($('val-racers')) $('val-racers').textContent = String(racers);
    if ($('rule-drop-item')) $('rule-drop-item').checked = dropItem;
    if ($('rules-items-count')) {
      $('rules-items-count').textContent = 'ALLOWED ITEMS (' + enabledCount + '/' + meta.length + ')';
    }
    if ($('rules-summary-pill')) {
      var itTxt = enabledCount === meta.length ? 'ALL ITEMS' : (enabledCount === 0 ? 'NO ITEMS' : (enabledCount + '/' + meta.length + ' ITEMS'));
      $('rules-summary-pill').textContent = laps + (laps === 1 ? ' LAP' : ' LAPS') + ' • ' + racers + ' RACERS • ' + itTxt;
    }

    var grid = $('rules-items-grid');
    if (!grid || !window.MaxiCart.Sprites) return;
    var sprites = window.MaxiCart.Sprites;
    grid.innerHTML = '';
    meta.forEach(function (it) {
      var isOff = disabled.indexOf(it.id) !== -1;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-toggle-btn' + (isOff ? ' disabled' : '');
      btn.setAttribute('data-item-toggle', it.id);

      var cv = document.createElement('canvas');
      cv.width = 32;
      cv.height = 32;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      if (sprites.items[it.id]) ctx.drawImage(sprites.items[it.id], 0, 0);
      btn.appendChild(cv);

      var nm = document.createElement('span');
      nm.className = 'item-toggle-name';
      nm.textContent = it.name;
      btn.appendChild(nm);

      var st = document.createElement('span');
      st.className = 'item-toggle-state';
      st.textContent = isOff ? 'OFF' : 'ON';
      btn.appendChild(st);

      btn.addEventListener('click', function () {
        var curS = window.MaxiCart.Storage.getSettings();
        var curDis = Array.isArray(curS.disabledItems) ? curS.disabledItems.slice() : [];
        var idx = curDis.indexOf(it.id);
        if (idx === -1) curDis.push(it.id);
        else curDis.splice(idx, 1);
        window.MaxiCart.Storage.updateSettings({ disabledItems: curDis });
        window.MaxiCart.Audio.sfxClick();
        renderRaceRulesUI();
        applyFocusHighlight();
      });
      grid.appendChild(btn);
    });
  }

  // --- REWORKED TITLE SCREEN: LIVE SIDE-PROFILE DRIVING PARADE! ---
  function initTitleParade() {
    var chars = window.MaxiCart.Characters;
    app.paradeRacers = chars.map(function (c, idx) {
      return {
        charDef: c,
        x: idx * 92 - 40,
        laneY: (idx % 2 === 0) ? 14 : 26,
        speed: 62 + (c.stats.speed * 5),
        wheelPhase: idx * 0.7,
        hopZ: 0,
        hopVz: 0
      };
    });

    var cv = $('title-parade-canvas');
    cv.addEventListener('pointerdown', function (e) {
      window.MaxiCart.Audio.unlock();
      var rect = cv.getBoundingClientRect();
      var mx = ((e.clientX - rect.left) / rect.width) * cv.width;
      for (var i = 0; i < app.paradeRacers.length; i++) {
        var r = app.paradeRacers[i];
        if (Math.abs(mx - (r.x + 28)) < 32) {
          window.MaxiCart.Audio.sfxPetVoice(r.charDef.voice);
          r.hopVz = 90;
          break;
        }
      }
    });
  }

  function updateAndDrawTitleParade(dt) {
    var cv = $('title-parade-canvas');
    if (!cv) return;
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    var W = cv.width;
    var H = cv.height;
    var sprites = window.MaxiCart.Sprites;
    var totalLoop = app.paradeRacers.length * 92;

    // Scenic mini highway strip (grass top -> red/white curb -> speckled road -> curb)
    ctx.fillStyle = '#3b9640';
    ctx.fillRect(0, 0, W, 16);
    var scrollPx = Math.floor(app.demoTime * 55);
    for (var cx = -24; cx < W + 24; cx += 24) {
      var sx = cx - (scrollPx % 24);
      ctx.fillStyle = ((Math.floor((cx + scrollPx) / 24)) & 1) ? '#e63946' : '#f7f7f7';
      ctx.fillRect(sx, 14, 24, 5);
      ctx.fillRect(sx, H - 6, 24, 6);
    }
    ctx.fillStyle = '#525a69';
    ctx.fillRect(0, 19, W, H - 25);
    // Scrolling dashed road center stripes
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (var dx = -44; dx < W + 44; dx += 44) {
      ctx.fillRect(dx - ((scrollPx * 2) % 44), 46, 22, 3);
    }

    // Update & depth-sort side-profile karts driving across the screen!
    for (var i = 0; i < app.paradeRacers.length; i++) {
      var r = app.paradeRacers[i];
      r.x += r.speed * dt;
      if (r.x > totalLoop - 120) r.x -= totalLoop;
      r.wheelPhase += dt * (r.speed * 0.19);
      if (r.hopZ > 0 || r.hopVz !== 0) {
        r.hopZ += r.hopVz * dt;
        r.hopVz -= 260 * dt;
        if (r.hopZ <= 0) { r.hopZ = 0; r.hopVz = 0; }
      }
    }

    var sorted = app.paradeRacers.slice().sort(function (a, b) { return a.laneY - b.laneY; });
    for (var j = 0; j < sorted.length; j++) {
      var pr = sorted[j];
      if (pr.x < -64 || pr.x > W + 10) continue;
      var frameIdx = ((Math.floor(pr.wheelPhase) % 4) + 4) % 4;
      // Side profile (dir === 2) with spinning 4-spoke alloy wheels!
      var sp = sprites.karts[pr.charDef.id][2][frameIdx];
      var drawY = Math.floor(pr.laneY - pr.hopZ);
      if (sp) ctx.drawImage(sp, Math.floor(pr.x), drawY, 56, 56);
      // Crisp bitmap pixel name tag above each pet!
      if (window.MaxiCart.drawPixelText) {
        window.MaxiCart.drawPixelText(ctx, pr.charDef.name, Math.floor(pr.x + 28), Math.max(2, drawY - 4), 1, pr.charDef.accentColor, 'center', '#090c18');
      }
    }
  }

  // --- PHONE MULTI-TOUCH JOYSTICK + DRIFT/BACK/USE + CANVAS TAP (HONK & ITEM BOX) ---
  function bindTouchControls() {
    var ts = window.MaxiCart.TouchState;
    var btns = document.querySelectorAll('#touch-controls [data-touch]');
    var joyEl = $('touch-joystick');
    var knobEl = $('touch-joy-knob');
    var dirEls = joyEl ? {
      up: joyEl.querySelector('[data-joy-dir="up"]'),
      down: joyEl.querySelector('[data-joy-dir="down"]'),
      left: joyEl.querySelector('[data-joy-dir="left"]'),
      right: joyEl.querySelector('[data-joy-dir="right"]')
    } : {};

    var activePointers = {}; // button pointerId -> control key
    var canvasPointers = {}; // race-canvas pointerId -> 'horn' | 'item'
    var joyPointerId = null;
    var joyState = { gas: false, brake: false, left: false, right: false };

    function syncTouchState() {
      Object.keys(ts).forEach(function (k) { ts[k] = false; });
      if (joyState.gas) ts.gas = true;
      if (joyState.brake) ts.brake = true;
      if (joyState.left) ts.left = true;
      if (joyState.right) ts.right = true;
      Object.keys(activePointers).forEach(function (pid) {
        var k = activePointers[pid];
        if (k && ts.hasOwnProperty(k)) ts[k] = true;
      });
      Object.keys(canvasPointers).forEach(function (pid) {
        var k = canvasPointers[pid];
        if (k && ts.hasOwnProperty(k)) ts[k] = true;
      });
      for (var i = 0; i < btns.length; i++) {
        var key = btns[i].getAttribute('data-touch');
        btns[i].classList.toggle('pressed', !!ts[key]);
      }
      if (dirEls.up) dirEls.up.classList.toggle('active', joyState.gas);
      if (dirEls.down) dirEls.down.classList.toggle('active', joyState.brake);
      if (dirEls.left) dirEls.left.classList.toggle('active', joyState.left);
      if (dirEls.right) dirEls.right.classList.toggle('active', joyState.right);
    }

    // Virtual Joystick: Up = Gas, Down = Brake, Left/Right = Steer
    if (joyEl && knobEl) {
      function updateJoystickFromEvent(e) {
        var rect = joyEl.getBoundingClientRect();
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.5;
        var maxR = rect.width * 0.36;
        var dx = e.clientX - cx;
        var dy = e.clientY - cy;
        var dist = Math.hypot(dx, dy);
        var clamped = dist > maxR ? maxR : dist;
        var ang = Math.atan2(dy, dx);
        var kx = dist > 0.01 ? Math.cos(ang) * clamped : 0;
        var ky = dist > 0.01 ? Math.sin(ang) * clamped : 0;
        knobEl.style.transform = 'translate(' + Math.round(kx) + 'px,' + Math.round(ky) + 'px)';

        var nx = maxR > 0 ? (kx / maxR) : 0;
        var ny = maxR > 0 ? (ky / maxR) : 0;
        joyState.gas = ny < -0.20;
        joyState.brake = ny > 0.32;
        joyState.left = nx < -0.22;
        joyState.right = nx > 0.22;
        syncTouchState();
      }

      function resetJoystick() {
        joyPointerId = null;
        joyState.gas = false;
        joyState.brake = false;
        joyState.left = false;
        joyState.right = false;
        joyEl.classList.remove('active');
        knobEl.style.transform = 'translate(0px,0px)';
        syncTouchState();
      }

      joyEl.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        window.MaxiCart.Audio.unlock();
        joyPointerId = e.pointerId;
        joyEl.classList.add('active');
        if (joyEl.setPointerCapture) {
          try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
        }
        updateJoystickFromEvent(e);
      });
      joyEl.addEventListener('pointermove', function (e) {
        if (e.pointerId !== joyPointerId) return;
        e.preventDefault();
        updateJoystickFromEvent(e);
      });
      var joyEnd = function (e) {
        if (e.pointerId !== joyPointerId) return;
        resetJoystick();
      };
      joyEl.addEventListener('pointerup', joyEnd);
      joyEl.addEventListener('pointercancel', joyEnd);
    }

    // Bottom-right Action Buttons (DRIFT + smaller BACK & USE above it)
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        var key = btn.getAttribute('data-touch');
        btn.addEventListener('pointerdown', function (e) {
          e.preventDefault();
          window.MaxiCart.Audio.unlock();
          if (btn.setPointerCapture) {
            try { btn.setPointerCapture(e.pointerId); } catch (err) {}
          }
          activePointers[e.pointerId] = key;
          syncTouchState();
        });
        var release = function (e) {
          delete activePointers[e.pointerId];
          syncTouchState();
        };
        btn.addEventListener('pointerup', release);
        btn.addEventListener('pointercancel', release);
      })(btns[i]);
    }

    // Direct Race-Canvas Taps: Tap Player Kart to Honk, Tap/Hold Top Item Box to Use Item!
    var raceCv = $('race-canvas');
    if (raceCv) {
      function hitRect(px, py, r) {
        return r && px >= r.x && px <= (r.x + r.w) && py >= r.y && py <= (r.y + r.h);
      }
      raceCv.addEventListener('pointerdown', function (e) {
        if (app.screen !== 'race' || !app.race || !app.renderer) return;
        var rect = raceCv.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        var cx = ((e.clientX - rect.left) / rect.width) * raceCv.width;
        var cy = ((e.clientY - rect.top) / rect.height) * raceCv.height;
        var zones = app.renderer.tapZones || {};
        var itemZone = zones.itemBox || { x: 286, y: 2, w: 68, h: 66 };
        var playerZone = zones.player || { x: 245, y: 205, w: 150, h: 125 };

        if (hitRect(cx, cy, itemZone)) {
          e.preventDefault();
          window.MaxiCart.Audio.unlock();
          if (raceCv.setPointerCapture) {
            try { raceCv.setPointerCapture(e.pointerId); } catch (err) {}
          }
          canvasPointers[e.pointerId] = 'item';
          syncTouchState();
        } else if (hitRect(cx, cy, playerZone)) {
          e.preventDefault();
          window.MaxiCart.Audio.unlock();
          if (raceCv.setPointerCapture) {
            try { raceCv.setPointerCapture(e.pointerId); } catch (err) {}
          }
          canvasPointers[e.pointerId] = 'horn';
          syncTouchState();
        }
      });
      var canvasRelease = function (e) {
        if (!canvasPointers[e.pointerId]) return;
        delete canvasPointers[e.pointerId];
        syncTouchState();
      };
      raceCv.addEventListener('pointerup', canvasRelease);
      raceCv.addEventListener('pointercancel', canvasRelease);
    }

    window.addEventListener('blur', function () {
      activePointers = {};
      canvasPointers = {};
      if (joyEl && knobEl) {
        joyPointerId = null;
        joyState.gas = joyState.brake = joyState.left = joyState.right = false;
        joyEl.classList.remove('active');
        knobEl.style.transform = 'translate(0px,0px)';
      }
      syncTouchState();
    });
  }

  // --- CHARACTER SELECT ---
  function renderCharPreview(targetId, charId, label) {
    var el = $(targetId);
    var c = window.MaxiCart.getCharacter(charId);
    var sprites = window.MaxiCart.Sprites;
    el.innerHTML = '';

    var top = document.createElement('div');
    top.className = 'char-preview-top';
    var cv = document.createElement('canvas');
    cv.width = 48;
    cv.height = 48;
    cv.style.borderColor = c.kartColor;
    var ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprites.portraits[c.id], 0, 0);

    var info = document.createElement('div');
    info.innerHTML =
      '<h3>' + (label ? '[' + label + '] ' : '') + c.name + '</h3>' +
      '<div class="char-breed">' + c.weightClass + ' Class</div>';

    top.appendChild(cv);
    top.appendChild(info);
    el.appendChild(top);

    [
      ['SPEED', c.stats.speed],
      ['ACCEL', c.stats.accel],
      ['HANDLING', c.stats.handling],
      ['WEIGHT', c.stats.weight]
    ].forEach(function (pair) {
      var row = document.createElement('div');
      row.className = 'stat-row';
      row.innerHTML =
        '<span>' + pair[0] + '</span>' +
        '<div class="stat-bar"><div class="stat-fill" style="width:' + (pair[1] * 20) + '%"></div></div>';
      el.appendChild(row);
    });
  }

  function renderCharGrid() {
    var grid = $('char-grid');
    grid.innerHTML = '';
    var sprites = window.MaxiCart.Sprites;
    var is2P = app.mode === '2p';

    window.MaxiCart.Characters.forEach(function (c) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'char-card';
      if (app.p1Char === c.id) card.classList.add('selected-p1');
      if (is2P && app.p2Char === c.id) card.classList.add('selected-p2');

      if (app.p1Char === c.id) {
        var t1 = document.createElement('span');
        t1.className = 'char-tag';
        t1.textContent = 'P1';
        card.appendChild(t1);
      }
      if (is2P && app.p2Char === c.id) {
        var t2 = document.createElement('span');
        t2.className = 'char-tag p2';
        t2.textContent = 'P2';
        card.appendChild(t2);
      }

      var cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprites.portraits[c.id], 0, 0);
      card.appendChild(cv);

      var nm = document.createElement('div');
      nm.className = 'char-card-name';
      nm.textContent = c.name;
      nm.style.color = c.accentColor;
      card.appendChild(nm);

      var cl = document.createElement('div');
      cl.className = 'char-card-class';
      cl.textContent = c.weightClass;
      card.appendChild(cl);

      card.addEventListener('click', function () {
        window.MaxiCart.Audio.unlock();
        window.MaxiCart.Audio.sfxPetVoice(c.voice);
        if (!is2P || app.charPickStage === 1) {
          app.p1Char = c.id;
          if (is2P && app.p2Char === app.p1Char) app.p2Char = c.id === 'maxi' ? 'tito' : 'maxi';
        } else {
          if (c.id === app.p1Char) return;
          app.p2Char = c.id;
        }
        renderCharGrid();
        // Keep focus highlight synced on the clicked character card
        var list = getFocusables();
        for (var fi = 0; fi < list.length; fi++) {
          if (list[fi].textContent.indexOf(c.name) !== -1 && list[fi].classList.contains('char-card')) {
            app.focusIdx = fi;
            break;
          }
        }
        applyFocusHighlight();
      });

      grid.appendChild(card);
    });

    var pill = $('char-turn-indicator');
    var p2Box = $('char-preview-p2');
    var confirmBtn = $('btn-char-confirm');

    if (is2P) {
      p2Box.classList.remove('hidden');
      renderCharPreview('char-preview-p1', app.p1Char, 'P1');
      renderCharPreview('char-preview-p2', app.p2Char, 'P2');
      if (app.charPickStage === 1) {
        pill.textContent = 'P1 CHOOSE RACER';
        pill.classList.remove('p2');
        confirmBtn.textContent = 'LOCK IN P1 -> PICK P2';
      } else {
        pill.textContent = 'P2 CHOOSE RACER';
        pill.classList.add('p2');
        confirmBtn.textContent = 'CONFIRM BOTH RACERS';
      }
    } else {
      p2Box.classList.add('hidden');
      renderCharPreview('char-preview-p1', app.p1Char, '');
      pill.textContent = app.mode === 'tt' ? 'TIME TRIAL' : (app.cc + 'cc');
      pill.classList.remove('p2');
      confirmBtn.textContent = 'NEXT: SELECT TRACK';
    }
  }

  // --- CUP & TRACK SELECT ---
  function renderTrackScreen() {
    var container = $('cups-container');
    container.innerHTML = '';
    var isGP = app.mode === 'gp';

    $('track-screen-title').textContent = isGP ? 'SELECT GRAND PRIX CUP' : 'SELECT TRACK';
    $('track-mode-pill').textContent =
      app.mode === 'gp' ? ('GRAND PRIX ' + app.cc + 'cc') :
      (app.mode === 'tt' ? 'TIME TRIAL' : (app.mode === '2p' ? ('2P ' + app.cc + 'cc') : ('QUICK RACE ' + app.cc + 'cc')));

    window.MaxiCart.CUPS.forEach(function (cup) {
      var box = document.createElement('div');
      box.className = 'cup-box';
      if (isGP && app.selectedCup === cup.id) box.classList.add('selected-cup');

      var header = document.createElement('div');
      header.className = 'cup-header';
      var trophy = isGP
        ? window.MaxiCart.Storage.getTrophy(cup.id, app.cc)
        : window.MaxiCart.Storage.getBestCupTrophy(cup.id);
      header.innerHTML =
        '<div class="cup-name">' + cup.name + '</div>' +
        '<div class="cup-trophy ' + (trophy || '') + '">' + (trophy ? (trophy.toUpperCase() + ' TROPHY') : 'NO TROPHY YET') + '</div>';
      box.appendChild(header);

      var list = document.createElement('div');
      list.className = 'track-list';

      cup.tracks.forEach(function (tid) {
        var built = window.MaxiCart.buildTrack(tid);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'track-btn';
        if (!isGP && app.selectedTrack === tid) btn.classList.add('selected');
        if (isGP && app.selectedCup === cup.id) btn.classList.add('selected');

        var mm = document.createElement('canvas');
        mm.width = 96;
        mm.height = 96;
        var mctx = mm.getContext('2d');
        mctx.imageSmoothingEnabled = false;
        mctx.drawImage(built.minimap, 0, 0);
        btn.appendChild(mm);

        var rec = window.MaxiCart.Storage.getRecord(tid);
        var recStr = rec && rec.bestRaceMs ? ('Best ' + window.MaxiCart.formatMs(rec.bestRaceMs)) : '3 Laps';
        var txt = document.createElement('div');
        txt.innerHTML = '<span class="track-btn-title">' + built.def.name + '</span><span class="track-btn-meta">' + recStr + '</span>';
        btn.appendChild(txt);

        btn.addEventListener('click', function () {
          window.MaxiCart.Audio.sfxClick();
          app.selectedCup = cup.id;
          app.selectedTrack = tid;
          renderTrackScreen();
          applyFocusHighlight();
        });

        list.appendChild(btn);
      });

      box.appendChild(list);
      if (isGP) {
        box.style.cursor = 'pointer';
        box.addEventListener('click', function () {
          app.selectedCup = cup.id;
          app.selectedTrack = cup.tracks[0];
          renderTrackScreen();
          applyFocusHighlight();
        });
      }
      container.appendChild(box);
    });

    var detail = $('track-detail');
    if (isGP) {
      var cupObj = window.MaxiCart.getCup(app.selectedCup);
      detail.innerHTML = '<strong>' + cupObj.name + ' (4 Races):</strong> ' + cupObj.subtitle;
      $('btn-race-start').textContent = 'START ' + cupObj.name.toUpperCase() + '!';
    } else {
      var tdef = window.MaxiCart.getTrackDef(app.selectedTrack);
      var rec2 = window.MaxiCart.Storage.getRecord(app.selectedTrack);
      var recInfo = rec2 && rec2.bestRaceMs
        ? (' &bull; Best Race: ' + window.MaxiCart.formatMs(rec2.bestRaceMs) + ' | Best Lap: ' + window.MaxiCart.formatMs(rec2.bestLapMs))
        : '';
      var hiInfo = rec2 && rec2.bestScore ? (' &bull; High Score: ' + rec2.bestScore + ' pts') : '';
      detail.innerHTML = '<strong>' + tdef.name + ':</strong> ' + tdef.tagline + recInfo + hiInfo;
      $('btn-race-start').textContent = 'START RACE!';
    }
  }

  function startRace(trackId) {
    window.MaxiCart.Audio.unlock();
    var built = window.MaxiCart.buildTrack(trackId);
    var st = window.MaxiCart.Storage.getSettings();
    app.race = new window.MaxiCart.RaceSession({
      mode: app.mode,
      cc: app.mode === 'tt' ? 100 : app.cc,
      aiDifficulty: st.aiDifficulty || 'normal',
      laps: st.laps || 3,
      racerCount: st.racerCount || window.MaxiCart.Characters.length,
      dropItemOnHit: st.dropItemOnHit !== false,
      disabledItems: Array.isArray(st.disabledItems) ? st.disabledItems : [],
      trackId: trackId,
      p1CharId: app.p1Char,
      p2CharId: app.p2Char,
      onFinish: handleRaceFinish
    });
    showScreen('race');
    window.MaxiCart.Audio.startMusic(built.def.musicTheme, false);
  }

  function startGrandPrix() {
    app.gpTrackIdx = 0;
    app.gpTotals = {};
    window.MaxiCart.Characters.forEach(function (c) { app.gpTotals[c.id] = 0; });
    var cup = window.MaxiCart.getCup(app.selectedCup);
    startRace(cup.tracks[0]);
  }

  function handleRaceFinish(results) {
    var sprites = window.MaxiCart.Sprites;
    var table = $('results-table');
    table.innerHTML = '';

    var trackDef = window.MaxiCart.getTrackDef(results.trackId);
    var p1Row = results.rows.filter(function (r) { return r.playerIdx === 0; })[0] || results.rows[0];
    var newHighScore = window.MaxiCart.Storage.saveTrackScore(results.trackId, p1Row.score || 0, p1Row.charId);

    if (results.mode === 'tt') {
      var recRes = window.MaxiCart.Storage.saveTimeTrial(
        results.trackId, p1Row.timeMs, p1Row.bestLapMs, p1Row.charId, results.ghostRecord
      );
      $('results-title').textContent = recRes.newRaceRecord ? 'NEW TRACK RECORD!' : 'TIME TRIAL COMPLETE!';
      $('results-subtitle').textContent =
        trackDef.name + ' — Total: ' + window.MaxiCart.formatMs(p1Row.timeMs) +
        ' | Best Lap: ' + window.MaxiCart.formatMs(p1Row.bestLapMs) +
        ' | Score: ' + (p1Row.score || 0) + (recRes.newRaceRecord ? ' (Ghost Saved!)' : '');
      $('btn-results-next').classList.add('hidden');
      $('btn-results-retry').classList.remove('hidden');
    } else if (results.mode === 'gp') {
      results.rows.forEach(function (r) {
        app.gpTotals[r.charId] = (app.gpTotals[r.charId] || 0) + r.points;
      });
      var cup = window.MaxiCart.getCup(app.selectedCup);
      var isLast = app.gpTrackIdx >= cup.tracks.length - 1;
      $('results-title').textContent = trackDef.name.toUpperCase() + ' — FINISH!';
      $('results-subtitle').textContent =
        cup.name + ' Race ' + (app.gpTrackIdx + 1) + ' of ' + cup.tracks.length +
        ' • Finished #' + p1Row.pos + ' (+' + p1Row.points + ' cup pts) • Score: ' + (p1Row.score || 0) +
        (newHighScore ? ' (NEW HIGH SCORE!)' : '');
      $('btn-results-next').classList.remove('hidden');
      $('btn-results-next').textContent = isLast ? 'VIEW TROPHY PODIUM!' : 'NEXT TRACK ->';
      $('btn-results-retry').classList.add('hidden');
    } else {
      $('results-title').textContent = trackDef.name.toUpperCase() + ' — RESULTS';
      $('results-subtitle').textContent = results.mode === '2p'
        ? '2-Player Split-Screen Finish!'
        : ('Finished #' + p1Row.pos + ' in ' + window.MaxiCart.formatMs(p1Row.timeMs) + ' • Score: ' + (p1Row.score || 0) + (newHighScore ? ' (NEW HIGH SCORE!)' : ''));
      $('btn-results-next').classList.add('hidden');
      $('btn-results-retry').classList.remove('hidden');
    }

    results.rows.forEach(function (r) {
      var row = document.createElement('div');
      row.className = 'result-row' + (r.isHuman ? ' human' : '');

      var posEl = document.createElement('div');
      posEl.className = 'result-pos';
      posEl.textContent = '#' + r.pos;
      row.appendChild(posEl);

      var cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprites.portraits[r.charId], 0, 0);
      row.appendChild(cv);

      var nm = document.createElement('div');
      nm.className = 'result-name';
      nm.textContent = r.name + (r.playerIdx === 0 ? ' (P1)' : (r.playerIdx === 1 ? ' (P2)' : ''));
      row.appendChild(nm);

      var tm = document.createElement('div');
      tm.className = 'result-time';
      tm.textContent = window.MaxiCart.formatMs(r.timeMs) + ' • ' + (r.score || 0) + 'pt';
      row.appendChild(tm);

      if (results.mode === 'gp') {
        var pts = document.createElement('div');
        pts.className = 'result-pts';
        pts.textContent = app.gpTotals[r.charId] + ' pts';
        row.appendChild(pts);
      }
      table.appendChild(row);
    });

    showScreen('results');
  }

  function showPodium() {
    var cup = window.MaxiCart.getCup(app.selectedCup);
    var standings = window.MaxiCart.Characters.map(function (c) {
      return { charDef: c, pts: app.gpTotals[c.id] || 0 };
    }).sort(function (a, b) { return b.pts - a.pts; });

    var p1Rank = 1;
    for (var i = 0; i < standings.length; i++) {
      if (standings[i].charDef.id === app.p1Char) { p1Rank = i + 1; break; }
    }
    var medal = p1Rank === 1 ? 'gold' : (p1Rank === 2 ? 'silver' : (p1Rank === 3 ? 'bronze' : null));
    if (medal) window.MaxiCart.Storage.saveTrophy(cup.id, app.cc, medal);

    $('podium-title').textContent = cup.name.toUpperCase() + ' (' + app.cc + 'cc) CHAMPIONS!';
    $('podium-summary').innerHTML =
      '<strong>1st:</strong> ' + standings[0].charDef.name + ' (' + standings[0].pts + ' pts) &nbsp;|&nbsp; ' +
      '<strong>2nd:</strong> ' + standings[1].charDef.name + ' (' + standings[1].pts + ' pts) &nbsp;|&nbsp; ' +
      '<strong>3rd:</strong> ' + standings[2].charDef.name + ' (' + standings[2].pts + ' pts)' +
      (medal ? ('<br/>You earned the <strong>' + medal.toUpperCase() + ' TROPHY!</strong>') : ('<br/>You finished #' + p1Rank + ' overall — race again for the podium!'));

    showScreen('podium');
    window.MaxiCart.Audio.startMusic('victory', false);

    var pCanvas = $('podium-canvas');
    var pCtx = pCanvas.getContext('2d');
    pCtx.imageSmoothingEnabled = false;
    var sprites = window.MaxiCart.Sprites;
    var top3 = [standings[0].charDef, standings[1].charDef, standings[2].charDef];
    var confetti = [];
    for (var ci = 0; ci < 56; ci++) {
      confetti.push({
        x: Math.random() * pCanvas.width,
        y: Math.random() * pCanvas.height,
        vy: 20 + Math.random() * 30,
        col: ['#ffd700', '#ff4d6d', '#38bdf8', '#4ade80', '#c084fc'][ci % 5]
      });
    }

    if (app.podiumAnimId) cancelAnimationFrame(app.podiumAnimId);
    var startT = performance.now();

    function drawPodiumFrame(now) {
      if (app.screen !== 'podium') return;
      var t = (now - startT) / 1000;
      pCtx.fillStyle = '#141c3b';
      pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);

      pCtx.fillStyle = 'rgba(255,215,0,0.10)';
      pCtx.beginPath();
      pCtx.moveTo(230, 0);
      pCtx.lineTo(140, 210);
      pCtx.lineTo(320, 210);
      pCtx.fill();

      var blocks = [
        { idx: 1, x: 86, y: 134, w: 92, h: 76, col: '#b8c4d8', label: '2ND' },
        { idx: 0, x: 184, y: 108, w: 92, h: 102, col: '#f5c518', label: '1ST' },
        { idx: 2, x: 282, y: 150, w: 92, h: 60, col: '#cd7f32', label: '3RD' }
      ];

      blocks.forEach(function (b) {
        pCtx.fillStyle = b.col;
        pCtx.fillRect(b.x, b.y, b.w, b.h);
        pCtx.fillStyle = 'rgba(0,0,0,0.22)';
        pCtx.fillRect(b.x, b.y + b.h - 10, b.w, 10);
        window.MaxiCart.drawPixelText(pCtx, b.label, b.x + b.w * 0.5, b.y + 10, 2, '#111116', 'center');

        var pet = top3[b.idx];
        var jump = Math.abs(Math.sin(t * 4.5 + b.idx)) * (b.idx === 0 ? 10 : 6);
        var sp = sprites.karts[pet.id][4][Math.floor(t * 6) % 4];
        pCtx.drawImage(sp, Math.floor(b.x + 11), Math.floor(b.y - 68 - jump), 70, 70);

        window.MaxiCart.drawPixelText(pCtx, pet.name, b.x + b.w * 0.5, b.y + 34, 1, '#ffffff', 'center', '#111');
      });

      confetti.forEach(function (cf) {
        cf.y += cf.vy * 0.016;
        if (cf.y > pCanvas.height) cf.y = -4;
        pCtx.fillStyle = cf.col;
        pCtx.fillRect(Math.floor(cf.x + Math.sin(t * 3 + cf.y * 0.04) * 5), Math.floor(cf.y), 4, 4);
      });

      app.podiumAnimId = requestAnimationFrame(drawPodiumFrame);
    }
    app.podiumAnimId = requestAnimationFrame(drawPodiumFrame);
  }

  // --- GAMEPAD MENU POLLING ---
  function pollGamepadMenus() {
    try {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [];
      var pad = pads && pads[0];
      if (!pad || !pad.connected) return;
      var ax = pad.axes[0] || 0;
      var ay = pad.axes[1] || 0;
      var st = {
        up: ay < -0.5 || !!(pad.buttons[12] && pad.buttons[12].pressed),
        down: ay > 0.5 || !!(pad.buttons[13] && pad.buttons[13].pressed),
        left: ax < -0.5 || !!(pad.buttons[14] && pad.buttons[14].pressed),
        right: ax > 0.5 || !!(pad.buttons[15] && pad.buttons[15].pressed),
        a: !!(pad.buttons[0] && pad.buttons[0].pressed),
        b: !!(pad.buttons[1] && pad.buttons[1].pressed),
        start: !!(pad.buttons[9] && pad.buttons[9].pressed)
      };

      if (st.start && !app.padPrev.start) {
        if (app.screen === 'race' || app.screen === 'pause') togglePause();
        else if (app.screen === 'title') activateFocused();
      }
      if (app.screen !== 'race') {
        if (st.up && !app.padPrev.up) moveFocus(0, -1);
        if (st.down && !app.padPrev.down) moveFocus(0, 1);
        if (st.left && !app.padPrev.left) moveFocus(-1, 0);
        if (st.right && !app.padPrev.right) moveFocus(1, 0);
        if (st.a && !app.padPrev.a) activateFocused();
        if (st.b && !app.padPrev.b) triggerBackAction();
      }
      app.padPrev = st;
    } catch (e) {}
  }

  function bindUI() {
    document.body.addEventListener('pointerdown', function () {
      window.MaxiCart.Audio.unlock();
      if (app.screen === 'title' && !window.MaxiCart.Audio.currentTheme) {
        window.MaxiCart.Audio.startMusic('title', false);
      }
    }, { once: true });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var act = btn.getAttribute('data-action');
      window.MaxiCart.Audio.unlock();
      window.MaxiCart.Audio.sfxClick();

      if (act === 'start-gp') { app.mode = 'gp'; showScreen('cc'); }
      else if (act === 'start-quick') { app.mode = 'quick'; showScreen('cc'); }
      else if (act === 'start-tt') {
        app.mode = 'tt'; app.cc = 100; app.charPickStage = 1;
        renderCharGrid(); showScreen('chars');
      } else if (act === 'start-2p') { app.mode = '2p'; showScreen('cc'); }
      else if (act === 'open-controls') { app.prevScreen = app.screen; showScreen('controls'); }
      else if (act === 'close-controls') { showScreen(app.prevScreen || 'title'); }
      else if (act === 'open-settings') { app.prevScreen = app.screen; applySettingsToUI(); showScreen('settings'); }
      else if (act === 'open-settings-pause') { app.prevScreen = 'pause'; applySettingsToUI(); showScreen('settings'); }
      else if (act === 'close-settings') { showScreen(app.prevScreen || 'title'); }
      else if (act === 'open-rules') { app.rulesReturnScreen = app.screen; renderRaceRulesUI(); showScreen('rules'); }
      else if (act === 'close-rules') { renderRaceRulesUI(); showScreen(app.rulesReturnScreen || 'cc'); }
      else if (act === 'back') {
        if (app.screen === 'cc') showScreen('title');
        else if (app.screen === 'chars') {
          if (app.mode === '2p' && app.charPickStage === 2) { app.charPickStage = 1; renderCharGrid(); applyFocusHighlight(); }
          else showScreen(app.mode === 'tt' ? 'title' : 'cc');
        } else if (app.screen === 'tracks') {
          app.charPickStage = 1; renderCharGrid(); showScreen('chars');
        }
      } else if (act === 'resume') { if (app.race) app.race.paused = false; showScreen('race'); }
      else if (act === 'restart-race') { if (app.race) startRace(app.race.track.id); }
      else if (act === 'quit-menu' || act === 'podium-menu') {
        app.race = null;
        window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
        window.MaxiCart.Audio.startMusic('title', false);
        showScreen('title');
      }
    });

    var ccCards = document.querySelectorAll('.cc-card');
    for (var i = 0; i < ccCards.length; i++) {
      ccCards[i].addEventListener('click', function () {
        window.MaxiCart.Audio.unlock();
        window.MaxiCart.Audio.sfxClick();
        app.cc = parseInt(this.getAttribute('data-cc'), 10) || 100;
        app.charPickStage = 1;
        renderCharGrid();
        showScreen('chars');
      });
    }

    $('btn-char-confirm').addEventListener('click', function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.mode === '2p' && app.charPickStage === 1) {
        app.charPickStage = 2;
        renderCharGrid();
        applyFocusHighlight();
        return;
      }
      renderTrackScreen();
      showScreen('tracks');
    });

    $('btn-race-start').addEventListener('click', function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.mode === 'gp') startGrandPrix();
      else startRace(app.selectedTrack);
    });

    $('btn-results-next').addEventListener('click', function () {
      window.MaxiCart.Audio.sfxClick();
      var cup = window.MaxiCart.getCup(app.selectedCup);
      app.gpTrackIdx++;
      if (app.gpTrackIdx < cup.tracks.length) startRace(cup.tracks[app.gpTrackIdx]);
      else showPodium();
    });
    $('btn-results-retry').addEventListener('click', function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.race) startRace(app.race.track.id);
    });
    $('btn-results-menu').addEventListener('click', function () {
      window.MaxiCart.Audio.sfxClick();
      app.race = null;
      window.MaxiCart.Audio.startMusic('title', false);
      showScreen('title');
    });

    $('btn-pause').addEventListener('click', togglePause);
    $('btn-mute-quick').addEventListener('click', toggleMute);

    $('set-music').addEventListener('input', function () {
      window.MaxiCart.Storage.updateSettings({ musicVol: Number(this.value) / 100 });
      applySettingsToUI();
    });
    $('set-sfx').addEventListener('input', function () {
      window.MaxiCart.Storage.updateSettings({ sfxVol: Number(this.value) / 100 });
      applySettingsToUI();
    });
    $('set-crt').addEventListener('change', function () {
      window.MaxiCart.Storage.updateSettings({ crt: this.checked });
      applySettingsToUI();
    });
    $('set-minimap').addEventListener('change', function () {
      window.MaxiCart.Storage.updateSettings({ minimap: this.checked });
      applySettingsToUI();
    });
    $('set-touch').addEventListener('change', function () {
      window.MaxiCart.Storage.updateSettings({ touchControls: this.checked });
      applySettingsToUI();
    });
    document.querySelectorAll('[data-ai-diff]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.getAttribute('data-ai-diff');
        window.MaxiCart.Storage.updateSettings({ aiDifficulty: val });
        window.MaxiCart.Audio.sfxClick();
        applySettingsToUI();
      });
    });
    $('btn-reset-save').addEventListener('click', function () {
      window.MaxiCart.Storage.resetAll();
      window.MaxiCart.Audio.sfxClick();
      this.textContent = 'CLEARED!';
      var self = this;
      window.setTimeout(function () { self.textContent = 'RESET DATA'; }, 1200);
    });

    // Race Rules Customization Controls (Laps, Racers, Lose Item on Hit, Allowed Items!)
    $('btn-laps-dec').addEventListener('click', function () {
      var cur = parseInt(window.MaxiCart.Storage.getSettings().laps, 10) || 3;
      window.MaxiCart.Storage.updateSettings({ laps: Math.max(1, cur - 1) });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-laps-inc').addEventListener('click', function () {
      var cur = parseInt(window.MaxiCart.Storage.getSettings().laps, 10) || 3;
      window.MaxiCart.Storage.updateSettings({ laps: Math.min(9, cur + 1) });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-racers-dec').addEventListener('click', function () {
      var maxC = window.MaxiCart.Characters.length;
      var cur = parseInt(window.MaxiCart.Storage.getSettings().racerCount, 10) || maxC;
      window.MaxiCart.Storage.updateSettings({ racerCount: Math.max(2, cur - 1) });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-racers-inc').addEventListener('click', function () {
      var maxC = window.MaxiCart.Characters.length;
      var cur = parseInt(window.MaxiCart.Storage.getSettings().racerCount, 10) || maxC;
      window.MaxiCart.Storage.updateSettings({ racerCount: Math.min(maxC, cur + 1) });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('rule-drop-item').addEventListener('change', function () {
      window.MaxiCart.Storage.updateSettings({ dropItemOnHit: this.checked });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-items-all').addEventListener('click', function () {
      window.MaxiCart.Storage.updateSettings({ disabledItems: [] });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-items-none').addEventListener('click', function () {
      var allIds = (window.MaxiCart.ALL_ITEMS || []).slice();
      window.MaxiCart.Storage.updateSettings({ disabledItems: allIds });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });
    $('btn-rules-reset').addEventListener('click', function () {
      window.MaxiCart.Storage.updateSettings({
        laps: 3,
        racerCount: window.MaxiCart.Characters.length,
        dropItemOnHit: true,
        disabledItems: []
      });
      window.MaxiCart.Audio.sfxClick();
      renderRaceRulesUI();
    });

    // Global Keyboard Navigation Across ALL Menus + In-Race Pause/Mute
    window.addEventListener('keydown', function (e) {
      if (app.screen === 'race') {
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); togglePause(); }
        else if (e.code === 'KeyM') toggleMute();
        return;
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); moveFocus(0, -1); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); moveFocus(0, 1); }
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); moveFocus(-1, 0); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); moveFocus(1, 0); }
      else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); activateFocused(); }
      else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP') { e.preventDefault(); triggerBackAction(); }
      else if (e.code === 'KeyM') toggleMute();
    });
  }

  function togglePause() {
    if (!app.race) return;
    if (app.screen === 'race') {
      app.race.paused = true;
      window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
      showScreen('pause');
    } else if (app.screen === 'pause') {
      app.race.paused = false;
      showScreen('race');
    }
  }

  function toggleMute() {
    var s = window.MaxiCart.Storage.getSettings();
    window.MaxiCart.Storage.updateSettings({ muted: !s.muted });
    applySettingsToUI();
  }

  var lastTime = null;

  function tick(now) {
    requestAnimationFrame(tick);
    var dt = lastTime === null ? 0.016 : Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;

    pollGamepadMenus();

    if (app.race && (app.screen === 'race' || app.screen === 'pause' || app.screen === 'results' || app.screen === 'settings')) {
      if (app.screen === 'race') app.race.update(dt);
      var showMM = window.MaxiCart.Storage.getSettings().minimap !== false;
      app.race.render(app.renderer, showMM);
    } else {
      app.demoTime += dt;
      app.demoS = (app.demoS + dt * 0.022) % 1;
      var wp = app.demoTrack.sampleAtS(app.demoS);
      var ahead = app.demoTrack.sampleAtS((app.demoS + 0.02) % 1);
      var camA = Math.atan2(ahead.y - wp.y, ahead.x - wp.x);
      app.renderer.renderViewport({
        track: app.demoTrack,
        vy: 0,
        vh: 360,
        horizonY: 132,
        focal: 318,
        camX: wp.x,
        camY: wp.y,
        camZ: 38,
        camAngle: camA,
        timeSec: app.demoTime,
        karts: [],
        itemBoxes: app.demoTrack.itemBoxes,
        coins: app.demoTrack.coins,
        hazards: [],
        particles: [],
        movers: [],
        hudKart: null
      });
      if (app.screen === 'title') {
        updateAndDrawTitleParade(dt);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    window.MaxiCart.initSprites();
    app.renderer = new window.MaxiCart.Renderer($('race-canvas'));
    app.demoTrack = window.MaxiCart.buildTrack('bark_park');
    applySettingsToUI();
    initTitleParade();
    bindTouchControls();
    bindUI();
    showScreen('title');
    lastTime = null;
    requestAnimationFrame(tick);
  });
})();

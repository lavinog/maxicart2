/* Maxi Cart 2 — Main UI Controller, Clean Character Select, Cup Progression & Podium Ceremony */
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
    podiumAnimId: null
  };

  function $(id) { return document.getElementById(id); }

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
  }

  function applySettingsToUI() {
    var s = window.MaxiCart.Storage.getSettings();
    window.MaxiCart.Audio.setSettings(s);
    $('crt-overlay').classList.toggle('hidden', !s.crt);
    $('set-music').value = Math.round(s.musicVol * 100);
    $('set-sfx').value = Math.round(s.sfxVol * 100);
    $('set-crt').checked = !!s.crt;
    $('set-minimap').checked = s.minimap !== false;
    $('btn-mute-quick').textContent = s.muted ? 'SFX OFF' : 'SFX ON';
  }

  // --- TITLE PET PARADE (48x48 High-Detail Portraits!) ---
  function buildTitleParade() {
    var container = $('title-parade');
    container.innerHTML = '';
    var sprites = window.MaxiCart.Sprites;
    window.MaxiCart.Characters.forEach(function (c) {
      var cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      cv.title = c.name + ' — Click to hear!';
      cv.style.borderColor = c.kartColor;
      cv.style.cursor = 'pointer';
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sprites.portraits[c.id], 0, 0);
      cv.addEventListener('click', function () {
        window.MaxiCart.Audio.unlock();
        window.MaxiCart.Audio.sfxPetVoice(c.voice);
      });
      container.appendChild(cv);
    });
  }

  // --- CHARACTER SELECT (Clean: Portrait, Name, Weight Class & Stat Bars — no physical descriptions!) ---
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
        : ' &bull; No Time Trial record yet';
      detail.innerHTML = '<strong>' + tdef.name + ':</strong> ' + tdef.tagline + recInfo;
      $('btn-race-start').textContent = 'START RACE!';
    }
  }

  function startRace(trackId) {
    window.MaxiCart.Audio.unlock();
    var built = window.MaxiCart.buildTrack(trackId);
    app.race = new window.MaxiCart.RaceSession({
      mode: app.mode,
      cc: app.mode === 'tt' ? 100 : app.cc,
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

    if (results.mode === 'tt') {
      var recRes = window.MaxiCart.Storage.saveTimeTrial(
        results.trackId, p1Row.timeMs, p1Row.bestLapMs, p1Row.charId, results.ghostRecord
      );
      $('results-title').textContent = recRes.newRaceRecord ? 'NEW TRACK RECORD!' : 'TIME TRIAL COMPLETE!';
      $('results-subtitle').textContent =
        trackDef.name + ' — Total: ' + window.MaxiCart.formatMs(p1Row.timeMs) +
        ' | Best Lap: ' + window.MaxiCart.formatMs(p1Row.bestLapMs) +
        (recRes.newRaceRecord ? ' (Ghost Saved!)' : '');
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
        ' • You finished #' + p1Row.pos + ' (+' + p1Row.points + ' pts)';
      $('btn-results-next').classList.remove('hidden');
      $('btn-results-next').textContent = isLast ? 'VIEW TROPHY PODIUM!' : 'NEXT TRACK ->';
      $('btn-results-retry').classList.add('hidden');
    } else {
      $('results-title').textContent = trackDef.name.toUpperCase() + ' — RESULTS';
      $('results-subtitle').textContent = results.mode === '2p'
        ? '2-Player Split-Screen Finish!'
        : ('You finished #' + p1Row.pos + ' in ' + window.MaxiCart.formatMs(p1Row.timeMs));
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
      tm.textContent = window.MaxiCart.formatMs(r.timeMs);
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
        { idx: 1, x: 86, y: 134, w: 92, h: 76, col: '#b8c4d8', label: '2nd' },
        { idx: 0, x: 184, y: 108, w: 92, h: 102, col: '#f5c518', label: '1st' },
        { idx: 2, x: 282, y: 150, w: 92, h: 60, col: '#cd7f32', label: '3rd' }
      ];

      blocks.forEach(function (b) {
        pCtx.fillStyle = b.col;
        pCtx.fillRect(b.x, b.y, b.w, b.h);
        pCtx.fillStyle = 'rgba(0,0,0,0.22)';
        pCtx.fillRect(b.x, b.y + b.h - 10, b.w, 10);
        pCtx.fillStyle = '#111';
        pCtx.font = 'bold 17px monospace';
        pCtx.textAlign = 'center';
        pCtx.fillText(b.label, b.x + b.w * 0.5, b.y + 24);

        var pet = top3[b.idx];
        var jump = Math.abs(Math.sin(t * 4.5 + b.idx)) * (b.idx === 0 ? 10 : 6);
        var sp = sprites.karts[pet.id][4][Math.floor(t * 6) % 2];
        pCtx.drawImage(sp, Math.floor(b.x + 11), Math.floor(b.y - 68 - jump), 70, 70);

        pCtx.fillStyle = '#ffffff';
        pCtx.font = 'bold 12px monospace';
        pCtx.fillText(pet.name, b.x + b.w * 0.5, b.y + 44);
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
      else if (act === 'back') {
        if (app.screen === 'cc') showScreen('title');
        else if (app.screen === 'chars') {
          if (app.mode === '2p' && app.charPickStage === 2) { app.charPickStage = 1; renderCharGrid(); }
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
    $('btn-reset-save').addEventListener('click', function () {
      window.MaxiCart.Storage.resetAll();
      window.MaxiCart.Audio.sfxClick();
      this.textContent = 'CLEARED!';
      var self = this;
      window.setTimeout(function () { self.textContent = 'RESET DATA'; }, 1200);
    });

    window.addEventListener('keydown', function (e) {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (app.screen === 'race' || app.screen === 'pause') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.code === 'KeyM' && (app.screen === 'race' || app.screen === 'pause')) {
        toggleMute();
      } else if (e.code === 'Enter' && app.screen === 'title') {
        window.MaxiCart.Audio.unlock();
        window.MaxiCart.Audio.sfxClick();
        app.mode = 'gp';
        showScreen('cc');
      }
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

  var lastTime = performance.now();

  function tick(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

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
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener('DOMContentLoaded', function () {
    window.MaxiCart.initSprites();
    app.renderer = new window.MaxiCart.Renderer($('race-canvas'));
    app.demoTrack = window.MaxiCart.buildTrack('bark_park');
    applySettingsToUI();
    buildTitleParade();
    bindUI();
    showScreen('title');
    lastTime = performance.now();
    requestAnimationFrame(tick);
  });
})();

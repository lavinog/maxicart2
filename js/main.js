/* Maxi Cart 2 — Main Controller: 100% Canvas Menus, WebGL Phosphor CRT, Keyboard/Gamepad & Touch */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var app = {
    screen: 'title',
    prevScreen: 'title',
    rulesReturnScreen: 'cc',
    mode: 'gp',
    cc: 100,
    p1Char: 'maxi',
    p2Char: 'tito',
    charPickStage: 1,
    selectedCup: 'puppy',
    selectedTrack: 'bark_park',
    mpTransport: 'lan',
    mpJoinMode: false,
    mpOverlayVisible: false,

    gpTrackIdx: 0,
    gpTotals: {},

    race: null,
    renderer: null,
    crt: null,
    menus: null,
    demoTrack: null,
    demoS: 0,
    demoTime: 0,

    // Side-profile Title Parade racers!
    paradeRacers: [],
    padPrev: { up: false, down: false, left: false, right: false, a: false, b: false, start: false }
  };

  function $(id) { return document.getElementById(id); }

  function updateTouchControlsVisibility() {
    var s = window.MaxiCart.Storage.getSettings();
    var show = (app.screen === 'race') && !!s.touchControls && app.mode !== '2p';
    var el = $('touch-controls');
    if (el) el.classList.toggle('hidden', !show);
    if (!show) {
      if (app.resetTouchInputs) {
        app.resetTouchInputs();
      } else {
        var ts = window.MaxiCart.TouchState;
        Object.keys(ts).forEach(function (k) { ts[k] = (k === 'steer') ? 0 : false; });
      }
    }
  }

  function syncMpOverlay() {
    var box = $('mp-code-overlay');
    if (!box) return;
    var net = window.MaxiCart.Net;
    if (app.screen !== 'mp' || !app.mpJoinMode || !net) {
      box.classList.add('hidden');
      app.mpOverlayVisible = false;
      return;
    }

    var outRow = $('mp-out-row');
    var inRow = $('mp-in-row');
    var inLbl = $('mp-in-label');
    var inInp = $('mp-in-code');
    var submitBtn = $('mp-submit-btn');

    if (inLbl) inLbl.textContent = 'ROOM';
    if (inInp) inInp.placeholder = 'ENTER 5-CHAR ROOM CODE...';
    if (submitBtn) submitBtn.textContent = 'JOIN';
    if (outRow) outRow.classList.add('hidden');
    if (inRow) inRow.classList.remove('hidden');
    box.classList.remove('hidden');
    app.mpOverlayVisible = true;
  }

  function showScreen(name, defaultFocusId) {
    app.screen = name;
    var inRace = (name === 'race');
    window.MaxiCart.inRace = inRace;
    if (app.menus) app.menus.setScreen(name, defaultFocusId || null);
    updateTouchControlsVisibility();
    syncMpOverlay();
  }

  function applyCanvasScale() {
    var s = window.MaxiCart.Storage.getSettings();
    var raceCv = $('race-canvas');
    var crtCv = $('crt-gl-canvas');
    var snapOn = !!s.pixelSnap;
    var scale = 0;

    var shell = $('game-shell');
    var vw = (shell && shell.clientWidth) || window.innerWidth || 640;
    var vh = (shell && shell.clientHeight) || window.innerHeight || 360;
    var dpr = window.devicePixelRatio || 1;
    var physW = Math.floor(vw * dpr);
    var physH = Math.floor(vh * dpr);
    var fitScale = Math.min(physW / 640, physH / 360);
    var effectiveScale = fitScale;

    if (snapOn && raceCv) {
      scale = Math.floor(fitScale);
      if (scale >= 1) {
        effectiveScale = scale;
        var cssW = ((scale * 640) / dpr) + 'px';
        var cssH = ((scale * 360) / dpr) + 'px';
        raceCv.style.width = cssW;
        raceCv.style.height = cssH;
        raceCv.style.maxWidth = 'none';
        raceCv.style.maxHeight = 'none';
        if (crtCv) {
          crtCv.style.width = cssW;
          crtCv.style.height = cssH;
          crtCv.style.maxWidth = 'none';
          crtCv.style.maxHeight = 'none';
        }
      } else {
        snapOn = false;
      }
    }

    if (!snapOn) {
      if (raceCv) {
        raceCv.style.width = '';
        raceCv.style.height = '';
        raceCv.style.maxWidth = '';
        raceCv.style.maxHeight = '';
      }
      if (crtCv) {
        crtCv.style.width = '';
        crtCv.style.height = '';
        crtCv.style.maxWidth = '';
        crtCv.style.maxHeight = '';
      }
    }

    app.pixelSnapScale = scale;
    // RGB phosphor triads require > 1x physical resolution (at 1x, 3:1 downsampling lands on green subpixels!)
    app.canUsePhosphor = effectiveScale > 1.01;
    if (app.crt && app.crt.enabled) app.crt.resize();
  }

  function applySettingsToUI() {
    applyCanvasScale();
    var s = window.MaxiCart.Storage.getSettings();
    window.MaxiCart.Audio.setSettings(s);
    var rawCrtMode = s.crtMode || (s.crt ? 'phosphor' : 'off');
    var crtMode = (rawCrtMode === 'phosphor' && !app.canUsePhosphor) ? 'off' : rawCrtMode;
    var crtEl = $('crt-overlay');
    var raceCv = $('race-canvas');
    var useGlPhosphor = (crtMode === 'phosphor' && app.crt && app.crt.supported);
    if (app.crt) app.crt.setEnabled(useGlPhosphor);
    if (crtEl) {
      crtEl.classList.toggle('hidden', crtMode === 'off');
      crtEl.classList.toggle('crt-scanlines', crtMode === 'scanlines');
      crtEl.classList.toggle('crt-phosphor-gl', useGlPhosphor);
      crtEl.classList.toggle('crt-phosphor', crtMode === 'phosphor' && !useGlPhosphor);
    }
    if (raceCv) raceCv.classList.toggle('crt-phosphor-canvas', crtMode === 'phosphor' && !useGlPhosphor);
    updateTouchControlsVisibility();
  }

  function initTitleParade() {
    var chars = window.MaxiCart.Characters;
    app.paradeRacers = chars.map(function (c, idx) {
      return {
        charDef: c,
        x: idx * 88 - 30,
        laneY: (idx % 2 === 0) ? 14 : 25,
        speed: 58 + (c.stats.speed * 5),
        wheelPhase: idx * 0.7,
        hopZ: 0,
        hopVz: 0
      };
    });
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
      finishTimeLimit: (st.finishTimeLimit === undefined || st.finishTimeLimit === null) ? 30 : st.finishTimeLimit,
      disabledItems: Array.isArray(st.disabledItems) ? st.disabledItems : [],
      trackId: trackId,
      p1CharId: app.p1Char,
      p2CharId: app.p2Char,
      onFinish: handleRaceFinish
    });
    showScreen('race');
    window.MaxiCart.Audio.startMusic(built.def.musicTheme, false);
  }

  function startNetHostRace() {
    var net = window.MaxiCart.Net;
    if (!net || net.role !== 'host') return;
    window.MaxiCart.Audio.unlock();
    var lobby = net.lobby;
    var st = window.MaxiCart.Storage.getSettings();
    var built = window.MaxiCart.buildTrack(lobby.trackId);
    var raceId = net.beginHostRace();
    app.mode = 'net_host';
    app.cc = lobby.cc;
    app.selectedTrack = lobby.trackId;
    var dropOnHit = (lobby.dropItemOnHit !== undefined) ? !!lobby.dropItemOnHit : (st.dropItemOnHit !== false);
    var finLimit = (lobby.finishTimeLimit !== undefined && lobby.finishTimeLimit !== null)
      ? lobby.finishTimeLimit
      : ((st.finishTimeLimit === undefined || st.finishTimeLimit === null) ? 30 : st.finishTimeLimit);
    var disItems = Array.isArray(lobby.disabledItems)
      ? lobby.disabledItems.slice()
      : (Array.isArray(st.disabledItems) ? st.disabledItems.slice() : []);
    app.race = new window.MaxiCart.RaceSession({
      mode: 'net_host',
      raceId: raceId,
      cc: lobby.cc,
      aiDifficulty: st.aiDifficulty || 'normal',
      laps: lobby.laps || st.laps || 3,
      racerCount: lobby.racerCount || st.racerCount || window.MaxiCart.Characters.length,
      dropItemOnHit: dropOnHit,
      finishTimeLimit: finLimit,
      disabledItems: disItems,
      trackId: lobby.trackId,
      netPlayers: lobby.players,
      localPlayerIdx: 0,
      onFinish: handleRaceFinish
    });
    net.broadcastRaceStart({
      raceId: raceId,
      trackId: lobby.trackId,
      cc: lobby.cc,
      laps: app.race.totalLaps,
      racerCount: app.race.racerCount,
      dropItemOnHit: app.race.dropItemOnHit,
      finishTimeLimit: app.race.finishTimeLimit,
      disabledItems: disItems,
      roster: app.race.spawnRoster
    });
    showScreen('race');
    window.MaxiCart.Audio.startMusic(built.def.musicTheme, false);
  }

  function startNetClientRace(cfg) {
    var net = window.MaxiCart.Net;
    if (!net || !cfg) return;
    window.MaxiCart.Audio.unlock();
    var built = window.MaxiCart.buildTrack(cfg.trackId);
    net.activeRaceId = cfg.raceId || 0;
    app.mode = 'net_client';
    app.cc = cfg.cc || 100;
    app.selectedTrack = cfg.trackId;
    app.race = new window.MaxiCart.RaceSession({
      mode: 'net_client',
      raceId: cfg.raceId || 0,
      cc: cfg.cc || 100,
      laps: cfg.laps || 3,
      racerCount: cfg.racerCount || 12,
      dropItemOnHit: cfg.dropItemOnHit !== false,
      finishTimeLimit: cfg.finishTimeLimit !== undefined ? cfg.finishTimeLimit : 30,
      disabledItems: Array.isArray(cfg.disabledItems) ? cfg.disabledItems : [],
      trackId: cfg.trackId,
      netRoster: cfg.roster || [],
      localPlayerIdx: net.localSlot || 1,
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
    var trackDef = window.MaxiCart.getTrackDef(results.trackId);
    var p1Row = results.rows.filter(function (r) { return r.playerIdx === 0; })[0] || results.rows[0];
    var newHighScore = window.MaxiCart.Storage.saveTrackScore(results.trackId, p1Row.score || 0, p1Row.charId);

    var title = 'FINISH!';
    var subtitle = '';
    var showNext = false;
    var nextLabel = 'NEXT TRACK';
    var showRetry = true;

    if (results.mode === 'tt') {
      var recRes = window.MaxiCart.Storage.saveTimeTrial(
        results.trackId, p1Row.timeMs, p1Row.bestLapMs, p1Row.charId, results.ghostRecord
      );
      title = recRes.newRaceRecord ? 'NEW TRACK RECORD!' : 'TIME TRIAL COMPLETE!';
      subtitle = trackDef.name + ' - ' + window.MaxiCart.formatMs(p1Row.timeMs) +
        ' | LAP ' + window.MaxiCart.formatMs(p1Row.bestLapMs) +
        ' | ' + (p1Row.score || 0) + ' PTS' + (recRes.newRaceRecord ? ' (GHOST SAVED!)' : '');
      showNext = false;
      showRetry = true;
    } else if (results.mode === 'gp') {
      results.rows.forEach(function (r) {
        app.gpTotals[r.charId] = (app.gpTotals[r.charId] || 0) + r.points;
      });
      var cup = window.MaxiCart.getCup(app.selectedCup);
      var isLast = app.gpTrackIdx >= cup.tracks.length - 1;
      title = trackDef.name.toUpperCase() + ' - FINISH!';
      subtitle = cup.name + ' RACE ' + (app.gpTrackIdx + 1) + '/' + cup.tracks.length +
        ' \u2022 #' + p1Row.pos + ' (+' + p1Row.points + ' PTS) \u2022 SCORE ' + (p1Row.score || 0) +
        (newHighScore ? ' (NEW HI!)' : '');
      showNext = true;
      nextLabel = isLast ? 'VIEW PODIUM!' : 'NEXT TRACK ->';
      showRetry = false;
    } else if (results.mode === 'net_host' || results.mode === 'net_client') {
      var mySlot = window.MaxiCart.Net ? (window.MaxiCart.Net.localSlot || 0) : 0;
      var myRow = results.rows.filter(function (r) { return r.isHuman && r.playerIdx === mySlot; })[0] || p1Row;
      title = trackDef.name.toUpperCase() + ' - ONLINE FINISH!';
      subtitle = (results.mode === 'net_host' ? 'HOST' : ('P' + (mySlot + 1))) + ' FINISHED #' + myRow.pos +
        ' • SCORE ' + (myRow.score || 0) + (myRow.dnf ? ' (DNF)' : (' • ' + window.MaxiCart.formatMs(myRow.timeMs)));
      showNext = false;
      showRetry = (results.mode === 'net_host');
    } else {
      title = trackDef.name.toUpperCase() + ' - RESULTS';
      subtitle = results.mode === '2p'
        ? '2-PLAYER SPLIT-SCREEN FINISH!'
        : (p1Row.dnf
          ? ('TIME UP (DNF) - #' + p1Row.pos + ' \u2022 SCORE ' + (p1Row.score || 0))
          : ('FINISHED #' + p1Row.pos + ' IN ' + window.MaxiCart.formatMs(p1Row.timeMs) +
            ' \u2022 SCORE ' + (p1Row.score || 0) + (newHighScore ? ' (NEW HI!)' : '')));
      showNext = false;
      showRetry = true;
    }

    app.menus.resultsData = {
      mode: results.mode,
      title: title,
      subtitle: subtitle,
      rows: results.rows,
      awards: Array.isArray(results.awards) ? results.awards : [],
      highlights: Array.isArray(results.highlights) ? results.highlights : [],
      showNext: showNext,
      nextLabel: nextLabel,
      showRetry: showRetry
    };
    app.menus.resultsTab = 'standings';

    if (app.race && app.race.startHighlightReel) {
      app.race.startHighlightReel(results.highlights);
    }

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

    var confetti = [];
    for (var ci = 0; ci < 56; ci++) {
      confetti.push({
        x: Math.random() * 460,
        y: Math.random() * 192,
        vy: 22 + Math.random() * 32,
        col: ['#ffd700', '#ff4d6d', '#38bdf8', '#4ade80', '#c084fc'][ci % 5]
      });
    }

    app.menus.podiumState = {
      title: cup.name.toUpperCase() + ' (' + app.cc + 'CC) CHAMPIONS!',
      top3: [standings[0].charDef, standings[1].charDef, standings[2].charDef],
      line1: '1ST: ' + standings[0].charDef.name + ' (' + standings[0].pts + ') | 2ND: ' +
        standings[1].charDef.name + ' (' + standings[1].pts + ') | 3RD: ' +
        standings[2].charDef.name + ' (' + standings[2].pts + ')',
      line2: medal
        ? ('YOU EARNED THE ' + medal.toUpperCase() + ' TROPHY!')
        : ('YOU FINISHED #' + p1Rank + ' OVERALL - RACE AGAIN FOR THE PODIUM!'),
      medal: medal,
      t: 0,
      confetti: confetti
    };

    showScreen('podium');
    window.MaxiCart.Audio.startMusic('victory', false);
  }

  function setRacePaused(paused) {
    if (!app.race) return;
    if (paused) {
      app.race.paused = true;
      window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
      if (app.race.mode === 'net_host' && window.MaxiCart.Net) {
        window.MaxiCart.Net.broadcastRacePause(true);
      }
      var defId = (app.race.mode === 'net_client' && app.race.hostPaused) ? 'pause_settings' : 'pause_resume';
      showScreen('pause', defId);
    } else {
      if (app.race.mode === 'net_client' && app.race.hostPaused) return;
      app.race.paused = false;
      if (app.race.mode === 'net_host' && window.MaxiCart.Net) {
        window.MaxiCart.Net.broadcastRacePause(false);
      }
      showScreen('race');
    }
  }

  function togglePause() {
    if (!app.race) return;
    if (app.screen === 'race') {
      setRacePaused(true);
    } else if (app.screen === 'pause') {
      setRacePaused(false);
    }
  }

  function toggleMute() {
    var s = window.MaxiCart.Storage.getSettings();
    window.MaxiCart.Storage.updateSettings({ muted: !s.muted });
    applySettingsToUI();
  }

  function syncMenuMusic() {
    var s = window.MaxiCart.Storage.getSettings();
    var on = s.menuMusic !== false;
    if (on) {
      window.MaxiCart.Audio.startMusic('title', false);
    } else if (window.MaxiCart.Audio.currentTheme === 'title' || !app.race) {
      window.MaxiCart.Audio.stopMusic();
    }
  }

  function toggleMenuMusic() {
    window.MaxiCart.Audio.unlock();
    var s = window.MaxiCart.Storage.getSettings();
    var nextOn = s.menuMusic === false;
    window.MaxiCart.Storage.updateSettings({ menuMusic: nextOn });
    window.MaxiCart.Audio.sfxClick();
    syncMenuMusic();
  }

  function canFullscreen() {
    var root = document.documentElement;
    return !!(root && (root.requestFullscreen || root.webkitRequestFullscreen));
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function toggleFullscreen() {
    window.MaxiCart.Audio.unlock();
    window.MaxiCart.Audio.sfxClick();
    if (!canFullscreen()) return;
    if (isFullscreen()) {
      var exitFn = document.exitFullscreen || document.webkitExitFullscreen;
      if (exitFn) {
        try {
          var ep = exitFn.call(document);
          if (ep && ep.catch) ep.catch(function () {});
        } catch (e) {}
      }
      try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
    } else {
      var root = document.documentElement;
      var reqFn = root.requestFullscreen || root.webkitRequestFullscreen;
      if (reqFn) {
        try {
          var rp = reqFn.call(root, { navigationUI: 'hide' });
          var onEntered = function () {
            if (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) {
              try {
                if (screen.orientation && screen.orientation.lock) {
                  var lp = screen.orientation.lock('landscape');
                  if (lp && lp.catch) lp.catch(function () {});
                }
              } catch (e) {}
            }
            applySettingsToUI();
          };
          if (rp && rp.then) {
            rp.then(onEntered).catch(function () {
              // Fallback without options object for older browsers
              try {
                var rp2 = reqFn.call(root);
                if (rp2 && rp2.then) rp2.then(onEntered).catch(function () {});
              } catch (e2) {}
            });
          } else {
            onEntered();
          }
        } catch (e) {}
      }
    }
  }

  function triggerBackAction(silent) {
    if (app.screen === 'race' || app.screen === 'pause') {
      togglePause();
      return;
    }
    if (!silent) window.MaxiCart.Audio.sfxClick();
    if (app.screen === 'mp') {
      if (app.mpJoinMode) {
        app.mpJoinMode = false;
        syncMpOverlay();
      } else {
        showScreen('title', 'title_mp');
      }
    }
    else if (app.screen === 'mp_lobby') {
      if (window.MaxiCart.Net) window.MaxiCart.Net.disconnect(true);
      app.mpJoinMode = false;
      showScreen('mp', 'mp_2p');
    }
    else if (app.screen === 'cc') showScreen(app.mode === '2p' ? 'mp' : 'title', app.mode === '2p' ? 'mp_2p' : 'title_gp');
    else if (app.screen === 'chars') {
      if (app.mode === '2p' && app.charPickStage === 2) {
        app.charPickStage = 1;
      } else {
        showScreen(app.mode === 'tt' ? 'title' : 'cc');
      }
    } else if (app.screen === 'tracks') {
      app.charPickStage = 1;
      showScreen('chars');
    } else if (app.screen === 'settings') {
      showScreen(app.prevScreen || 'title');
    } else if (app.screen === 'controls') {
      showScreen(app.prevScreen || 'title');
    } else if (app.screen === 'rules') {
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') {
        window.MaxiCart.Net.syncHostRulesFromStorage();
      }
      showScreen(app.rulesReturnScreen || 'cc');
    } else if (app.screen === 'highlights') {
      showScreen('results');
    }
  }

  // --- UNIFIED MENU ACTIONS CALLED BY CANVAS WIDGETS ---
  var menuActions = {
    togglePause: togglePause,
    toggleMute: toggleMute,
    toggleMenuMusic: toggleMenuMusic,
    canFullscreen: canFullscreen,
    isFullscreen: isFullscreen,
    toggleFullscreen: toggleFullscreen,

    action: function (act) {
      window.MaxiCart.Audio.unlock();
      window.MaxiCart.Audio.sfxClick();
      if (act === 'start-gp') { app.mode = 'gp'; showScreen('cc', 'cc_100'); }
      else if (act === 'start-quick') { app.mode = 'quick'; showScreen('cc', 'cc_100'); }
      else if (act === 'start-tt') { app.mode = 'tt'; app.cc = 100; app.charPickStage = 1; showScreen('chars', 'char_' + app.p1Char); }
      else if (act === 'open-mp') {
        app.mpStatusTitle = '';
        app.mpStatusDesc = '';
        app.mpTransport = 'online';
        app.mpJoinMode = false;
        showScreen('mp', 'mp_2p');
      }
      else if (act === 'mp-leave') {
        if (window.MaxiCart.Net) window.MaxiCart.Net.disconnect(true);
        app.mpJoinMode = false;
        showScreen('mp', 'mp_2p');
      }
      else if (act === 'mp-host-online') {
        app.mpTransport = 'online';
        app.mpJoinMode = false;
        if (window.MaxiCart.Net) window.MaxiCart.Net.disconnect(true);
        window.MaxiCart.Net.hostOnlineRoom(app.p1Char, app.cc, app.selectedTrack);
        showScreen('mp_lobby', 'mpl_start');
      }
      else if (act === 'mp-join-prompt') {
        app.mpTransport = 'online';
        app.mpJoinMode = true;
        if ($('mp-in-code')) $('mp-in-code').value = '';
        syncMpOverlay();
        if ($('mp-in-code')) { try { $('mp-in-code').focus(); } catch (e) {} }
      }
      else if (act === 'mp-copy-room') {
        var rc = window.MaxiCart.Net ? window.MaxiCart.Net.roomCode : '';
        if (rc && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(rc).catch(function () {});
        }
        if (window.MaxiCart.Net && rc) window.MaxiCart.Net.setStatus('COPIED ROOM CODE: ' + rc, '');
      }
      else if (act === 'mp-start-race') {
        startNetHostRace();
      }
      else if (act === 'start-2p') { app.mode = '2p'; showScreen('cc', 'cc_100'); }
      else if (act === 'open-controls') { app.prevScreen = app.screen; showScreen('controls', 'ctrl_close'); }
      else if (act === 'close-controls') { showScreen(app.prevScreen || 'title'); }
      else if (act === 'open-settings') { app.prevScreen = app.screen; applySettingsToUI(); showScreen('settings'); }
      else if (act === 'open-settings-pause') { app.prevScreen = 'pause'; applySettingsToUI(); showScreen('settings'); }
      else if (act === 'close-settings') { showScreen(app.prevScreen || 'title'); }
      else if (act === 'open-rules') { app.rulesReturnScreen = app.screen; showScreen('rules', 'rules_done'); }
      else if (act === 'close-rules') {
        if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') {
          window.MaxiCart.Net.syncHostRulesFromStorage();
        }
        showScreen(app.rulesReturnScreen || 'cc');
      }
      else if (act === 'back') { triggerBackAction(true); }
      else if (act === 'resume') { setRacePaused(false); }
      else if (act === 'restart-race') {
        if (app.race) {
          if (app.race.mode === 'net_host') startNetHostRace();
          else if (app.race.mode !== 'net_client') startRace(app.race.track.id);
        }
      }
      else if (act === 'quit-menu' || act === 'podium-menu') {
        if (app.race && (app.race.mode === 'net_host' || app.race.mode === 'net_client')) {
          if (app.race.mode === 'net_host' && window.MaxiCart.Net) window.MaxiCart.Net.broadcastReturnLobby();
          app.race = null;
          window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
          syncMenuMusic();
          showScreen('mp_lobby');
        } else {
          app.race = null;
          window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
          syncMenuMusic();
          showScreen('title', 'title_gp');
        }
      }
    },

    mpCycleChar: function (dir) {
      var chars = window.MaxiCart.Characters;
      var net = window.MaxiCart.Net;
      var curId = app.p1Char;
      if (net && net.lobby && net.lobby.players) {
        for (var i = 0; i < net.lobby.players.length; i++) {
          if (net.lobby.players[i].slot === net.localSlot) { curId = net.lobby.players[i].charId; break; }
        }
      }
      var idx = 0;
      for (var j = 0; j < chars.length; j++) if (chars[j].id === curId) { idx = j; break; }
      var nextC = chars[(idx + dir + chars.length) % chars.length];
      app.p1Char = nextC.id;
      window.MaxiCart.Audio.sfxPetVoice(nextC.voice);
      if (net) net.setLocalChar(nextC.id);
    },

    mpCycleTrack: function (dir) {
      var net = window.MaxiCart.Net;
      if (!net || net.role !== 'host') return;
      var list = window.MaxiCart.TRACK_DEFS;
      var idx = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id === net.lobby.trackId) { idx = i; break; }
      var nextT = list[(idx + dir + list.length) % list.length];
      app.selectedTrack = nextT.id;
      window.MaxiCart.Audio.sfxClick();
      net.updateHostLobby({ trackId: nextT.id });
    },

    mpSetCC: function (ccVal) {
      var net = window.MaxiCart.Net;
      if (!net || net.role !== 'host') return;
      app.cc = ccVal;
      window.MaxiCart.Audio.sfxClick();
      net.updateHostLobby({ cc: ccVal });
    },

    mpKickPlayer: function (slot) {
      var net = window.MaxiCart.Net;
      if (!net || net.role !== 'host') return;
      window.MaxiCart.Audio.sfxClick();
      net.kickPlayer(slot);
    },

    mpToggleReady: function () {
      var net = window.MaxiCart.Net;
      if (!net || net.role !== 'client') return;
      window.MaxiCart.Audio.sfxClick();
      net.toggleClientReady();
    },

    pickCC: function (ccVal) {
      window.MaxiCart.Audio.unlock();
      window.MaxiCart.Audio.sfxClick();
      app.cc = ccVal || 100;
      app.charPickStage = 1;
      showScreen('chars', 'char_' + app.p1Char);
    },

    previewChar: function (charId) {
      var c = window.MaxiCart.getCharacter(charId);
      if (!c) return;
      var is2P = app.mode === '2p';
      if (!is2P || app.charPickStage === 1) {
        app.p1Char = c.id;
        if (is2P && app.p2Char === app.p1Char) app.p2Char = c.id === 'maxi' ? 'tito' : 'maxi';
      } else {
        if (c.id === app.p1Char) return;
        app.p2Char = c.id;
      }
      window.MaxiCart.Audio.sfxPetVoice(c.voice);
    },

    selectChar: function (charId, confirmImmediately) {
      this.previewChar(charId);
      if (confirmImmediately) {
        this.confirmChar();
      }
    },

    confirmChar: function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.mode === '2p' && app.charPickStage === 1) {
        app.charPickStage = 2;
        if (app.p2Char === app.p1Char) app.p2Char = app.p1Char === 'maxi' ? 'tito' : 'maxi';
        if (app.menus) app.menus.focusId = 'char_' + app.p2Char;
        return;
      }
      showScreen('tracks', 'trk_' + app.selectedTrack);
    },

    selectTrack: function (cupId, trackId, startImmediately) {
      window.MaxiCart.Audio.sfxClick();
      app.selectedCup = cupId;
      app.selectedTrack = trackId;
      if (startImmediately) {
        this.startSelected();
      }
    },

    startSelected: function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.mode === 'gp') startGrandPrix();
      else startRace(app.selectedTrack);
    },

    resultsNext: function () {
      window.MaxiCart.Audio.sfxClick();
      var cup = window.MaxiCart.getCup(app.selectedCup);
      app.gpTrackIdx++;
      if (app.gpTrackIdx < cup.tracks.length) startRace(cup.tracks[app.gpTrackIdx]);
      else showPodium();
    },

    resultsRetry: function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.race && app.race.mode === 'net_host') startNetHostRace();
      else if (app.race) startRace(app.race.track.id);
    },

    resultsMenu: function () {
      window.MaxiCart.Audio.sfxClick();
      if (app.race && (app.race.mode === 'net_host' || app.race.mode === 'net_client')) {
        if (app.race.mode === 'net_host' && window.MaxiCart.Net) window.MaxiCart.Net.broadcastReturnLobby();
        app.race = null;
        syncMenuMusic();
        showScreen('mp_lobby');
        return;
      }
      app.race = null;
      syncMenuMusic();
      showScreen('title', 'title_gp');
    },

    openHighlights: function () {
      if (!app.race || !app.race.hasHighlightReel || !app.race.hasHighlightReel()) return;
      window.MaxiCart.Audio.sfxClick();
      showScreen('highlights', 'hl_back');
    },

    closeHighlights: function () {
      window.MaxiCart.Audio.sfxClick();
      showScreen('results');
    },

    stepHighlight: function (dir) {
      if (!app.race || !app.race.nextHighlightClip) return;
      window.MaxiCart.Audio.sfxClick();
      app.race.nextHighlightClip(dir);
    },

    setResultsTab: function (tab) {
      if (!app.menus) return;
      window.MaxiCart.Audio.sfxClick();
      app.menus.resultsTab = (tab === 'awards') ? 'awards' : 'standings';
    },

    setMusicVol: function (v) {
      window.MaxiCart.Storage.updateSettings({ musicVol: Math.max(0, Math.min(1, v)) });
      applySettingsToUI();
    },

    setSfxVol: function (v) {
      window.MaxiCart.Storage.updateSettings({ sfxVol: Math.max(0, Math.min(1, v)) });
      applySettingsToUI();
    },

    setSoundMode: function (mode) {
      var val = (mode === 'retro') ? 'retro' : 'hifi';
      window.MaxiCart.Storage.updateSettings({ soundMode: val });
      applySettingsToUI();
      window.MaxiCart.Audio.sfxClick();
    },

    setCrtMode: function (mode) {
      if (mode === 'phosphor' && !app.canUsePhosphor) return;
      window.MaxiCart.Storage.updateSettings({ crtMode: mode, crt: mode !== 'off' });
      window.MaxiCart.Audio.sfxClick();
      applySettingsToUI();
    },

    setPixelSnap: function (on) {
      window.MaxiCart.Storage.updateSettings({ pixelSnap: !!on });
      window.MaxiCart.Audio.sfxClick();
      applySettingsToUI();
    },

    setMinimap: function (on) {
      window.MaxiCart.Storage.updateSettings({ minimap: !!on });
      window.MaxiCart.Audio.sfxClick();
      applySettingsToUI();
    },

    setDebugVisuals: function (on) {
      window.MaxiCart.Storage.updateSettings({ debugVisuals: !!on });
      window.MaxiCart.Audio.sfxClick();
    },

    setTouchControls: function (on) {
      window.MaxiCart.Storage.updateSettings({ touchControls: !!on });
      window.MaxiCart.Audio.sfxClick();
      applySettingsToUI();
    },

    setDifficulty: function (diff) {
      window.MaxiCart.Storage.updateSettings({ aiDifficulty: diff });
      window.MaxiCart.Audio.sfxClick();
      applySettingsToUI();
    },

    setSignalRelay: function (mode) {
      var val = (mode === 'backup') ? 'backup' : 'gcp';
      window.MaxiCart.Storage.updateSettings({ signalRelay: val });
      if (window.MaxiCart.Net && window.MaxiCart.Net.syncSignalUrl) {
        window.MaxiCart.Net.syncSignalUrl();
      }
      window.MaxiCart.Audio.sfxClick();
    },

    resetSave: function () {
      window.MaxiCart.Storage.resetAll();
      window.MaxiCart.Audio.sfxClick();
      if (app.menus) app.menus.resetFlashTimer = 1.2;
    },

    setLaps: function (n) {
      window.MaxiCart.Storage.updateSettings({ laps: Math.max(1, Math.min(9, n)) });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    setRacers: function (n) {
      var maxC = window.MaxiCart.Characters.length;
      window.MaxiCart.Storage.updateSettings({ racerCount: Math.max(2, Math.min(maxC, n)) });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    setDropItem: function (on) {
      window.MaxiCart.Storage.updateSettings({ dropItemOnHit: !!on });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    cycleFinishLimit: function () {
      var order = [30, 45, 60, 0, 15];
      var s = window.MaxiCart.Storage.getSettings();
      var cur = (s.finishTimeLimit === undefined || s.finishTimeLimit === null) ? 30 : (parseInt(s.finishTimeLimit, 10) || 0);
      var idx = order.indexOf(cur);
      var next = order[(idx + 1) % order.length];
      window.MaxiCart.Storage.updateSettings({ finishTimeLimit: next });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    toggleItem: function (itemId) {
      var curS = window.MaxiCart.Storage.getSettings();
      var curDis = Array.isArray(curS.disabledItems) ? curS.disabledItems.slice() : [];
      var idx = curDis.indexOf(itemId);
      if (idx === -1) curDis.push(itemId);
      else curDis.splice(idx, 1);
      window.MaxiCart.Storage.updateSettings({ disabledItems: curDis });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    setAllItems: function (enableAll) {
      var dis = enableAll ? [] : (window.MaxiCart.ALL_ITEMS || []).slice();
      window.MaxiCart.Storage.updateSettings({ disabledItems: dis });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    },

    resetRules: function () {
      window.MaxiCart.Storage.updateSettings({
        laps: 3,
        racerCount: window.MaxiCart.Characters.length,
        dropItemOnHit: true,
        finishTimeLimit: 30,
        disabledItems: []
      });
      if (window.MaxiCart.Net && window.MaxiCart.Net.role === 'host') window.MaxiCart.Net.syncHostRulesFromStorage();
      window.MaxiCart.Audio.sfxClick();
    }
  };

  // --- PHONE MULTI-TOUCH JOYSTICK + DRIFT/BACK/USE + UNIFIED CANVAS POINTERS (MENUS + TAP HONK/ITEM) ---
  function bindInputs() {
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

    var activePointers = {};
    var canvasPointers = {};
    var joyPointerId = null;
    var joyState = { gas: false, brake: false, left: false, right: false, steer: 0 };

    function syncTouchState() {
      Object.keys(ts).forEach(function (k) { ts[k] = (k === 'steer') ? 0 : false; });
      if (joyState.gas) ts.gas = true;
      if (joyState.brake) ts.brake = true;
      if (joyState.left) ts.left = true;
      if (joyState.right) ts.right = true;
      ts.steer = joyState.steer;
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

    // Virtual Rectangular Steering / Gas-Brake Pad (independent X & Y axes so full steering works while accelerating!)
    if (joyEl && knobEl) {
      function updateJoystickFromEvent(e) {
        var rect = joyEl.getBoundingClientRect();
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.5;
        var maxX = Math.max(1, rect.width * 0.40);
        var maxY = Math.max(1, rect.height * 0.36);
        var dx = e.clientX - cx;
        var dy = e.clientY - cy;
        var kx = Math.max(-maxX, Math.min(maxX, dx));
        var ky = Math.max(-maxY, Math.min(maxY, dy));
        knobEl.style.transform = 'translate(' + Math.round(kx) + 'px,' + Math.round(ky) + 'px)';

        var nx = kx / maxX;
        var ny = ky / maxY;

        // Independent horizontal steering: full -1..+1 range regardless of forward/reverse thumb height!
        var STEER_DEADZONE = 0.16;
        var STEER_EXP = 1.65;
        var absNx = Math.abs(nx);
        var steerVal = 0;
        if (absNx > STEER_DEADZONE) {
          var t = Math.min(1, (absNx - STEER_DEADZONE) / (1 - STEER_DEADZONE));
          steerVal = (nx < 0 ? -1 : 1) * Math.pow(t, STEER_EXP);
        }

        joyState.gas = ny < -0.14;
        joyState.brake = ny > 0.30;
        joyState.steer = steerVal;
        joyState.left = steerVal < -0.02;
        joyState.right = steerVal > 0.02;
        syncTouchState();
      }

      function resetJoystick() {
        joyPointerId = null;
        joyState.gas = joyState.brake = joyState.left = joyState.right = false;
        joyState.steer = 0;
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

    app.resetTouchInputs = function () {
      activePointers = {};
      canvasPointers = {};
      joyPointerId = null;
      joyState.gas = joyState.brake = joyState.left = joyState.right = false;
      joyState.steer = 0;
      if (joyEl) joyEl.classList.remove('active');
      if (knobEl) knobEl.style.transform = 'translate(0px,0px)';
      syncTouchState();
    };

    var touchPauseBtn = $('touch-pause-btn');
    if (touchPauseBtn) {
      touchPauseBtn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        window.MaxiCart.Audio.unlock();
        window.MaxiCart.Audio.sfxClick();
        togglePause();
      });
    }

    // Bottom-right Touch Action Buttons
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

    // Unlock Web Audio & start menu music on first user gesture (mouse, touch, or keyboard!)
    function unlockAndStartMenuAudio() {
      window.MaxiCart.Audio.unlock();
      if (!app.race && !window.MaxiCart.Audio.currentTheme) {
        syncMenuMusic();
      }
    }
    window.addEventListener('pointerdown', unlockAndStartMenuAudio);
    window.addEventListener('keydown', unlockAndStartMenuAudio);
    window.addEventListener('touchstart', unlockAndStartMenuAudio, { passive: true });

    // Unified Canvas Pointer Handling: Menus, Sliders, Parade Tap, HUD Pause/SFX, Tap-to-Honk & Tap-Item-Box!
    var raceCv = $('race-canvas');
    if (raceCv) {
      function toCanvasCoords(e) {
        var rect = raceCv.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return null;
        return {
          x: ((e.clientX - rect.left) / rect.width) * raceCv.width,
          y: ((e.clientY - rect.top) / rect.height) * raceCv.height
        };
      }
      function hitRect(px, py, r) {
        return r && px >= r.x && px <= (r.x + r.w) && py >= r.y && py <= (r.y + r.h);
      }

      raceCv.addEventListener('pointermove', function (e) {
        var pt = toCanvasCoords(e);
        if (!pt || !app.menus) return;
        var over = app.menus.handlePointerMove(pt.x, pt.y);
        raceCv.style.cursor = over ? 'pointer' : 'default';
      });

      raceCv.addEventListener('pointerleave', function () {
        if (app.menus) {
          app.menus.hoverId = null;
          app.menus.handlePointerUp();
        }
        raceCv.style.cursor = 'default';
      });

      raceCv.addEventListener('pointerdown', function (e) {
        var pt = toCanvasCoords(e);
        if (!pt) return;
        window.MaxiCart.Audio.unlock();

        // Check Canvas Menu widgets first (including in-race top-right II PAUSE / SFX ON!)
        if (app.menus && app.menus.handlePointerDown(pt.x, pt.y)) {
          e.preventDefault();
          if (app.menus.draggingId && raceCv.setPointerCapture) {
            try { raceCv.setPointerCapture(e.pointerId); } catch (err) {}
          }
          return;
        }

        // Direct Race-Canvas Taps: Tap Player Kart to Honk, Tap/Hold Top Item Box to Use Item!
        if (app.screen !== 'race' || !app.race || !app.renderer) return;
        var zones = app.renderer.tapZones || {};
        var itemZone = zones.itemBox || { x: 286, y: 2, w: 68, h: 66 };
        var playerZone = zones.player || { x: 245, y: 205, w: 150, h: 125 };

        if (hitRect(pt.x, pt.y, itemZone)) {
          e.preventDefault();
          if (raceCv.setPointerCapture) {
            try { raceCv.setPointerCapture(e.pointerId); } catch (err) {}
          }
          canvasPointers[e.pointerId] = 'item';
          syncTouchState();
        } else if (hitRect(pt.x, pt.y, playerZone)) {
          e.preventDefault();
          if (raceCv.setPointerCapture) {
            try { raceCv.setPointerCapture(e.pointerId); } catch (err) {}
          }
          canvasPointers[e.pointerId] = 'horn';
          syncTouchState();
        }
      });

      var canvasRelease = function (e) {
        if (app.menus) app.menus.handlePointerUp();
        if (!canvasPointers[e.pointerId]) return;
        delete canvasPointers[e.pointerId];
        syncTouchState();
      };
      raceCv.addEventListener('pointerup', canvasRelease);
      raceCv.addEventListener('pointercancel', canvasRelease);
    }

    // Multiplayer Copy/Paste Code Overlay Controls
    var copyBtn = $('mp-copy-btn');
    var pasteBtn = $('mp-paste-btn');
    var submitBtn = $('mp-submit-btn');
    var outInp = $('mp-out-code');
    var inInp = $('mp-in-code');

    function submitMpCode() {
      var net = window.MaxiCart.Net;
      if (!net || !inInp) return;
      var val = inInp.value.trim();
      if (!val) return;
      window.MaxiCart.Audio.unlock();
      window.MaxiCart.Audio.sfxClick();
      app.mpTransport = 'online';
      app.mpJoinMode = false;
      net.disconnect(true);
      net.joinOnlineRoom(val);
      showScreen('mp_lobby', 'mpl_ready');
    }

    if (copyBtn && outInp) {
      copyBtn.addEventListener('click', function () {
        var text = outInp.value;
        if (!text) return;
        outInp.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).catch(function () {
            try { document.execCommand('copy'); } catch (e) {}
          });
        } else {
          try { document.execCommand('copy'); } catch (e) {}
        }
        copyBtn.textContent = 'COPIED!';
        setTimeout(function () { copyBtn.textContent = 'COPY'; }, 1200);
      });
    }
    if (pasteBtn && inInp) {
      pasteBtn.addEventListener('click', function () {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function (txt) {
            if (txt) inInp.value = txt.trim();
            inInp.focus();
          }).catch(function () { inInp.focus(); });
        } else {
          inInp.focus();
        }
      });
    }
    if (submitBtn) submitBtn.addEventListener('click', submitMpCode);
    if (inInp) {
      inInp.addEventListener('keydown', function (e) {
        if (e.code === 'Enter') { e.preventDefault(); submitMpCode(); }
      });
    }

    // Global Keyboard Navigation Across ALL Canvas Menus + In-Race Pause/Mute/Debug
    window.addEventListener('keydown', function (e) {
      if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) {
        if (e.code === 'Escape') document.activeElement.blur();
        return;
      }
      if (e.code === 'F3') {
        e.preventDefault();
        var curDbg = !!window.MaxiCart.Storage.getSettings().debugVisuals;
        window.MaxiCart.Storage.updateSettings({ debugVisuals: !curDbg });
        return;
      }
      if (app.screen === 'race') {
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); togglePause(); }
        else if (e.code === 'KeyM') toggleMute();
        return;
      }

      if (app.screen === 'chars' && window.MaxiCart.Storage.getSettings().debugVisuals && app.menus) {
        if (e.code === 'KeyQ' || e.code === 'BracketLeft') {
          e.preventDefault();
          app.menus.stepDebugCharDir(-1);
          window.MaxiCart.Audio.sfxClick();
          return;
        }
        if (e.code === 'KeyE' || e.code === 'BracketRight') {
          e.preventDefault();
          app.menus.stepDebugCharDir(1);
          window.MaxiCart.Audio.sfxClick();
          return;
        }
        if (e.code === 'KeyR') {
          e.preventDefault();
          app.menus.toggleDebugCharAuto();
          window.MaxiCart.Audio.sfxClick();
          return;
        }
      }

      if (app.screen === 'highlights') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); menuActions.stepHighlight(-1); return; }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); menuActions.stepHighlight(1); return; }
        if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP') { e.preventDefault(); menuActions.closeHighlights(); return; }
      }

      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); app.menus.moveFocus(0, -1); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); app.menus.moveFocus(0, 1); }
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); app.menus.moveFocus(-1, 0); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); app.menus.moveFocus(1, 0); }
      else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); app.menus.activateFocused(); }
      else if (e.code === 'Escape' || e.code === 'Backspace' || e.code === 'KeyP') { e.preventDefault(); triggerBackAction(); }
      else if (e.code === 'KeyM') toggleMute();
    });

    window.addEventListener('blur', function () {
      activePointers = {};
      canvasPointers = {};
      if (app.menus) app.menus.handlePointerUp();
      if (joyEl && knobEl) {
        joyPointerId = null;
        joyState.gas = joyState.brake = joyState.left = joyState.right = false;
        joyState.steer = 0;
        joyEl.classList.remove('active');
        knobEl.style.transform = 'translate(0px,0px)';
      }
      syncTouchState();
    });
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
        else if (app.screen === 'title') app.menus.activateFocused();
      }
      if (app.screen !== 'race' && app.menus) {
        if (st.up && !app.padPrev.up) app.menus.moveFocus(0, -1);
        if (st.down && !app.padPrev.down) app.menus.moveFocus(0, 1);
        if (st.left && !app.padPrev.left) app.menus.moveFocus(-1, 0);
        if (st.right && !app.padPrev.right) app.menus.moveFocus(1, 0);
        if (st.a && !app.padPrev.a) app.menus.activateFocused();
        if (st.b && !app.padPrev.b) triggerBackAction();
      }
      app.padPrev = st;
    } catch (e) {}
  }

  var lastTime = null;
  var fpsFrames = 0;
  var fpsAccumSec = 0;
  window.MaxiCart.liveFps = 60;

  // Lightweight Zero-Allocation Per-Frame Function Profiler (active ONLY when Debug Visuals is ON!)
  var PERF_KEYS = ['mode7', 'spr', 'sky', 'karts', 'phys', 'aud', 'hud', 'crt', 'tot'];
  var perfCur = {};
  var perfSum = {};
  var perfMax = {};
  var perfAvg = {};
  var perfPeak = {};
  for (var pki = 0; pki < PERF_KEYS.length; pki++) {
    var pk = PERF_KEYS[pki];
    perfCur[pk] = 0;
    perfSum[pk] = 0;
    perfMax[pk] = 0;
    perfAvg[pk] = 0;
    perfPeak[pk] = 0;
  }
  var perfFrames = 0;
  var perfWindowSec = 0;
  var Perf = {
    enabled: false,
    keys: PERF_KEYS,
    avg: perfAvg,
    peak: perfPeak,
    drawListCount: 0,
    particleCount: 0,
    beginFrame: function () {
      for (var i = 0; i < PERF_KEYS.length; i++) perfCur[PERF_KEYS[i]] = 0;
      this.drawListCount = 0;
    },
    add: function (key, ms) {
      perfCur[key] = (perfCur[key] || 0) + ms;
    },
    endFrame: function (totalMs, rawDt) {
      perfCur.tot = totalMs;
      for (var i = 0; i < PERF_KEYS.length; i++) {
        var k = PERF_KEYS[i];
        var v = perfCur[k];
        perfSum[k] += v;
        if (v > perfMax[k]) perfMax[k] = v;
      }
      perfFrames++;
      perfWindowSec += rawDt;
      if (perfWindowSec >= 0.25 && perfFrames > 0) {
        var inv = 1 / perfFrames;
        for (var j = 0; j < PERF_KEYS.length; j++) {
          var kj = PERF_KEYS[j];
          perfAvg[kj] = perfSum[kj] * inv;
          perfPeak[kj] = perfMax[kj];
          perfSum[kj] = 0;
          perfMax[kj] = 0;
        }
        perfFrames = 0;
        perfWindowSec = 0;
      }
    }
  };
  window.MaxiCart.Perf = Perf;

  function tick(now) {
    requestAnimationFrame(tick);
    var rawDt = lastTime === null ? 0.016 : Math.max(0.0001, (now - lastTime) / 1000);
    var dt = Math.max(0, Math.min(0.05, rawDt));
    lastTime = now;

    // Smoothed live FPS tracker (updates every 0.25s for crisp, non-jittery readout!)
    if (rawDt < 1.0) {
      fpsFrames++;
      fpsAccumSec += rawDt;
      if (fpsAccumSec >= 0.25) {
        window.MaxiCart.liveFps = Math.round(fpsFrames / fpsAccumSec);
        fpsFrames = 0;
        fpsAccumSec = 0;
      }
    }

    pollGamepadMenus();

    var stRender = window.MaxiCart.Storage.getSettings();
    var showDbg = !!stRender.debugVisuals;
    Perf.enabled = showDbg;
    var frameT0 = 0;
    if (showDbg) {
      frameT0 = performance.now();
      Perf.beginFrame();
    }

    if (app.race && (app.screen === 'race' || app.screen === 'pause' || app.screen === 'results' || app.screen === 'highlights' || app.screen === 'settings' || app.screen === 'rules')) {
      if (app.screen === 'race') app.race.update(dt);
      if (showDbg) Perf.particleCount = app.race.particles ? app.race.particles.length : 0;
      if ((app.screen === 'results' || app.screen === 'highlights') && app.race.hasHighlightReel && app.race.hasHighlightReel()) {
        app.race.renderHighlightReel(app.renderer, dt);
      } else {
        var showMM = stRender.minimap !== false;
        app.race.render(app.renderer, showMM, showDbg);
      }
    } else {
      if (showDbg) Perf.particleCount = 0;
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

    // Draw active canvas menu (or in-race corner PAUSE/SFX buttons) directly onto #race-canvas!
    if (app.menus && app.renderer) {
      var tMenu0 = showDbg ? performance.now() : 0;
      app.menus.render(app.renderer.ctx, app, menuActions, dt);
      if (showDbg) Perf.add('hud', performance.now() - tMenu0);
    }

    // Show compact FPS + timing strip on non-race screens when Debug Visuals is ON!
    if (showDbg && app.screen !== 'race' && app.renderer) {
      var rctx = app.renderer.ctx;
      var fpsVal = window.MaxiCart.liveFps || 0;
      var fpsCol = fpsVal >= 55 ? '#4ade80' : (fpsVal >= 35 ? '#ffd54f' : '#ff5e5e');
      var totMs = (Perf.avg.tot || 0).toFixed(1);
      var m7Ms = (Perf.avg.mode7 || 0).toFixed(1);
      var crtMs = (Perf.avg.crt || 0).toFixed(1);
      var menuStrip = 'FPS:' + fpsVal + ' TOT:' + totMs + 'MS M7:' + m7Ms + ' CRT:' + crtMs;
      var stripW = menuStrip.length * 6 + 10;
      var stripX = (app.screen === 'mp_lobby') ? (634 - stripW) : 6;
      rctx.fillStyle = 'rgba(8,12,26,0.86)';
      rctx.fillRect(stripX, 342, stripW, 14);
      rctx.strokeStyle = '#38f2ff';
      rctx.lineWidth = 1;
      rctx.strokeRect(stripX + 0.5, 342.5, stripW - 1, 13);
      window.MaxiCart.drawPixelText(rctx, menuStrip, stripX + 5, 346, 1, fpsCol, 'left', '#000');
    }

    // Run pixel-locked WebGL RGB phosphor shader OVER the complete composited canvas (game + menus)!
    if (app.crt && app.crt.enabled) {
      var tCrt0 = showDbg ? performance.now() : 0;
      app.crt.render();
      if (showDbg) Perf.add('crt', performance.now() - tCrt0);
    }

    if (showDbg && rawDt < 1.0) {
      Perf.endFrame(performance.now() - frameT0, rawDt);
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var dbgParam = params.get('debug');
      if (dbgParam === '1' || dbgParam === 'true') {
        window.MaxiCart.Storage.updateSettings({ debugVisuals: true });
      } else if (dbgParam === '0' || dbgParam === 'false') {
        window.MaxiCart.Storage.updateSettings({ debugVisuals: false });
      }
    } catch (e) {}
    window.MaxiCart.initSprites();
    app.renderer = new window.MaxiCart.Renderer($('race-canvas'));
    app.crt = new window.MaxiCart.CRTDisplay($('crt-gl-canvas'), $('race-canvas'));
    app.menus = new window.MaxiCart.CanvasMenus();
    app.demoTrack = window.MaxiCart.buildTrack('bark_park');
    applySettingsToUI();
    window.addEventListener('resize', applySettingsToUI);
    document.addEventListener('fullscreenchange', applySettingsToUI);
    document.addEventListener('webkitfullscreenchange', applySettingsToUI);
    initTitleParade();
    bindInputs();
    if (window.MaxiCart.Net) {
      window.MaxiCart.Net.setCallbacks({
        onStatus: function () { syncMpOverlay(); },
        onLobbyUpdate: function () { syncMpOverlay(); },
        onRaceStart: function (cfg) { startNetClientRace(cfg); },
        onRacePause: function (paused) {
          if (!app.race || app.race.mode !== 'net_client') return;
          app.race.hostPaused = !!paused;
          app.race.paused = !!paused;
          if (paused) {
            window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
            if (app.screen === 'race') showScreen('pause', 'pause_settings');
          } else {
            if (app.screen === 'pause') {
              showScreen('race');
            } else if (app.screen === 'settings' && app.prevScreen === 'pause') {
              app.prevScreen = 'race';
            }
          }
        },
        onSnapshot: function (snap) {
          if (app.race && app.race.mode === 'net_client') app.race.applyNetSnapshot(snap);
        },
        onRaceResults: function (results) {
          if (app.race && app.race.mode === 'net_client') {
            window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
            window.MaxiCart.Audio.startMusic('victory', false);
            handleRaceFinish(results);
          }
        },
        onReturnLobby: function () {
          app.race = null;
          window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
          syncMenuMusic();
          showScreen('mp_lobby');
        },
        onDisconnect: function () {
          app.mpJoinMode = false;
          if (app.race && app.race.mode === 'net_client') {
            app.race = null;
            window.MaxiCart.Audio.setEngine(false, 0, false, false, 0);
            syncMenuMusic();
            showScreen('mp_lobby');
          }
          syncMpOverlay();
        }
      });
    }
    showScreen('title', 'title_gp');
    // Attempt immediate menu music start on load (plays right away if browser permits autoplay,
    // or begins on the very first click/key/touch/gamepad gesture when AudioContext resumes!)
    window.MaxiCart.Audio.unlock();
    syncMenuMusic();
    lastTime = null;
    requestAnimationFrame(tick);
  });
})();

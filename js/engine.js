/* Maxi Cart 2 — Racing Engine: Silky Powerslide Drifting, Twin Road Tire Marks, Barrier Sliding & Fair AI */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var TOTAL_LAPS = 3;
  var GP_POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  var RANK_SCORE_RATE = [0, 50, 40, 32, 26, 22, 18, 15, 12, 10, 8, 6, 0]; // pts/sec in 1st..12th (last place = 0)
  var FINISH_SCORE_BONUS = [1000, 750, 550, 420, 320, 240, 180, 140, 100, 70, 50, 30];
  var KART_WALL_RADIUS = 12; // Full kart-width barrier collision radius!
  // Precomputed 16-point perimeter unit vectors for silky-smooth wall normal estimation & exact depenetration
  var WALL_DIRS_X = [];
  var WALL_DIRS_Y = [];
  for (var wdi = 0; wdi < 16; wdi++) {
    var wdA = (wdi / 16) * Math.PI * 2;
    WALL_DIRS_X.push(Math.cos(wdA));
    WALL_DIRS_Y.push(Math.sin(wdA));
  }
  // Weighted rank-bracket item pools:
  // - All ranks (including 1st) can roll Squeaky Toy and Leash Swap.
  // - All non-1st ranks (2nd through last) can roll Catnip Star.
  var ITEM_POOL_FIRST = [
    { id: 'yarn', w: 25 },
    { id: 'biscuit_pack', w: 22 },
    { id: 'tennis', w: 21 },
    { id: 'treat', w: 16 },
    { id: 'squeaky', w: 8 },
    { id: 'leash', w: 8 }
  ];
  var ITEM_POOL_CONTENDER = [
    { id: 'squeaky', w: 18 },
    { id: 'triple_treat', w: 13 },
    { id: 'treat', w: 13 },
    { id: 'leash', w: 12 },
    { id: 'tennis', w: 10 },
    { id: 'yarn', w: 10 },
    { id: 'milk', w: 8 },
    { id: 'spaghetti', w: 8 },
    { id: 'star', w: 6 },
    { id: 'biscuit_pack', w: 5 }
  ];
  var ITEM_POOL_MID = [
    { id: 'squeaky', w: 14 },
    { id: 'treat', w: 13 },
    { id: 'triple_treat', w: 12 },
    { id: 'tennis', w: 11 },
    { id: 'leash', w: 11 },
    { id: 'yarn', w: 10 },
    { id: 'milk', w: 9 },
    { id: 'spaghetti', w: 9 },
    { id: 'star', w: 7 },
    { id: 'biscuit_pack', w: 7 },
    { id: 'turkey', w: 3 }
  ];
  var ITEM_POOL_BACK = [
    { id: 'triple_treat', w: 18 },
    { id: 'star', w: 16 },
    { id: 'milk', w: 14 },
    { id: 'spaghetti', w: 13 },
    { id: 'leash', w: 12 },
    { id: 'squeaky', w: 11 },
    { id: 'turkey', w: 4 },
    { id: 'squirrel', w: 4 }
  ];
  var ALL_ITEMS = ['biscuit_pack', 'treat', 'triple_treat', 'tennis', 'squeaky', 'yarn', 'star', 'squirrel', 'turkey', 'leash', 'milk', 'spaghetti'];
  var ITEM_META = [
    { id: 'biscuit_pack', name: 'Biscuit Pack' },
    { id: 'treat',        name: 'Zoomies Treat' },
    { id: 'triple_treat', name: 'Triple Treats' },
    { id: 'tennis',       name: 'Tennis Ball' },
    { id: 'squeaky',      name: 'Squeaky Toy' },
    { id: 'yarn',         name: 'Yarn Ball' },
    { id: 'star',         name: 'Catnip Star' },
    { id: 'squirrel',     name: 'Squirrel!' },
    { id: 'turkey',       name: 'Flying Turkey' },
    { id: 'leash',        name: 'Leash Swap' },
    { id: 'milk',         name: 'Milk' },
    { id: 'spaghetti',    name: 'Spaghetti Bowl' }
  ];

  var AI_DIFFICULTY = {
    easy:   { label: 'EASY',   paceMult: 0.95, rbMin: -0.10, rbMax: 0.03, itemDelayMult: 1.25, driftEnabled: false, steerThresh: 0.11, skillSpread: 0.08 },
    normal: { label: 'NORMAL', paceMult: 1.00, rbMin: -0.07, rbMax: 0.08, itemDelayMult: 1.00, driftEnabled: true,  steerThresh: 0.07, skillSpread: 0.11 },
    hard:   { label: 'HARD',   paceMult: 1.09, rbMin: -0.03, rbMax: 0.13, itemDelayMult: 0.65, driftEnabled: true,  steerThresh: 0.04, skillSpread: 0.09 }
  };

  var CC_CONFIG = {
    50:  { speedBase: 146, accelScale: 0.94, aiPace: 0.83 },
    100: { speedBase: 176, accelScale: 1.00, aiPace: 0.93 },
    150: { speedBase: 204, accelScale: 1.08, aiPace: 1.01 }
  };

  function normAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  // --- INPUT MANAGER (Keyboard + Phone Multi-Touch + Native Chrome Gamepad API) ---
  var keys = {};
  window.MaxiCart.TouchState = { left: false, right: false, steer: 0, gas: false, brake: false, drift: false, item: false, horn: false, rear: false };
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) {
      if (window.MaxiCart.inRace) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  function readInput(playerIndex, is2P) {
    var inp = { gas: false, brake: false, left: false, right: false, steer: 0, drift: false, item: false, horn: false, rear: false, throwBack: false };
    var analogSteer = 0;
    if (!is2P) {
      var ts = window.MaxiCart.TouchState;
      inp.gas = !!(keys.ArrowUp || keys.KeyW || ts.gas);
      inp.brake = !!(keys.ArrowDown || keys.KeyS || ts.brake);
      inp.left = !!(keys.ArrowLeft || keys.KeyA);
      inp.right = !!(keys.ArrowRight || keys.KeyD);
      if (typeof ts.steer === 'number' && ts.steer !== 0) {
        analogSteer = Math.max(-1, Math.min(1, ts.steer));
      } else {
        if (ts.left) inp.left = true;
        if (ts.right) inp.right = true;
      }
      inp.drift = !!(keys.Space || keys.ShiftLeft || keys.ShiftRight || ts.drift);
      inp.item = !!(keys.KeyX || keys.KeyE || keys.Enter || keys.KeyZ || ts.item);
      inp.horn = !!(keys.KeyH || keys.KeyC || keys.KeyQ || ts.horn);
      inp.rear = !!(keys.KeyV || ts.rear);
    } else if (playerIndex === 0) {
      inp.gas = !!keys.KeyW;
      inp.brake = !!keys.KeyS;
      inp.left = !!keys.KeyA;
      inp.right = !!keys.KeyD;
      inp.drift = !!(keys.ShiftLeft || keys.Space);
      inp.item = !!(keys.KeyE || keys.KeyF);
      inp.horn = !!keys.KeyQ;
      inp.rear = !!keys.KeyR;
    } else {
      inp.gas = !!keys.ArrowUp;
      inp.brake = !!keys.ArrowDown;
      inp.left = !!keys.ArrowLeft;
      inp.right = !!keys.ArrowRight;
      inp.drift = !!(keys.ShiftRight || keys.Slash);
      inp.item = !!(keys.Enter || keys.Period);
      inp.horn = !!keys.Quote;
      inp.rear = !!keys.Backslash;
    }

    try {
      var pads = navigator.getGamepads ? navigator.getGamepads() : [];
      var pad = pads && pads[playerIndex];
      if (pad && pad.connected) {
        var ax = pad.axes[0] || 0;
        if (ax < -0.25 || (pad.buttons[14] && pad.buttons[14].pressed)) inp.left = true;
        if (ax > 0.25 || (pad.buttons[15] && pad.buttons[15].pressed)) inp.right = true;
        if ((pad.buttons[0] && pad.buttons[0].pressed) || (pad.buttons[7] && pad.buttons[7].value > 0.2)) inp.gas = true;
        if ((pad.buttons[1] && pad.buttons[1].pressed) || (pad.buttons[6] && pad.buttons[6].value > 0.2)) inp.brake = true;
        if (pad.buttons[5] && pad.buttons[5].pressed) inp.drift = true;
        if ((pad.buttons[2] && pad.buttons[2].pressed) || (pad.buttons[4] && pad.buttons[4].pressed)) inp.item = true;
        if (pad.buttons[3] && pad.buttons[3].pressed) inp.rear = true;
        if ((pad.buttons[10] && pad.buttons[10].pressed) || (pad.buttons[11] && pad.buttons[11].pressed)) inp.horn = true;
        if (pad.buttons[13] && pad.buttons[13].pressed) inp.throwBack = true;
      }
    } catch (e) {}

    var digitalSteer = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    inp.steer = digitalSteer !== 0 ? digitalSteer : analogSteer;
    if (inp.steer < -0.01) inp.left = true;
    else if (inp.steer > 0.01) inp.right = true;

    return inp;
  }

  function RaceSession(opts) {
    var saved = window.MaxiCart.Storage.getSettings();
    this.mode = opts.mode;
    this.cc = opts.cc || 100;
    this.ccCfg = CC_CONFIG[this.cc] || CC_CONFIG[100];
    var diffKey = opts.aiDifficulty || saved.aiDifficulty || 'normal';
    this.aiDifficulty = AI_DIFFICULTY[diffKey] ? diffKey : 'normal';
    this.aiCfg = AI_DIFFICULTY[this.aiDifficulty];
    this.track = window.MaxiCart.buildTrack(opts.trackId);
    // Wipe previous race's tire marks cleanly on start!
    this.track.clearSkidMarks();

    // Custom Race Rules (laps, racer count, drop item on hit, allowed items!)
    this.totalLaps = Math.max(1, Math.min(9, parseInt(opts.laps || saved.laps || TOTAL_LAPS, 10) || TOTAL_LAPS));
    var maxChars = window.MaxiCart.Characters.length;
    var reqRacers = parseInt(opts.racerCount || saved.racerCount || maxChars, 10) || maxChars;
    this.racerCount = this.mode === 'tt' ? 1 : Math.max(2, Math.min(maxChars, reqRacers));
    this.dropItemOnHit = (opts.dropItemOnHit !== undefined) ? !!opts.dropItemOnHit : (saved.dropItemOnHit !== false);
    var rawLimit = (opts.finishTimeLimit !== undefined) ? opts.finishTimeLimit : saved.finishTimeLimit;
    this.finishTimeLimit = (rawLimit === undefined || rawLimit === null) ? 30 : Math.max(0, parseInt(rawLimit, 10) || 0);
    var disabled = Array.isArray(opts.disabledItems) ? opts.disabledItems : (Array.isArray(saved.disabledItems) ? saved.disabledItems : []);
    this.allowedItems = ALL_ITEMS.filter(function (id) { return disabled.indexOf(id) === -1; });

    this.p1CharId = opts.p1CharId || 'maxi';
    this.p2CharId = opts.p2CharId || 'tito';
    this.netPlayers = Array.isArray(opts.netPlayers) ? opts.netPlayers : null;
    this.netRoster = Array.isArray(opts.netRoster) ? opts.netRoster : null;
    this.localPlayerIdx = (opts.localPlayerIdx !== undefined) ? opts.localPlayerIdx : 0;
    this.raceId = opts.raceId || 0;
    this.netSnapAccum = 0;
    this.netInputAccum = 0;
    this.lastSentInputSig = '';
    this.localInputSeq = 0;
    this.pendingInputs = [];
    this._ackedPrevDrift = false;
    this._hostSnapSeq = 0;
    this._lastClientSnapSeq = 0;
    this._hostProcessedInputSeq = {};
    this._nextHazardId = 0;
    this.onFinish = opts.onFinish || function () {};

    this.paused = false;
    this.finishedAllHumans = false;
    this.finishDelayTimer = 0;
    this.cutoffActive = false;
    this.cutoffTimer = 0;
    this.cutoffLastBeep = 6;
    this.elapsedMs = 0;
    this.timeSec = 0;
    this.countdownTimer = 3.2;
    this.lastBeepCount = 4;
    this.goBannerTimer = 0;
    this.finalLapMusicTriggered = false;

    // End-of-Race Highlights & 20Hz Local Replay Buffer
    this.replayFrames = [];
    this.replayAccum = 0;
    this.highlightEvents = [];
    this._lastLeaderId = -1;
    this._lastLeadChangeT = -10;
    this._firstFinisherTimeMs = 0;
    this._firstFinisherName = '';
    this._photoFinishLogged = false;
    this.highlightReel = null;

    this.itemBoxes = (this.mode === 'tt' || this.allowedItems.length === 0)
      ? []
      : this.track.itemBoxes.map(function (b) { return { x: b.x, y: b.y, cooldown: 0 }; });
    this.coins = this.track.coins.map(function (c) { return { x: c.x, y: c.y, cooldown: 0 }; });
    this.hazards = [];
    this.particles = [];
    this.lavaSteamAccum = 0;
    this.movers = this.track.moversDef.map(function (m) {
      return {
        type: m.type,
        variant: m.variant || 'taxi',
        s: m.s,
        s0: m.s,
        lane: m.lane || 0,
        dir: m.dir || 1,
        amp: m.amp || 0,
        speed: m.speed || 1,
        zigFreq: m.zigFreq || 0.28,
        phase: m.phase || 0,
        angle: 0,
        x: 0,
        y: 0
      };
    });
    this.updateMovers(0);

    this.ghostRecord = [];
    this.ghostSampleAccum = 0;
    this.ghostPlayback = null;
    this.ghostState = { visible: false, x: 0, y: 0, angle: 0, charId: this.p1CharId };
    if (this.mode === 'tt') {
      var rec = window.MaxiCart.Storage.getRecord(this.track.id);
      if (rec && rec.ghost && rec.ghost.length > 2) {
        this.ghostPlayback = rec.ghost;
        this.ghostState.charId = rec.charId || this.p1CharId;
        this.ghostState.visible = true;
      }
    }

    this.karts = [];
    this.humanKarts = [];
    this.spawnKarts();
  }

  RaceSession.prototype.spawnKarts = function () {
    var allChars = window.MaxiCart.Characters;
    var order = [];
    if (this.netRoster && this.netRoster.length > 0) {
      for (var nr = 0; nr < this.netRoster.length; nr++) {
        var rItem = this.netRoster[nr];
        order.push({
          charDef: window.MaxiCart.getCharacter(rItem.charId),
          isHuman: !!rItem.isHuman,
          playerIdx: rItem.playerIdx,
          playerName: rItem.playerName || ''
        });
      }
    } else if (this.mode === 'net_host' && this.netPlayers && this.netPlayers.length > 0) {
      var usedIds = {};
      for (var np = 0; np < this.netPlayers.length; np++) usedIds[this.netPlayers[np].charId] = true;
      var aiPool = allChars.filter(function (c) { return !usedIds[c.id]; });
      var aiNeed = Math.max(0, Math.min(aiPool.length, (this.racerCount || allChars.length) - this.netPlayers.length));
      for (var a = 0; a < aiNeed; a++) {
        order.push({ charDef: aiPool[a], isHuman: false, playerIdx: -1, playerName: '' });
      }
      for (var nh = 0; nh < this.netPlayers.length; nh++) {
        var pl = this.netPlayers[nh];
        order.push({
          charDef: window.MaxiCart.getCharacter(pl.charId),
          isHuman: true,
          playerIdx: pl.slot,
          playerName: pl.name || ('P' + (pl.slot + 1))
        });
      }
    } else if (this.mode === 'tt') {
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0, playerName: 'P1' });
    } else {
      var aiChars = allChars.filter(function (c) {
        if (c.id === this.p1CharId) return false;
        if (this.mode === '2p' && c.id === this.p2CharId) return false;
        return true;
      }, this);
      var humanCount = this.mode === '2p' ? 2 : 1;
      var aiTargetCount = Math.max(0, Math.min(aiChars.length, (this.racerCount || allChars.length) - humanCount));
      for (var i = 0; i < aiTargetCount; i++) {
        order.push({ charDef: aiChars[i], isHuman: false, playerIdx: -1, playerName: '' });
      }
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0, playerName: 'P1' });
      if (this.mode === '2p') {
        order.push({ charDef: window.MaxiCart.getCharacter(this.p2CharId), isHuman: true, playerIdx: 1, playerName: 'P2' });
      }
    }

    this.spawnRoster = order.map(function (e) {
      return { charId: e.charDef.id, isHuman: e.isHuman, playerIdx: e.playerIdx, playerName: e.playerName || '' };
    });

    var wps = this.track.waypoints;
    var nWp = wps.length;
    var self = this;

    order.forEach(function (entry, idx) {
      var row = Math.floor(idx / 2);
      var col = idx % 2;
      var backSteps = 2 + row * 2;
      var wpIdx = (nWp - backSteps) % nWp;
      var wp = wps[wpIdx];
      var lat = (col === 0 ? -1 : 1) * 20;
      var c = entry.charDef;

      var baseTop = self.ccCfg.speedBase * (0.91 + c.stats.speed * 0.036);
      var kart = {
        charId: c.id,
        charDef: c,
        isHuman: entry.isHuman,
        playerIdx: entry.playerIdx,
        playerName: entry.playerName || (entry.isHuman ? ('P' + (entry.playerIdx + 1)) : ''),
        x: wp.x + wp.nx * lat,
        y: wp.y + wp.ny * lat,
        z: 0,
        vz: 0,
        angle: wp.angle,
        velAngle: wp.angle,   // Actual travel direction (lags behind nose for true powerslides!)
        camAngle: wp.angle,
        speed: 0,
        baseMaxSpeed: baseTop,
        maxSpeed: baseTop,
        accel: (116 + c.stats.accel * 17) * self.ccCfg.accelScale,
        turnRate: 2.00 + c.stats.handling * 0.16,
        weight: 0.72 + c.stats.weight * 0.18,
        coins: 0,

        // Silky Powerslide Drift State
        driftDir: 0,
        driftSlip: 0,         // Smooth lateral slip angle (-0.42..+0.42 rad)
        driftCharge: 0,
        smokeAccum: 0,
        startRevTime: 0,
        startRevSmoke: 0,
        wallBumpCooldown: 0,
        prevDriftHeld: false,
        prevItemHeld: false,
        prevHornHeld: false,

        // Timers & Status
        boostTimer: 0,
        draftTimer: 0,
        draftCooldown: 0,
        draftEmitAccum: 0,
        starTimer: 0,
        giantTimer: 0,
        flattenTimer: 0,
        mudTimer: 0,
        freezeTimer: 0,
        lavaHopCooldown: 0,
        lavaSpinTimer: 0,
        waterSplashCooldown: 0,
        surfaceEmitAccum: 0,
        offBranchTimer: 0,
        sauceTimer: 0,
        sauceMax: 8.5,
        sauceSeed: 1,
        furTimer: 0,
        furMax: 3.2,
        furSeed: 1,
        furCooldown: 0,
        spinTimer: 0,
        squirrelTimer: 0,
        fallTimer: 0,
        hornTimer: 0,
        celebrateTimer: 0,
        lexiGlitchTimer: 0,
        lexiGlitchDur: 0.95,
        lexiGlitchSeed: 1,
        lexiGlitchCooldown: 0,
        bannerTimer: 0,
        bannerText: '',
        bannerColor: '#ffd54f',
        seenBiscuitTip: false,
        wrongWayTimer: 0,
        debugDotTan: 1,
        debugDotAhead: 1,
        debugDistToWp: 0,
        animPhase: 0,
        suspY: 0,
        suspV: 0,
        _prevSuspZ: 0,
        _prevSuspVz: 0,

        // Live Score & Position-Hold Rate
        score: 0,
        placeHoldSec: 0,
        prevRank: idx + 1,
        scorePopTimer: 0,
        scorePopText: '',

        // Items
        item: self.mode === 'tt' ? 'triple_treat' : null,
        itemCharges: self.mode === 'tt' ? 3 : 0,
        holdingYarn: false,
        itemSpinTimer: 0,
        itemSpinPreview: 'treat',
        itemTickAccum: 0,

        // Progress & Laps
        wpIdx: wpIdx,
        lap: 1,
        sectorMask: 0,
        progress: -0.05 - idx * 0.004,
        rank: idx + 1,
        finished: false,
        dnf: false,
        finishTimeMs: 0,
        lapStartMs: 0,
        bestLapMs: Infinity,

        // End-of-Race Award Stats
        statHitsLanded: 0,
        statHitsTaken: 0,
        statDriftBoosts: 0,
        statItemsUsed: 0,
        statWorstRank: idx + 1,
        statLeadTime: 0,

        // AI personality (scaled by 3-level AI Difficulty!)
        aiLane: (Math.random() - 0.5) * 0.56,
        aiLaneTimer: 2 + Math.random() * 4,
        aiSkill: self.ccCfg.aiPace * self.aiCfg.paceMult * (0.94 + Math.random() * self.aiCfg.skillSpread),
        aiItemDelay: (1.5 + Math.random() * 2.5) * self.aiCfg.itemDelayMult
      };

      self.karts.push(kart);
      if (kart.isHuman) self.humanKarts.push(kart);
    });
  };

  RaceSession.prototype.updateMovers = function (t) {
    var rw = this.track.def.roadWidth;
    for (var i = 0; i < this.movers.length; i++) {
      var m = this.movers[i];
      if (m.type === 'car') {
        var curS = ((m.s0 + m.dir * m.speed * t) % 1 + 1) % 1;
        m.s = curS;
        var cwp = this.track.sampleAtS(curS);
        m.x = cwp.x + cwp.nx * (rw * m.lane);
        m.y = cwp.y + cwp.ny * (rw * m.lane);
        m.angle = m.dir > 0 ? cwp.angle : normAngle(cwp.angle + Math.PI);
      } else if (m.type === 'roomba') {
        var rS = ((m.s0 + m.dir * m.speed * t) % 1 + 1) % 1;
        m.s = rS;
        var rwp = this.track.sampleAtS(rS);
        var maxOff = Math.min(m.amp || rw * 0.38, rw * 0.40);
        // C1-smooth crisp zig-zag (straight diagonal sweeps with clean bumper bounce at road edges!)
        var zFreq = m.zigFreq || 0.28;
        var zFrac = ((t * zFreq + m.phase) % 1 + 1) % 1;
        var tri = 1 - 4 * Math.abs(zFrac - 0.5);
        var aTri = Math.abs(tri);
        var zig = aTri > 0.88
          ? (tri >= 0 ? 1 : -1) * (0.88 + 0.06 * (2 * ((aTri - 0.88) / 0.12) - Math.pow((aTri - 0.88) / 0.12, 2)))
          : tri;
        var lat = (zig / 0.94) * maxOff;
        m.x = rwp.x + rwp.nx * lat;
        m.y = rwp.y + rwp.ny * lat;
        // True diagonal heading angle along the zig-zag path
        var rS2 = ((m.s0 + m.dir * m.speed * (t + 0.03)) % 1 + 1) % 1;
        var rwp2 = this.track.sampleAtS(rS2);
        var zFrac2 = (((t + 0.03) * zFreq + m.phase) % 1 + 1) % 1;
        var tri2 = 1 - 4 * Math.abs(zFrac2 - 0.5);
        var aTri2 = Math.abs(tri2);
        var zig2 = aTri2 > 0.88
          ? (tri2 >= 0 ? 1 : -1) * (0.88 + 0.06 * (2 * ((aTri2 - 0.88) / 0.12) - Math.pow((aTri2 - 0.88) / 0.12, 2)))
          : tri2;
        var lat2 = (zig2 / 0.94) * maxOff;
        m.angle = Math.atan2((rwp2.y + rwp2.ny * lat2) - m.y, (rwp2.x + rwp2.nx * lat2) - m.x);
      } else if (m.type === 'longhorn') {
        var lwp = this.track.sampleAtS(m.s0);
        m.s = m.s0;
        m.x = lwp.x + lwp.nx * (rw * m.lane);
        m.y = lwp.y + lwp.ny * (rw * m.lane);
        m.angle = lwp.angle;
      } else {
        var wp = this.track.sampleAtS(m.s);
        var off = Math.sin(t * m.speed + m.phase) * Math.min(m.amp, rw * 0.36);
        m.x = wp.x + wp.nx * off;
        m.y = wp.y + wp.ny * off;
        m.angle = wp.angle;
      }
    }
  };

  RaceSession.prototype.spawnParticle = function (x, y, z, vx, vy, vz, size, color, life, sprite, gravity) {
    if (this.particles.length > 100) this.particles.shift();
    this.particles.push({
      x: x, y: y, z: z, vx: vx, vy: vy, vz: vz,
      size: size, color: color, life: life, maxLife: life,
      sprite: sprite || null, gravity: gravity || 0
    });
  };

  RaceSession.prototype.spawnFurBurst = function (x, y, z, count) {
    var furCols = ['#f5ede0', '#e8dac2', '#cbb494', '#a68763', '#d6cfc7', '#736150'];
    var n = count || 14;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      var spd = 18 + Math.random() * 44;
      var ox = (Math.random() - 0.5) * 14;
      var oy = (Math.random() - 0.5) * 14;
      this.spawnParticle(
        x + ox, y + oy, z + Math.random() * 4,
        Math.cos(a) * spd, Math.sin(a) * spd,
        56 + Math.random() * 64,
        5.0 + Math.random() * 3.4,
        furCols[i % furCols.length],
        0.72 + Math.random() * 0.42,
        'fur',
        52 + Math.random() * 18
      );
    }
  };

  RaceSession.prototype.triggerFurCloud = function (k, bannerText) {
    if (!k || k.furCooldown > 0) return;
    var audio = window.MaxiCart.Audio;
    k.furCooldown = 0.85;
    this.spawnFurBurst(k.x, k.y, (k.z || 0) + 2.5, 15);
    if (k.starTimer <= 0) {
      k.furMax = 3.2;
      k.furTimer = 3.2;
      k.furSeed = Math.floor(Math.random() * 9999) + 1;
      k.statHitsTaken = (k.statHitsTaken || 0) + 1;
      if (k.isHuman) {
        if (this.isLocalHuman(k) && audio.sfxFurPoof) audio.sfxFurPoof();
        k.bannerText = bannerText || 'FUR CLOUD!';
        k.bannerColor = '#f0dfc4';
        k.bannerTimer = 0.95;
        this.recordHighlight(62, k, bannerText || 'FUR CLOUD!', k.charDef.name.toUpperCase() + ' GOT FLUFFED!', 'front', false);
      }
    } else if (this.isLocalHuman(k) && audio.sfxFurPoof) {
      audio.sfxFurPoof();
    }
  };

  RaceSession.prototype.updateParticles = function (dt) {
    for (var i = this.particles.length - 1; i >= 0; i--) {
      var p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.sprite === 'fur') {
        var drag = Math.max(0.2, 1 - dt * 1.8);
        p.vx *= drag;
        p.vy *= drag;
        p.vz *= Math.max(0.2, 1 - dt * 0.65);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) {
        p.vz -= p.gravity * dt;
        p.z += p.vz * dt;
        if (p.z < 0) {
          p.z = 0;
          p.vz = Math.abs(p.vz) * 0.45; // cute bounce on road!
        }
      } else {
        p.z = Math.max(0, p.z + p.vz * dt);
        p.size += dt * 4;
      }
    }
  };

  RaceSession.prototype.getLocalKart = function () {
    for (var i = 0; i < this.humanKarts.length; i++) {
      if (this.humanKarts[i].playerIdx === this.localPlayerIdx) return this.humanKarts[i];
    }
    return this.humanKarts[0] || this.karts[0];
  };

  RaceSession.prototype.isLocalHuman = function (k) {
    if (!k || !k.isHuman) return false;
    if (this.mode === 'net_host') return k.playerIdx === 0;
    if (this.mode === 'net_client') return k.playerIdx === this.localPlayerIdx;
    return true; // 1P, TT, or 2P split-screen (all humans are on this device)
  };

  RaceSession.prototype.isNearLocalHuman = function (x, y, maxDist) {
    var dMax = maxDist || 320;
    for (var i = 0; i < this.humanKarts.length; i++) {
      var hk = this.humanKarts[i];
      if (!this.isLocalHuman(hk)) continue;
      if (Math.hypot(x - hk.x, y - hk.y) <= dMax) return true;
    }
    return false;
  };

  RaceSession.prototype.readKartInput = function (k) {
    if (this.mode === 'net_host') {
      if (k.playerIdx === 0) return readInput(0, false);
      var net = window.MaxiCart.Net;
      var rInp = net && net.remoteInputs ? net.remoteInputs[k.playerIdx] : null;
      if (rInp) {
        if (rInp.seq) this._hostProcessedInputSeq[k.playerIdx] = rInp.seq;
        return rInp;
      }
      return { gas: false, brake: false, left: false, right: false, drift: false, item: false, horn: false, rear: false, throwBack: false, steer: 0 };
    }
    return readInput(k.playerIdx, this.mode === '2p');
  };

  RaceSession.prototype.stepKartSuspension = function (k, dt, allowParticles) {
    var prevZ = k._prevSuspZ || 0;
    var prevVz = k._prevSuspVz || 0;
    var curZ = k.z || 0;
    var curVz = k.vz || 0;

    // Launch stretch impulse when hopping or launching off a ramp!
    if (prevZ <= 0.5 && (curVz > 35 || curZ > 1.2)) {
      var launchForce = Math.min(1.0, Math.max(0.35, curVz / 130));
      k.suspV = Math.max(k.suspV || 0, 3.8 + launchForce * 4.6);
    }

    // Landing compression squash when touching down!
    if (prevZ > 0.5 && curZ <= 0.5 && k.fallTimer <= 0) {
      var impact = Math.min(1.0, Math.max(0.30, Math.abs(prevVz || 55) / 132));
      k.suspV = Math.min(k.suspV || 0, -(4.4 + impact * 5.8));
      k.suspY = Math.min(k.suspY || 0, -0.18 * impact);
      if (allowParticles && impact >= 0.45) {
        var visA = k.angle + (k.driftSlip || 0) * 0.72;
        var bx = k.x - Math.cos(visA) * 5.0;
        var by = k.y - Math.sin(visA) * 5.0;
        var sx = -Math.sin(visA) * 5.5;
        var sy = Math.cos(visA) * 5.5;
        var dCol = this.track.def.horizonType === 'snow' ? '#e3f4ff'
          : (this.track.def.horizonType === 'beach' ? '#ebd7a7' : '#e6dec8');
        this.spawnParticle(bx - sx, by - sy, 0.8, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, 14, 3.6, dCol, 0.24);
        this.spawnParticle(bx + sx, by + sy, 0.8, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, 14, 3.6, dCol, 0.24);
      }
    }

    // Damped harmonic suspension spring: stretches on upward momentum, compresses & rebounds on landing!
    var targetY = (curZ > 0.5 && k.fallTimer <= 0)
      ? Math.max(-0.32, Math.min(0.85, curVz / 140))
      : 0;
    var stiffness = curZ > 0.5 ? 65 : 155;
    var damping = curZ > 0.5 ? 10.5 : 13.0;
    k.suspV = (k.suspV || 0) + ((targetY - (k.suspY || 0)) * stiffness - (k.suspV || 0) * damping) * dt;
    k.suspY = Math.max(-1.0, Math.min(1.0, (k.suspY || 0) + k.suspV * dt));

    k._prevSuspZ = curZ;
    k._prevSuspVz = curVz;
  };

  RaceSession.prototype.hasKartWallOverlap = function (x, y) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    if (this.track.getTerrain(x, y) === TERRAIN.WALL) return true;
    for (var ca = 0; ca < 16; ca++) {
      if (this.track.getTerrain(x + WALL_DIRS_X[ca] * KART_WALL_RADIUS, y + WALL_DIRS_Y[ca] * KART_WALL_RADIUS) === TERRAIN.WALL) {
        return true;
      }
    }
    return false;
  };

  // Smooth tangent wall-sliding with minimal exact depenetration (zero wall jitter & zero clipping!)
  RaceSession.prototype.resolveKartWallCollision = function (k, nx, ny, dt, isFrozen, allowParticles, allowAudio) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var wallHits = 0;
    var pushX = 0;
    var pushY = 0;
    if (this.track.getTerrain(nx, ny) === TERRAIN.WALL) wallHits++;
    for (var ca = 0; ca < 16; ca++) {
      if (this.track.getTerrain(nx + WALL_DIRS_X[ca] * KART_WALL_RADIUS, ny + WALL_DIRS_Y[ca] * KART_WALL_RADIUS) === TERRAIN.WALL) {
        wallHits++;
        pushX -= WALL_DIRS_X[ca];
        pushY -= WALL_DIRS_Y[ca];
      }
    }

    if (wallHits === 0) {
      k.x = nx;
      k.y = ny;
      return;
    }

    var wpHome = this.track.waypoints[k.wpIdx || 0];
    var pLen = Math.hypot(pushX, pushY);
    if (pLen > 0.1) {
      pushX /= pLen;
      pushY /= pLen;
    } else {
      var toCX = wpHome.x - k.x;
      var toCY = wpHome.y - k.y;
      var toCL = Math.hypot(toCX, toCY) || 1;
      pushX = toCX / toCL;
      pushY = toCY / toCL;
    }

    if (isFrozen) {
      // Frozen ice block ricochets cleanly off walls!
      var fvx = Math.cos(k.velAngle) * k.speed;
      var fvy = Math.sin(k.velAngle) * k.speed;
      var fDot = fvx * pushX + fvy * pushY;
      if (fDot < 0) {
        fvx -= 2 * fDot * pushX;
        fvy -= 2 * fDot * pushY;
      } else {
        fvx = pushX * Math.max(52, Math.abs(k.speed));
        fvy = pushY * Math.max(52, Math.abs(k.speed));
      }
      k.velAngle = Math.atan2(fvy, fvx);
      k.angle = k.velAngle;
      k.speed = Math.max(50, Math.hypot(fvx, fvy) * 0.88);
      var fx = k.x;
      var fy = k.y;
      for (var fdep = 0; fdep < 16; fdep++) {
        fx += pushX * 0.6;
        fy += pushY * 0.6;
        if (!this.hasKartWallOverlap(fx, fy)) break;
      }
      k.x = fx;
      k.y = fy;
      if (allowParticles) {
        for (var ic = 0; ic < 5; ic++) {
          var ica = (ic / 5) * Math.PI * 2;
          this.spawnParticle(k.x, k.y, 4, Math.cos(ica) * 38, Math.sin(ica) * 38, 44, 4, '#bae6fd', 0.38, null, 180);
        }
      }
      if (allowAudio && k.wallBumpCooldown <= 0) {
        window.MaxiCart.Audio.sfxBounce();
        k.wallBumpCooldown = 0.24;
      }
      return;
    }

    // Project velocity cleanly onto the wall tangent (removes inward penetration without bouncing/jittering!)
    var vx = Math.cos(k.velAngle) * k.speed;
    var vy = Math.sin(k.velAngle) * k.speed;
    var vDotN = vx * pushX + vy * pushY;
    var svx = vx;
    var svy = vy;
    var impactSpd = 0;
    if (vDotN < 0) {
      impactSpd = -vDotN;
      svx -= vDotN * pushX;
      svy -= vDotN * pushY;
    }

    var sx = k.x + svx * dt;
    var sy = k.y + svy * dt;
    if (this.hasKartWallOverlap(sx, sy)) {
      for (var dep = 0; dep < 20; dep++) {
        sx += pushX * 0.5;
        sy += pushY * 0.5;
        if (!this.hasKartWallOverlap(sx, sy)) break;
      }
    }
    k.x = sx;
    k.y = sy;

    // Smooth dt-scaled wall friction & tangent heading alignment (zero frame-to-frame speed/angle jolts!)
    var impactFrac = Math.min(1, impactSpd / Math.max(70, Math.abs(k.speed)));
    var drag = Math.min(0.45, dt * (1.2 + impactFrac * 5.2));
    if (k.speed >= 0) {
      k.speed = Math.max(22, k.speed * (1 - drag));
    } else {
      k.speed = Math.min(-15, k.speed * (1 - drag));
    }
    var slideMag = Math.hypot(svx, svy);
    if (slideMag > 10) {
      var slideAng = Math.atan2(svy, svx);
      if (k.speed < 0) slideAng = normAngle(slideAng + Math.PI);
      k.velAngle = normAngle(k.velAngle + normAngle(slideAng - k.velAngle) * Math.min(1, dt * 10));
    }

    // Play bump sound only on genuine impacts into the wall (not continuous gentle scraping!)
    if (allowAudio && impactSpd > 34 && k.wallBumpCooldown <= 0) {
      window.MaxiCart.Audio.sfxBump();
      k.wallBumpCooldown = 0.32;
    }
  };

  // Pure Client-Side Prediction / Replay Kart Physics (matches Host updateKart motion 1:1 for 0ms steering & drift lag!)
  RaceSession.prototype.stepLocalKartMotion = function (k, inp, dt, opts) {
    var isReplay = !!(opts && opts.isReplay);
    var TERRAIN = window.MaxiCart.TERRAIN;
    var audio = window.MaxiCart.Audio;
    var terr = this.track.getTerrain(k.x, k.y);

    // Effective Top Speed (mirrors Host updateKart)
    var coinBonus = Math.min(10, k.coins || 0) * 1.5;
    var topSpd = k.baseMaxSpeed + coinBonus;
    if (k.starTimer > 0) topSpd *= 1.26;
    else if (k.boostTimer > 0) topSpd *= 1.34;
    else if (k.squirrelTimer > 0) topSpd *= 0.72;
    if (k.giantTimer > 0) topSpd *= 1.12;
    if (k.flattenTimer > 0) topSpd *= 0.56;
    if (k.mudTimer > 0 && k.starTimer <= 0) topSpd *= 0.80;
    if (k.freezeTimer > 0 && k.starTimer <= 0) topSpd *= 0.52;

    var offroadDrag = false;
    if (k.starTimer <= 0 && k.boostTimer <= 0 && k.giantTimer <= 0 && k.z <= 1) {
      if (terr === TERRAIN.OFFROAD) {
        topSpd *= 0.65;
        offroadDrag = true;
      } else if (terr === TERRAIN.HAZARD_SLOW) {
        topSpd *= 0.44;
        offroadDrag = true;
      }
    }
    k.maxSpeed = topSpd;

    // Drift hop & mini-turbo prediction
    var steerInput = (typeof inp.steer === 'number')
      ? Math.max(-1, Math.min(1, inp.steer))
      : ((inp.right ? 1 : 0) - (inp.left ? 1 : 0));
    var steerSign = steerInput > 0.06 ? 1 : (steerInput < -0.06 ? -1 : 0);
    if (k.freezeTimer > 0) {
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    if (inp.drift && !k.prevDriftHeld && k.z <= 0.5 && k.spinTimer <= 0 && k.freezeTimer <= 0) {
      k.vz = 56;
      if (!isReplay) audio.sfxHop();
      if (steerSign !== 0 && k.speed > k.baseMaxSpeed * 0.40) {
        k.driftDir = steerSign;
        k.driftCharge = 0;
      }
    }
    if (inp.drift && k.driftDir === 0 && steerSign !== 0 && k.speed > k.baseMaxSpeed * 0.45 && k.spinTimer <= 0 && k.freezeTimer <= 0) {
      k.driftDir = steerSign;
      k.driftCharge = 0;
    }
    if (!inp.drift && k.driftDir !== 0) {
      if (k.driftCharge >= 2.0) {
        k.boostTimer = Math.max(k.boostTimer || 0, 1.40);
        if (!isReplay) { k._predBoostGrace = 0.28; audio.sfxBoost(); }
      } else if (k.driftCharge >= 1.15) {
        k.boostTimer = Math.max(k.boostTimer || 0, 0.95);
        if (!isReplay) { k._predBoostGrace = 0.28; audio.sfxBoost(); }
      } else if (k.driftCharge >= 0.38) {
        k.boostTimer = Math.max(k.boostTimer || 0, 0.55);
        if (!isReplay) { k._predBoostGrace = 0.28; audio.sfxBoost(); }
      }
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    k.prevDriftHeld = !!inp.drift;

    var inAir = (k.z > 1.5);
    var isFrozen = (k.freezeTimer > 0 && k.starTimer <= 0);

    if (k.spinTimer > 0) {
      if (!inAir) k.speed *= Math.pow(0.28, dt);
      k.driftDir = 0;
      k.driftCharge = 0;
    } else if (isFrozen) {
      k.driftDir = 0;
      k.driftCharge = 0;
      if (!inAir) k.speed = Math.min(k.speed, topSpd);
    } else if (inAir) {
      var airSpeedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var maxAirYaw = k.driftDir !== 0 ? 0.90 : 0.65;
      var newAngle = k.angle;
      if (k.driftDir !== 0) {
        var airAlign = steerInput * k.driftDir;
        var airTurnMult = 0.50 + airAlign * 0.38;
        newAngle += k.driftDir * k.turnRate * airTurnMult * dt;
      } else if (steerInput !== 0) {
        var airRevSign = k.speed >= 0 ? 1 : -1;
        newAngle += steerInput * k.turnRate * 0.92 * airSpeedFactor * airRevSign * dt;
      }
      var yawOff = normAngle(newAngle - k.velAngle);
      if (yawOff > maxAirYaw) newAngle = normAngle(k.velAngle + maxAirYaw);
      else if (yawOff < -maxAirYaw) newAngle = normAngle(k.velAngle - maxAirYaw);
      k.angle = newAngle;
    } else {
      var onIce = (terr === TERRAIN.ICE && k.z <= 1.5);
      if (inp.gas) {
        var acc = k.accel * (k.boostTimer > 0 ? 1.8 : 1.0) * (k.giantTimer > 0 ? 1.22 : 1.0) * (onIce ? 0.58 : 1.0);
        if (k.speed < topSpd) k.speed = Math.min(topSpd, k.speed + acc * dt);
        else k.speed = Math.max(topSpd, k.speed - (onIce ? 75 : 140) * dt);
      } else if (inp.brake) {
        k.speed = Math.max(-46, k.speed - (onIce ? 95 : 190) * dt);
      } else {
        k.speed *= Math.pow(onIce ? 0.62 : 0.35, dt);
        if (Math.abs(k.speed) < 2) k.speed = 0;
      }

      if (offroadDrag && k.speed > topSpd) {
        k.speed = Math.max(topSpd, k.speed - 155 * dt);
      }

      var speedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var iceFactor = onIce ? 1.18 : 1.0;

      if (k.driftDir !== 0) {
        if (k.speed < 48) {
          k.driftDir = 0;
          k.driftCharge = 0;
        } else {
          var align = steerInput * k.driftDir;
          var turnMult = 0.50 + align * 0.38;
          k.angle += k.driftDir * k.turnRate * turnMult * dt * iceFactor;
          if (k.z <= 1) {
            var chargeRate = align >= 0 ? (0.85 + align * 0.45) : (0.85 + align * 0.30);
            k.driftCharge += dt * chargeRate;
          }
        }
      } else if (steerInput !== 0) {
        var revSign = k.speed >= 0 ? 1 : -1;
        k.angle += steerInput * k.turnRate * 0.92 * speedFactor * revSign * dt * iceFactor;
      }
    }

    if (!isFrozen) {
      var targetSlip = k.driftDir !== 0 ? (k.driftDir * 0.48) : 0;
      k.driftSlip += (targetSlip - k.driftSlip) * Math.min(1, dt * (k.driftDir !== 0 ? 5.6 : 7.8));
      if (!inAir) {
        var targetMoveAngle = k.angle - k.driftSlip * 0.94;
        var gripRate = (terr === TERRAIN.ICE && k.z <= 1.5) ? 1.15 : (k.driftDir !== 0 ? 3.5 : 13.0);
        k.velAngle = normAngle(k.velAngle + normAngle(targetMoveAngle - k.velAngle) * Math.min(1, dt * gripRate));
      }
    }

    if (k.z > 0 || k.vz !== 0) {
      k.z += k.vz * dt;
      k.vz -= 290 * dt;
      if (k.z <= 0) { k.z = 0; k.vz = 0; }
    }

    var nx = k.x + Math.cos(k.velAngle) * k.speed * dt;
    var ny = k.y + Math.sin(k.velAngle) * k.speed * dt;
    this.resolveKartWallCollision(k, nx, ny, dt, isFrozen, false, !isReplay);

    // Solid obstacle push-out for stationary Texas Longhorns on sharp corners
    if (this.movers && this.movers.length > 0 && k.z < 14) {
      for (var lmi = 0; lmi < this.movers.length; lmi++) {
        var lmv = this.movers[lmi];
        if (lmv.type !== 'longhorn') continue;
        var ldx = k.x - lmv.x, ldy = k.y - lmv.y;
        var ldist = Math.hypot(ldx, ldy);
        if (ldist < 18) {
          var lnx = ldist > 0.01 ? (ldx / ldist) : Math.cos(k.angle + Math.PI);
          var lny = ldist > 0.01 ? (ldy / ldist) : Math.sin(k.angle + Math.PI);
          k.x = lmv.x + lnx * 18.5;
          k.y = lmv.y + lny * 18.5;
          k.speed = Math.max(-35, k.speed * -0.30);
        }
      }
    }

    // Keep wpIdx locally fresh for accurate wall-slide tangents during prediction
    var wpsAll = this.track.waypoints;
    var nW = wpsAll.length;
    var bestW = k.wpIdx || 0;
    var bestD2 = Infinity;
    for (var wo = -6; wo <= 10; wo++) {
      var wi = (bestW + wo + nW) % nW;
      var wdx = wpsAll[wi].x - k.x, wdy = wpsAll[wi].y - k.y;
      var wd2 = wdx * wdx + wdy * wdy;
      if (wd2 < bestD2) { bestD2 = wd2; bestW = wi; }
    }
    k.wpIdx = bestW;

    if (!isReplay) {
      if (k.wallBumpCooldown > 0) k.wallBumpCooldown = Math.max(0, k.wallBumpCooldown - dt);
      var camTarget = normAngle(k.angle - k.driftSlip * 0.28);
      k.camAngle = normAngle(k.camAngle + normAngle(camTarget - k.camAngle) * Math.min(1, dt * 7.8));
    }
  };

  RaceSession.prototype.packNetSnapshot = function () {
    var ks = [];
    for (var i = 0; i < this.karts.length; i++) {
      var k = this.karts[i];
      var fl = (k.finished ? 1 : 0) | (k.dnf ? 2 : 0) | (k.holdingYarn ? 4 : 0) |
        (k.wrongWayTimer > 0.7 ? 8 : 0) | (k.swapLock ? 16 : 0);
      // Sparse exact timers (only populated when active so idle karts send null!)
      var tm = null;
      function setTm(key, val) {
        if (!tm) tm = {};
        tm[key] = val;
      }
      if (k.boostTimer > 0) setTm('bt', Math.round(k.boostTimer * 100) / 100);
      if (k.draftTimer > 0.12) setTm('dr', Math.round(k.draftTimer * 100) / 100);
      if (k.starTimer > 0) setTm('st', Math.round(k.starTimer * 100) / 100);
      if (k.giantTimer > 0) setTm('gt', Math.round(k.giantTimer * 100) / 100);
      if (k.flattenTimer > 0) setTm('fl', Math.round(k.flattenTimer * 100) / 100);
      if (k.mudTimer > 0) setTm('md', Math.round(k.mudTimer * 100) / 100);
      if (k.freezeTimer > 0) setTm('fz', Math.round(k.freezeTimer * 100) / 100);
      if (k.sauceTimer > 0) {
        setTm('sc', Math.round(k.sauceTimer * 100) / 100);
        setTm('sm', Math.round((k.sauceMax || 8.5) * 10) / 10);
        setTm('ss', k.sauceSeed || 17);
      }
      if (k.furTimer > 0) {
        setTm('fu', Math.round(k.furTimer * 100) / 100);
        setTm('fm', Math.round((k.furMax || 3.2) * 10) / 10);
        setTm('fs', k.furSeed || 13);
      }
      if (k.spinTimer > 0) setTm('sp', Math.round(k.spinTimer * 100) / 100);
      if (k.squirrelTimer > 0) setTm('sq', Math.round(k.squirrelTimer * 100) / 100);
      if (k.fallTimer > 0) setTm('fa', Math.round(k.fallTimer * 100) / 100);
      if (k.hornTimer > 0) setTm('hr', Math.round(k.hornTimer * 100) / 100);
      if (k.celebrateTimer > 0) setTm('cb', Math.round(k.celebrateTimer * 100) / 100);
      if (k.lavaSpinTimer > 0) setTm('ls', Math.round(k.lavaSpinTimer * 100) / 100);
      if (k.lexiGlitchTimer > 0) {
        setTm('lg', Math.round(k.lexiGlitchTimer * 100) / 100);
        setTm('ld', Math.round((k.lexiGlitchDur || 0.95) * 100) / 100);
        setTm('lx', k.lexiGlitchSeed || 1);
      }
      if (k.bannerTimer > 0 && k.bannerText) {
        setTm('bn', Math.round(k.bannerTimer * 100) / 100);
        setTm('bc', k.bannerColor || '#ffd54f');
      }
      if (Math.abs(k.vz || 0) > 0.5) setTm('vz', Math.round(k.vz));

      ks.push([
        Math.round(k.x * 10) / 10,
        Math.round(k.y * 10) / 10,
        Math.round(k.z * 10) / 10,
        Math.round(k.angle * 100) / 100,
        Math.round(k.camAngle * 100) / 100,
        Math.round(k.speed),
        Math.round(k.driftSlip * 100) / 100,
        k.driftDir,
        Math.round(k.driftCharge * 10) / 10,
        k.rank,
        k.lap,
        k.coins,
        Math.round(k.score || 0),
        k.item || '',
        k.itemCharges || 0,
        Math.round(k.itemSpinTimer * 100) / 100,
        k.wpIdx,
        k.sectorMask,
        fl,
        k.startRevTime > 0 ? Math.round(k.startRevTime * 100) / 100 : 0,
        k.bannerTimer > 0 ? (k.bannerText || '') : '',
        tm,
        Math.round(k.velAngle * 100) / 100,
        k.itemSpinTimer > 0 ? (k.itemSpinPreview || '') : ''
      ]);
    }
    var hs = [];
    for (var hi = 0; hi < this.hazards.length; hi++) {
      var h = this.hazards[hi];
      if (!h.netId) h.netId = ++this._nextHazardId;
      var tIdx = h.target ? this.karts.indexOf(h.target) : -1;
      var oIdx = h.owner ? this.karts.indexOf(h.owner) : -1;
      hs.push([
        h.netId,
        h.type,
        Math.round(h.x * 10) / 10,
        Math.round(h.y * 10) / 10,
        Math.round((h.z || 0) * 10) / 10,
        Math.round(h.vx || 0),
        Math.round(h.vy || 0),
        Math.round(h.vz || 0),
        Math.round((h.hoverTimer || 0) * 100) / 100,
        tIdx,
        oIdx,
        Math.round(h.distToTarget !== undefined ? h.distToTarget : 999)
      ]);
    }
    var ibDown = [];
    for (var bi = 0; bi < this.itemBoxes.length; bi++) {
      if (this.itemBoxes[bi].cooldown > 0) ibDown.push(bi);
    }
    var cnDown = [];
    for (var ci = 0; ci < this.coins.length; ci++) {
      if (this.coins[ci].cooldown > 0) cnDown.push(ci);
    }
    var ackMap = null;
    var ackKeys = Object.keys(this._hostProcessedInputSeq);
    if (ackKeys.length > 0) {
      ackMap = {};
      for (var akI = 0; akI < ackKeys.length; akI++) {
        ackMap[ackKeys[akI]] = this._hostProcessedInputSeq[ackKeys[akI]];
      }
    }
    return {
      rid: this.raceId,
      sq: ++this._hostSnapSeq,
      ak: ackMap,
      t: Math.round(this.timeSec * 1000) / 1000,
      el: Math.round(this.elapsedMs),
      cd: Math.round(this.countdownTimer * 100) / 100,
      gb: Math.round(this.goBannerTimer * 100) / 100,
      ca: this.cutoffActive ? 1 : 0,
      ct: Math.round(this.cutoffTimer * 10) / 10,
      k: ks,
      h: hs,
      ib: ibDown,
      cn: cnDown
    };
  };

  RaceSession.prototype.applyNetSnapshot = function (snap) {
    if (!snap || this.mode !== 'net_client') return;
    // Drop stale snapshots from an earlier race or out-of-order UDP packets!
    if (snap.rid && this.raceId && snap.rid !== this.raceId) return;
    if (snap.sq) {
      if (snap.sq <= this._lastClientSnapSeq) return;
      this._lastClientSnapSeq = snap.sq;
    }
    var audio = window.MaxiCart.Audio;
    var prevCd = this.countdownTimer;
    this.timeSec = snap.t || this.timeSec;
    this.elapsedMs = snap.el || 0;
    this.countdownTimer = snap.cd || 0;
    this.goBannerTimer = snap.gb || 0;
    this.cutoffActive = !!snap.ca;
    this.cutoffTimer = snap.ct || 0;

    if (this.countdownTimer > 0) {
      var secCeil = Math.ceil(this.countdownTimer);
      if (secCeil < this.lastBeepCount && secCeil >= 1 && secCeil <= 3) {
        this.lastBeepCount = secCeil;
        audio.sfxCountdown(false);
      }
    } else if (prevCd > 0 && this.countdownTimer <= 0) {
      audio.sfxCountdown(true);
    }

    function syncTimer(cur, target, thresh) {
      if (!target || target <= 0) return 0;
      if (cur <= 0) return target;
      return Math.abs(cur - target) > (thresh || 0.22) ? target : cur;
    }

    var localK = this.getLocalKart();
    var ackSeq = (snap.ak && snap.ak[this.localPlayerIdx]) ? (snap.ak[this.localPlayerIdx] | 0) : 0;
    if (ackSeq > 0 && this.pendingInputs.length > 0) {
      var keepIdx = 0;
      while (keepIdx < this.pendingInputs.length && this.pendingInputs[keepIdx].seq <= ackSeq) {
        this._ackedPrevDrift = !!this.pendingInputs[keepIdx].inp.drift;
        keepIdx++;
      }
      if (keepIdx > 0) this.pendingInputs.splice(0, keepIdx);
    }

    var ks = snap.k || [];
    for (var i = 0; i < ks.length && i < this.karts.length; i++) {
      var d = ks[i];
      var k = this.karts[i];
      var isMe = (k === localK);
      var prevCoins = k.coins;
      var prevLap = k.lap;
      var prevBoost = k.boostTimer > 0;
      var prevGiant = k.giantTimer > 0;
      var prevFlatten = k.flattenTimer > 0;
      var prevSauce = k.sauceTimer > 0;
      var prevFur = k.furTimer > 0;
      var prevMud = k.mudTimer > 0;
      var prevSpin = k.spinTimer > 0;
      var prevSquirrel = k.squirrelTimer > 0;
      var prevFreeze = k.freezeTimer > 0;
      var prevLava = k.lavaSpinTimer > 0;
      var prevHorn = k.hornTimer > 0;
      var prevCel = k.celebrateTimer > 0;
      var prevSpinItem = k.itemSpinTimer > 0;

      var velAng = (d[22] !== undefined) ? d[22] : d[3];
      var tm = d[21] || null;
      var srvVz = (tm && tm.vz !== undefined) ? tm.vz : 0;

      // Sync gameplay/status timers FIRST so client-side prediction replay uses exact authoritative timers!
      k.rank = d[9];
      k.lap = d[10];
      k.coins = d[11];
      k.score = d[12];
      k.item = d[13] || null;
      k.itemCharges = d[14] || 0;

      var srvSpinT = d[15] || 0;
      k.itemSpinTimer = syncTimer(k.itemSpinTimer, srvSpinT, 0.25);
      if (k.itemSpinTimer > 0 && !prevSpinItem) {
        k.itemTickAccum = 0;
        if (d[23]) k.itemSpinPreview = d[23];
        if (isMe) audio.sfxItemTick();
      } else if (k.itemSpinTimer <= 0 && d[23]) {
        k.itemSpinPreview = d[23];
      }

      k.sectorMask = d[17] || 0;
      var fl = d[18] | 0;
      k.finished = !!(fl & 1);
      k.dnf = !!(fl & 2);
      k.holdingYarn = !!(fl & 4);
      k.wrongWayTimer = (fl & 8) ? 1.0 : 0;
      k.swapLock = !!(fl & 16);
      if (!isMe || this.countdownTimer <= 0) {
        k.startRevTime = d[19] || 0;
      }

      if (isMe && !(tm && tm.bt > 0) && (k._predBoostGrace || 0) > 0) {
        // Keep locally predicted drift mini-turbo alive while waiting ~1 RTT for Host confirmation!
      } else {
        if (isMe && tm && tm.bt > 0) k._predBoostGrace = 0;
        k.boostTimer = syncTimer(k.boostTimer, tm && tm.bt, 0.22);
      }
      k.draftTimer = (tm && tm.dr > 0) ? tm.dr : 0;
      k.starTimer = syncTimer(k.starTimer, tm && tm.st, 0.25);
      k.giantTimer = syncTimer(k.giantTimer, tm && tm.gt, 0.20);
      k.flattenTimer = syncTimer(k.flattenTimer, tm && tm.fl, 0.20);
      k.mudTimer = syncTimer(k.mudTimer, tm && tm.md, 0.25);
      k.freezeTimer = syncTimer(k.freezeTimer, tm && tm.fz, 0.20);
      if (tm && tm.sc > 0) {
        k.sauceMax = tm.sm || 8.5;
        k.sauceSeed = tm.ss || k.sauceSeed || 17;
        k.sauceTimer = syncTimer(k.sauceTimer, tm.sc, 0.35);
      } else {
        k.sauceTimer = 0;
      }
      if (tm && tm.fu > 0) {
        k.furMax = tm.fm || 3.2;
        k.furSeed = tm.fs || k.furSeed || 13;
        k.furTimer = syncTimer(k.furTimer, tm.fu, 0.30);
      } else {
        k.furTimer = 0;
      }
      k.spinTimer = syncTimer(k.spinTimer, tm && tm.sp, 0.18);
      k.squirrelTimer = syncTimer(k.squirrelTimer, tm && tm.sq, 0.25);
      k.fallTimer = syncTimer(k.fallTimer, tm && tm.fa, 0.16);
      k.hornTimer = syncTimer(k.hornTimer, tm && tm.hr, 0.22);
      k.celebrateTimer = syncTimer(k.celebrateTimer, tm && tm.cb, 0.25);
      k.lavaSpinTimer = syncTimer(k.lavaSpinTimer, tm && tm.ls, 0.16);
      if (tm && tm.lg > 0) {
        k.lexiGlitchDur = tm.ld || 0.95;
        k.lexiGlitchSeed = tm.lx || k.lexiGlitchSeed || 1;
        k.lexiGlitchTimer = syncTimer(k.lexiGlitchTimer, tm.lg, 0.20);
      } else {
        k.lexiGlitchTimer = 0;
      }

      if (d[20]) {
        k.bannerText = d[20];
        k.bannerColor = (tm && tm.bc) ? tm.bc : '#ffd54f';
        k.bannerTimer = syncTimer(k.bannerTimer, (tm && tm.bn) ? tm.bn : 0.6, 0.35);
      } else {
        k.bannerTimer = 0;
      }

      if (isMe && k._netInit && this.countdownTimer <= 0 && !k.finished && k.fallTimer <= 0 && !k.swapLock) {
        // Authoritative Host Reconciliation + Unacked Input Replay for ZERO steering lag!
        var sim = {
          x: d[0], y: d[1], z: d[2], vz: srvVz,
          angle: d[3], velAngle: velAng, camAngle: d[4],
          speed: d[5], driftSlip: d[6], driftDir: d[7], driftCharge: d[8],
          wpIdx: d[16] || k.wpIdx || 0,
          prevDriftHeld: this._ackedPrevDrift,
          baseMaxSpeed: k.baseMaxSpeed, accel: k.accel, turnRate: k.turnRate,
          coins: k.coins, boostTimer: (tm && tm.bt) || 0, starTimer: k.starTimer,
          giantTimer: k.giantTimer, flattenTimer: k.flattenTimer,
          mudTimer: k.mudTimer, freezeTimer: k.freezeTimer,
          spinTimer: k.spinTimer, squirrelTimer: k.squirrelTimer,
          wallBumpCooldown: 1
        };
        for (var pi = 0; pi < this.pendingInputs.length; pi++) {
          var pin = this.pendingInputs[pi];
          this.stepLocalKartMotion(sim, pin.inp, pin.dt, { isReplay: true });
        }

        var errDist = Math.hypot(sim.x - k.x, sim.y - k.y);
        var errAng = Math.abs(normAngle(sim.angle - k.angle));
        if (errDist > 85) {
          // Teleport event (Leash Swap / Respawn) -> snap immediately!
          k.x = sim.x;
          k.y = sim.y;
          k.z = sim.z;
          k.vz = sim.vz;
          k.angle = sim.angle;
          k.velAngle = sim.velAngle;
          k.camAngle = sim.angle;
          k.speed = sim.speed;
          k.driftDir = sim.driftDir;
          k.driftSlip = sim.driftSlip;
          k.driftCharge = sim.driftCharge;
          k.wpIdx = sim.wpIdx;
        } else if (errDist > 1.5 || errAng > 0.035 || Math.abs(sim.speed - k.speed) > 8 || Math.abs(sim.z - k.z) > 2.2) {
          var corr = errDist > 26 ? 0.48 : (errDist > 10 ? 0.30 : 0.18);
          k.x += (sim.x - k.x) * corr;
          k.y += (sim.y - k.y) * corr;
          k.z += (sim.z - k.z) * 0.45;
          k.vz = sim.vz;
          k.angle = normAngle(k.angle + normAngle(sim.angle - k.angle) * corr);
          k.velAngle = normAngle(k.velAngle + normAngle(sim.velAngle - k.velAngle) * corr);
          k.speed += (sim.speed - k.speed) * 0.38;
          k.driftSlip += (sim.driftSlip - k.driftSlip) * 0.30;
          k.driftCharge += (sim.driftCharge - k.driftCharge) * 0.30;
          if (sim.driftDir !== k.driftDir && errDist > 12) k.driftDir = sim.driftDir;
          k.wpIdx = sim.wpIdx;
        }
        k.netX = sim.x;
        k.netY = sim.y;
        k.netZ = sim.z;
        k.netAngle = sim.angle;
        k.netVelAngle = sim.velAngle;
        k.netCamAngle = d[4];
      } else {
        // Remote karts (or initial/countdown/fall state): smooth dead-reckoning + interpolation
        var jumpDist = Math.hypot(d[0] - k.x, d[1] - k.y);
        if (!k._netInit || jumpDist > 160) {
          k.x = d[0];
          k.y = d[1];
          k.z = d[2];
          k.vz = srvVz;
          k.angle = d[3];
          k.velAngle = velAng;
          k.camAngle = d[4];
          k._netInit = true;
        }
        k.netX = d[0];
        k.netY = d[1];
        k.netZ = d[2];
        k.vz = srvVz;
        k.netAngle = d[3];
        k.netVelAngle = velAng;
        k.netCamAngle = d[4];
        k.speed = d[5];
        k.driftSlip = d[6];
        k.driftDir = d[7];
        k.driftCharge = d[8];
        k.wpIdx = d[16] || 0;
      }

      if (k.furTimer > 0 && !prevFur) {
        this.spawnFurBurst(k.x, k.y, (k.z || 0) + 2, 14);
      }
      // Local Client SFX on crisp state transitions!
      if (isMe) {
        if (k.coins > prevCoins) {
          if (k.coins - prevCoins >= 2 && audio.sfxBiscuitPack) audio.sfxBiscuitPack();
          else audio.sfxCoin();
        } else if (k.coins < prevCoins && audio.sfxLoseBiscuits) {
          audio.sfxLoseBiscuits();
        }
        if (k.lap > prevLap) {
          var isFin = k.lap > this.totalLaps;
          var isLastLap = k.lap === this.totalLaps;
          audio.sfxLap(isFin || isLastLap);
          if (isLastLap && !this.finalLapMusicTriggered) {
            this.finalLapMusicTriggered = true;
            audio.startMusic(this.track.def.musicTheme, true);
          }
        }
        if (k.boostTimer > 0 && !prevBoost) audio.sfxBoost();
        if (k.giantTimer > 0 && !prevGiant && audio.sfxGiant) audio.sfxGiant();
        if (k.flattenTimer > 0 && !prevFlatten && audio.sfxFlatten) audio.sfxFlatten();
        if (k.sauceTimer > 0 && !prevSauce && audio.sfxSauceSplat) audio.sfxSauceSplat();
        if (k.furTimer > 0 && !prevFur && audio.sfxFurPoof) audio.sfxFurPoof();
        if (k.mudTimer > 0 && !prevMud && audio.sfxMudSplash) audio.sfxMudSplash();
        if (k.squirrelTimer > 0 && !prevSquirrel && audio.sfxSquirrel) audio.sfxSquirrel();
        if (k.lavaSpinTimer > 0 && !prevLava) {
          if (audio.sfxLavaHop) audio.sfxLavaHop();
          else audio.sfxHop();
        }
        if (k.spinTimer > 0 && !prevSpin) audio.sfxSpinout();
        if (k.freezeTimer > 0 && !prevFreeze && audio.sfxFreeze) audio.sfxFreeze();
        if (k.hornTimer > 0 && !prevHorn) audio.sfxPetVoice(k.charDef.voice);
        if (k.celebrateTimer > 0 && !prevCel) {
          audio.sfxHitSuccess();
          audio.sfxPetVoice(k.charDef.voice);
        }
        if (prevSpinItem && k.itemSpinTimer <= 0) audio.sfxItemReady();
      }
    }

    // Persistent ID-tracked Hazards with Velocity Extrapolation (zero 30Hz jitter!)
    var hs = snap.h || [];
    var prevById = {};
    for (var pi = 0; pi < this.hazards.length; pi++) {
      var ph = this.hazards[pi];
      if (ph.netId) prevById[ph.netId] = ph;
    }
    var nextHazards = [];
    for (var hi = 0; hi < hs.length; hi++) {
      var hd = hs[hi];
      var hId = hd[0];
      var hType = hd[1];
      var hx = hd[2], hy = hd[3], hzZ = hd[4];
      var hvx = hd[5] || 0, hvy = hd[6] || 0, hvz = hd[7] || 0;
      var hHover = hd[8] || 0;
      var hTarget = (hd[9] >= 0 && hd[9] < this.karts.length) ? this.karts[hd[9]] : null;
      var hOwner = (hd[10] >= 0 && hd[10] < this.karts.length) ? this.karts[hd[10]] : null;
      var hDist = hd[11] !== undefined ? hd[11] : 999;

      var existing = prevById[hId];
      if (existing) {
        var hJump = Math.hypot(hx - existing.x, hy - existing.y);
        if (hJump > 95) {
          existing.x = hx;
          existing.y = hy;
          existing.z = hzZ;
        }
        existing.netX = hx;
        existing.netY = hy;
        existing.netZ = hzZ;
        existing.vx = hvx;
        existing.vy = hvy;
        existing.vz = hvz;
        existing.hoverTimer = hHover;
        existing.target = hTarget;
        existing.owner = hOwner;
        existing.distToTarget = hDist;
        nextHazards.push(existing);
      } else {
        var nh = {
          netId: hId,
          type: hType,
          x: hx, y: hy, z: hzZ,
          netX: hx, netY: hy, netZ: hzZ,
          vx: hvx, vy: hvy, vz: hvz,
          hoverTimer: hHover,
          hoverDuration: 1.45,
          hoverPhase: 0,
          target: hTarget,
          owner: hOwner,
          distToTarget: hDist
        };
        nextHazards.push(nh);
        // Play local throw/launch SFX when local guest fires a hazard!
        if (hOwner && hOwner === localK) {
          if (hType === 'tennis' && audio.sfxTennisThrow) audio.sfxTennisThrow();
          else if (hType === 'squeaky' && audio.sfxSqueaky) audio.sfxSqueaky();
          else if (hType === 'turkey' && audio.sfxTurkey) audio.sfxTurkey();
          else if (hType === 'leash' && audio.sfxLeashShoot) audio.sfxLeashShoot();
          else if (hType === 'yarn') audio.sfxThrow();
        }
      }
    }
    this.hazards = nextHazards;

    // Item box & biscuit cooldown visibility
    var ibSet = {};
    var ibArr = snap.ib || [];
    for (var bi = 0; bi < ibArr.length; bi++) ibSet[ibArr[bi]] = true;
    for (var b2 = 0; b2 < this.itemBoxes.length; b2++) this.itemBoxes[b2].cooldown = ibSet[b2] ? 1.0 : 0;

    var cnSet = {};
    var cnArr = snap.cn || [];
    for (var ci = 0; ci < cnArr.length; ci++) cnSet[cnArr[ci]] = true;
    for (var c2 = 0; c2 < this.coins.length; c2++) this.coins[c2].cooldown = cnSet[c2] ? 1.0 : 0;
  };

  RaceSession.prototype.updateClient = function (dt) {
    var net = window.MaxiCart.Net;
    var audio = window.MaxiCart.Audio;
    dt = Math.min(dt, 0.05);
    this.timeSec += dt;
    this.updateMovers(this.timeSec);
    this.updateParticles(dt);

    // Send local player's controls to Host at 60Hz (with monotonic sequence number for prediction!)
    var localInp = readInput(0, false);
    var localK = this.getLocalKart();
    if (localK) localK.rearView = !!localInp.rear;
    var seq = ++this.localInputSeq;
    var sig = (localInp.gas ? '1' : '0') + (localInp.brake ? '1' : '0') + (localInp.left ? '1' : '0') +
      (localInp.right ? '1' : '0') + (localInp.drift ? '1' : '0') + (localInp.item ? '1' : '0') +
      (localInp.horn ? '1' : '0') + (localInp.rear ? '1' : '0') + ':' + Math.round((localInp.steer || 0) * 20);
    this.netInputAccum += dt;
    if (net && (sig !== this.lastSentInputSig || this.netInputAccum >= 0.016)) {
      this.netInputAccum = 0;
      this.lastSentInputSig = sig;
      net.sendInput(localInp, seq, this.raceId);
    }

    // Immediate 0ms Client-Side Prediction for Local Guest Kart!
    if (localK && localK._netInit) {
      if (this.countdownTimer > 0) {
        if (localInp.gas) {
          localK.startRevTime = Math.min(2.45, (localK.startRevTime || 0) + dt);
          localK.animPhase += dt * (10 + localK.startRevTime * 6);
        } else {
          localK.startRevTime = Math.max(0, (localK.startRevTime || 0) - dt * 1.4);
        }
        this.pendingInputs.length = 0;
        this._ackedPrevDrift = !!localInp.drift;
      } else if (!localK.finished && localK.fallTimer <= 0 && !localK.swapLock) {
        this.pendingInputs.push({
          seq: seq,
          dt: dt,
          inp: {
            gas: localInp.gas, brake: localInp.brake, left: localInp.left, right: localInp.right,
            steer: localInp.steer, drift: localInp.drift
          }
        });
        if (this.pendingInputs.length > 32) this.pendingInputs.shift();
        this.stepLocalKartMotion(localK, localInp, dt, { isReplay: false });
      } else {
        this.pendingInputs.length = 0;
      }
    }

    // Smooth 60Hz Remote Kart Extrapolation + Interpolation + Full Animation Timers + Item Roulette!
    var lerpK = Math.min(1, dt * 22);
    var previewPool = this.allowedItems.length > 0 ? this.allowedItems : ALL_ITEMS;
    for (var i = 0; i < this.karts.length; i++) {
      var k = this.karts[i];
      var isPredictedLocal = (k === localK && k._netInit && this.countdownTimer <= 0 && !k.finished && k.fallTimer <= 0 && !k.swapLock);
      if (k._netInit && !isPredictedLocal) {
        // Dead-reckon remote karts smoothly between 50Hz snapshots along true travel heading
        var moveAng = (k.netVelAngle !== undefined) ? k.netVelAngle : k.netAngle;
        if (Math.abs(k.speed) > 4 && k.fallTimer <= 0 && !k.swapLock) {
          k.netX += Math.cos(moveAng) * k.speed * dt * 0.85;
          k.netY += Math.sin(moveAng) * k.speed * dt * 0.85;
        }
        k.x += (k.netX - k.x) * lerpK;
        k.y += (k.netY - k.y) * lerpK;
        k.z += (k.netZ - k.z) * lerpK;
        k.angle = normAngle(k.angle + normAngle(k.netAngle - k.angle) * lerpK);
        k.velAngle = normAngle(k.velAngle + normAngle(moveAng - k.velAngle) * lerpK);
        k.camAngle = normAngle(k.camAngle + normAngle(k.netCamAngle - k.camAngle) * lerpK);
      }
      k.animPhase += dt * (Math.abs(k.speed) * 0.14);
      this.stepKartSuspension(k, dt, true);

      // 60Hz smooth animation timer decrements (Milk grow/shrink, Spaghetti slide, Spinout, Mud, Freeze, etc.!)
      if (k._predBoostGrace > 0) k._predBoostGrace = Math.max(0, k._predBoostGrace - dt);
      if (k.boostTimer > 0) {
      k.boostTimer = Math.max(0, k.boostTimer - dt);
      if (k.fallTimer <= 0 && k.starTimer <= 0) {
        k.boostSparkAccum = (k.boostSparkAccum || 0) + dt;
        if (k.boostSparkAccum >= 0.085) {
          k.boostSparkAccum = 0;
          var eVisA = k.angle + k.driftSlip * 0.72;
          var eBackX = k.x - Math.cos(eVisA) * 7.5;
          var eBackY = k.y - Math.sin(eVisA) * 7.5;
          var eSide = (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * 3.5);
          var eSx = -Math.sin(eVisA) * eSide;
          var eSy = Math.cos(eVisA) * eSide;
          var eCol = (Math.random() < 0.35) ? '#ffffff' : ((Math.random() < 0.5) ? '#38f2ff' : '#7ce8ff');
          this.spawnParticle(
            eBackX + eSx, eBackY + eSy, (k.z || 0) + 1.5 + Math.random() * 2.5,
            -Math.cos(eVisA) * 24 + (Math.random() - 0.5) * 18,
            -Math.sin(eVisA) * 24 + (Math.random() - 0.5) * 18,
            14 + Math.random() * 14,
            3.3, eCol, 0.20, 'sparkle', 60
          );
        }
      }
    }
      if (k.starTimer > 0) k.starTimer = Math.max(0, k.starTimer - dt);
      if (k.giantTimer > 0) k.giantTimer = Math.max(0, k.giantTimer - dt);
      if (k.flattenTimer > 0) k.flattenTimer = Math.max(0, k.flattenTimer - dt);
      if (k.mudTimer > 0) k.mudTimer = Math.max(0, k.mudTimer - dt * ((k.boostTimer > 0 || k.starTimer > 0) ? 2.5 : 1.0));
      if (k.freezeTimer > 0) k.freezeTimer = Math.max(0, k.freezeTimer - dt * ((k.boostTimer > 0 || k.starTimer > 0) ? 3.0 : 1.0));
      if (k.sauceTimer > 0) k.sauceTimer = Math.max(0, k.sauceTimer - dt * ((k.boostTimer > 0 || k.starTimer > 0) ? 5.2 : 1.0));
      if (k.furTimer > 0) k.furTimer = Math.max(0, k.furTimer - dt * ((k.boostTimer > 0 || k.starTimer > 0) ? 3.8 : 1.0));
      if (k.spinTimer > 0) k.spinTimer = Math.max(0, k.spinTimer - dt);
      if (k.lavaSpinTimer > 0) k.lavaSpinTimer = Math.max(0, k.lavaSpinTimer - dt);
      if (k.fallTimer > 0) k.fallTimer = Math.max(0, k.fallTimer - dt);
      if (k.squirrelTimer > 0) k.squirrelTimer = Math.max(0, k.squirrelTimer - dt);
      if (k.hornTimer > 0) k.hornTimer = Math.max(0, k.hornTimer - dt);
      if (k.celebrateTimer > 0) k.celebrateTimer = Math.max(0, k.celebrateTimer - dt);
      if (k.bannerTimer > 0) k.bannerTimer = Math.max(0, k.bannerTimer - dt);
      if (k.lexiGlitchTimer > 0) k.lexiGlitchTimer = Math.max(0, k.lexiGlitchTimer - dt);

      // Smooth 60Hz Item Box Roulette Animation + Tick Sound!
      if (k.itemSpinTimer > 0) {
        k.itemSpinTimer = Math.max(0, k.itemSpinTimer - dt);
        k.itemTickAccum = (k.itemTickAccum || 0) + dt;
        if (k.itemTickAccum >= 0.09) {
          k.itemTickAccum = 0;
          k.itemSpinPreview = previewPool[Math.floor(Math.random() * previewPool.length)];
          if (k === localK) audio.sfxItemTick();
        }
        if (k.itemSpinTimer <= 0 && k === localK) {
          audio.sfxItemReady();
        }
      }

      // Local drift smoke, Catnip Star sparkles & slipstream wind-streak particles for smooth visual parity on Client!
      if (k.starTimer > 0 && k.fallTimer <= 0) {
        k.starSparkleAccum = (k.starSparkleAccum || 0) + dt;
        if (k.starSparkleAccum >= 0.045) {
          k.starSparkleAccum = 0;
          var spColsC = ['#ffe84d', '#38f2ff', '#ff70c8', '#4ade80', '#ffffff', '#ff9e00'];
          var spA = Math.random() * Math.PI * 2;
          var spR = 4 + Math.random() * 8;
          this.spawnParticle(
            k.x + Math.cos(spA) * spR, k.y + Math.sin(spA) * spR, (k.z || 0) + 4 + Math.random() * 9,
            (Math.random() - 0.5) * 34, (Math.random() - 0.5) * 34, 24 + Math.random() * 28,
            6.5, spColsC[Math.floor(Math.random() * spColsC.length)], 0.44, 'sparkle', 70
          );
        }
      }
      if (k.draftTimer > 0.14 && k.z <= 2 && Math.abs(k.speed) > 50) {
        k.draftEmitAccum = (k.draftEmitAccum || 0) + dt;
        if (k.draftEmitAccum >= 0.055) {
          k.draftEmitAccum = 0;
          var dFwdX = Math.cos(k.angle), dFwdY = Math.sin(k.angle);
          var dSideX = -dFwdY * 7.5, dSideY = dFwdX * 7.5;
          var dCol = k.draftTimer > 0.7 ? '#7ce8ff' : '#e0f7ff';
          this.spawnParticle(k.x + dFwdX * 8 - dSideX, k.y + dFwdY * 8 - dSideY, 5, -dFwdX * 95, -dFwdY * 95, 2, 3.2, dCol, 0.22);
          this.spawnParticle(k.x + dFwdX * 8 + dSideX, k.y + dFwdY * 8 + dSideY, 5, -dFwdX * 95, -dFwdY * 95, 2, 3.2, dCol, 0.22);
        }
      }
      if (k.z <= 1.5 && Math.abs(k.speed) > 45 && k.driftDir !== 0) {
        k.smokeAccum = (k.smokeAccum || 0) + dt;
        if (k.smokeAccum >= 0.075) {
          k.smokeAccum = 0;
          var visA = k.angle + k.driftSlip * 0.72;
          var bx = k.x - Math.cos(visA) * 5.5, by = k.y - Math.sin(visA) * 5.5;
          var sx = -Math.sin(visA) * 5.2, sy = Math.cos(visA) * 5.2;
          var puffCol = k.driftCharge >= 2.0 ? '#f3b8ff' : (k.driftCharge >= 1.15 ? '#ffe0a3' : '#e2e8f0');
          this.spawnParticle(bx - sx, by - sy, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.30);
          this.spawnParticle(bx + sx, by + sy, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.30);
        }
      }
    }

    // Smooth 60Hz Velocity Extrapolation + Blending for All Thrown Hazards (zero jitter!)
    var lerpH = Math.min(1, dt * 24);
    for (var hi = 0; hi < this.hazards.length; hi++) {
      var hz = this.hazards[hi];
      hz.netX += (hz.vx || 0) * dt;
      hz.netY += (hz.vy || 0) * dt;
      if (hz.type === 'tennis' || hz.type === 'squeaky') {
        hz.netZ = (hz.netZ || 0) + (hz.vz || 0) * dt;
      } else {
        hz.netZ = Math.max(0, (hz.netZ || 0) + (hz.vz || 0) * dt);
      }
      hz.x += (hz.netX - hz.x) * lerpH;
      hz.y += (hz.netY - hz.y) * lerpH;
      hz.z += (hz.netZ - hz.z) * lerpH;
      if (hz.hoverTimer > 0) {
        hz.hoverTimer = Math.max(0, hz.hoverTimer - dt);
        hz.hoverPhase = (hz.hoverPhase || 0) + dt * 6;
      }
    }

    // Record local 20Hz replay buffer on Online Guests so Highlight Reel plays natively!
    if (this.countdownTimer <= 0) {
      this.recordReplayFrame(dt);
    }

    // Spatial Multi-Kart Engine Audio centered on the Guest's own kart!
    var voices = [];
    if (localK && !localK.finished) {
      var activeSpd = this.countdownTimer > 0
        ? Math.min(1, (localK.startRevTime || 0) / 2.2)
        : Math.min(1, Math.abs(localK.speed) / localK.baseMaxSpeed);
      if (this.countdownTimer <= 0 || activeSpd > 0.02) {
        voices.push({
          active: true,
          speedFrac: activeSpd,
          boosting: localK.boostTimer > 0,
          drifting: localK.driftDir !== 0 && localK.z <= 1,
          driftCharge: localK.driftCharge,
          giant: localK.giantTimer > 0,
          charDef: localK.charDef,
          gainScale: 1.0,
          pan: 0
        });
      }
      if (this.countdownTimer <= 0) {
        var nearby = [];
        var RANGE = 290;
        for (var r = 0; r < this.karts.length; r++) {
          var rk = this.karts[r];
          if (rk === localK || rk.finished || rk.fallTimer > 0) continue;
          var dist = Math.hypot(rk.x - localK.x, rk.y - localK.y);
          if (dist < RANGE) {
            var rdx = rk.x - localK.x, rdy = rk.y - localK.y;
            var lateral = rdx * (-Math.sin(localK.camAngle)) + rdy * Math.cos(localK.camAngle);
            nearby.push({
              dist: dist,
              cfg: {
                active: true,
                speedFrac: Math.min(1, Math.abs(rk.speed) / rk.baseMaxSpeed),
                boosting: rk.boostTimer > 0,
                drifting: rk.driftDir !== 0 && rk.z <= 1,
                driftCharge: rk.driftCharge,
                giant: rk.giantTimer > 0,
                charDef: rk.charDef,
                gainScale: Math.pow(Math.max(0, 1 - dist / RANGE), 1.75) * 0.68,
                pan: Math.max(-0.85, Math.min(0.85, lateral / 115))
              }
            });
          }
        }
        nearby.sort(function (a, b) { return a.dist - b.dist; });
        for (var n2 = 0; n2 < nearby.length && voices.length < 4; n2++) voices.push(nearby[n2].cfg);
      }
    }
    audio.setEngineVoices(voices);
    if (audio.setStarMusic) {
      audio.setStarMusic(!!(localK && !localK.finished && localK.starTimer > 0));
    }
  };

  RaceSession.prototype.update = function (dt) {
    if (this.paused) return;
    if (this.mode === 'net_client') {
      this.updateClient(dt);
      return;
    }
    var perf = window.MaxiCart.Perf;
    var prof = !!(perf && perf.enabled);
    var tPhys0 = prof ? performance.now() : 0;
    dt = Math.min(dt, 0.05);
    this.timeSec += dt;
    this.updateMovers(this.timeSec);
    this.updateParticles(dt);
    if (prof) perf.add('phys', performance.now() - tPhys0);

    // Ambient Lava Steam & Glowing Ember Plumes on Lava Paws Caldera!
    if (this.track.id === 'lava_caldera' && this.humanKarts.length > 0) {
      this.lavaSteamAccum += dt;
      if (this.lavaSteamAccum >= 0.14) {
        this.lavaSteamAccum = 0;
        var hkRef = this.humanKarts[0];
        var rwLava = this.track.def.roadWidth;
        var aheadWp = this.track.sampleAtS(((this.track.waypoints[hkRef.wpIdx].s + 0.02 + Math.random() * 0.09) % 1));
        var sideSign = (Math.random() < 0.5 ? -1 : 1);
        var sx = aheadWp.x + aheadWp.nx * sideSign * (rwLava * 0.62 + Math.random() * 58);
        var sy = aheadWp.y + aheadWp.ny * sideSign * (rwLava * 0.62 + Math.random() * 58);
        var isEmber = Math.random() < 0.28;
        this.spawnParticle(
          sx, sy, 2,
          (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, isEmber ? (28 + Math.random() * 20) : (16 + Math.random() * 14),
          isEmber ? 3.5 : (5.5 + Math.random() * 3.5),
          isEmber ? (Math.random() < 0.5 ? '#ff9e00' : '#ffe84d') : (Math.random() < 0.5 ? '#e2e8f0' : '#cbd5e1'),
          isEmber ? 0.65 : 1.05
        );
      }
    }

    var audio = window.MaxiCart.Audio;

    // 1. Countdown Phase (Classic Timed Rocket Start Window!)
    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt;
      var secCeil = Math.ceil(this.countdownTimer);
      if (secCeil < this.lastBeepCount && secCeil >= 1 && secCeil <= 3) {
        this.lastBeepCount = secCeil;
        audio.sfxCountdown(false);
      }

      // Track each human player's pre-launch gas rev during 3-2-1 (local P1/P2 + remote net guests!)
      var revVoices = [];
      var is2PRev = this.mode === '2p' && this.humanKarts.length > 1;
      for (var rh = 0; rh < this.humanKarts.length; rh++) {
        var rhk = this.humanKarts[rh];
        var rhinp = this.readKartInput(rhk);
        if (rhinp.gas) {
          rhk.startRevTime = Math.min(2.45, (rhk.startRevTime || 0) + dt);
          rhk.animPhase += dt * (10 + rhk.startRevTime * 6); // spinning rear tires while revving!
          rhk.startRevSmoke = (rhk.startRevSmoke || 0) + dt;
          if (rhk.startRevSmoke >= 0.085) {
            rhk.startRevSmoke = 0;
            var overHot = rhk.startRevTime > 2.05;
            var sweet = rhk.startRevTime >= 1.05 && !overHot;
            var rCol = overHot ? '#2a2a33' : (sweet ? '#ffd54f' : '#d8e4f5');
            var bx = rhk.x - Math.cos(rhk.angle) * 9;
            var by = rhk.y - Math.sin(rhk.angle) * 9;
            this.spawnParticle(bx, by, 2.5, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, 16, overHot ? 5.5 : 4.2, rCol, 0.34);
          }
          var revFrac = Math.min(1, rhk.startRevTime / 2.2);
          if (revFrac > 0.02 && (this.mode !== 'net_host' || rhk.playerIdx === 0)) {
            revVoices.push({
              active: true,
              speedFrac: revFrac,
              boosting: rhk.startRevTime > 2.05,
              drifting: false,
              driftCharge: 0,
              charDef: rhk.charDef,
              gainScale: is2PRev ? 0.72 : 1.0,
              pan: is2PRev ? (rh === 0 ? -0.25 : 0.25) : 0
            });
          }
        } else {
          rhk.startRevTime = Math.max(0, (rhk.startRevTime || 0) - dt * 1.4);
        }
      }

      if (this.countdownTimer <= 0) {
        this.countdownTimer = 0;
        this.goBannerTimer = 1.0;
        audio.sfxCountdown(true);
        for (var h = 0; h < this.humanKarts.length; h++) {
          var hk = this.humanKarts[h];
          var hinp = this.readKartInput(hk);
          var rev = hk.startRevTime || 0;
          var isLocalH = this.isLocalHuman(hk);
          if (rev > 2.05) {
            // Held Gas too early -> engine overheated & stalled!
            hk.spinTimer = 0.78;
            hk.speed = 0;
            for (var bs = 0; bs < 8; bs++) {
              var ba = (bs / 8) * Math.PI * 2;
              this.spawnParticle(hk.x, hk.y, 4, Math.cos(ba) * 34, Math.sin(ba) * 34, 42, 6, (bs % 2 === 0) ? '#25252e' : '#ff5400', 0.55, null, 110);
            }
            if (isLocalH) audio.sfxSpinout();
            hk.bannerText = 'STALLED!';
            hk.bannerColor = '#ff5e5e';
            hk.bannerTimer = 1.4;
          } else if (hinp.gas && rev >= 1.05) {
            // Perfect Rocket Start (held Gas from ~2 through GO!)
            hk.boostTimer = 1.05;
            hk.speed = hk.baseMaxSpeed * 0.88;
            this.addScore(hk, 100, 'ROCKET START!', true);
            if (isLocalH) audio.sfxBoost();
            hk.bannerText = 'ROCKET START!';
            hk.bannerColor = '#4ade80';
            hk.bannerTimer = 1.3;
          } else if (hinp.gas && rev >= 0.35) {
            // Good Start (held Gas from ~1 through GO!)
            hk.boostTimer = 0.55;
            hk.speed = hk.baseMaxSpeed * 0.68;
            this.addScore(hk, 50, 'GOOD START!', true);
            if (isLocalH) audio.sfxBoost();
            hk.bannerText = 'GOOD START!';
            hk.bannerColor = '#ffd54f';
            hk.bannerTimer = 1.2;
          }
          hk.startRevTime = 0;
        }
        audio.setEngine(false, 0, false, false, 0);
      } else {
        audio.setEngineVoices(revVoices);
      }
      if (this.mode === 'net_host' && window.MaxiCart.Net) {
        this.netSnapAccum += dt;
        if (this.netSnapAccum >= 0.020) {
          this.netSnapAccum = 0;
          window.MaxiCart.Net.sendSnapshot(this.packNetSnapshot());
        }
      }
      return;
    }

    if (this.goBannerTimer > 0) this.goBannerTimer -= dt;
    this.elapsedMs += dt * 1000;

    for (var bi = 0; bi < this.itemBoxes.length; bi++) {
      if (this.itemBoxes[bi].cooldown > 0) this.itemBoxes[bi].cooldown -= dt;
    }
    for (var ci = 0; ci < this.coins.length; ci++) {
      if (this.coins[ci].cooldown > 0) this.coins[ci].cooldown -= dt;
    }

    var tKarts0 = prof ? performance.now() : 0;
    for (var ki = 0; ki < this.karts.length; ki++) {
      this.updateKart(this.karts[ki], dt);
    }
    if (prof) perf.add('karts', performance.now() - tKarts0);

    var tPhys1 = prof ? performance.now() : 0;
    this.resolveKartCollisions();
    this.updateHazards(dt);
    this.updateRankings(dt);
    this.recordReplayFrame(dt);
    if (prof) perf.add('phys', performance.now() - tPhys1);

    // Time Trial Ghost
    if (this.mode === 'tt' && this.humanKarts[0]) {
      var p1 = this.humanKarts[0];
      if (!p1.finished) {
        this.ghostSampleAccum += dt;
        if (this.ghostSampleAccum >= 0.1) {
          this.ghostSampleAccum -= 0.1;
          this.ghostRecord.push([p1.x, p1.y, p1.angle]);
        }
      }
      if (this.ghostPlayback) {
        var gFloat = (this.elapsedMs / 1000) * 10;
        var gi = Math.floor(gFloat);
        if (gi < this.ghostPlayback.length - 1) {
          var frac = gFloat - gi;
          var a = this.ghostPlayback[gi];
          var b = this.ghostPlayback[gi + 1];
          this.ghostState.x = a[0] + (b[0] - a[0]) * frac;
          this.ghostState.y = a[1] + (b[1] - a[1]) * frac;
          this.ghostState.angle = a[2] + normAngle(b[2] - a[2]) * frac;
          this.ghostState.visible = true;
        } else {
          this.ghostState.visible = false;
        }
      }
    }

    // Spatial Multi-Kart Engine & Drift Audio (Both P1 & P2 in split-screen + distance-attenuated nearby rivals!)
    var tAud0 = prof ? performance.now() : 0;
    var voices = [];
    var activeHumans = [];
    for (var ah = 0; ah < this.humanKarts.length; ah++) {
      var ahk = this.humanKarts[ah];
      if (!ahk.finished && (this.mode !== 'net_host' || ahk.playerIdx === 0)) activeHumans.push(ahk);
    }
    var isSplitAudio = activeHumans.length > 1;
    for (var vh = 0; vh < activeHumans.length; vh++) {
      var hkAud = activeHumans[vh];
      voices.push({
        active: true,
        speedFrac: Math.min(1, Math.abs(hkAud.speed) / hkAud.baseMaxSpeed),
        boosting: hkAud.boostTimer > 0,
        drifting: hkAud.driftDir !== 0 && hkAud.z <= 1,
        driftCharge: hkAud.driftCharge,
        giant: hkAud.giantTimer > 0,
        charDef: hkAud.charDef,
        gainScale: isSplitAudio ? 0.72 : 1.0,
        pan: isSplitAudio ? (hkAud.playerIdx === 0 ? -0.25 : 0.25) : 0
      });
    }

    // Distance-attenuated rival kart motors (closest 2 audible rivals within 290px, including nearby remote guests!)
    var listeners = activeHumans.length > 0 ? activeHumans : [this.getLocalKart()].filter(Boolean);
    if (listeners.length > 0 && !this.finishedAllHumans) {
      var nearbyRivals = [];
      var AUDIBLE_RANGE = 290;
      for (var rkAudIdx = 0; rkAudIdx < this.karts.length; rkAudIdx++) {
        var rkAud = this.karts[rkAudIdx];
        if (this.isLocalHuman(rkAud) || rkAud.finished || rkAud.fallTimer > 0) continue;
        var bestDist = Infinity;
        var bestListener = listeners[0];
        for (var li = 0; li < listeners.length; li++) {
          var lDist = Math.hypot(rkAud.x - listeners[li].x, rkAud.y - listeners[li].y);
          if (lDist < bestDist) { bestDist = lDist; bestListener = listeners[li]; }
        }
        if (bestDist < AUDIBLE_RANGE) {
          var rdx = rkAud.x - bestListener.x;
          var rdy = rkAud.y - bestListener.y;
          var rightX = -Math.sin(bestListener.camAngle);
          var rightY = Math.cos(bestListener.camAngle);
          var lateral = rdx * rightX + rdy * rightY;
          var atten = Math.pow(Math.max(0, 1 - bestDist / AUDIBLE_RANGE), 1.75) * 0.68;
          nearbyRivals.push({
            dist: bestDist,
            cfg: {
              active: true,
              speedFrac: Math.min(1, Math.abs(rkAud.speed) / rkAud.baseMaxSpeed),
              boosting: rkAud.boostTimer > 0,
              drifting: rkAud.driftDir !== 0 && rkAud.z <= 1,
              driftCharge: rkAud.driftCharge,
              giant: rkAud.giantTimer > 0,
              charDef: rkAud.charDef,
              gainScale: atten,
              pan: Math.max(-0.85, Math.min(0.85, lateral / 115))
            }
          });
        }
      }
      nearbyRivals.sort(function (a, b) { return a.dist - b.dist; });
      for (var nr = 0; nr < nearbyRivals.length && voices.length < 4; nr++) {
        voices.push(nearbyRivals[nr].cfg);
      }
    }
    audio.setEngineVoices(voices);
    if (audio.setStarMusic) {
      var anyLocalStar = false;
      for (var lsIdx = 0; lsIdx < activeHumans.length; lsIdx++) {
        if (activeHumans[lsIdx].starTimer > 0) { anyLocalStar = true; break; }
      }
      audio.setStarMusic(anyLocalStar && !this.finishedAllHumans);
    }
    if (prof) perf.add('aud', performance.now() - tAud0);

    // Majority Finish Time Limit (prevents stuck racers from blocking race completion!)
    if (this.mode !== 'tt' && this.finishTimeLimit > 0 && this.karts.length > 1 && !this.finishedAllHumans) {
      var finCount = 0;
      for (var fi = 0; fi < this.karts.length; fi++) {
        if (this.karts[fi].finished) finCount++;
      }
      var majorityNeeded = this.karts.length <= 2 ? 1 : (Math.floor(this.karts.length / 2) + 1);
      if (!this.cutoffActive && finCount >= majorityNeeded) {
        this.cutoffActive = true;
        this.cutoffTimer = this.finishTimeLimit;
        this.cutoffLastBeep = 6;
        for (var ch = 0; ch < this.humanKarts.length; ch++) {
          var chk = this.humanKarts[ch];
          if (!chk.finished) {
            chk.bannerText = 'HURRY! ' + this.finishTimeLimit + 'S LIMIT!';
            chk.bannerColor = '#ff9e00';
            chk.bannerTimer = 2.0;
          }
        }
      }
      if (this.cutoffActive) {
        this.cutoffTimer = Math.max(0, this.cutoffTimer - dt);
        var cSec = Math.ceil(this.cutoffTimer);
        if (cSec <= 5 && cSec >= 1 && cSec < this.cutoffLastBeep) {
          this.cutoffLastBeep = cSec;
          audio.sfxCountdown(false);
        }
        if (this.cutoffTimer <= 0) {
          for (var tf = 0; tf < this.karts.length; tf++) {
            var tk = this.karts[tf];
            if (!tk.finished) {
              tk.finished = true;
              tk.dnf = true;
              tk.finishTimeMs = this.elapsedMs;
              if (tk.isHuman) {
                tk.bannerText = 'TIME UP! DNF';
                tk.bannerColor = '#ff5e5e';
                tk.bannerTimer = 2.2;
              }
            }
          }
          audio.sfxSpinout();
        }
      }
    }

    // Check Race Completion
    var allDone = true;
    for (var hi = 0; hi < this.humanKarts.length; hi++) {
      if (!this.humanKarts[hi].finished) { allDone = false; break; }
    }
    if (allDone && !this.finishedAllHumans) {
      this.finishedAllHumans = true;
      this.finishDelayTimer = 1.6;
      for (var ri = 0; ri < this.karts.length; ri++) {
        var rk = this.karts[ri];
        if (!rk.finished) {
          var remLaps = Math.max(0.02, this.totalLaps - rk.progress);
          rk.finishTimeMs = this.elapsedMs + remLaps * 30000;
        }
      }
      audio.setEngine(false, 0, false, false, 0);
      audio.startMusic('victory', false);
    }
    // Host 50Hz Authoritative Snapshot Broadcast to Connected Guests!
    if (this.mode === 'net_host' && window.MaxiCart.Net) {
      this.netSnapAccum += dt;
      if (this.netSnapAccum >= 0.020) {
        this.netSnapAccum = 0;
        window.MaxiCart.Net.sendSnapshot(this.packNetSnapshot());
      }
    }

    if (this.finishedAllHumans) {
      this.finishDelayTimer -= dt;
      if (this.finishDelayTimer <= 0 && !this._reportedFinish) {
        this._reportedFinish = true;
        var resObj = this.buildResults();
        if (this.mode === 'net_host' && window.MaxiCart.Net) {
          window.MaxiCart.Net.broadcastRaceResults(resObj);
        }
        this.onFinish(resObj);
      }
    }
  };

  RaceSession.prototype.computeAIInput = function (k, dt) {
    var wps = this.track.waypoints;
    var n = wps.length;
    var rw = this.track.def.roadWidth;

    k.aiLaneTimer -= dt;
    if (k.aiLaneTimer <= 0) {
      var laneRange = this.track.def.isRainbow ? 0.34 : 0.54;
      k.aiLane = (Math.random() - 0.5) * laneRange;
      k.aiLaneTimer = 2.0 + Math.random() * 3.5;
    }

    var targetWp = wps[(k.wpIdx + 10) % n];
    var effectiveLane = k.aiLane;
    var dodgedHazard = false;
    if (k.sauceTimer > 0) {
      // Blind weaving while covered in spaghetti sauce!
      var weaveAmp = this.track.def.isRainbow ? 0.28 : 0.72;
      effectiveLane += Math.sin(this.timeSec * 3.9 + (k.sauceSeed || 0)) * weaveAmp;
    } else if (this.movers.length > 0) {
      // Gently dodge oncoming traffic cars & ice hazards directly ahead!
      for (var am = 0; am < this.movers.length; am++) {
        var amv = this.movers[am];
        if (amv.type !== 'car' && amv.type !== 'ice_hazard' && amv.type !== 'roomba') continue;
        var adx = amv.x - k.x;
        var ady = amv.y - k.y;
        var adist = Math.hypot(adx, ady);
        if (adist > 14 && adist < 145) {
          var fwdDot = (adx * Math.cos(k.angle) + ady * Math.sin(k.angle)) / adist;
          if (fwdDot > 0.72) {
            var sideProj = (amv.x - targetWp.x) * targetWp.nx + (amv.y - targetWp.y) * targetWp.ny;
            effectiveLane = sideProj >= 0 ? -0.34 : 0.34;
            dodgedHazard = true;
            break;
          }
        }
      }
    }

    // Smart CPU Item Box & Off-Center Boost/Jump Pad Targeting!
    if (k.sauceTimer <= 0 && !dodgedHazard) {
      var cosK = Math.cos(k.angle);
      var sinK = Math.sin(k.angle);
      var myWp = wps[k.wpIdx];
      var myLat = ((k.x - myWp.x) * myWp.nx + (k.y - myWp.y) * myWp.ny) / rw;
      var targetedBox = false;

      // 1. If holding no item, steer toward an AVAILABLE (non-cooldown) item box in the approaching row!
      if (!k.item && k.itemSpinTimer <= 0 && this.itemBoxes.length > 0) {
        var bestBoxLane = null;
        var bestBoxScore = Infinity;
        for (var ib = 0; ib < this.itemBoxes.length; ib++) {
          var box = this.itemBoxes[ib];
          if (box.cooldown > 0) continue;
          var bdx = box.x - k.x;
          var bdy = box.y - k.y;
          var bdist = Math.hypot(bdx, bdy);
          if (bdist < 14 || bdist > 205) continue;
          var bfwd = (bdx * cosK + bdy * sinK) / bdist;
          if (bfwd < 0.65) continue;
          var boxLat = ((box.x - targetWp.x) * targetWp.nx + (box.y - targetWp.y) * targetWp.ny) / rw;
          var latDiff = Math.abs(boxLat - myLat);
          var score = bdist * 0.45 + latDiff * 140;
          if (score < bestBoxScore) {
            bestBoxScore = score;
            bestBoxLane = Math.max(-0.38, Math.min(0.38, boxLat));
          }
        }
        if (bestBoxLane !== null) {
          effectiveLane = bestBoxLane;
          targetedBox = true;
        }
      }

      // 2. Otherwise actively aim for upcoming off-center boost pads & jump pads!
      if (!targetedBox) {
        var seekMaxLat = this.aiDifficulty === 'hard' ? 0.56 : (this.aiDifficulty === 'normal' ? 0.44 : 0.30);
        var pads = (this.track.boostPads || []).concat(this.track.jumpPads || []);
        var bestPadSide = null;
        var bestPadDist = 185;
        for (var pi = 0; pi < pads.length; pi++) {
          var pad = pads[pi];
          var pdx = pad.x - k.x;
          var pdy = pad.y - k.y;
          var pdist = Math.hypot(pdx, pdy);
          if (pdist < 16 || pdist > bestPadDist) continue;
          var pfwd = (pdx * cosK + pdy * sinK) / pdist;
          if (pfwd < 0.68) continue;
          if (Math.abs((pad.side || 0) - myLat) <= seekMaxLat) {
            bestPadDist = pdist;
            bestPadSide = Math.max(-0.36, Math.min(0.36, pad.side || 0));
          }
        }
        if (bestPadSide !== null) {
          effectiveLane = bestPadSide;
        }
      }
    }
    var tx = targetWp.x + targetWp.nx * (rw * effectiveLane);
    var ty = targetWp.y + targetWp.ny * (rw * effectiveLane);
    var desiredAngle = Math.atan2(ty - k.y, tx - k.x);
    var diff = normAngle(desiredAngle - k.angle);

    var aiCfg = this.aiCfg || AI_DIFFICULTY.normal;
    var inp = {
      gas: true,
      brake: false,
      left: diff < -aiCfg.steerThresh,
      right: diff > aiCfg.steerThresh,
      drift: k.sauceTimer <= 0 && aiCfg.driftEnabled && Math.abs(diff) > (this.aiDifficulty === 'hard' ? 0.34 : 0.44) && k.speed > k.baseMaxSpeed * 0.68,
      item: false,
      horn: false,
      rear: false
    };

    if (k.item && k.itemSpinTimer <= 0) {
      k.aiItemDelay -= dt;
      if (k.aiItemDelay <= 0) {
        // AI holds Leash while in 1st place so it only uses it if overtaken!
        if (k.item !== 'leash' || k.rank > 1) {
          inp.item = true;
          k.aiItemDelay = (1.6 + Math.random() * 2.2) * aiCfg.itemDelayMult;
        }
      }
    }
    return inp;
  };

  RaceSession.prototype.updateKart = function (k, dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var audio = window.MaxiCart.Audio;

    if (k.boostTimer > 0) {
      k.boostTimer = Math.max(0, k.boostTimer - dt);
      if (k.fallTimer <= 0 && k.starTimer <= 0) {
        k.boostSparkAccum = (k.boostSparkAccum || 0) + dt;
        if (k.boostSparkAccum >= 0.085) {
          k.boostSparkAccum = 0;
          var eVisA = k.angle + k.driftSlip * 0.72;
          var eBackX = k.x - Math.cos(eVisA) * 7.5;
          var eBackY = k.y - Math.sin(eVisA) * 7.5;
          var eSide = (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * 3.5);
          var eSx = -Math.sin(eVisA) * eSide;
          var eSy = Math.cos(eVisA) * eSide;
          var eCol = (Math.random() < 0.35) ? '#ffffff' : ((Math.random() < 0.5) ? '#38f2ff' : '#7ce8ff');
          this.spawnParticle(
            eBackX + eSx, eBackY + eSy, (k.z || 0) + 1.5 + Math.random() * 2.5,
            -Math.cos(eVisA) * 24 + (Math.random() - 0.5) * 18,
            -Math.sin(eVisA) * 24 + (Math.random() - 0.5) * 18,
            14 + Math.random() * 14,
            3.3, eCol, 0.20, 'sparkle', 60
          );
        }
      }
    }
    if (k.draftCooldown > 0) k.draftCooldown = Math.max(0, k.draftCooldown - dt);
    if (k.starTimer > 0) {
      k.starTimer = Math.max(0, k.starTimer - dt);
      if (k.fallTimer <= 0) {
        k.starSparkleAccum = (k.starSparkleAccum || 0) + dt;
        if (k.starSparkleAccum >= 0.045) {
          k.starSparkleAccum = 0;
          var spCols = ['#ffe84d', '#38f2ff', '#ff70c8', '#4ade80', '#ffffff', '#ff9e00'];
          var spAng = Math.random() * Math.PI * 2;
          var spRad = 4 + Math.random() * 8;
          this.spawnParticle(
            k.x + Math.cos(spAng) * spRad, k.y + Math.sin(spAng) * spRad, (k.z || 0) + 4 + Math.random() * 9,
            (Math.random() - 0.5) * 34, (Math.random() - 0.5) * 34, 24 + Math.random() * 28,
            6.5, spCols[Math.floor(Math.random() * spCols.length)], 0.44, 'sparkle', 70
          );
        }
      }
    }
    if (k.giantTimer > 0) k.giantTimer = Math.max(0, k.giantTimer - dt);
    if (k.flattenTimer > 0) k.flattenTimer = Math.max(0, k.flattenTimer - dt);
    if (k.lavaHopCooldown > 0) k.lavaHopCooldown = Math.max(0, k.lavaHopCooldown - dt);
    if (k.lavaSpinTimer > 0) k.lavaSpinTimer = Math.max(0, k.lavaSpinTimer - dt);
    if (k.waterSplashCooldown > 0) k.waterSplashCooldown = Math.max(0, k.waterSplashCooldown - dt);
    if (k.mudTimer > 0) {
      var prevMud = k.mudTimer;
      var mudRate = (k.boostTimer > 0 || k.starTimer > 0) ? 2.5 : 1.0;
      k.mudTimer = Math.max(0, k.mudTimer - dt * mudRate);
      if (prevMud > 0 && k.mudTimer <= 0) {
        // Final shake-off burst of drying mud clumps!
        for (var mf = 0; mf < 6; mf++) {
          var ma = (mf / 6) * Math.PI * 2;
          this.spawnParticle(k.x, k.y, k.z + 5, Math.cos(ma) * 34, Math.sin(ma) * 34, 42, 4, (mf % 2 === 0) ? '#59371c' : '#784a24', 0.45, null, 180);
        }
      }
    }
    if (k.freezeTimer > 0) {
      var prevFrz = k.freezeTimer;
      var frzRate = (k.boostTimer > 0 || k.starTimer > 0) ? 3.0 : 1.0;
      k.freezeTimer = Math.max(0, k.freezeTimer - dt * frzRate);
      if (prevFrz > 0 && k.freezeTimer <= 0) {
        // Ice block shatters cleanly into glistening cyan shards!
        for (var is = 0; is < 8; is++) {
          var ia = (is / 8) * Math.PI * 2;
          this.spawnParticle(k.x, k.y, k.z + 8, Math.cos(ia) * 44, Math.sin(ia) * 44, 62, 4.5, (is % 2 === 0) ? '#bae6fd' : '#38bdf8', 0.50, null, 200);
        }
      }
    }
    if (k.sauceTimer > 0) {
      // Speed boosts & Catnip Star blow spaghetti splatter off the screen early!
      var sauceClearRate = (k.boostTimer > 0 || k.starTimer > 0) ? 5.2 : 1.0;
      k.sauceTimer = Math.max(0, k.sauceTimer - dt * sauceClearRate);
    }
    if (k.furCooldown > 0) k.furCooldown = Math.max(0, k.furCooldown - dt);
    if (k.furTimer > 0) {
      // Speed boosts & Catnip Star blow loose pet fur off the screen faster!
      var furClearRate = (k.boostTimer > 0 || k.starTimer > 0) ? 3.8 : 1.0;
      k.furTimer = Math.max(0, k.furTimer - dt * furClearRate);
    }
    if (k.spinTimer > 0) k.spinTimer = Math.max(0, k.spinTimer - dt);
    if (k.squirrelTimer > 0) k.squirrelTimer = Math.max(0, k.squirrelTimer - dt);
    if (k.hornTimer > 0) k.hornTimer = Math.max(0, k.hornTimer - dt);
    if (k.celebrateTimer > 0) k.celebrateTimer = Math.max(0, k.celebrateTimer - dt);
    if (k.lexiGlitchTimer > 0) k.lexiGlitchTimer = Math.max(0, k.lexiGlitchTimer - dt);
    if (k.charId === 'lexi' && !k.finished && this.countdownTimer <= 0) {
      if (k.coins >= 10) {
        if (k.lexiGlitchTimer <= 0 && k.lexiGlitchCooldown > 0) {
          k.lexiGlitchCooldown -= dt;
          if (k.lexiGlitchCooldown <= 0) {
            // Purely cosmetic occasional momentary JPEG glitch while holding max biscuits!
            k.lexiGlitchDur = 0.44;
            k.lexiGlitchTimer = 0.44;
            k.lexiGlitchSeed = Math.floor(Math.random() * 9999) + 1;
            k.lexiGlitchCooldown = 5.5 + Math.random() * 3.5;
          }
        }
      } else {
        k.lexiGlitchCooldown = 0;
      }
    }
    if (k.scorePopTimer > 0) k.scorePopTimer = Math.max(0, k.scorePopTimer - dt);
    if (k.bannerTimer > 0) k.bannerTimer = Math.max(0, k.bannerTimer - dt);
    if (k.wallBumpCooldown > 0) k.wallBumpCooldown = Math.max(0, k.wallBumpCooldown - dt);

    // Continuous Score Accumulation (increases with rank AND time held in current place!)
    // Last place (in multi-racer races) and stopped/parked karts NEVER accumulate passive points or streak multipliers!
    if (!k.finished && this.countdownTimer <= 0) {
      var isLastPlace = (this.karts.length > 1 && k.rank >= this.karts.length);
      if (isLastPlace || Math.abs(k.speed) < 15) {
        k.placeHoldSec = 0;
        k.prevRank = k.rank;
      } else {
        if (k.rank === k.prevRank) {
          k.placeHoldSec += dt;
        } else {
          k.prevRank = k.rank;
          k.placeHoldSec = 0;
        }
        var holdMult = 1 + Math.min(1.5, k.placeHoldSec * 0.06);
        k.score += (RANK_SCORE_RATE[k.rank] || 0) * holdMult * dt;
      }
    }

    if (k.itemSpinTimer > 0) {
      k.itemSpinTimer -= dt;
      k.itemTickAccum += dt;
      if (k.itemTickAccum >= 0.09) {
        k.itemTickAccum = 0;
        var previewPool = this.allowedItems.length > 0 ? this.allowedItems : ALL_ITEMS;
        k.itemSpinPreview = previewPool[Math.floor(Math.random() * previewPool.length)];
        if (this.isLocalHuman(k)) audio.sfxItemTick();
      }
      if (k.itemSpinTimer <= 0) {
        k.itemSpinTimer = 0;
        if (this.isLocalHuman(k)) audio.sfxItemReady();
      }
    }

    // Rainbow Collar Road Fall-Off & Drone Rescue (clean tumble into space with zero viewport/road clipping!)
    if (k.fallTimer > 0) {
      k.fallTimer -= dt;
      var safeWpF = this.track.waypoints[k.wpIdx];
      var outX = k.x - safeWpF.x;
      var outY = k.y - safeWpF.y;
      var outLen = Math.hypot(outX, outY) || 1;
      // Drift slightly outward past the ribbon edge into open space so kart never clips the road edge
      k.x += (outX / outLen) * 24 * dt;
      k.y += (outY / outLen) * 24 * dt;
      k.z = Math.max(-10, k.z - 18 * dt);
      if (k.fallTimer <= 0) {
        var safeWp = this.track.waypoints[k.wpIdx];
        k.x = safeWp.x;
        k.y = safeWp.y;
        k.angle = safeWp.angle;
        k.velAngle = safeWp.angle;
        k.camAngle = safeWp.angle;
        k.driftDir = 0;
        k.driftSlip = 0;
        k.driftCharge = 0;
        k.z = 20;
        k.vz = 0;
        k.speed = 0;
      }
      return;
    }

    // Animated Leash Swap holds both karts smoothly along the swap arc!
    if (k.swapLock) return;

    var inp = (k.isHuman && !k.finished)
      ? this.readKartInput(k)
      : this.computeAIInput(k, dt);
    k.rearView = inp.rear;

    if (inp.horn && !k.prevHornHeld && k.hornTimer <= 0) {
      k.hornTimer = 0.8;
      if (this.isLocalHuman(k)) audio.sfxPetVoice(k.charDef.voice);
    }
    k.prevHornHeld = inp.horn;

    var isTrailItem = (k.item === 'yarn' || k.item === 'tennis' || k.item === 'squeaky');
    var holdingBack = !!(inp.brake || inp.rear || inp.throwBack);
    if (inp.item && !k.prevItemHeld && k.item && k.itemSpinTimer <= 0 && k.spinTimer <= 0) {
      if (k.isHuman && (k.item === 'yarn' || ((k.item === 'tennis' || k.item === 'squeaky') && holdingBack))) {
        // Hold Yarn (on USE) or Tennis Ball / Squeaky Toy (on BACK + USE) behind kart until USE is released!
        k.holdingYarn = true;
      } else {
        this.activateItem(k, inp);
      }
    }
    // Release held Yarn Ball / Tennis Ball / Squeaky Toy when USE is released!
    // For Tennis Ball & Squeaky Toy: if BACK is still held -> fires backward; if BACK was released first -> fires forward!
    if (k.holdingYarn && isTrailItem) {
      if (!inp.item || k.spinTimer > 0 || k.fallTimer > 0) {
        k.holdingYarn = false;
        this.activateItem(k, inp);
      }
    } else if (k.holdingYarn && !isTrailItem) {
      k.holdingYarn = false;
    }
    k.prevItemHeld = inp.item;

    var terr = this.track.getTerrain(k.x, k.y);

    // Check Rainbow Collar Road Fall-Off Hazard (ONLY on Rainbow Collar Road!)
    if (this.track.def.isRainbow && terr === TERRAIN.FALL_VOID && k.z <= 0.5) {
      k.fallTimer = 0.90;
      k.driftDir = 0;
      k.driftSlip = 0;
      k.driftCharge = 0;
      var lostFall = this.dropBiscuits(k, 2);
      if (k.isHuman) {
        if (this.isLocalHuman(k)) audio.sfxSpinout();
        k.bannerText = lostFall > 0 ? ('FELL OFF! -' + lostFall + ' BISCUITS') : 'FELL OFF!';
        k.bannerColor = '#ff5e5e';
        k.bannerTimer = 1.4;
      }
      return;
    }

    if (terr === TERRAIN.BOOST && k.z <= 2) {
      if (k.boostTimer < 0.65) {
        k.boostTimer = 0.82;
        if (this.isLocalHuman(k)) audio.sfxBoost();
      }
    } else if (terr === TERRAIN.JUMP && k.z <= 1) {
      k.vz = 132;
      k.boostTimer = Math.max(k.boostTimer, 0.50);
      if (this.isLocalHuman(k)) audio.sfxHop();
    }

    var patchKind = (this.track.getPatchKind && this.track.patches && this.track.patches.length > 0)
      ? this.track.getPatchKind(k.x, k.y) : null;
    if (patchKind && patchKind !== 'fur' && terr !== TERRAIN.HAZARD_SLOW) patchKind = null;

    // Track-Specific Ground Hazards: Lava Hop + Spin + -1 Biscuit, Sticky Mud (Mudway, Lone Star, Redwood), Water Splash!
    if (this.track.id === 'lava_caldera' && k.z <= 1.5 && k.lavaHopCooldown <= 0 && k.starTimer <= 0) {
      if (terr === TERRAIN.HAZARD_SLOW || terr === TERRAIN.OFFROAD) {
        k.vz = 118;
        k.lavaHopCooldown = 0.72;
        k.lavaSpinTimer = 0.54;
        k.driftDir = 0;
        k.driftCharge = 0;

        // Only apply a gentle bounce-back nudge toward the road when the kart has lost momentum!
        var slowThresh = Math.max(72, k.baseMaxSpeed * 0.44);
        if (Math.abs(k.speed) < slowThresh) {
          var lWps = this.track.waypoints;
          var lN = lWps.length;
          var lIdx = k.wpIdx || 0;
          var lHome = lWps[lIdx];
          var lAhead = lWps[(lIdx + 2) % lN];
          var lDistCenter = Math.hypot(lHome.x - k.x, lHome.y - k.y);
          var escX = (terr === TERRAIN.OFFROAD || lDistCenter > this.track.def.roadWidth * 0.45)
            ? (lHome.x * 0.5 + lAhead.x * 0.5)
            : lAhead.x;
          var escY = (terr === TERRAIN.OFFROAD || lDistCenter > this.track.def.roadWidth * 0.45)
            ? (lHome.y * 0.5 + lAhead.y * 0.5)
            : lAhead.y;
          var escDist = Math.hypot(escX - k.x, escY - k.y);
          var escAng = Math.atan2(escY - k.y, escX - k.x);
          k.velAngle = normAngle(k.velAngle + normAngle(escAng - k.velAngle) * 0.60);
          k.angle = normAngle(k.angle + normAngle(lHome.angle - k.angle) * 0.28);
          var escSpd = Math.max(64, Math.min(88, escDist * 0.85));
          k.speed = Math.max(Math.abs(k.speed) * 0.85, escSpd);
        } else {
          k.speed *= 0.82;
        }

        var lostLava = this.dropBiscuits(k, 1);
        for (var lp = 0; lp < 7; lp++) {
          var la = (lp / 7) * Math.PI * 2;
          var isStm = lp < 4;
          this.spawnParticle(
            k.x, k.y, 2,
            Math.cos(la) * 28, Math.sin(la) * 28, isStm ? 38 : 66,
            isStm ? 6.0 : 4.2,
            isStm ? '#e2e8f0' : ((lp % 2 === 0) ? '#ff5400' : '#ffd54f'),
            isStm ? 0.65 : 0.48,
            null, isStm ? 0 : 160
          );
        }
        if (k.isHuman) {
          if (this.isLocalHuman(k)) {
            if (audio.sfxLavaHop) audio.sfxLavaHop();
            else audio.sfxHop();
          }
          k.bannerText = lostLava > 0 ? 'HOT LAVA! -1 BISCUIT!' : 'HOT LAVA!';
          k.bannerColor = '#ff7b00';
          k.bannerTimer = 1.1;
        }
      }
    } else if (patchKind === 'mud' && k.z <= 1.5 && k.starTimer <= 0) {
      var wasClean = k.mudTimer <= 0;
      k.mudTimer = 2.6;
      if (wasClean) {
        for (var ms = 0; ms < 6; ms++) {
          var ma2 = (ms / 6) * Math.PI * 2;
          this.spawnParticle(k.x, k.y, 3, Math.cos(ma2) * 32, Math.sin(ma2) * 32, 48, 4.5, (ms % 2 === 0) ? '#59371c' : '#784a24', 0.48, null, 190);
        }
        if (k.isHuman) {
          if (this.isLocalHuman(k) && audio.sfxMudSplash) audio.sfxMudSplash();
          k.bannerText = 'MUDDY!';
          k.bannerColor = '#c48a52';
          k.bannerTimer = 1.1;
        }
      }
    } else if (patchKind === 'water' && k.z <= 1.5 && k.waterSplashCooldown <= 0 && Math.abs(k.speed) > 25) {
      k.waterSplashCooldown = 0.55;
      for (var wpS = 0; wpS < 6; wpS++) {
        var waS = (wpS / 6) * Math.PI * 2;
        this.spawnParticle(k.x, k.y, 3.5, Math.cos(waS) * 30, Math.sin(waS) * 30, 74 + Math.random() * 28, 4.8, (wpS % 2 === 0) ? '#ffffff' : '#38bdf8', 0.50, null, 175);
      }
      if (this.isLocalHuman(k) && audio.sfxWaterSplash) audio.sfxWaterSplash();
    } else if (patchKind === 'fur' && k.z <= 2.5 && k.furCooldown <= 0 && Math.abs(k.speed) > 18) {
      this.triggerFurCloud(k, 'FUR CLOUD!');
    }

    // Slipstream / Drafting behind a rival ahead (~1.05s in their wake triggers a burst of speed!)
    var inDraft = false;
    if (!k.finished && k.z <= 2 && k.speed > k.baseMaxSpeed * 0.62 && k.spinTimer <= 0 &&
        k.freezeTimer <= 0 && k.boostTimer <= 0 && k.starTimer <= 0 && k.draftCooldown <= 0) {
      var cosD = Math.cos(k.angle);
      var sinD = Math.sin(k.angle);
      for (var di = 0; di < this.karts.length; di++) {
        var leadK = this.karts[di];
        if (leadK === k || leadK.finished || leadK.fallTimer > 0) continue;
        var ddx = leadK.x - k.x;
        var ddy = leadK.y - k.y;
        var dd = Math.hypot(ddx, ddy);
        if (dd < 20 || dd > 125) continue;
        var fwdAlign = (ddx * cosD + ddy * sinD) / dd;
        if (fwdAlign < 0.90) continue;
        if (Math.abs(normAngle(leadK.angle - k.angle)) > 0.65) continue;
        var latTail = Math.abs(ddx * (-sinD) + ddy * cosD);
        if (latTail < 24) {
          inDraft = true;
          break;
        }
      }
    }
    if (inDraft) {
      k.draftTimer += dt;
      k.draftEmitAccum = (k.draftEmitAccum || 0) + dt;
      if (k.draftTimer > 0.14 && k.draftEmitAccum >= 0.055) {
        k.draftEmitAccum = 0;
        var dfX = Math.cos(k.angle), dfY = Math.sin(k.angle);
        var dsX = -dfY * 7.5, dsY = dfX * 7.5;
        var dwCol = k.draftTimer > 0.7 ? '#7ce8ff' : '#e0f7ff';
        this.spawnParticle(k.x + dfX * 8 - dsX, k.y + dfY * 8 - dsY, 5, -dfX * 95, -dfY * 95, 2, 3.2, dwCol, 0.22);
        this.spawnParticle(k.x + dfX * 8 + dsX, k.y + dfY * 8 + dsY, 5, -dfX * 95, -dfY * 95, 2, 3.2, dwCol, 0.22);
      }
      if (k.draftTimer >= 1.05) {
        k.boostTimer = Math.max(k.boostTimer, 0.95);
        k.draftTimer = 0;
        k.draftCooldown = 2.4;
        this.addScore(k, 75, 'DRAFT BOOST!');
        for (var dp = 0; dp < 6; dp++) {
          var dpa = (dp / 6) * Math.PI * 2;
          this.spawnParticle(k.x, k.y, 5, Math.cos(dpa) * 44, Math.sin(dpa) * 44, 34, 4.2, (dp % 2 === 0) ? '#7ce8ff' : '#ffffff', 0.36);
        }
        if (k.isHuman) {
          if (this.isLocalHuman(k)) audio.sfxBoost();
          k.bannerText = 'SLIPSTREAM!';
          k.bannerColor = '#7ce8ff';
          k.bannerTimer = 1.1;
        }
      }
    } else if (k.draftTimer > 0) {
      k.draftTimer = Math.max(0, k.draftTimer - dt * 1.8);
    }

    // Effective Top Speed
    var coinBonus = Math.min(10, k.coins) * 1.5;
    var topSpd = k.baseMaxSpeed + coinBonus;
    if (inDraft && k.draftTimer > 0.14) topSpd *= 1.05; // subtle aerodynamic suction while drafting!
    if (!k.isHuman) {
      var humanProg = this.humanKarts.length > 0 ? this.humanKarts[0].progress : k.progress;
      var gap = humanProg - k.progress;
      var rb = Math.max(this.aiCfg.rbMin, Math.min(this.aiCfg.rbMax, gap * 0.28));
      topSpd *= (k.aiSkill + rb);
    }
    if (k.starTimer > 0) topSpd *= 1.26;
    else if (k.boostTimer > 0) topSpd *= 1.34;
    else if (k.squirrelTimer > 0) topSpd *= 0.72;
    if (k.giantTimer > 0) topSpd *= 1.12;
    if (k.flattenTimer > 0) topSpd *= 0.56;
    if (k.mudTimer > 0 && k.starTimer <= 0) topSpd *= 0.80; // Sticky mud speed penalty until it falls off!
    if (k.freezeTimer > 0 && k.starTimer <= 0) topSpd *= 0.52; // Frozen ice-cube temporary speed penalty!
    if (!k.isHuman && k.sauceTimer > 0) topSpd *= 0.88; // AI slows down ~12% while driving blind in spaghetti!
    if (!k.isHuman && k.furTimer > 0.8 && k.starTimer <= 0) topSpd *= 0.94; // AI slows slightly in fur cloud!

    var offroadDrag = false;
    if (k.starTimer <= 0 && k.boostTimer <= 0 && k.giantTimer <= 0 && k.z <= 1) {
      if (terr === TERRAIN.OFFROAD) {
        topSpd *= 0.65;
        offroadDrag = true;
      } else if (terr === TERRAIN.HAZARD_SLOW) {
        topSpd *= 0.44;
        offroadDrag = true;
      }
    }
    k.maxSpeed = topSpd;

    // --- OVERHAULED SILKY POWERSLIDE DRIFT PHYSICS ---
    var steerInput = (typeof inp.steer === 'number')
      ? Math.max(-1, Math.min(1, inp.steer))
      : ((inp.right ? 1 : 0) - (inp.left ? 1 : 0));
    var steerSign = steerInput > 0.06 ? 1 : (steerInput < -0.06 ? -1 : 0);
    if (k.freezeTimer > 0) {
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    if (inp.drift && !k.prevDriftHeld && k.z <= 0.5 && k.spinTimer <= 0 && k.freezeTimer <= 0) {
      k.vz = 56; // snappy hop!
      if (this.isLocalHuman(k)) audio.sfxHop();
      if (steerSign !== 0 && k.speed > k.baseMaxSpeed * 0.40) {
        k.driftDir = steerSign;
        k.driftCharge = 0;
      }
    }
    if (inp.drift && k.driftDir === 0 && steerSign !== 0 && k.speed > k.baseMaxSpeed * 0.45 && k.spinTimer <= 0 && k.freezeTimer <= 0) {
      k.driftDir = steerSign;
      k.driftCharge = 0;
    }
    if (!inp.drift && k.driftDir !== 0) {
      // 3-Tier Drift Mini-Turbo Release! (Cyan -> Orange -> Purple Ultra!)
      if (k.driftCharge >= 2.0) {
        k.boostTimer = Math.max(k.boostTimer, 1.40);
        k.statDriftBoosts = (k.statDriftBoosts || 0) + 1;
        this.addScore(k, 200, 'ULTRA DRIFT');
        if (k.isHuman) {
          this.recordHighlight(56, k, 'ULTRA DRIFT!', k.charDef.name.toUpperCase() + ' PURPLE TURBO!', 'side', false);
        }
        if (this.isLocalHuman(k)) audio.sfxBoost();
      } else if (k.driftCharge >= 1.15) {
        k.boostTimer = Math.max(k.boostTimer, 0.95);
        k.statDriftBoosts = (k.statDriftBoosts || 0) + 1;
        this.addScore(k, 100, 'SUPER DRIFT');
        if (this.isLocalHuman(k)) audio.sfxBoost();
      } else if (k.driftCharge >= 0.38) {
        k.boostTimer = Math.max(k.boostTimer, 0.55);
        k.statDriftBoosts = (k.statDriftBoosts || 0) + 1;
        this.addScore(k, 50, 'MINI DRIFT');
        if (this.isLocalHuman(k)) audio.sfxBoost();
      }
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    k.prevDriftHeld = inp.drift;

    var inAir = (k.z > 1.5);
    var isFrozen = (k.freezeTimer > 0 && k.starTimer <= 0);

    if (k.spinTimer > 0) {
      if (!inAir) k.speed *= Math.pow(0.28, dt);
      k.driftDir = 0;
      k.driftCharge = 0;
    } else if (isFrozen) {
      // Frozen solid in an ice block: cannot accelerate, brake, or steer (glides straight & bounces off walls!)
      k.driftDir = 0;
      k.driftCharge = 0;
      if (!inAir) k.speed = Math.min(k.speed, topSpd);
    } else if (inAir) {
      // Mid-air ballistic flight: horizontal velocity (speed & travel heading velAngle) stays locked,
      // while the kart's nose/facing angle (k.angle) and drift yaw can still turn into a drift hop or aim a landing!
      var airSpeedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var maxAirYaw = k.driftDir !== 0 ? 0.90 : 0.65;
      var newAngle = k.angle;
      if (k.driftDir !== 0) {
        var airAlign = steerInput * k.driftDir;
        var airTurnMult = 0.50 + airAlign * 0.38;
        newAngle += k.driftDir * k.turnRate * airTurnMult * dt;
      } else if (steerInput !== 0) {
        var airRevSign = k.speed >= 0 ? 1 : -1;
        newAngle += steerInput * k.turnRate * 0.92 * airSpeedFactor * airRevSign * dt;
      }
      var yawOff = normAngle(newAngle - k.velAngle);
      if (yawOff > maxAirYaw) newAngle = normAngle(k.velAngle + maxAirYaw);
      else if (yawOff < -maxAirYaw) newAngle = normAngle(k.velAngle - maxAirYaw);
      k.angle = newAngle;
    } else {
      var onIce = (terr === TERRAIN.ICE && k.z <= 1.5);
      if (inp.gas) {
        var acc = k.accel * (k.boostTimer > 0 ? 1.8 : 1.0) * (k.giantTimer > 0 ? 1.22 : 1.0) * (onIce ? 0.58 : 1.0);
        if (k.speed < topSpd) k.speed = Math.min(topSpd, k.speed + acc * dt);
        else k.speed = Math.max(topSpd, k.speed - (onIce ? 75 : 140) * dt);
      } else if (inp.brake) {
        k.speed = Math.max(-46, k.speed - (onIce ? 95 : 190) * dt);
      } else {
        k.speed *= Math.pow(onIce ? 0.62 : 0.35, dt);
        if (Math.abs(k.speed) < 2) k.speed = 0;
      }

      if (offroadDrag && k.speed > topSpd) {
        k.speed = Math.max(topSpd, k.speed - 155 * dt);
      }

      var speedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var iceFactor = onIce ? 1.18 : 1.0;

      if (k.driftDir !== 0) {
        if (k.speed < 48) {
          k.driftDir = 0;
          k.driftCharge = 0;
        } else {
          // SMOOTH, EXTRA-SLIDEY POWERSLIDE CURVE CONTROL (Continuous Analog + Digital!)
          // Steer IN (+1) = sweeps tightly (0.88x)
          // Neutral  (0)  = wide sliding drift (0.50x)
          // Counter (-1)  = wide outward powerslide (0.12x)
          var align = steerInput * k.driftDir; // continuous [-1, +1]
          var turnMult = 0.50 + align * 0.38;
          k.angle += k.driftDir * k.turnRate * turnMult * dt * iceFactor;

          // Build mini-turbo faster when leaning into the turn (only while tires are on the ground!)
          if (k.z <= 1) {
            var chargeRate = align >= 0 ? (0.85 + align * 0.45) : (0.85 + align * 0.30);
            k.driftCharge += dt * chargeRate;
          }
        }
      } else if (steerInput !== 0) {
        var revSign = k.speed >= 0 ? 1 : -1;
        k.angle += steerInput * k.turnRate * 0.92 * speedFactor * revSign * dt * iceFactor;
      }
    }

    // Extra-Slidey Drift Slip Angle + Velocity Inertia
    // Drift body yaw animates smoothly even during a drift hop, while travel heading (velAngle) stays locked in mid-air & when frozen!
    if (!isFrozen) {
      var targetSlip = k.driftDir !== 0 ? (k.driftDir * 0.48) : 0;
      k.driftSlip += (targetSlip - k.driftSlip) * Math.min(1, dt * (k.driftDir !== 0 ? 5.6 : 7.8));

      if (!inAir) {
        // Actual travel heading lags further behind nose angle when drifting or sliding on low-traction ice!
        var targetMoveAngle = k.angle - k.driftSlip * 0.94;
        var gripRate = (terr === TERRAIN.ICE && k.z <= 1.5) ? 1.15 : (k.driftDir !== 0 ? 3.5 : 13.0);
        k.velAngle = normAngle(k.velAngle + normAngle(targetMoveAngle - k.velAngle) * Math.min(1, dt * gripRate));
      }
    }

    // Vertical Hop/Jump Physics + Suspension Spring Momentum
    if (k.z > 0 || k.vz !== 0) {
      k.z += k.vz * dt;
      k.vz -= 290 * dt;
      if (k.z <= 0) { k.z = 0; k.vz = 0; }
    }
    this.stepKartSuspension(k, dt, true);

    // Move along actual sliding velocity vector & resolve smooth jitter-free wall sliding!
    var nx = k.x + Math.cos(k.velAngle) * k.speed * dt;
    var ny = k.y + Math.sin(k.velAngle) * k.speed * dt;
    this.resolveKartWallCollision(k, nx, ny, dt, isFrozen, true, this.isLocalHuman(k));

    // --- STAMP PERSISTENT TWIN REAR-TIRE SKID MARKS ON SOLID ROAD (NEVER on water, lava, mud, or ice!) ---
    var isSkidding = (k.driftDir !== 0 && k.z <= 1 && k.speed > 55) || (k.spinTimer > 0 && k.z <= 1 && k.speed > 28);
    var noSkidSurface = (terr === TERRAIN.ICE || terr === TERRAIN.HAZARD_SLOW || (this.track.id === 'lava_caldera' && terr === TERRAIN.OFFROAD));
    if (isSkidding) {
      var visA = k.angle + k.driftSlip * 0.72;
      var backX = k.x - Math.cos(visA) * 5.5;
      var backY = k.y - Math.sin(visA) * 5.5;
      var sideX = -Math.sin(visA) * 5.2;
      var sideY = Math.cos(visA) * 5.2;

      if (!noSkidSurface) {
        var alpha = k.driftCharge >= 1.15 ? 0.48 : 0.34;
        this.track.stampSkidMark(backX - sideX, backY - sideY, 2, alpha);
        this.track.stampSkidMark(backX + sideX, backY + sideY, 2, alpha);
      }

      // Tire smoke puffs!
      k.smokeAccum += dt;
      if (k.smokeAccum >= 0.065) {
        k.smokeAccum = 0;
        var puffCol = k.driftCharge >= 2.0 ? '#f3b8ff' : (k.driftCharge >= 1.15 ? '#ffe0a3' : '#e2e8f0');
        this.spawnParticle(backX - sideX, backY - sideY, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.32);
        this.spawnParticle(backX + sideX, backY + sideY, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.32);
      }
    }

    // Surface Spray & Status Shedding Particles (Water Spray, Sand, Snow, Ice Glint, Shedding Mud!)
    if (k.z <= 1.5 && Math.abs(k.speed) > 16) {
      k.surfaceEmitAccum += dt;
      var emitVisA = k.angle + k.driftSlip * 0.72;
      var ebX = k.x - Math.cos(emitVisA) * 6.5;
      var ebY = k.y - Math.sin(emitVisA) * 6.5;
      var esX = -Math.sin(emitVisA) * 5.4;
      var esY = Math.cos(emitVisA) * 5.4;

      if (patchKind === 'water' && k.surfaceEmitAccum >= 0.045) {
        k.surfaceEmitAccum = 0;
        var wCol1 = (Math.random() < 0.5) ? '#ffffff' : '#7ce8ff';
        var wCol2 = (Math.random() < 0.5) ? '#38bdf8' : '#e0f7ff';
        this.spawnParticle(ebX - esX, ebY - esY, 3.5, -Math.cos(emitVisA) * 20 + (Math.random() - 0.5) * 28, -Math.sin(emitVisA) * 20 + (Math.random() - 0.5) * 28, 76 + Math.random() * 38, 5.2, wCol1, 0.52, null, 175);
        this.spawnParticle(ebX + esX, ebY + esY, 3.5, -Math.cos(emitVisA) * 20 + (Math.random() - 0.5) * 28, -Math.sin(emitVisA) * 20 + (Math.random() - 0.5) * 28, 76 + Math.random() * 38, 5.2, wCol2, 0.52, null, 175);
      } else if (patchKind === 'fur' && k.surfaceEmitAccum >= 0.055) {
        k.surfaceEmitAccum = 0;
        var fCol1 = (Math.random() < 0.5) ? '#f5ede0' : '#cbb494';
        var fCol2 = (Math.random() < 0.5) ? '#e8dac2' : '#9c7f5e';
        this.spawnParticle(ebX - esX, ebY - esY, 3.5, -Math.cos(emitVisA) * 18 + (Math.random() - 0.5) * 32, -Math.sin(emitVisA) * 18 + (Math.random() - 0.5) * 32, 48 + Math.random() * 44, 5.6, fCol1, 0.72, 'fur', 50);
        this.spawnParticle(ebX + esX, ebY + esY, 3.5, -Math.cos(emitVisA) * 18 + (Math.random() - 0.5) * 32, -Math.sin(emitVisA) * 18 + (Math.random() - 0.5) * 32, 48 + Math.random() * 44, 5.6, fCol2, 0.72, 'fur', 50);
      } else if (this.track.id === 'sandy_paws' && (terr === TERRAIN.OFFROAD || terr === TERRAIN.CURB) && k.surfaceEmitAccum >= 0.05) {
        k.surfaceEmitAccum = 0;
        var sCol1 = (Math.random() < 0.5) ? '#ffe6a3' : '#c98e38';
        var sCol2 = (Math.random() < 0.5) ? '#f2cf7e' : '#b57b28';
        this.spawnParticle(ebX - esX, ebY - esY, 3.5, -Math.cos(emitVisA) * 22 + (Math.random() - 0.5) * 26, -Math.sin(emitVisA) * 22 + (Math.random() - 0.5) * 26, 78 + Math.random() * 36, 5.2, sCol1, 0.56, null, 165);
        this.spawnParticle(ebX + esX, ebY + esY, 3.5, -Math.cos(emitVisA) * 22 + (Math.random() - 0.5) * 26, -Math.sin(emitVisA) * 22 + (Math.random() - 0.5) * 26, 78 + Math.random() * 36, 5.2, sCol2, 0.56, null, 165);
      } else if (this.track.id === 'husky_peaks' && (terr === TERRAIN.OFFROAD || terr === TERRAIN.CURB) && k.surfaceEmitAccum >= 0.05) {
        k.surfaceEmitAccum = 0;
        var snCol1 = (Math.random() < 0.5) ? '#ffffff' : '#7dd3fc';
        var snCol2 = (Math.random() < 0.5) ? '#e0f7ff' : '#38bdf8';
        this.spawnParticle(ebX - esX, ebY - esY, 3.5, -Math.cos(emitVisA) * 20 + (Math.random() - 0.5) * 26, -Math.sin(emitVisA) * 20 + (Math.random() - 0.5) * 26, 82 + Math.random() * 38, 5.4, snCol1, 0.58, null, 160);
        this.spawnParticle(ebX + esX, ebY + esY, 3.5, -Math.cos(emitVisA) * 20 + (Math.random() - 0.5) * 26, -Math.sin(emitVisA) * 20 + (Math.random() - 0.5) * 26, 82 + Math.random() * 38, 5.4, snCol2, 0.58, null, 160);
      } else if (terr === TERRAIN.ICE && k.surfaceEmitAccum >= 0.09) {
        k.surfaceEmitAccum = 0;
        this.spawnParticle(ebX + (Math.random() - 0.5) * 10, ebY + (Math.random() - 0.5) * 10, 1.5, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, 22, 3.2, '#e0f7ff', 0.30, null, 150);
      } else if (k.mudTimer > 0 && k.surfaceEmitAccum >= 0.12) {
        k.surfaceEmitAccum = 0;
        var mSide = (Math.random() < 0.5 ? -1 : 1);
        this.spawnParticle(ebX + esX * mSide, ebY + esY * mSide, 2.5, -Math.cos(emitVisA) * 16 + (Math.random() - 0.5) * 16, -Math.sin(emitVisA) * 16 + (Math.random() - 0.5) * 16, 26, 3.8, (Math.random() < 0.5) ? '#59371c' : '#784a24', 0.38, null, 190);
      } else if (k.furTimer > 0 && k.surfaceEmitAccum >= 0.14) {
        k.surfaceEmitAccum = 0;
        var fSide = (Math.random() < 0.5 ? -1 : 1);
        this.spawnParticle(ebX + esX * fSide, ebY + esY * fSide, 4.5, -Math.cos(emitVisA) * 14 + (Math.random() - 0.5) * 20, -Math.sin(emitVisA) * 14 + (Math.random() - 0.5) * 20, 32 + Math.random() * 20, 4.8, (Math.random() < 0.5) ? '#e8dac2' : '#cbb494', 0.65, 'fur', 42);
      }
    }

    // Smooth camera follow yaw & speed-locked 4-frame wheel rotation!
    var camTarget = normAngle(k.angle - k.driftSlip * 0.28);
    k.camAngle = normAngle(k.camAngle + normAngle(camTarget - k.camAngle) * Math.min(1, dt * 7.8));
    k.animPhase += dt * (Math.abs(k.speed) * 0.14);

    // Moving & Stationary Track Hazards (Cars flatten, Ice freezes, Furballs burst fur, Longhorns block shortcuts, others spin out!)
    for (var mi = 0; mi < this.movers.length; mi++) {
      var mv = this.movers[mi];
      var hitRad = mv.type === 'car' ? 17.5 : (mv.type === 'longhorn' ? 18 : (mv.type === 'ice_hazard' ? 15 : (mv.type === 'tumbleweed' ? 14.5 : 13)));
      var hitZ = mv.type === 'car' ? 12 : (mv.type === 'longhorn' ? 14 : (mv.type === 'ice_hazard' ? 10 : (mv.type === 'tumbleweed' ? 9 : 6)));
      var mDx = k.x - mv.x, mDy = k.y - mv.y;
      var mDist = Math.hypot(mDx, mDy);
      if (mDist < hitRad && k.z < hitZ) {
        if (mv.type === 'tumbleweed') {
          this.triggerFurCloud(k, 'FURBALL!');
        } else if (mv.type === 'longhorn') {
          // Solid shortcut-blocking Longhorn: physically bounce kart back off the horns!
          var bnx = mDist > 0.01 ? (mDx / mDist) : Math.cos(k.angle + Math.PI);
          var bny = mDist > 0.01 ? (mDy / mDist) : Math.sin(k.angle + Math.PI);
          var pushX = mv.x + bnx * (hitRad + 1.5);
          var pushY = mv.y + bny * (hitRad + 1.5);
          if (!this.hasKartWallOverlap(pushX, pushY, k.z)) {
            k.x = pushX;
            k.y = pushY;
          }
          k.speed = Math.max(-42, k.speed * -0.35);
          k.vz = Math.max(k.vz, 58);
          k.driftDir = 0;
          k.driftCharge = 0;
          if (k.wallBumpCooldown <= 0) {
            k.wallBumpCooldown = 0.55;
            k.statHitsTaken = (k.statHitsTaken || 0) + 1;
            for (var lp = 0; lp < 7; lp++) {
              var la = (lp / 7) * Math.PI * 2;
              this.spawnParticle(mv.x + bnx * 10, mv.y + bny * 10, 4, Math.cos(la) * 32, Math.sin(la) * 32, 34 + Math.random() * 22, 4.4, (lp % 2 === 0) ? '#d49c59' : '#f7eed7', 0.45, null, 150);
            }
            if (k.isHuman) {
              if (this.isLocalHuman(k) && audio.sfxMoo) audio.sfxMoo();
              k.bannerText = 'WATCH THE HORNS!';
              k.bannerColor = '#ff9e44';
              k.bannerTimer = 1.05;
              this.recordHighlight(70, k, 'WATCH THE HORNS!', k.charDef.name.toUpperCase() + ' MET A LONGHORN!', 'front', false);
            }
          }
          if (k.starTimer <= 0 && k.giantTimer <= 0 && k.spinTimer <= 0) {
            k.spinTimer = 0.55;
          }
        } else if (k.starTimer <= 0) {
          if (mv.type === 'car') {
            if (k.giantTimer <= 0 && k.flattenTimer <= 0) {
              this.triggerFlatten(k, null);
              if (k.isHuman) k.bannerText = 'RUN OVER!';
            }
          } else if (mv.type === 'ice_hazard') {
            if (k.giantTimer <= 0 && k.freezeTimer <= 0) {
              this.triggerFreeze(k);
            }
          } else if (k.spinTimer <= 0) {
            this.triggerSpinout(k);
          }
        }
      }
    }

    // Item Box Pickups
    if (this.mode !== 'tt') {
      for (var bi = 0; bi < this.itemBoxes.length; bi++) {
        var bx = this.itemBoxes[bi];
        if (bx.cooldown > 0) continue;
        if (Math.hypot(k.x - bx.x, k.y - bx.y) < 15) {
          bx.cooldown = 4.2;
          if (!k.item && k.itemSpinTimer <= 0) this.rollItemFor(k);
        }
      }
    }

    // Dog Biscuit Pickups (+Top Speed up to 10 + 50 pts Bonus!)
    for (var ci = 0; ci < this.coins.length; ci++) {
      var cn = this.coins[ci];
      if (cn.cooldown > 0) continue;
      if (Math.hypot(k.x - cn.x, k.y - cn.y) < 13) {
        cn.cooldown = 7.0;
        var prevCoins = k.coins;
        k.coins = Math.min(10, k.coins + 1);
        this.addScore(k, 50, 'BISCUIT');
        if (k.charId === 'lexi' && prevCoins < 10 && k.coins === 10) {
          k.lexiGlitchDur = 0.95;
          k.lexiGlitchTimer = 0.95;
          k.lexiGlitchSeed = Math.floor(Math.random() * 9999) + 1;
          k.lexiGlitchCooldown = 5.5 + Math.random() * 3.5;
        }
        if (k.isHuman) {
          if (this.isLocalHuman(k)) audio.sfxCoin();
          if (!k.seenBiscuitTip && k.bannerTimer <= 0) {
            k.seenBiscuitTip = true;
            k.bannerText = 'BISCUITS BOOST TOP SPEED!';
            k.bannerColor = '#ffd54f';
            k.bannerTimer = 1.9;
          } else if (prevCoins < 10 && k.coins === 10 && k.bannerTimer <= 0) {
            k.bannerText = '10 BISCUITS! MAX SPEED!';
            k.bannerColor = '#4ade80';
            k.bannerTimer = 1.6;
          }
        }
      }
    }

    this.updateKartProgress(k, dt);
  };

  RaceSession.prototype.rollItemFor = function (k) {
    if (!this.allowedItems || this.allowedItems.length === 0) return;
    // Rank brackets:
    // - 1st place gets ITEM_POOL_FIRST (defensive + light Squeaky Toy & Leash Swap, no Catnip Star).
    // - 2nd place (and 3rd in 6+ racer races) gets ITEM_POOL_CONTENDER with full catch-up tools.
    var total = Math.max(2, this.karts.length);
    var rank = Math.max(1, Math.min(total, k.rank || 1));
    var rankPool;
    if (rank === 1) {
      rankPool = ITEM_POOL_FIRST;
    } else if (total === 2) {
      rankPool = ITEM_POOL_CONTENDER;
    } else if (rank === 2 || (total >= 6 && rank === 3)) {
      rankPool = ITEM_POOL_CONTENDER;
    } else {
      var frac = (rank - 1) / (total - 1);
      rankPool = frac <= 0.62 ? ITEM_POOL_MID : ITEM_POOL_BACK;
    }

    // Filter out Yarn Ball in last place AND Biscuit Pack when already at 10/10 biscuits
    var isLast = (total > 1 && rank >= total);
    var allowed = this.allowedItems;
    if (isLast) {
      var noYarn = allowed.filter(function (id) { return id !== 'yarn'; });
      if (noYarn.length > 0) allowed = noYarn;
    }
    if ((k.coins || 0) >= 10) {
      var noBiscuit = allowed.filter(function (id) { return id !== 'biscuit_pack'; });
      if (noBiscuit.length > 0) allowed = noBiscuit;
    }

    // Distance-to-1st-Place Catch-Up Scaling (MK8-style):
    // If 1st place has broken away (> 0.14 laps ahead), shift non-1st rolls toward speed & attack items!
    var gapBehindFirst = 0;
    if (rank > 1) {
      var leaderProg = k.progress;
      for (var li = 0; li < this.karts.length; li++) {
        if (this.karts[li].progress > leaderProg) leaderProg = this.karts[li].progress;
      }
      gapBehindFirst = Math.max(0, leaderProg - k.progress);
    }

    var poolEntries = rankPool.slice();
    if (rank > 1 && gapBehindFirst >= 0.18 && rankPool === ITEM_POOL_CONTENDER) {
      poolEntries.push({ id: 'turkey', w: 3 });
    }

    var catchUpBoost = (rank > 1 && gapBehindFirst >= 0.14)
      ? (1 + Math.min(1.6, (gapBehindFirst - 0.10) * 6.5))
      : 1.0;
    var passiveScale = (rank > 1 && gapBehindFirst >= 0.16) ? 0.55 : 1.0;
    var CATCHUP_IDS = { triple_treat: 1, star: 1, milk: 1, leash: 1, spaghetti: 1, turkey: 1 };
    var PASSIVE_IDS = { yarn: 1, biscuit_pack: 1, tennis: 1 };

    var entries = [];
    for (var ei = 0; ei < poolEntries.length; ei++) {
      var e = poolEntries[ei];
      if (allowed.indexOf(e.id) === -1) continue;
      var w = e.w;
      if (catchUpBoost > 1 && CATCHUP_IDS[e.id]) w *= catchUpBoost;
      else if (passiveScale < 1 && PASSIVE_IDS[e.id]) w *= passiveScale;
      entries.push({ id: e.id, w: w });
    }
    var picked;
    if (entries.length > 0) {
      var totalW = 0;
      for (var i = 0; i < entries.length; i++) totalW += entries[i].w;
      var roll = Math.random() * totalW;
      picked = entries[entries.length - 1].id;
      for (var j = 0; j < entries.length; j++) {
        roll -= entries[j].w;
        if (roll <= 0) { picked = entries[j].id; break; }
      }
    } else {
      picked = allowed[Math.floor(Math.random() * allowed.length)];
    }

    k.item = picked;
    k.itemCharges = picked === 'triple_treat' ? 3 : 1;
    k.itemSpinTimer = k.isHuman ? 1.15 : 0.5;
    k.itemSpinPreview = picked;
  };

  RaceSession.prototype.activateItem = function (k, inp) {
    var audio = window.MaxiCart.Audio;
    var item = k.item;
    if (item) k.statItemsUsed = (k.statItemsUsed || 0) + 1;
    if (item === 'biscuit_pack') {
      // Biscuit Pack! Grants +3 Dog Biscuits (up to 10 cap) & +150 pts!
      var prevC = k.coins;
      k.coins = Math.min(10, k.coins + 3);
      if (k.charId === 'lexi' && prevC < 10 && k.coins === 10) {
        k.lexiGlitchDur = 0.95;
        k.lexiGlitchTimer = 0.95;
        k.lexiGlitchSeed = Math.floor(Math.random() * 9999) + 1;
        k.lexiGlitchCooldown = 5.5 + Math.random() * 3.5;
      }
      this.addScore(k, 150, '3X BISCUITS!');
      for (var bp = 0; bp < 3; bp++) {
        var ba = (bp / 3) * Math.PI * 2 + 0.4;
        this.spawnParticle(k.x, k.y, k.z + 10, Math.cos(ba) * 32, Math.sin(ba) * 32, 78 + bp * 12, 9, '#ffd54f', 0.85, 'coin', 210);
      }
      if (k.isHuman) {
        if (this.isLocalHuman(k)) {
          if (audio.sfxBiscuitPack) audio.sfxBiscuitPack();
          else audio.sfxCoin();
        }
        k.bannerText = (prevC < 10 && k.coins === 10) ? '10 BISCUITS! MAX SPEED!' : '+3 BISCUITS!';
        k.bannerColor = '#ffd54f';
        k.bannerTimer = 1.3;
      }
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'treat' || item === 'triple_treat') {
      k.boostTimer = Math.max(k.boostTimer, 1.25);
      if (this.isLocalHuman(k)) audio.sfxBoost();
      k.itemCharges--;
      if (k.itemCharges <= 0) k.item = null;
    } else if (item === 'star') {
      k.starTimer = 5.5;
      k.boostTimer = Math.max(k.boostTimer, 1.0);
      var burstCols = ['#ffe84d', '#38f2ff', '#ff70c8', '#4ade80', '#ffffff', '#ff9e00'];
      for (var sb = 0; sb < 8; sb++) {
        var sba = (sb / 8) * Math.PI * 2;
        this.spawnParticle(k.x, k.y, (k.z || 0) + 8, Math.cos(sba) * 52, Math.sin(sba) * 52, 58, 8, burstCols[sb % burstCols.length], 0.55, 'sparkle', 120);
      }
      if (k.isHuman) {
        this.recordHighlight(60, k, 'CATNIP STAR!', k.charDef.name.toUpperCase() + ' UNSTOPPABLE!', 'orbit', false);
      }
      if (this.isLocalHuman(k)) audio.sfxBoost();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'yarn') {
      this.hazards.push({
        type: 'yarn', owner: k,
        x: k.x - Math.cos(k.angle) * 18, y: k.y - Math.sin(k.angle) * 18,
        vx: 0, vy: 0, z: 0, life: 35, homing: false
      });
      if (this.isLocalHuman(k)) audio.sfxThrow();
      k.item = null;
      k.itemCharges = 0;
      k.holdingYarn = false;
    } else if (item === 'tennis') {
      // Fire BACKWARD if holding brake/back, D-Pad Down, OR looking behind (rearview)!
      var fireBack = !!(inp && (inp.brake || inp.rear || inp.throwBack));
      var fireAng = fireBack ? (k.angle + Math.PI) : k.angle;
      var tSpd = fireBack ? Math.max(410, 340 + Math.abs(k.speed) * 0.45) : Math.max(440, k.speed + 205);
      this.hazards.push({
        type: 'tennis', owner: k,
        x: k.x + Math.cos(fireAng) * 18, y: k.y + Math.sin(fireAng) * 18,
        vx: Math.cos(fireAng) * tSpd, vy: Math.sin(fireAng) * tSpd,
        z: 5, vz: 66, falling: false, life: 12.0, bouncesLeft: 5, homing: false, speed: tSpd, wpIdx: k.wpIdx
      });
      if (this.isLocalHuman(k)) {
        if (audio.sfxTennisThrow) audio.sfxTennisThrow();
        else audio.sfxThrow();
      }
      k.item = null;
      k.itemCharges = 0;
      k.holdingYarn = false;
    } else if (item === 'squeaky') {
      // Fire BACKWARD if holding brake/back, D-Pad Down, OR looking behind (rearview)!
      var sFireBack = !!(inp && (inp.brake || inp.rear || inp.throwBack));
      var sAng = sFireBack ? (k.angle + Math.PI) : k.angle;
      var sSpd = sFireBack ? Math.max(365, 310 + Math.abs(k.speed) * 0.45) : Math.max(365, k.speed + 135);
      var sx = k.x + Math.cos(sAng) * 18;
      var sy = k.y + Math.sin(sAng) * 18;
      // Forward shots lock onto closest rival in view; rear shots fire straight behind!
      var initTarget = sFireBack ? null : this.findTargetInView(k, sx, sy, sAng, 580, 0.72);
      this.hazards.push({
        type: 'squeaky', owner: k,
        x: sx, y: sy,
        vx: Math.cos(sAng) * sSpd, vy: Math.sin(sAng) * sSpd,
        z: 4, vz: 58, falling: false, life: 8.0, chaseTimer: 5.0, bouncesLeft: 1,
        homing: !sFireBack, lockedTarget: initTarget, speed: sSpd, wpIdx: k.wpIdx
      });
      if (this.isLocalHuman(k)) {
        if (audio.sfxSqueaky) audio.sfxSqueaky();
        else audio.sfxThrow();
      }
      k.item = null;
      k.itemCharges = 0;
      k.holdingYarn = false;
    } else if (item === 'squirrel') {
      if (this.isLocalHuman(k)) audio.sfxSquirrel();
      var sqHits = 0;
      for (var i = 0; i < this.karts.length; i++) {
        var other = this.karts[i];
        if (other !== k && other.rank < k.rank && other.starTimer <= 0 && !other.finished) {
          other.squirrelTimer = 3.2;
          other.spinTimer = Math.max(other.spinTimer, 0.55);
          sqHits++;
          var lostSq = this.dropBiscuits(other, 3);
          var lostSqIt = this.dropHeldItem(other);
          if (other.isHuman) {
            if (lostSq > 0 && lostSqIt) other.bannerText = 'SQUIRREL! -' + lostSq + ' & ITEM!';
            else if (lostSq > 0) other.bannerText = 'SQUIRREL! -' + lostSq + ' BISCUITS!';
            else if (lostSqIt) other.bannerText = 'SQUIRREL! ITEM LOST!';
            else other.bannerText = 'SQUIRREL!!';
            other.bannerColor = '#ff5e5e';
            other.bannerTimer = 1.6;
            if (this.isLocalHuman(other)) audio.sfxSquirrel();
          }
        }
      }
      if (sqHits > 0) {
        this.addScore(k, sqHits * 200, 'SQUIRREL HIT!');
        this.triggerCelebration(k);
      }
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'turkey') {
      // Flying Turkey! Soars fast along the track until it catches 1st place, hovers for suspense, then lays an explosive egg!
      var tkSpd = Math.max(415, this.ccCfg.speedBase * 2.15);
      this.hazards.push({
        type: 'turkey', owner: k, target: null, distToTarget: 9999,
        x: k.x + Math.cos(k.angle) * 16, y: k.y + Math.sin(k.angle) * 16,
        vx: Math.cos(k.angle) * tkSpd, vy: Math.sin(k.angle) * tkSpd,
        z: 18, life: 26.0, homing: false, speed: tkSpd, wpIdx: k.wpIdx,
        hoverTimer: 0, hoverDuration: 1.45, hoverPhase: 0,
        warnSoundPlayed: false, hoverSoundPlayed: false
      });
      if (this.isLocalHuman(k) && audio.sfxTurkey) audio.sfxTurkey();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'leash') {
      // Retractable Leash! Extends forward, snags rival for an animated swap, and snaps back on wall/miss/completion!
      var lsSpd = Math.max(440, k.speed + 245);
      this.hazards.push({
        type: 'leash', owner: k,
        state: 'extend', extendTimer: 1.65, retractSpeed: Math.max(820, lsSpd * 1.9),
        x: k.x + Math.cos(k.angle) * 14, y: k.y + Math.sin(k.angle) * 14,
        vx: Math.cos(k.angle) * lsSpd, vy: Math.sin(k.angle) * lsSpd,
        z: 5, life: 4.5, homing: false, speed: lsSpd, wpIdx: k.wpIdx
      });
      if (this.isLocalHuman(k) && audio.sfxLeashShoot) audio.sfxLeashShoot();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'milk') {
      // Fresh Milk! Grow Giant for 5 seconds (+speed/accel, flattens rivals on contact!)
      k.giantTimer = 5.0;
      k.flattenTimer = 0;
      k.squirrelTimer = 0;
      for (var sp = 0; sp < 8; sp++) {
        var sa = (sp / 8) * Math.PI * 2;
        this.spawnParticle(k.x, k.y, k.z + 8, Math.cos(sa) * 48, Math.sin(sa) * 48, 60, 5, (sp % 2 === 0) ? '#ffffff' : '#38bdf8', 0.55, null, 150);
      }
      if (k.isHuman) {
        if (this.isLocalHuman(k) && audio.sfxGiant) audio.sfxGiant();
        k.bannerText = 'GIANT MILK!';
        k.bannerColor = '#7ce8ff';
        k.bannerTimer = 1.4;
      }
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'spaghetti') {
      // Spaghetti Bowl! Splatters dripping noodles & marinara across all players ahead of the user!
      if (this.isLocalHuman(k) && audio.sfxSauceSplat) audio.sfxSauceSplat();
      var sauceHits = 0;
      for (var si = 0; si < this.karts.length; si++) {
        var ahead = this.karts[si];
        if (ahead !== k && ahead.rank < k.rank && ahead.starTimer <= 0 && !ahead.finished) {
          ahead.sauceTimer = 8.5;
          ahead.sauceMax = 8.5;
          ahead.sauceSeed = Math.floor(Math.random() * 999) + 1;
          ahead.statHitsTaken = (ahead.statHitsTaken || 0) + 1;
          sauceHits++;
          if (ahead.isHuman) {
            if (this.isLocalHuman(ahead) && audio.sfxSauceSplat) audio.sfxSauceSplat();
            ahead.bannerText = 'SPAGHETTI SPLAT!';
            ahead.bannerColor = '#ff7043';
            ahead.bannerTimer = 1.2;
          }
        }
      }
      if (sauceHits > 0) {
        k.statHitsLanded = (k.statHitsLanded || 0) + sauceHits;
        this.addScore(k, Math.min(300, sauceHits * 80), 'SAUCED!');
        this.triggerCelebration(k);
        if (sauceHits >= 2 || k.isHuman) {
          this.recordHighlight(72 + (k.isHuman ? 6 : 0), k, 'SPAGHETTI CHAOS!', k.charDef.name.toUpperCase() + ' SAUCED ' + sauceHits + (sauceHits === 1 ? ' RIVAL!' : ' RIVALS!'), 'front', false);
        }
      }
      k.item = null;
      k.itemCharges = 0;
    }
  };

  RaceSession.prototype.hasOtherActiveRacers = function (k) {
    for (var i = 0; i < this.karts.length; i++) {
      if (this.karts[i] !== k && !this.karts[i].finished) return true;
    }
    return false;
  };

  RaceSession.prototype.addScore = function (k, pts, label, allowInLast) {
    // Last place can still earn action bonus scores while other racers are actively racing,
    // but cannot farm points once every other racer has already finished!
    if (!allowInLast && this.karts.length > 1 && k.rank >= this.karts.length) {
      if (!this.hasOtherActiveRacers(k)) return;
    }
    k.score = (k.score || 0) + pts;
    if (k.isHuman && pts >= 50) {
      k.scorePopText = '+' + pts + (label ? ' ' + label : '');
      k.scorePopTimer = 1.4;
    }
  };

  RaceSession.prototype.triggerCelebration = function (attacker) {
    if (!attacker || attacker.finished) return;
    attacker.celebrateTimer = 1.5;
    if (attacker.z <= 1) attacker.vz = Math.max(attacker.vz, 38); // joyful celebratory hop!
    // Festive star sparkles bursting around the celebrating character!
    var cols = ['#ffd700', '#38f2ff', '#ff70c8', '#fff5a8'];
    for (var s = 0; s < 6; s++) {
      var a = (s / 6) * Math.PI * 2;
      this.spawnParticle(
        attacker.x, attacker.y, attacker.z + 10,
        Math.cos(a) * 42, Math.sin(a) * 42, 62 + Math.random() * 24,
        4.5, cols[s % cols.length], 0.65, null, 180
      );
    }
    if (this.isLocalHuman(attacker)) {
      window.MaxiCart.Audio.sfxHitSuccess();
      window.MaxiCart.Audio.sfxPetVoice(attacker.charDef.voice);
    }
  };

  RaceSession.prototype.dropBiscuits = function (k, maxLoss) {
    var lost = Math.min(maxLoss || 3, k.coins);
    if (lost <= 0) return 0;
    k.coins -= lost;
    for (var b = 0; b < lost; b++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 28 + Math.random() * 34;
      this.spawnParticle(
        k.x, k.y, k.z + 6,
        Math.cos(ang) * spd, Math.sin(ang) * spd, 85 + Math.random() * 35,
        10, '#ffd54f', 1.05, 'coin', 240
      );
    }
    if (this.isLocalHuman(k)) window.MaxiCart.Audio.sfxLoseBiscuits();
    return lost;
  };

  RaceSession.prototype.dropHeldItem = function (k) {
    if (!this.dropItemOnHit) return false;
    var had = k.item || (k.itemSpinTimer > 0 ? k.itemSpinPreview : null);
    if (!had) return false;
    var ang = Math.random() * Math.PI * 2;
    this.spawnParticle(
      k.x, k.y, k.z + 10,
      Math.cos(ang) * 34, Math.sin(ang) * 34, 95,
      11, '#ffffff', 0.95, had, 230
    );
    k.item = null;
    k.itemCharges = 0;
    k.holdingYarn = false;
    k.itemSpinTimer = 0;
    return true;
  };

  RaceSession.prototype.triggerFreeze = function (k) {
    if (k.starTimer > 0 || k.giantTimer > 0 || k.freezeTimer > 0) return;
    k.freezeTimer = 2.6;
    k.statHitsTaken = (k.statHitsTaken || 0) + 1;
    k.driftDir = 0;
    k.driftCharge = 0;
    k.speed = Math.min(k.speed, k.baseMaxSpeed * 0.42);
    for (var fp = 0; fp < 8; fp++) {
      var fa = (fp / 8) * Math.PI * 2;
      this.spawnParticle(k.x, k.y, k.z + 8, Math.cos(fa) * 42, Math.sin(fa) * 42, 58, 4.5, (fp % 2 === 0) ? '#e0f2fe' : '#38bdf8', 0.55, null, 180);
    }
    if (k.isHuman) {
      if (this.isLocalHuman(k)) {
        if (window.MaxiCart.Audio.sfxFreeze) window.MaxiCart.Audio.sfxFreeze();
        else window.MaxiCart.Audio.sfxSpinout();
      }
      k.bannerText = 'FROZEN!';
      k.bannerColor = '#7dd3fc';
      k.bannerTimer = 1.5;
      this.recordHighlight(68, k, 'FROZEN SOLID!', k.charDef.name.toUpperCase() + ' ON ICE!', 'front', false);
    }
  };

  RaceSession.prototype.triggerFlatten = function (k, attacker) {
    if (k.starTimer > 0 || k.giantTimer > 0 || k.flattenTimer > 0) return;
    k.flattenTimer = 1.65;
    k.statHitsTaken = (k.statHitsTaken || 0) + 1;
    k.driftDir = 0;
    k.driftCharge = 0;
    k.speed = Math.min(k.speed, k.baseMaxSpeed * 0.45);
    var lost = this.dropBiscuits(k, 2);
    var lostIt = this.dropHeldItem(k);
    if (attacker && attacker !== k) {
      attacker.statHitsLanded = (attacker.statHitsLanded || 0) + 1;
      this.addScore(attacker, 250, 'SQUISH!');
      this.triggerCelebration(attacker);
      this.recordHighlight(
        90 + ((attacker.isHuman || k.isHuman) ? 5 : 0),
        k, 'GIANT SQUASH!',
        attacker.charDef.name.toUpperCase() + ' FLATTENED ' + k.charDef.name.toUpperCase() + '!',
        'side', true
      );
    } else if (k.isHuman) {
      this.recordHighlight(74, k, 'TRAFFIC CRASH!', k.charDef.name.toUpperCase() + ' GOT RUN OVER!', 'front', true);
    }
    if ((this.isLocalHuman(k) || (attacker && this.isLocalHuman(attacker))) && window.MaxiCart.Audio.sfxFlatten) {
      window.MaxiCart.Audio.sfxFlatten();
    }
    if (k.isHuman) {
      k.bannerText = lostIt ? 'FLATTENED! ITEM LOST!' : (lost > 0 ? ('FLATTENED! -' + lost + ' BISCUITS') : 'FLATTENED!');
      k.bannerColor = '#ff70a6';
      k.bannerTimer = 1.5;
    }
  };

  RaceSession.prototype.triggerSpinout = function (k, attacker) {
    if (k.starTimer > 0 || k.spinTimer > 0) return;
    k.spinTimer = 0.85;
    k.statHitsTaken = (k.statHitsTaken || 0) + 1;
    k.driftDir = 0;
    k.driftCharge = 0;
    var lost = this.dropBiscuits(k, 3);
    var lostIt = this.dropHeldItem(k);
    if (attacker && attacker !== k) {
      attacker.statHitsLanded = (attacker.statHitsLanded || 0) + 1;
      this.addScore(attacker, 300, 'KO!');
      this.triggerCelebration(attacker);
      this.recordHighlight(
        78 + ((attacker.isHuman || k.isHuman) ? 10 : 0),
        k, 'DIRECT HIT!',
        attacker.charDef.name.toUpperCase() + ' TAGGED ' + k.charDef.name.toUpperCase() + '!',
        'side', true
      );
    }
    if (k.isHuman) {
      if (this.isLocalHuman(k)) window.MaxiCart.Audio.sfxSpinout();
      if (lost > 0 && lostIt) {
        k.bannerText = '-' + lost + ' BISCUITS & ITEM!';
        k.bannerColor = '#ff5e5e';
        k.bannerTimer = 1.5;
      } else if (lostIt) {
        k.bannerText = 'ITEM LOST!';
        k.bannerColor = '#ff5e5e';
        k.bannerTimer = 1.4;
      } else if (lost > 0) {
        k.bannerText = '-' + lost + (lost === 1 ? ' BISCUIT!' : ' BISCUITS!');
        k.bannerColor = '#ff5e5e';
        k.bannerTimer = 1.4;
      }
    }
  };

  RaceSession.prototype.resolveKartCollisions = function () {
    var karts = this.karts;
    for (var i = 0; i < karts.length; i++) {
      for (var j = i + 1; j < karts.length; j++) {
        var a = karts[i];
        var b = karts[j];
        if (a.swapLock || b.swapLock) continue;
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var d = Math.hypot(dx, dy);
        var minDist = (a.giantTimer > 0 || b.giantTimer > 0) ? 20.5 : 14.5;
        if (d > 0.01 && d < minDist) {
          var overlap = (minDist - d) * 0.52;
          var nx = dx / d;
          var ny = dy / d;
          var wA = a.giantTimer > 0 ? a.weight * 3.0 : a.weight;
          var wB = b.giantTimer > 0 ? b.weight * 3.0 : b.weight;
          var totalW = wA + wB;
          var ax = a.x - nx * overlap * (wB / totalW) * 2;
          var ay = a.y - ny * overlap * (wB / totalW) * 2;
          var bx = b.x + nx * overlap * (wA / totalW) * 2;
          var by = b.y + ny * overlap * (wA / totalW) * 2;
          if (!this.hasKartWallOverlap(ax, ay)) { a.x = ax; a.y = ay; }
          if (!this.hasKartWallOverlap(bx, by)) { b.x = bx; b.y = by; }
          if (a.starTimer > 0 && b.starTimer <= 0) this.triggerSpinout(b, a);
          if (b.starTimer > 0 && a.starTimer <= 0) this.triggerSpinout(a, b);
          if (a.giantTimer > 0 && b.giantTimer <= 0 && b.starTimer <= 0) this.triggerFlatten(b, a);
          if (b.giantTimer > 0 && a.giantTimer <= 0 && a.starTimer <= 0) this.triggerFlatten(a, b);
        }
      }
      // Check if any rival runs into a player's trailed held Yarn Ball, Tennis Ball, or Squeaky Toy!
      var holder = karts[i];
      if (holder.holdingYarn && (holder.item === 'yarn' || holder.item === 'tennis' || holder.item === 'squeaky')) {
        var hAng = holder.angle + holder.driftSlip * 0.72;
        var hyx = holder.x - Math.cos(hAng) * 16.5;
        var hyy = holder.y - Math.sin(hAng) * 16.5;
        for (var r = 0; r < karts.length; r++) {
          var rival = karts[r];
          if (rival === holder || rival.z > 8 || rival.fallTimer > 0) continue;
          if (Math.hypot(rival.x - hyx, rival.y - hyy) < 14) {
            holder.holdingYarn = false;
            holder.item = null;
            holder.itemCharges = 0;
            this.triggerSpinout(rival, holder);
            break;
          }
        }
      }
    }
  };

  // Find closest rival within a forward view cone (for Squeaky Toy lock-on!)
  RaceSession.prototype.findTargetInView = function (owner, ox, oy, heading, maxDist, halfConeRad) {
    var best = null;
    var bestDist = maxDist;
    for (var i = 0; i < this.karts.length; i++) {
      var cand = this.karts[i];
      if (cand === owner || cand.finished || cand.fallTimer > 0) continue;
      var dx = cand.x - ox;
      var dy = cand.y - oy;
      var d = Math.hypot(dx, dy);
      if (d < 12 || d > bestDist) continue;
      var ang = Math.atan2(dy, dx);
      if (Math.abs(normAngle(ang - heading)) <= halfConeRad) {
        bestDist = d;
        best = cand;
      }
    }
    return best;
  };

  // Compute true inward wall normal at impact point (x, y) by sampling terrain ring!
  RaceSession.prototype.estimateWallNormal = function (x, y, wpIdx) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var gx = 0;
    var gy = 0;
    var r = 6;
    for (var a = 0; a < 16; a++) {
      var rad = (a / 16) * Math.PI * 2;
      var sx = x + Math.cos(rad) * r;
      var sy = y + Math.sin(rad) * r;
      if (this.track.getTerrain(sx, sy) === TERRAIN.WALL) {
        gx += Math.cos(rad);
        gy += Math.sin(rad);
      }
    }
    var len = Math.hypot(gx, gy);
    if (len > 0.2) {
      // Point AWAY from wall (inward toward track)
      return { nx: -gx / len, ny: -gy / len };
    }
    // Fallback: vector pointing toward nearest track waypoint
    var wp = this.track.waypoints[wpIdx || 0];
    var tx = wp.x - x;
    var ty = wp.y - y;
    var tlen = Math.hypot(tx, ty) || 1;
    return { nx: tx / tlen, ny: ty / tlen };
  };

  // Helper: Shortest distance from point (px, py) to segment (ax, ay)-(bx, by)
  function pointToSegDist(px, py, ax, ay, bx, by) {
    var abx = bx - ax, aby = by - ay;
    var len2 = abx * abx + aby * aby;
    if (len2 < 0.001) return Math.hypot(px - ax, py - ay);
    var t = Math.max(0, Math.min(1, ((px - ax) * abx + (py - ay) * aby) / len2));
    return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
  }

  RaceSession.prototype.findFirstPlaceTarget = function (owner) {
    var unfinished = [];
    for (var i = 0; i < this.karts.length; i++) {
      var c = this.karts[i];
      if (!c.finished && c.fallTimer <= 0) unfinished.push(c);
    }
    // If only 1 unfinished player remains (the last player on track), do NOT target them — turkey flies off screen!
    if (unfinished.length <= 1) return null;

    var best = null;
    for (var j = 0; j < unfinished.length; j++) {
      var cand = unfinished[j];
      if (cand === owner) continue;
      if (!best || cand.rank < best.rank) best = cand;
    }
    // Also never target a racer who is currently in last place!
    if (!best || best.rank >= this.karts.length) return null;
    return best;
  };

  RaceSession.prototype.completeKartLap = function (k) {
    if (k.finished) return;
    var lapTime = this.elapsedMs - k.lapStartMs;
    if (lapTime < k.bestLapMs) k.bestLapMs = lapTime;
    k.lapStartMs = this.elapsedMs;
    k.sectorMask = 0;
    k.lap++;

    if (k.lap > this.totalLaps) {
      k.finished = true;
      k.finishTimeMs = this.elapsedMs;
      this.addScore(k, FINISH_SCORE_BONUS[(k.rank || 12) - 1] || 30, 'FINISH');
      if (!this._firstFinisherTimeMs) {
        this._firstFinisherTimeMs = this.elapsedMs;
        this._firstFinisherName = k.charDef.name.toUpperCase();
        this.recordHighlight(100, k, 'CHECKERED FLAG!', k.charDef.name.toUpperCase() + ' TAKES THE WIN!', 'trackside', true, true);
      } else if (!this._photoFinishLogged && (this.elapsedMs - this._firstFinisherTimeMs) <= 1200) {
        this._photoFinishLogged = true;
        this.recordHighlight(105, k, 'PHOTO FINISH!', this._firstFinisherName + ' EDGES ' + k.charDef.name.toUpperCase() + '!', 'trackside', true, true);
      }
      if (k.isHuman) {
        k.bannerText = 'FINISH!';
        k.bannerColor = '#4ade80';
        k.bannerTimer = 2.5;
        if (this.isLocalHuman(k)) window.MaxiCart.Audio.sfxLap(true);
      }
    } else if (k.isHuman) {
      var isFinal = k.lap === this.totalLaps;
      k.bannerText = isFinal ? 'FINAL LAP!' : ('LAP ' + k.lap + '/' + this.totalLaps);
      k.bannerColor = '#ffd54f';
      k.bannerTimer = 1.8;
      if (this.isLocalHuman(k)) {
        window.MaxiCart.Audio.sfxLap(isFinal);
        if (isFinal && !this.finalLapMusicTriggered) {
          this.finalLapMusicTriggered = true;
          window.MaxiCart.Audio.startMusic(this.track.def.musicTheme, true);
        }
      }
    }
  };

  // Update a kart's track progress after a physical-only Leash swap without stealing/skipping laps!
  // Only completes a lap if the direct short path crossed the start/finish line forward after running the lap.
  RaceSession.prototype.applySwapTrackProgress = function (k, oldS, newS) {
    var deltaS = newS - oldS;
    var secAt = this.track.getSectorAtS
      ? this.track.getSectorAtS
      : function (sv) { return Math.min(3, Math.floor(sv * 4)); };
    var cp3S = (this.track.checkpoints && this.track.checkpoints[3]) ? this.track.checkpoints[3].s : 0.75;
    if (deltaS < -0.5) {
      // Direct short path crossed forward across s=0 (start/finish line)!
      if (oldS < cp3S && (k.sectorMask & 2)) k.sectorMask |= 4;
      if ((k.sectorMask & 7) === 7 && !k.finished) {
        this.completeKartLap(k);
      }
    } else if (deltaS > 0.5) {
      // Direct short path crossed backward across s=0; never grants a lap!
    } else if (deltaS > 0) {
      // Mark any sequential sectors crossed along the direct forward swap segment
      var sStart = secAt(oldS);
      var sEnd = secAt(newS);
      for (var sec = sStart; sec <= sEnd; sec++) {
        if (sec === 1) k.sectorMask |= 1;
        if (sec === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
        if (sec === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;
      }
    }
    var adjS = (k.sectorMask === 0 && newS > 0.8) ? (newS - 1) : newS;
    k.progress = (k.lap - 1) + adjS;
  };

  RaceSession.prototype.beginLeashSwap = function (hz, a, b) {
    hz.state = 'swapping';
    hz.target = b;
    hz.swapT = 0;
    hz.swapDur = 0.44;
    hz.sparkAccum = 0;
    hz.aStart = { x: a.x, y: a.y, z: a.z || 0, angle: a.angle, velAngle: a.velAngle, camAngle: a.camAngle, wpIdx: a.wpIdx };
    hz.bStart = { x: b.x, y: b.y, z: b.z || 0, angle: b.angle, velAngle: b.velAngle, camAngle: b.camAngle, wpIdx: b.wpIdx };
    var sdx = b.x - a.x;
    var sdy = b.y - a.y;
    var sDist = Math.hypot(sdx, sdy) || 1;
    var arcMag = Math.min(20, Math.max(10, sDist * 0.14));
    hz.arcX = (-sdy / sDist) * arcMag;
    hz.arcY = (sdx / sDist) * arcMag;
    hz.x = b.x;
    hz.y = b.y;
    hz.z = (b.z || 0) + 5;
    hz.vx = 0;
    hz.vy = 0;
    hz.life = 2.8;

    a.swapLock = true;
    b.swapLock = true;
    a.driftDir = 0; a.driftSlip = 0; a.driftCharge = 0;
    b.driftDir = 0; b.driftSlip = 0; b.driftCharge = 0;

    // Initial snag sparkle bursts at both karts!
    var cols = ['#38f2ff', '#ffd54f', '#ffffff', '#2dd4bf'];
    var pair = [a, b];
    for (var p = 0; p < 2; p++) {
      var pk = pair[p];
      for (var s = 0; s < 6; s++) {
        var ang = (s / 6) * Math.PI * 2;
        this.spawnParticle(pk.x, pk.y, pk.z + 8, Math.cos(ang) * 44, Math.sin(ang) * 44, 48, 4.5, cols[s % cols.length], 0.45, null, 150);
      }
    }
    a.statHitsLanded = (a.statHitsLanded || 0) + 1;
    b.statHitsTaken = (b.statHitsTaken || 0) + 1;
    this.addScore(a, 150, 'LEASH SWAP!');
    this.triggerCelebration(a);
    this.recordHighlight(
      92 + ((a.isHuman || b.isHuman) ? 4 : 0),
      a, 'LEASH SWAP!',
      a.charDef.name.toUpperCase() + ' & ' + b.charDef.name.toUpperCase() + ' TRADED PLACES!',
      'orbit', true
    );
    if (a.isHuman) {
      a.bannerText = 'SWAPPED WITH ' + b.charDef.name.toUpperCase() + '!';
      a.bannerColor = '#2dd4bf';
      a.bannerTimer = 1.6;
    }
    if (b.isHuman) {
      b.bannerText = 'LEASH SWAPPED!';
      b.bannerColor = '#ff9e00';
      b.bannerTimer = 1.6;
    }
    if ((this.isLocalHuman(a) || this.isLocalHuman(b)) && window.MaxiCart.Audio.sfxLeashSwap) {
      window.MaxiCart.Audio.sfxLeashSwap();
    }
  };

  RaceSession.prototype.finishLeashSwap = function (a, b, aStart, bStart) {
    var wps = this.track.waypoints;
    var oldSA = wps[aStart.wpIdx].s;
    var oldSB = wps[bStart.wpIdx].s;

    // Land BOTH karts cleanly on their exact swapped positions & orientations (preserving lap/sector integrity!)
    a.x = bStart.x; a.y = bStart.y; a.z = bStart.z;
    a.angle = bStart.angle; a.velAngle = bStart.velAngle; a.camAngle = bStart.camAngle; a.wpIdx = bStart.wpIdx;

    b.x = aStart.x; b.y = aStart.y; b.z = aStart.z;
    b.angle = aStart.angle; b.velAngle = aStart.velAngle; b.camAngle = aStart.camAngle; b.wpIdx = aStart.wpIdx;

    var newSA = wps[a.wpIdx].s;
    var newSB = wps[b.wpIdx].s;
    this.applySwapTrackProgress(a, oldSA, newSA);
    this.applySwapTrackProgress(b, oldSB, newSB);

    a.swapLock = false;
    b.swapLock = false;
    a.driftDir = 0; a.driftSlip = 0; a.driftCharge = 0;
    b.driftDir = 0; b.driftSlip = 0; b.driftCharge = 0;
    a.speed = Math.max(a.speed, a.baseMaxSpeed * 0.55);
    b.speed = Math.max(b.speed, b.baseMaxSpeed * 0.45);

    // Arrival sparkle bursts at both swapped karts!
    var cols = ['#38f2ff', '#ffd54f', '#ffffff', '#2dd4bf'];
    var pair = [a, b];
    for (var p = 0; p < 2; p++) {
      var pk = pair[p];
      for (var s = 0; s < 8; s++) {
        var ang = (s / 8) * Math.PI * 2;
        this.spawnParticle(pk.x, pk.y, pk.z + 8, Math.cos(ang) * 52, Math.sin(ang) * 52, 55, 5, cols[s % cols.length], 0.50, null, 150);
      }
    }
  };

  RaceSession.prototype.updateHazards = function (dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var wps = this.track.waypoints;
    var nWp = wps.length;

    for (var i = this.hazards.length - 1; i >= 0; i--) {
      var hz = this.hazards[i];
      hz.life -= dt;
      if (hz.life <= 0) {
        if (hz.type === 'leash' && hz.state === 'swapping') {
          if (hz.owner) hz.owner.swapLock = false;
          if (hz.target) hz.target.swapLock = false;
        }
        this.hazards.splice(i, 1);
        continue;
      }

      // --- FALLING TURKEY EGG: DROPS ONTO LEADER & KNOCKS OUT NEARBY PLAYERS! ---
      if (hz.type === 'egg') {
        if (hz.target && !hz.target.fallTimer) {
          hz.x += (hz.target.x - hz.x) * Math.min(1, dt * 16);
          hz.y += (hz.target.y - hz.y) * Math.min(1, dt * 16);
        }
        hz.z += (hz.vz || -130) * dt;
        if (hz.z <= 1) {
          var rad = hz.blastRadius || 52;
          // Yolk & eggshell blast particles!
          for (var ep = 0; ep < 14; ep++) {
            var ea = (ep / 14) * Math.PI * 2;
            var es = 38 + (ep % 3) * 24;
            this.spawnParticle(
              hz.x, hz.y, 4,
              Math.cos(ea) * es, Math.sin(ea) * es, 68 + (ep % 2) * 28,
              5.5, (ep % 2 === 0) ? '#ffd54f' : '#fff7e6', 0.65, null, 210
            );
          }
          if (window.MaxiCart.Audio.sfxEggBlast && (this.isLocalHuman(hz.owner) || this.isLocalHuman(hz.target) || this.isNearLocalHuman(hz.x, hz.y, 340))) {
            window.MaxiCart.Audio.sfxEggBlast();
          }
          for (var ek = 0; ek < this.karts.length; ek++) {
            var victim = this.karts[ek];
            if (victim.fallTimer > 0 || victim.finished) continue;
            if (Math.hypot(victim.x - hz.x, victim.y - hz.y) <= rad) {
              if (victim.starTimer <= 0) {
                this.triggerSpinout(victim, hz.owner);
                if (victim.isHuman) {
                  victim.bannerText = 'TURKEY EGGED!!';
                  victim.bannerColor = '#ffd54f';
                  victim.bannerTimer = 1.6;
                }
              }
            }
          }
          this.hazards.splice(i, 1);
        }
        continue;
      }

      // --- FLYING TURKEY: FLIES TO 1ST PLACE, WARNS TARGET WHEN NEAR, HOVERS FOR SUSPENSE, THEN LAYS EGG! ---
      if (hz.type === 'turkey') {
        var leader = null;
        if (!hz.flyOff) {
          if (hz.hoverTimer > 0 && hz.target && !hz.target.finished && hz.target.fallTimer <= 0 && hz.target.rank < this.karts.length) {
            // Confirm at least 2 unfinished racers still exist so last player is never targeted!
            var activeCount = 0;
            for (var uc = 0; uc < this.karts.length; uc++) {
              if (!this.karts[uc].finished && this.karts[uc].fallTimer <= 0) activeCount++;
            }
            leader = activeCount > 1 ? hz.target : null;
          } else {
            leader = this.findFirstPlaceTarget(hz.owner);
          }
        }

        // No valid target (e.g. player is the last remaining racer!) -> soar upward & fly off screen!
        if (hz.flyOff || !leader) {
          hz.flyOff = true;
          hz.target = null;
          hz.hoverTimer = 0;
          hz.distToTarget = 9999;
          hz.flyOffTimer = (hz.flyOffTimer || 0) + dt;
          hz.x += hz.vx * dt;
          hz.y += hz.vy * dt;
          hz.z += 95 * dt;
          if (hz.z > 140 || hz.flyOffTimer > 1.8) {
            this.hazards.splice(i, 1);
          }
          continue;
        }
        hz.target = leader;

        // Suspense Hover Phase right above the 1st-place target before laying the egg!
        if (hz.hoverTimer > 0) {
          hz.hoverTimer -= dt;
          hz.hoverPhase = (hz.hoverPhase || 0) + dt * 11.5;
          hz.distToTarget = 0;
          if (leader) {
            var fracLeft = Math.max(0, hz.hoverTimer / (hz.hoverDuration || 1.45));
            var orbitR = 4 + fracLeft * 12;
            // Position slightly in front & overhead of the targeted kart so the player clearly sees it circling!
            var leadFwd = 10 * fracLeft;
            hz.x = leader.x + Math.cos(leader.angle) * leadFwd + Math.cos(hz.hoverPhase) * orbitR;
            hz.y = leader.y + Math.sin(leader.angle) * leadFwd + Math.sin(hz.hoverPhase) * orbitR;
            hz.z = 16 + Math.sin(hz.hoverPhase * 1.6) * 2.4;
          }

          if (hz.hoverTimer <= 0) {
            var dropX = leader ? leader.x : hz.x;
            var dropY = leader ? leader.y : hz.y;
            this.hazards.push({
              type: 'egg', owner: hz.owner, target: leader,
              x: dropX, y: dropY, vx: 0, vy: 0,
              z: 16, vz: -125, life: 0.6, blastRadius: 56
            });
            for (var fp = 0; fp < 6; fp++) {
              var fa = (fp / 6) * Math.PI * 2;
              this.spawnParticle(hz.x, hz.y, 16, Math.cos(fa) * 35, Math.sin(fa) * 35, 35, 4.5, (fp % 2 === 0) ? '#e63946' : '#ff9e00', 0.55, null, 90);
            }
            if (window.MaxiCart.Audio.sfxTurkey && (this.isLocalHuman(hz.owner) || this.isLocalHuman(leader) || this.isNearLocalHuman(hz.x, hz.y, 340))) {
              window.MaxiCart.Audio.sfxTurkey();
            }
            this.hazards.splice(i, 1);
          }
          continue;
        }

        // Update nearest waypoint
        var tbIdx = hz.wpIdx || 0;
        var tbD2 = Infinity;
        for (var toff = -10; toff <= 22; toff++) {
          var tidx = (tbIdx + toff + nWp) % nWp;
          var twdx = wps[tidx].x - hz.x;
          var twdy = wps[tidx].y - hz.y;
          var td2 = twdx * twdx + twdy * twdy;
          if (td2 < tbD2) { tbD2 = td2; tbIdx = tidx; }
        }
        hz.wpIdx = tbIdx;

        var distLeader = leader ? Math.hypot(leader.x - hz.x, leader.y - hz.y) : 9999;
        hz.distToTarget = distLeader;

        // Approaching alert sound when the Flying Turkey gets near a targeted local human player!
        if (leader && this.isLocalHuman(leader) && distLeader < 400 && !hz.warnSoundPlayed) {
          hz.warnSoundPlayed = true;
          if (window.MaxiCart.Audio.sfxTurkeyWarn) window.MaxiCart.Audio.sfxTurkeyWarn();
        }

        var tCurA = Math.atan2(hz.vy, hz.vx);
        var tWantA;
        if (leader && distLeader < 185) {
          tWantA = Math.atan2(leader.y - hz.y, leader.x - hz.x);
          hz.z += (15 - hz.z) * Math.min(1, dt * 6);
        } else {
          var tLookWp = wps[(hz.wpIdx + 8) % nWp];
          tWantA = Math.atan2(tLookWp.y - hz.y, tLookWp.x - hz.x);
          hz.z += (18 - hz.z) * Math.min(1, dt * 5);
        }
        var tNewA = tCurA + normAngle(tWantA - tCurA) * Math.min(1, dt * 11.5);
        hz.vx = Math.cos(tNewA) * hz.speed;
        hz.vy = Math.sin(tNewA) * hz.speed;
        hz.x += hz.vx * dt;
        hz.y += hz.vy * dt;

        // Caught up to 1st place -> enter suspenseful overhead hover delay before laying the egg!
        if (leader && Math.hypot(leader.x - hz.x, leader.y - hz.y) < 28) {
          hz.hoverTimer = hz.hoverDuration || 1.45;
          hz.hoverPhase = 0;
          hz.distToTarget = 0;
          hz.life = Math.max(hz.life, hz.hoverTimer + 1.0);
          if (this.isLocalHuman(leader) && !hz.hoverSoundPlayed) {
            hz.hoverSoundPlayed = true;
            if (window.MaxiCart.Audio.sfxTurkeyHover) window.MaxiCart.Audio.sfxTurkeyHover();
          }
        }
        continue;
      }

      // --- RETRACTABLE LEASH: EXTENDS -> ANIMATED SWAP WITH ATTACHED LEASH -> SNAPS BACK TO PLAYER! ---
      if (hz.type === 'leash') {
        var lState = hz.state || 'extend';

        // PHASE 3: Snap / zip rapidly back to the owner kart (after wall hit, miss, or completed swap!)
        if (lState === 'retract') {
          if (!hz.owner || hz.owner.finished || hz.owner.fallTimer > 0) {
            this.hazards.splice(i, 1);
            continue;
          }
          var rdx = hz.owner.x - hz.x;
          var rdy = hz.owner.y - hz.y;
          var rDist = Math.hypot(rdx, rdy);
          var rSpd = hz.retractSpeed || 860;
          var rStep = rSpd * dt;
          if (rDist <= Math.max(16, rStep)) {
            this.hazards.splice(i, 1);
            continue;
          }
          hz.vx = (rdx / rDist) * rSpd;
          hz.vy = (rdy / rDist) * rSpd;
          hz.x += hz.vx * dt;
          hz.y += hz.vy * dt;
          hz.z += (((hz.owner.z || 0) + 5) - (hz.z || 5)) * Math.min(1, dt * 14);
          continue;
        }

        // PHASE 2: Animate BOTH karts smoothly swapping places while the golden leash stays attached!
        if (lState === 'swapping') {
          var sa = hz.owner;
          var sb = hz.target;
          if (!sa || !sb || sa.finished || sb.finished) {
            if (sa) sa.swapLock = false;
            if (sb) sb.swapLock = false;
            this.hazards.splice(i, 1);
            continue;
          }
          hz.swapT = Math.min(1, (hz.swapT || 0) + dt / (hz.swapDur || 0.44));
          var st = hz.swapT;
          var u = st < 0.5 ? (2 * st * st) : (1 - Math.pow(-2 * st + 2, 2) * 0.5);
          var arch = Math.sin(u * Math.PI);
          var aS = hz.aStart;
          var bS = hz.bStart;

          var axBase = aS.x + (bS.x - aS.x) * u;
          var ayBase = aS.y + (bS.y - aS.y) * u;
          var axArc = axBase + hz.arcX * arch;
          var ayArc = ayBase + hz.arcY * arch;
          if (this.hasKartWallOverlap(axArc, ayArc)) { sa.x = axBase; sa.y = ayBase; }
          else { sa.x = axArc; sa.y = ayArc; }
          sa.z = aS.z + (bS.z - aS.z) * u + arch * 9;
          sa.angle = normAngle(aS.angle + normAngle(bS.angle - aS.angle) * u);
          sa.velAngle = normAngle(aS.velAngle + normAngle(bS.velAngle - aS.velAngle) * u);
          sa.camAngle = normAngle(aS.camAngle + normAngle(bS.camAngle - aS.camAngle) * u);

          var bxBase = bS.x + (aS.x - bS.x) * u;
          var byBase = bS.y + (aS.y - bS.y) * u;
          var bxArc = bxBase - hz.arcX * arch;
          var byArc = byBase - hz.arcY * arch;
          if (this.hasKartWallOverlap(bxArc, byArc)) { sb.x = bxBase; sb.y = byBase; }
          else { sb.x = bxArc; sb.y = byArc; }
          sb.z = bS.z + (aS.z - bS.z) * u + arch * 9;
          sb.angle = normAngle(bS.angle + normAngle(aS.angle - bS.angle) * u);
          sb.velAngle = normAngle(bS.velAngle + normAngle(aS.velAngle - bS.velAngle) * u);
          sb.camAngle = normAngle(bS.camAngle + normAngle(aS.camAngle - bS.camAngle) * u);

          // Keep clasp attached cleanly to the snagged kart throughout the swap!
          hz.x = sb.x;
          hz.y = sb.y;
          hz.z = (sb.z || 0) + 5;
          hz.vx = 0;
          hz.vy = 0;

          hz.sparkAccum = (hz.sparkAccum || 0) + dt;
          if (hz.sparkAccum >= 0.055) {
            hz.sparkAccum = 0;
            this.spawnParticle(sa.x, sa.y, sa.z + 6, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, 24, 3.8, '#38f2ff', 0.28, 'sparkle');
            this.spawnParticle(sb.x, sb.y, sb.z + 6, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, 24, 3.8, '#ffd54f', 0.28, 'sparkle');
          }

          if (hz.swapT >= 1) {
            this.finishLeashSwap(sa, sb, aS, bS);
            // Release clasp from rival and animate the leash snapping back to the player!
            hz.x = sb.x;
            hz.y = sb.y;
            hz.z = (sb.z || 0) + 5;
            hz.target = null;
            hz.state = 'retract';
            hz.retractSpeed = Math.max(860, (hz.speed || 500) * 2.0);
            hz.life = 1.5;
          }
          continue;
        }

        // PHASE 1: Extend forward along velocity vector
        hz.extendTimer = (hz.extendTimer !== undefined ? hz.extendTimer : 1.65) - dt;
        var lStepDist = Math.hypot(hz.vx * dt, hz.vy * dt);
        var lSubs = Math.max(1, Math.min(4, Math.ceil(lStepDist / 7)));
        var lSubDt = dt / lSubs;
        var lHitWall = false;
        var lSnagged = null;

        for (var ls = 0; ls < lSubs; ls++) {
          var lnx = hz.x + hz.vx * lSubDt;
          var lny = hz.y + hz.vy * lSubDt;
          if (this.track.getTerrain(lnx, lny) === TERRAIN.WALL) {
            // Bounce spark + snap leash back to player instead of vanishing!
            for (var wp2 = 0; wp2 < 5; wp2++) {
              var wa2 = (wp2 / 5) * Math.PI * 2;
              this.spawnParticle(lnx, lny, 5, Math.cos(wa2) * 35, Math.sin(wa2) * 35, 35, 3.5, '#ffd54f', 0.35, null, 150);
            }
            if (hz.owner && this.isLocalHuman(hz.owner)) window.MaxiCart.Audio.sfxBounce();
            lHitWall = true;
            break;
          }
          hz.x = lnx;
          hz.y = lny;

          // Contact check against every rival along clasp tip & leash cord!
          for (var lk = 0; lk < this.karts.length; lk++) {
            var lCand = this.karts[lk];
            if (lCand === hz.owner || lCand.finished || lCand.fallTimer > 0 || lCand.swapLock) continue;
            var dTip = Math.hypot(lCand.x - hz.x, lCand.y - hz.y);
            var dSeg = hz.owner ? pointToSegDist(lCand.x, lCand.y, hz.owner.x, hz.owner.y, hz.x, hz.y) : dTip;
            if (dTip < 16 || dSeg < 12) {
              lSnagged = lCand;
              break;
            }
          }
          if (lSnagged) break;
        }

        if (lSnagged && hz.owner && !hz.owner.finished && hz.owner.fallTimer <= 0 && !hz.owner.swapLock) {
          this.beginLeashSwap(hz, hz.owner, lSnagged);
          continue;
        }
        if (lHitWall || hz.extendTimer <= 0) {
          hz.state = 'retract';
          hz.retractSpeed = Math.max(860, (hz.speed || 500) * 2.0);
          hz.life = 1.5;
          continue;
        }
        continue;
      }

      // Falling Tennis Ball / Squeaky Toy plunging off Rainbow Collar Road into space!
      if (hz.falling) {
        hz.vx *= Math.max(0, 1 - dt * 1.4);
        hz.vy *= Math.max(0, 1 - dt * 1.4);
        hz.vz = (hz.vz || 0) - 360 * dt;
        hz.x += hz.vx * dt;
        hz.y += hz.vy * dt;
        hz.z = (hz.z || 0) + hz.vz * dt;
        if (hz.z < -72) {
          this.hazards.splice(i, 1);
        }
        continue;
      }

      // Track nearest spline waypoint for moving projectiles
      if (hz.vx !== 0 || hz.vy !== 0) {
        var bIdx = hz.wpIdx || 0;
        var bD2 = Infinity;
        for (var off = -12; off <= 16; off++) {
          var idx = (bIdx + off + nWp) % nWp;
          var wdx = wps[idx].x - hz.x;
          var wdy = wps[idx].y - hz.y;
          var d2 = wdx * wdx + wdy * wdy;
          if (d2 < bD2) { bD2 = d2; bIdx = idx; }
        }
        hz.wpIdx = bIdx;
      }

      // --- SQUEAKY TOY: LOCK-ON IN VIEW & FOLLOW TRACK TO CHASE FOR ~5 SECONDS ---
      if (hz.homing && !(this.track.def.isRainbow && this.track.getTerrain(hz.x, hz.y) === TERRAIN.FALL_VOID)) {
        var curA = Math.atan2(hz.vy, hz.vx);
        // If not yet locked onto a rival, scan forward view cone to acquire one!
        if (!hz.lockedTarget || hz.lockedTarget.finished || hz.lockedTarget.fallTimer > 0) {
          hz.lockedTarget = this.findTargetInView(hz.owner, hz.x, hz.y, curA, 540, 0.78);
        }

        if (hz.lockedTarget) {
          hz.chaseTimer -= dt;
          if (hz.chaseTimer <= 0) {
            this.hazards.splice(i, 1);
            continue;
          }
          var td = Math.hypot(hz.lockedTarget.x - hz.x, hz.lockedTarget.y - hz.y);
          var wantA;
          var steerRate;
          if (td < 165) {
            // Close range: home straight into the rival kart!
            wantA = Math.atan2(hz.lockedTarget.y - hz.y, hz.lockedTarget.x - hz.x);
            steerRate = 10.5;
          } else {
            // Mid/long range: follow the track spline forward to chase them smoothly around corners!
            var lookWp = wps[(hz.wpIdx + 6) % nWp];
            var targetWp = wps[hz.lockedTarget.wpIdx];
            // Match rival's lateral lane on the road
            var latProj = (hz.lockedTarget.x - targetWp.x) * targetWp.nx + (hz.lockedTarget.y - targetWp.y) * targetWp.ny;
            var maxLat = this.track.def.roadWidth * 0.42;
            latProj = Math.max(-maxLat, Math.min(maxLat, latProj));
            var aimX = lookWp.x + lookWp.nx * latProj;
            var aimY = lookWp.y + lookWp.ny * latProj;
            wantA = Math.atan2(aimY - hz.y, aimX - hz.x);
            steerRate = 8.5;
          }
          var newA = curA + normAngle(wantA - curA) * Math.min(1, dt * steerRate);
          hz.vx = Math.cos(newA) * hz.speed;
          hz.vy = Math.sin(newA) * hz.speed;
        }
      }

      // Substep fast projectiles so high-speed Tennis Balls never tunnel through walls or karts!
      if (hz.vx !== 0 || hz.vy !== 0) {
        var stepDist = Math.hypot(hz.vx * dt, hz.vy * dt);
        var substeps = Math.max(1, Math.min(4, Math.ceil(stepDist / 7)));
        var subDt = dt / substeps;
        var destroyed = false;
        for (var ss = 0; ss < substeps; ss++) {
          var nx = hz.x + hz.vx * subDt;
          var ny = hz.y + hz.vy * subDt;
          var t = this.track.getTerrain(nx, ny);
          if (t === TERRAIN.WALL) {
            var norm = this.estimateWallNormal(nx, ny, hz.wpIdx);
            if (hz.type === 'tennis') {
              if (hz.bouncesLeft > 0) {
                hz.bouncesLeft--;
                var dotV = hz.vx * norm.nx + hz.vy * norm.ny;
                if (dotV < 0) {
                  hz.vx -= 2 * dotV * norm.nx;
                  hz.vy -= 2 * dotV * norm.ny;
                } else {
                  hz.vx = norm.nx * hz.speed;
                  hz.vy = norm.ny * hz.speed;
                }
                hz.x += norm.nx * 4.5;
                hz.y += norm.ny * 4.5;
                if (hz.owner && this.isLocalHuman(hz.owner)) {
                  if (window.MaxiCart.Audio.sfxTennisBounce) window.MaxiCart.Audio.sfxTennisBounce();
                  else window.MaxiCart.Audio.sfxBounce();
                }
              } else {
                destroyed = true;
                break;
              }
            } else if (hz.type === 'squeaky') {
              if (!hz.lockedTarget && hz.bouncesLeft > 0) {
                hz.bouncesLeft--;
                var dotS = hz.vx * norm.nx + hz.vy * norm.ny;
                if (dotS < 0) {
                  hz.vx -= 2 * dotS * norm.nx;
                  hz.vy -= 2 * dotS * norm.ny;
                }
                hz.x += norm.nx * 4.5;
                hz.y += norm.ny * 4.5;
                if (hz.owner && this.isLocalHuman(hz.owner)) {
                  if (window.MaxiCart.Audio.sfxSqueaky) window.MaxiCart.Audio.sfxSqueaky();
                  else window.MaxiCart.Audio.sfxBounce();
                }
                var rebA = Math.atan2(hz.vy, hz.vx);
                hz.lockedTarget = this.findTargetInView(hz.owner, hz.x, hz.y, rebA, 620, 1.15);
              } else if (hz.lockedTarget) {
                var wpAim = wps[(hz.wpIdx + 4) % nWp];
                var recA = Math.atan2(wpAim.y - hz.y, wpAim.x - hz.x);
                hz.vx = Math.cos(recA) * hz.speed;
                hz.vy = Math.sin(recA) * hz.speed;
                hz.x += norm.nx * 4.5;
                hz.y += norm.ny * 4.5;
              } else {
                destroyed = true;
                break;
              }
            } else {
              destroyed = true;
              break;
            }
          } else {
            hz.x = nx;
            hz.y = ny;
          }
        }
        if (destroyed) { this.hazards.splice(i, 1); continue; }
      }

      // Ground bouncing arc + dust puffs on impact + Rainbow Collar Road void fall-off!
      if (hz.type === 'tennis' || hz.type === 'squeaky') {
        var projGrav = hz.type === 'tennis' ? 520 : 480;
        hz.vz = (hz.vz !== undefined ? hz.vz : 60) - projGrav * dt;
        hz.z = (hz.z || 0) + hz.vz * dt;
        var groundTerr = this.track.getTerrain(hz.x, hz.y);
        if (this.track.def.isRainbow && groundTerr === TERRAIN.FALL_VOID) {
          if (hz.z <= 1.2) {
            hz.falling = true;
            hz.vz = Math.min(hz.vz, -45);
            continue;
          }
        } else if (hz.z <= 0) {
          hz.z = 0;
          hz.vz = hz.type === 'tennis' ? 88 : 74;
          var dustCol = this.track.def.isRainbow ? '#fff4cc'
            : (this.track.def.horizonType === 'snow' ? '#e3f4ff'
              : (this.track.def.horizonType === 'beach' ? '#ebd7a7'
                : (this.track.def.horizonType === 'lava' ? '#cfa89a' : '#e6dec8')));
          for (var dp = 0; dp < 3; dp++) {
            var dAng = Math.random() * Math.PI * 2;
            var dSpd = 14 + Math.random() * 18;
            this.spawnParticle(
              hz.x + Math.cos(dAng) * 2.5,
              hz.y + Math.sin(dAng) * 2.5,
              0.6,
              Math.cos(dAng) * dSpd,
              Math.sin(dAng) * dSpd,
              14 + Math.random() * 12,
              2.8 + Math.random() * 1.4,
              dustCol,
              0.22 + Math.random() * 0.08
            );
          }
        }
      }

      // Dropped Yarn Balls on the track block incoming Tennis Balls & Squeaky Toys (consuming both!)
      if (hz.type === 'tennis' || hz.type === 'squeaky') {
        var blockedByYarn = false;
        for (var yi = this.hazards.length - 1; yi >= 0; yi--) {
          if (yi === i) continue;
          var otherHz = this.hazards[yi];
          if (otherHz.type !== 'yarn') continue;
          if (Math.hypot(hz.x - otherHz.x, hz.y - otherHz.y) < 17) {
            for (var yp = 0; yp < 7; yp++) {
              var ya = (yp / 7) * Math.PI * 2;
              var yCol = (yp % 2 === 0) ? '#ff66be' : (hz.type === 'tennis' ? '#b8f01f' : '#f02b42');
              this.spawnParticle(otherHz.x, otherHz.y, 4, Math.cos(ya) * 48, Math.sin(ya) * 48, 52, 4.5, yCol, 0.45, null, 180);
            }
            if (this.isLocalHuman(hz.owner) || this.isLocalHuman(otherHz.owner) || this.isNearLocalHuman(otherHz.x, otherHz.y, 260)) {
              window.MaxiCart.Audio.sfxBounce();
            }
            this.hazards.splice(yi, 1);
            if (yi < i) i--;
            this.hazards.splice(i, 1);
            blockedByYarn = true;
            break;
          }
        }
        if (blockedByYarn) continue;
      }

      var hit = false;
      for (var ki = 0; ki < this.karts.length; ki++) {
        var k = this.karts[ki];
        var grace = hz.type === 'yarn' ? 34.4 : (hz.type === 'tennis' ? 11.75 : 7.75);
        if (k === hz.owner && hz.life > grace) continue;
        if (k.z > 8 || k.fallTimer > 0 || k.swapLock) continue;

        // Held Rear Shield (Yarn Ball, Tennis Ball, or Squeaky Toy) blocks incoming Tennis Ball & Squeaky Toy attacks!
        if (k.holdingYarn && (k.item === 'yarn' || k.item === 'tennis' || k.item === 'squeaky') && (hz.type === 'tennis' || hz.type === 'squeaky')) {
          var kAng = k.angle + k.driftSlip * 0.72;
          var shX = k.x - Math.cos(kAng) * 16.5;
          var shY = k.y - Math.sin(kAng) * 16.5;
          if (Math.hypot(shX - hz.x, shY - hz.y) < 18 || Math.hypot(k.x - hz.x, k.y - hz.y) < 16) {
            var shCol = k.item === 'tennis' ? '#b8f01f' : (k.item === 'squeaky' ? '#f02b42' : '#ff66be');
            k.holdingYarn = false;
            k.item = null;
            k.itemCharges = 0;
            for (var bp = 0; bp < 6; bp++) {
              var ba = (bp / 6) * Math.PI * 2;
              this.spawnParticle(shX, shY, 4, Math.cos(ba) * 45, Math.sin(ba) * 45, 50, 4.5, shCol, 0.45, null, 180);
            }
            this.addScore(k, 100, 'BLOCK!');
            if (k.isHuman) {
              if (this.isLocalHuman(k)) window.MaxiCart.Audio.sfxBounce();
              k.bannerText = 'BLOCKED!';
              k.bannerColor = '#38f2ff';
              k.bannerTimer = 1.2;
            }
            hit = true;
            break;
          }
        }

        if (Math.hypot(k.x - hz.x, k.y - hz.y) < 14) {
          if (k.starTimer <= 0) this.triggerSpinout(k, hz.owner);
          hit = true;
          break;
        }
      }
      if (hit) this.hazards.splice(i, 1);
    }
  };

  RaceSession.prototype.updateKartProgress = function (k, dt) {
    var wps = this.track.waypoints;
    var n = wps.length;
    var bestIdx = k.wpIdx;
    var bestScore = Infinity;
    var bestD2 = Infinity;
    var useMove = Math.abs(k.speed) > 15;
    var moveAng = useMove ? k.velAngle : k.angle;
    var fwdX = Math.cos(moveAng);
    var fwdY = Math.sin(moveAng);

    // Search a tight local window [-10..+16] with heading-aware hairpin disambiguation so going
    // off-road on a sharp hairpin never snaps prematurely onto (or gets stuck on) the opposite leg!
    for (var offset = -10; offset <= 16; offset++) {
      var idx = (k.wpIdx + offset + n) % n;
      var w = wps[idx];
      var dx = w.x - k.x;
      var dy = w.y - k.y;
      var d2 = dx * dx + dy * dy;
      var score = d2 + Math.abs(offset) * 16;
      if (k.speed > 15 && Math.abs(offset) > 4) {
        var cDot = fwdX * w.tx + fwdY * w.ty;
        if (cDot < -0.20) {
          score += (0.20 - cDot) * 2800;
        }
      }
      if (score < bestScore) {
        bestScore = score;
        bestD2 = d2;
        bestIdx = idx;
      }
    }

    // Forward off-road hairpin recovery (non-crossing tracks):
    // When cutting deep off-road across a wide snow/mud/sand hairpin pocket (e.g. Husky Snow Peaks CP 2 / CP 3),
    // bridge cleanly onto the outgoing leg so wpIdx never stalls behind the corner or misses a checkpoint!
    if (!this.track.def.isCrossing && bestD2 > 110 * 110) {
      var recLimit = bestD2 > 240 * 240 ? 110 : 72;
      var recBestIdx = bestIdx;
      var recBestD2 = bestD2;
      for (var ro = 17; ro <= recLimit; ro++) {
        var rIdx = (k.wpIdx + ro) % n;
        var rw = wps[rIdx];
        var rdx = rw.x - k.x;
        var rdy = rw.y - k.y;
        var rd2 = rdx * rdx + rdy * rdy;
        if (rd2 < recBestD2 * 0.78) {
          var rDot = fwdX * rw.tx + fwdY * rw.ty;
          if (rDot > 0.15 || rd2 < 85 * 85) {
            recBestD2 = rd2;
            recBestIdx = rIdx;
          }
        }
      }
      if (recBestIdx !== bestIdx) {
        bestIdx = recBestIdx;
        bestD2 = recBestD2;
      }
    }

    var prevIdx = k.wpIdx;
    var prevS = wps[prevIdx].s;
    var newS = wps[bestIdx].s;
    k.wpIdx = bestIdx;

    // Walk any forward waypoint jump so off-road corner cuts never skip a sector boundary
    var getSec = this.track.getSectorAtS
      ? this.track.getSectorAtS
      : function (sv) { return Math.min(3, Math.floor(sv * 4)); };
    var stepDelta = ((bestIdx - prevIdx + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
    if (stepDelta > 0 && stepDelta <= 115) {
      for (var st = 1; st <= stepDelta; st++) {
        var sWalk = wps[(prevIdx + st) % n].s;
        var secW = getSec(sWalk);
        if (secW === 1) k.sectorMask |= 1;
        if (secW === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
        if (secW === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;
      }
    } else {
      var sec = getSec(newS);
      if (sec === 1) k.sectorMask |= 1;
      if (sec === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
      if (sec === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;
    }

    // Exact wall-to-wall checkpoint plane-crossing check (prevents missing any CP even hugging the outer off-road wall!)
    var ox = (k.prevTrackX !== undefined) ? k.prevTrackX : k.x;
    var oy = (k.prevTrackY !== undefined) ? k.prevTrackY : k.y;
    k.prevTrackX = k.x;
    k.prevTrackY = k.y;
    var crossedFinishGate = false;
    var cps = this.track.checkpoints || [];
    for (var cpi = 0; cpi < cps.length; cpi++) {
      var cp = cps[cpi];
      var dPrev = (ox - cp.x) * cp.tx + (oy - cp.y) * cp.ty;
      var dCurr = (k.x - cp.x) * cp.tx + (k.y - cp.y) * cp.ty;
      if (dPrev <= 0 && dCurr > 0) {
        var tCross = (dCurr - dPrev) > 0.0001 ? (-dPrev / (dCurr - dPrev)) : 0.5;
        var cx = ox + (k.x - ox) * tCross;
        var cy = oy + (k.y - oy) * tCross;
        var lat = (cx - cp.x) * cp.nx + (cy - cp.y) * cp.ny;
        if (lat >= -(cp.leftDist + 16) && lat <= (cp.rightDist + 16)) {
          if (cp.sec === 1) {
            k.sectorMask |= 1;
          } else if (cp.sec === 2 && (k.sectorMask & 1)) {
            k.sectorMask |= 2;
          } else if (cp.sec === 3 && (k.sectorMask & 2)) {
            k.sectorMask |= 4;
          } else if (cp.sec === 0 && (k.sectorMask & 7) === 7) {
            crossedFinishGate = true;
          }
          // Sync wpIdx forward if lagging behind the wall-to-wall checkpoint gate we just crossed
          if (cp.sec > 0) {
            var lag = ((cp.wpIdx - k.wpIdx + n) % n);
            if (lag > 0 && lag <= 75) {
              k.wpIdx = cp.wpIdx;
              bestIdx = cp.wpIdx;
              newS = wps[bestIdx].s;
            }
          }
        }
      }
    }

    var wp = wps[bestIdx];
    var dotTan = fwdX * wp.tx + fwdY * wp.ty;

    // Check alignment toward upcoming forward waypoints so cutting or rejoining off-road on sharp turns
    // does not trigger a false WRONG WAY warning!
    var wpAhead1 = wps[(bestIdx + 10) % n];
    var a1x = wpAhead1.x - k.x, a1y = wpAhead1.y - k.y;
    var a1Len = Math.hypot(a1x, a1y) || 1;
    var dotAhead1 = (fwdX * a1x + fwdY * a1y) / a1Len;

    var wpAhead2 = wps[(bestIdx + 20) % n];
    var a2x = wpAhead2.x - k.x, a2y = wpAhead2.y - k.y;
    var a2Len = Math.hypot(a2x, a2y) || 1;
    var dotAhead2 = (fwdX * a2x + fwdY * a2y) / a2Len;

    k.debugDotTan = dotTan;
    k.debugDotAhead = Math.max(dotAhead1, dotAhead2);
    k.debugDistToWp = Math.sqrt(bestD2);

    var trulyWrongWay = (k.speed > 24) && (dotTan < -0.50) && (dotAhead1 < -0.25) && (dotAhead2 < 0.05);
    if (trulyWrongWay) k.wrongWayTimer += dt;
    else k.wrongWayTimer = Math.max(0, k.wrongWayTimer - dt * 2.4);

    // Anti-shortcut guard on self-crossing Figure-8 tracks (e.g. Metro Barkway):
    // Turning onto the wrong branch at the crossroads cannot skip checkpoints/laps and rescues you back!
    if (this.track.def.isCrossing) {
      if (bestD2 > 175 * 175) {
        k.wrongWayTimer = Math.max(k.wrongWayTimer, 0.85);
        if (bestD2 > 225 * 225) {
          k.offBranchTimer = (k.offBranchTimer || 0) + dt;
          if (k.offBranchTimer > 1.35) {
            k.offBranchTimer = 0;
            k.x = wp.x;
            k.y = wp.y;
            k.angle = wp.angle;
            k.velAngle = wp.angle;
            k.camAngle = wp.angle;
            k.speed = Math.min(k.speed, 45);
            k.driftDir = 0;
            k.driftSlip = 0;
            k.driftCharge = 0;
            k.z = 16;
            k.vz = 0;
            if (k.isHuman) {
              if (this.isLocalHuman(k)) window.MaxiCart.Audio.sfxBump();
              k.bannerText = 'STAY ON COURSE!';
              k.bannerColor = '#ff5e5e';
              k.bannerTimer = 1.3;
            }
          }
        }
      } else {
        k.offBranchTimer = 0;
      }
    }

    if ((crossedFinishGate || (prevS > 0.80 && newS < 0.20)) && (k.sectorMask & 7) === 7 && !k.finished) {
      this.completeKartLap(k);
    }

    var adjS = (k.sectorMask === 0 && newS > 0.8) ? (newS - 1) : newS;
    k.progress = (k.lap - 1) + adjS;
  };

  RaceSession.prototype.updateRankings = function (dt) {
    var sorted = this.karts.slice().sort(function (a, b) {
      if (a.finished && !a.dnf && b.finished && !b.dnf) return a.finishTimeMs - b.finishTimeMs;
      if (a.finished && !a.dnf) return -1;
      if (b.finished && !b.dnf) return 1;
      return b.progress - a.progress;
    });
    for (var i = 0; i < sorted.length; i++) sorted[i].rank = i + 1;

    if (dt && this.timeSec > 4.0 && sorted.length > 1) {
      for (var s = 0; s < sorted.length; s++) {
        var sk = sorted[s];
        if (!sk.finished) {
          sk.statWorstRank = Math.max(sk.statWorstRank || sk.rank, sk.rank);
        }
      }
      var leader = sorted[0];
      if (leader && !leader.finished) {
        leader.statLeadTime = (leader.statLeadTime || 0) + dt;
        var leaderIdx = this.karts.indexOf(leader);
        if (this._lastLeaderId >= 0 && leaderIdx !== this._lastLeaderId &&
            this.timeSec > 6.0 && (this.timeSec - this._lastLeadChangeT) > 6.0) {
          this._lastLeadChangeT = this.timeSec;
          var isFinalLap = leader.lap >= this.totalLaps;
          this.recordHighlight(
            (isFinalLap ? 90 : 78) + (leader.isHuman ? 6 : 0),
            leader,
            isFinalLap ? 'FINAL LAP PASS!' : 'LEAD CHANGE!',
            leader.charDef.name.toUpperCase() + ' TAKES 1ST PLACE!',
            'chase',
            isFinalLap
          );
        }
        this._lastLeaderId = leaderIdx;
      }
    }
  };

  function fmtAwardLap(ms) {
    if (!isFinite(ms) || ms <= 0) return '--:--.--';
    var totalCs = Math.floor(ms / 10);
    var cs = totalCs % 100;
    var totalS = Math.floor(totalCs / 100);
    var s = totalS % 60;
    var m = Math.floor(totalS / 60);
    return m + ':' + (s < 10 ? '0' : '') + s + '.' + (cs < 10 ? '0' : '') + cs;
  }

  RaceSession.prototype.recordReplayFrame = function (dt) {
    if (this.countdownTimer > 0) return;
    this.replayAccum += dt;
    if (this.replayFrames.length > 0 && this.replayAccum < 0.05) return;
    if (this.replayAccum >= 0.05) this.replayAccum %= 0.05;

    var t = this.timeSec;
    var len = this.replayFrames.length;
    if (len > 0 && t <= this.replayFrames[len - 1].t) return;

    var kArr = new Array(this.karts.length);
    for (var i = 0; i < this.karts.length; i++) {
      var k = this.karts[i];
      kArr[i] = [
        k.x, k.y, k.z || 0,
        k.angle, k.camAngle, k.speed,
        k.driftSlip, k.driftDir, k.driftCharge, k.animPhase,
        k.boostTimer, k.starTimer, k.giantTimer, k.flattenTimer,
        k.spinTimer, k.freezeTimer, k.mudTimer, k.fallTimer,
        k.lavaSpinTimer, k.celebrateTimer, k.suspY || 0
      ];
    }

    var hArr = [];
    var hLimit = Math.min(this.hazards.length, 16);
    for (var j = 0; j < hLimit; j++) {
      var hz = this.hazards[j];
      var oIdx = hz.owner ? this.karts.indexOf(hz.owner) : -1;
      hArr.push([hz.type, hz.x, hz.y, hz.z || 0, oIdx, hz.hoverTimer || 0, hz.hoverPhase || 0]);
    }

    this.replayFrames.push({ t: t, k: kArr, h: hArr });
    if (this.replayFrames.length > 3600) this.replayFrames.shift();
  };

  RaceSession.prototype.recordHighlight = function (prio, focusKart, title, sub, cam, slowMo, isFinish) {
    if (this.mode === 'net_client') return;
    var kartIdx = focusKart ? this.karts.indexOf(focusKart) : 0;
    if (kartIdx < 0) kartIdx = 0;
    var ev = {
      t: this.timeSec,
      prio: prio || 50,
      kartIdx: kartIdx,
      title: String(title || 'HIGHLIGHT!'),
      sub: String(sub || ''),
      cam: cam || 'chase',
      slowMo: !!slowMo,
      isFinish: !!isFinish
    };
    // Dedupe nearby non-finish events by keeping the higher-priority moment
    for (var i = this.highlightEvents.length - 1; i >= 0; i--) {
      var prev = this.highlightEvents[i];
      if (ev.isFinish && prev.isFinish) {
        if (ev.prio >= prev.prio) this.highlightEvents[i] = ev;
        return;
      }
      if (!ev.isFinish && !prev.isFinish && Math.abs(ev.t - prev.t) < 1.8) {
        if (ev.prio > prev.prio) this.highlightEvents[i] = ev;
        return;
      }
    }
    this.highlightEvents.push(ev);
    if (this.highlightEvents.length > 48) {
      this.highlightEvents.sort(function (a, b) { return b.prio - a.prio; });
      this.highlightEvents.length = 40;
    }
  };

  RaceSession.prototype.buildAwards = function (sorted) {
    var awards = [];
    if (!sorted || sorted.length === 0) return awards;

    function mkAward(id, title, color, k, stat, sub) {
      return {
        id: id,
        title: title,
        color: color,
        charId: k.charId,
        name: k.charDef.name,
        isHuman: !!k.isHuman,
        playerIdx: k.playerIdx,
        stat: stat,
        sub: sub || ''
      };
    }

    // 1. Fastest Lap
    var bestLapK = null;
    for (var i = 0; i < sorted.length; i++) {
      var k = sorted[i];
      if (isFinite(k.bestLapMs) && k.bestLapMs > 0) {
        if (!bestLapK || k.bestLapMs < bestLapK.bestLapMs) bestLapK = k;
      }
    }
    if (bestLapK) {
      awards.push(mkAward('fastest_lap', 'FASTEST LAP', '#38f2ff', bestLapK, fmtAwardLap(bestLapK.bestLapMs), 'BLISTERING PACE'));
    }

    // 2. Sharpshooter (Most Item Hits Landed)
    var bestHitK = null;
    for (var h = 0; h < sorted.length; h++) {
      var hk = sorted[h];
      if ((hk.statHitsLanded || 0) >= 1 && (!bestHitK || hk.statHitsLanded > bestHitK.statHitsLanded)) {
        bestHitK = hk;
      }
    }
    if (bestHitK) {
      var hl = bestHitK.statHitsLanded;
      awards.push(mkAward('sharpshooter', 'SHARPSHOOTER', '#ff6b6b', bestHitK, hl + (hl === 1 ? ' HIT' : ' HITS'), 'DEADEYE AIM'));
    }

    // 3. Drift King (Most Mini-Turbo Drift Boosts)
    var bestDriftK = null;
    for (var d = 0; d < sorted.length; d++) {
      var dk = sorted[d];
      if ((dk.statDriftBoosts || 0) >= 1 && (!bestDriftK || dk.statDriftBoosts > bestDriftK.statDriftBoosts)) {
        bestDriftK = dk;
      }
    }
    if (bestDriftK) {
      var db = bestDriftK.statDriftBoosts;
      awards.push(mkAward('drift_king', 'DRIFT KING', '#c084fc', bestDriftK, db + (db === 1 ? ' BOOST' : ' BOOSTS'), 'CORNER MASTER'));
    }

    // 4. Biggest Comeback (Worst Rank -> Final Rank)
    if (sorted.length > 1) {
      var bestComeK = null;
      var bestGain = 1;
      for (var c = 0; c < sorted.length; c++) {
        var ck = sorted[c];
        if (ck.dnf) continue;
        var gain = (ck.statWorstRank || ck.rank) - ck.rank;
        if (gain > bestGain) {
          bestGain = gain;
          bestComeK = ck;
        }
      }
      if (bestComeK) {
        awards.push(mkAward('comeback', 'BIGGEST COMEBACK', '#4ade80', bestComeK, 'P' + bestComeK.statWorstRank + ' TO P' + bestComeK.rank, '+' + bestGain + ' PLACES'));
      }
    }

    // 5. Race Dominator (Most Time in 1st Place)
    if (sorted.length > 1) {
      var bestLeadK = null;
      for (var l = 0; l < sorted.length; l++) {
        var lk = sorted[l];
        if ((lk.statLeadTime || 0) >= 4.0 && (!bestLeadK || lk.statLeadTime > bestLeadK.statLeadTime)) {
          bestLeadK = lk;
        }
      }
      if (bestLeadK) {
        var raceSec = Math.max(1, (this.elapsedMs / 1000) - 4.0);
        var pct = Math.min(100, Math.max(1, Math.round((bestLeadK.statLeadTime / raceSec) * 100)));
        awards.push(mkAward('dominator', 'RACE DOMINATOR', '#ffd54f', bestLeadK, pct + '% IN 1ST', 'FRONT RUNNER'));
      }
    }

    // 6. Target Practice (Most Hits Taken)
    if (sorted.length > 1) {
      var bestVicK = null;
      for (var v = 0; v < sorted.length; v++) {
        var vk = sorted[v];
        if ((vk.statHitsTaken || 0) >= 2 && (!bestVicK || vk.statHitsTaken > bestVicK.statHitsTaken)) {
          bestVicK = vk;
        }
      }
      if (bestVicK) {
        awards.push(mkAward('target', 'TARGET PRACTICE', '#ff9e44', bestVicK, bestVicK.statHitsTaken + ' HITS TAKEN', 'MAGNET FOR CHAOS'));
      }
    }

    // Fallback filler awards (especially helpful for Time Trial or ultra-clean races)
    if (awards.length < 3) {
      var topScoreK = sorted[0];
      for (var sc = 1; sc < sorted.length; sc++) {
        if ((sorted[sc].score || 0) > (topScoreK.score || 0)) topScoreK = sorted[sc];
      }
      if (topScoreK && (topScoreK.score || 0) > 0) {
        awards.push(mkAward('top_score', 'HIGH SCORER', '#ffd54f', topScoreK, Math.round(topScoreK.score) + ' PTS', 'STYLE & SPEED'));
      }
    }
    if (awards.length < 3) {
      var topCoinK = sorted[0];
      for (var cn = 1; cn < sorted.length; cn++) {
        if ((sorted[cn].coins || 0) > (topCoinK.coins || 0)) topCoinK = sorted[cn];
      }
      if (topCoinK && (topCoinK.coins || 0) > 0) {
        awards.push(mkAward('biscuits', 'BISCUIT HUNTER', '#fbbf24', topCoinK, topCoinK.coins + ' BISCUITS', 'SNACK STASH'));
      }
    }

    return awards.slice(0, 6);
  };

  RaceSession.prototype.buildHighlights = function (sorted) {
    if (!this.replayFrames || this.replayFrames.length < 6) return [];
    var minT = this.replayFrames[0].t;
    var maxT = this.replayFrames[this.replayFrames.length - 1].t;
    if (maxT - minT < 1.2) return [];

    var finishEv = null;
    var pool = [];
    for (var i = 0; i < this.highlightEvents.length; i++) {
      var ev = this.highlightEvents[i];
      if (ev.isFinish) {
        if (!finishEv || ev.prio > finishEv.prio) finishEv = ev;
      } else {
        pool.push(ev);
      }
    }

    pool.sort(function (a, b) { return b.prio - a.prio; });

    var chosen = [];
    var maxNonFinish = finishEv ? 3 : 4;
    for (var p = 0; p < pool.length && chosen.length < maxNonFinish; p++) {
      var cand = pool[p];
      if (finishEv && Math.abs(cand.t - finishEv.t) < 3.4) continue;
      var overlap = false;
      for (var c = 0; c < chosen.length; c++) {
        if (Math.abs(cand.t - chosen[c].t) < 3.6) { overlap = true; break; }
      }
      if (!overlap) chosen.push(cand);
    }

    // Add a scenic fallback clip if the race was very quiet (e.g. Time Trial or clean run)
    var winner = (sorted && sorted[0]) ? sorted[0] : this.karts[0];
    var winnerIdx = winner ? Math.max(0, this.karts.indexOf(winner)) : 0;
    var winnerName = winner ? winner.charDef.name.toUpperCase() : 'RACER';

    if (chosen.length === 0 && (maxT - minT) >= 6.0) {
      var midT = minT + (maxT - minT) * 0.52;
      if (!finishEv || Math.abs(midT - finishEv.t) >= 3.4) {
        chosen.push({
          t: midT,
          prio: 40,
          kartIdx: winnerIdx,
          title: 'FULL THROTTLE!',
          sub: winnerName + ' FLYING ON ' + this.track.def.name.toUpperCase(),
          cam: 'orbit',
          slowMo: false,
          isFinish: false
        });
      }
    }

    chosen.sort(function (a, b) { return a.t - b.t; });
    if (finishEv) {
      chosen.push(finishEv);
    } else if (chosen.length === 0) {
      chosen.push({
        t: Math.max(minT + 0.6, maxT - 1.2),
        prio: 50,
        kartIdx: winnerIdx,
        title: 'RACE FINISH!',
        sub: winnerName + ' CROSSES THE LINE!',
        cam: 'trackside',
        slowMo: true,
        isFinish: true
      });
    }

    var clips = [];
    for (var k = 0; k < chosen.length; k++) {
      var e = chosen[k];
      var pre = e.cam === 'trackside' ? 2.1 : 1.75;
      var post = e.cam === 'trackside' ? 1.45 : 1.75;
      var t0 = Math.max(minT, e.t - pre);
      var t1 = Math.min(maxT, e.t + post);
      if (t1 - t0 < 1.0) {
        t0 = Math.max(minT, t1 - 2.4);
        t1 = Math.min(maxT, t0 + 2.4);
      }
      clips.push({
        t0: Math.round(t0 * 100) / 100,
        t1: Math.round(t1 * 100) / 100,
        peakT: Math.round(Math.max(t0, Math.min(t1, e.t)) * 100) / 100,
        kartIdx: e.kartIdx,
        title: e.title,
        sub: e.sub,
        cam: e.cam,
        slowMo: !!e.slowMo
      });
    }
    return clips;
  };

  RaceSession.prototype.buildResults = function () {
    var sorted = this.karts.slice().sort(function (a, b) { return a.rank - b.rank; });
    var rows = sorted.map(function (k, idx) {
      return {
        pos: idx + 1,
        charId: k.charId,
        name: k.charDef.name,
        isHuman: k.isHuman,
        playerIdx: k.playerIdx,
        dnf: !!k.dnf,
        timeMs: k.finishTimeMs || this.elapsedMs,
        bestLapMs: isFinite(k.bestLapMs) ? k.bestLapMs : (k.finishTimeMs || this.elapsedMs),
        score: Math.round(k.score || 0),
        points: GP_POINTS[idx] || 1
      };
    }, this);
    return {
      mode: this.mode,
      trackId: this.track.id,
      cc: this.cc,
      rows: rows,
      ghostRecord: this.ghostRecord,
      awards: this.buildAwards(sorted),
      highlights: this.buildHighlights(sorted)
    };
  };

  RaceSession.prototype.hasHighlightReel = function () {
    return !!(this.highlightReel && this.highlightReel.clips && this.highlightReel.clips.length > 0 && this.replayFrames.length >= 2);
  };

  RaceSession.prototype.startHighlightReel = function (clips) {
    if (!this.replayFrames || this.replayFrames.length < 2) {
      this.highlightReel = null;
      return false;
    }
    var minT = this.replayFrames[0].t;
    var maxT = this.replayFrames[this.replayFrames.length - 1].t;
    var useClips = Array.isArray(clips) && clips.length > 0 ? clips : this.buildHighlights(this.karts.slice().sort(function (a, b) { return a.rank - b.rank; }));
    if (!useClips || useClips.length === 0) {
      this.highlightReel = null;
      return false;
    }

    // Clamp every clip cleanly to this client's local replay buffer range (handles Online Guest join jitter!)
    var validClips = [];
    for (var i = 0; i < useClips.length; i++) {
      var c = useClips[i];
      var t0 = Math.max(minT, Math.min(maxT - 0.6, c.t0));
      var t1 = Math.max(t0 + 0.6, Math.min(maxT, c.t1));
      var peakT = Math.max(t0, Math.min(t1, c.peakT || (t0 + t1) * 0.5));
      if (t1 - t0 >= 0.4) {
        validClips.push({
          t0: t0,
          t1: t1,
          peakT: peakT,
          kartIdx: Math.max(0, Math.min(this.karts.length - 1, c.kartIdx || 0)),
          title: c.title || 'HIGHLIGHT!',
          sub: c.sub || '',
          cam: c.cam || 'chase',
          slowMo: !!c.slowMo
        });
      }
    }
    if (validClips.length === 0) {
      this.highlightReel = null;
      return false;
    }

    // Lightweight cloned kart render objects so live race karts remain untouched
    var rKarts = this.karts.map(function (k) {
      return {
        charId: k.charId,
        charDef: k.charDef,
        isHuman: k.isHuman,
        playerIdx: k.playerIdx,
        x: k.x, y: k.y, z: 0,
        angle: k.angle, camAngle: k.camAngle, speed: 0,
        driftSlip: 0, driftDir: 0, driftCharge: 0, animPhase: 0,
        boostTimer: 0, starTimer: 0, giantTimer: 0, flattenTimer: 0,
        spinTimer: 0, freezeTimer: 0, mudTimer: 0, fallTimer: 0,
        lavaSpinTimer: 0, celebrateTimer: 0, suspY: 0,
        squirrelTimer: 0, sauceTimer: 0, hornTimer: 0, lexiGlitchTimer: 0,
        holdingYarn: false, item: null
      };
    });

    this.highlightReel = {
      clips: validClips,
      idx: 0,
      playT: validClips[0].t0,
      cutFade: 1.0,
      slowMoActive: false,
      karts: rKarts,
      hazards: [],
      fixedCam: null,
      fixedCamClipIdx: -1
    };
    return true;
  };

  RaceSession.prototype.nextHighlightClip = function (dir) {
    var hr = this.highlightReel;
    if (!hr || !hr.clips || hr.clips.length === 0) return;
    var step = dir < 0 ? -1 : 1;
    hr.idx = (hr.idx + step + hr.clips.length) % hr.clips.length;
    hr.playT = hr.clips[hr.idx].t0;
    hr.cutFade = 1.0;
    hr.fixedCamClipIdx = -1;
  };

  RaceSession.prototype.sampleReplayAt = function (t, outKarts, outHazards) {
    var frames = this.replayFrames;
    var n = frames.length;
    if (n === 0) return;

    var lo = 0;
    var hi = n - 1;
    if (t <= frames[0].t) {
      lo = hi = 0;
    } else if (t >= frames[n - 1].t) {
      lo = hi = n - 1;
    } else {
      while (lo + 1 < hi) {
        var mid = (lo + hi) >> 1;
        if (frames[mid].t <= t) lo = mid;
        else hi = mid;
      }
    }

    var f0 = frames[lo];
    var f1 = frames[hi];
    var span = f1.t - f0.t;
    var alpha = span > 0.0001 ? Math.max(0, Math.min(1, (t - f0.t) / span)) : 0;

    var kCount = Math.min(outKarts.length, f0.k.length, f1.k.length);
    for (var i = 0; i < kCount; i++) {
      var a = f0.k[i];
      var b = f1.k[i];
      var rk = outKarts[i];
      // Snap on sudden teleport (Leash Swap / Respawn) instead of streaking across the map!
      var jumpDist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var u = jumpDist > 95 ? (alpha < 0.5 ? 0 : 1) : alpha;
      rk.x = a[0] + (b[0] - a[0]) * u;
      rk.y = a[1] + (b[1] - a[1]) * u;
      rk.z = a[2] + (b[2] - a[2]) * u;
      rk.angle = a[3] + normAngle(b[3] - a[3]) * u;
      rk.camAngle = a[4] + normAngle(b[4] - a[4]) * u;
      rk.speed = a[5] + (b[5] - a[5]) * u;
      rk.driftSlip = a[6] + (b[6] - a[6]) * u;
      rk.driftDir = u < 0.5 ? a[7] : b[7];
      rk.driftCharge = a[8] + (b[8] - a[8]) * u;
      rk.animPhase = a[9] + (b[9] - a[9]) * u;
      rk.boostTimer = a[10] + (b[10] - a[10]) * u;
      rk.starTimer = a[11] + (b[11] - a[11]) * u;
      rk.giantTimer = a[12] + (b[12] - a[12]) * u;
      rk.flattenTimer = a[13] + (b[13] - a[13]) * u;
      rk.spinTimer = a[14] + (b[14] - a[14]) * u;
      rk.freezeTimer = a[15] + (b[15] - a[15]) * u;
      rk.mudTimer = a[16] + (b[16] - a[16]) * u;
      rk.fallTimer = a[17] + (b[17] - a[17]) * u;
      rk.lavaSpinTimer = a[18] + (b[18] - a[18]) * u;
      rk.celebrateTimer = a[19] + (b[19] - a[19]) * u;
      rk.suspY = a[20] + (b[20] - a[20]) * u;
    }

    if (outHazards) {
      outHazards.length = 0;
      var srcH = alpha < 0.5 ? f0.h : f1.h;
      var altH = alpha < 0.5 ? f1.h : f0.h;
      var blend = alpha < 0.5 ? alpha : (1 - alpha);
      for (var j = 0; j < srcH.length; j++) {
        var h0 = srcH[j];
        var hx = h0[1], hy = h0[2], hz = h0[3];
        // Smoothly interpolate matching hazard if present at same slot & type
        if (altH && altH[j] && altH[j][0] === h0[0] && Math.hypot(altH[j][1] - hx, altH[j][2] - hy) < 120) {
          hx += (altH[j][1] - hx) * blend;
          hy += (altH[j][2] - hy) * blend;
          hz += (altH[j][3] - hz) * blend;
        }
        outHazards.push({
          type: h0[0],
          x: hx,
          y: hy,
          z: hz,
          owner: (h0[4] >= 0 && h0[4] < outKarts.length) ? outKarts[h0[4]] : null,
          hoverTimer: h0[5] || 0,
          hoverPhase: h0[6] || 0
        });
      }
    }
  };

  RaceSession.prototype.renderHighlightReel = function (renderer, dt) {
    var hr = this.highlightReel;
    if (!hr || !hr.clips || hr.clips.length === 0 || this.replayFrames.length < 2) {
      this.render(renderer, false, false);
      return;
    }

    var clip = hr.clips[hr.idx];
    var stepDt = Math.min(0.05, Math.max(0, dt || 0));
    var inSlow = !!(clip.slowMo && hr.playT >= clip.peakT - 0.36 && hr.playT <= clip.peakT + 0.46);
    hr.slowMoActive = inSlow;
    hr.playT += stepDt * (inSlow ? 0.40 : 1.0);
    if (hr.cutFade > 0) hr.cutFade = Math.max(0, hr.cutFade - stepDt * 5.0);

    if (hr.playT >= clip.t1) {
      hr.idx = (hr.idx + 1) % hr.clips.length;
      clip = hr.clips[hr.idx];
      hr.playT = clip.t0;
      hr.cutFade = 1.0;
      hr.fixedCamClipIdx = -1;
      hr.slowMoActive = false;
    }

    // Compute fixed trackside broadcast camera anchor once per trackside clip
    if (clip.cam === 'trackside' && hr.fixedCamClipIdx !== hr.idx) {
      this.sampleReplayAt(clip.peakT, hr.karts, null);
      var pk = hr.karts[clip.kartIdx] || hr.karts[0];
      var sideSign = (hr.idx % 2 === 0) ? 1 : -1;
      hr.fixedCam = {
        x: pk.x + Math.cos(pk.angle) * 56 - Math.sin(pk.angle) * (42 * sideSign),
        y: pk.y + Math.sin(pk.angle) * 56 + Math.cos(pk.angle) * (42 * sideSign),
        z: 34 + Math.max(0, pk.z || 0) * 0.35
      };
      hr.fixedCamClipIdx = hr.idx;
    }

    this.sampleReplayAt(hr.playT, hr.karts, hr.hazards);
    this.updateMovers(hr.playT);

    var fk = hr.karts[clip.kartIdx] || hr.karts[0];
    var u = Math.max(0, Math.min(1, (hr.playT - clip.t0) / Math.max(0.01, clip.t1 - clip.t0)));
    var camX, camY, camZ, camAngle;
    var sideDir = (hr.idx % 2 === 0) ? 1 : -1;

    if (clip.cam === 'trackside' && hr.fixedCam) {
      camX = hr.fixedCam.x;
      camY = hr.fixedCam.y;
      camZ = hr.fixedCam.z;
      camAngle = Math.atan2(fk.y - camY, fk.x - camX);
    } else if (clip.cam === 'front') {
      var fAng = fk.camAngle + (u - 0.5) * 0.36;
      camX = fk.x + Math.cos(fAng) * 68;
      camY = fk.y + Math.sin(fAng) * 68;
      camZ = 29 + Math.max(0, fk.z) * 0.42;
      camAngle = Math.atan2(fk.y - camY, fk.x - camX);
    } else if (clip.cam === 'side') {
      var sAng = fk.camAngle + Math.PI * (0.76 - u * 0.14) * sideDir;
      camX = fk.x + Math.cos(sAng) * 74;
      camY = fk.y + Math.sin(sAng) * 74;
      camZ = 31 + Math.max(0, fk.z) * 0.42;
      camAngle = Math.atan2(fk.y - camY, fk.x - camX);
    } else if (clip.cam === 'orbit') {
      var oAng = fk.camAngle + Math.PI + (u - 0.5) * 1.65 * sideDir;
      camX = fk.x + Math.cos(oAng) * 78;
      camY = fk.y + Math.sin(oAng) * 78;
      camZ = 36 + Math.sin(u * Math.PI) * 9 + Math.max(0, fk.z) * 0.40;
      camAngle = Math.atan2(fk.y - camY, fk.x - camX);
    } else {
      // Dynamic broadcast chase camera
      var cAng = fk.camAngle + Math.sin(u * Math.PI) * 0.24 * sideDir;
      camX = fk.x - Math.cos(cAng) * 64;
      camY = fk.y - Math.sin(cAng) * 64;
      camZ = 37 + Math.max(0, fk.z) * 0.45;
      camAngle = Math.atan2(fk.y - camY, fk.x - camX);
    }

    renderer.renderViewport({
      track: this.track,
      vy: 0,
      vh: 360,
      horizonY: 132,
      focal: 318,
      camX: camX,
      camY: camY,
      camZ: camZ,
      camAngle: camAngle,
      timeSec: hr.playT,
      karts: hr.karts,
      itemBoxes: this.itemBoxes,
      coins: this.coins,
      hazards: hr.hazards,
      particles: [],
      movers: this.movers,
      ghost: null,
      hudKart: null,
      race: this,
      showMinimap: false,
      debugVisuals: false
    });
  };

  RaceSession.prototype.render = function (renderer, showMinimap, debugVisuals) {
    var is2P = this.mode === '2p' && this.humanKarts.length >= 2;
    var camBack = 60;

    if (!is2P) {
      var k1 = this.getLocalKart();
      var ang1 = k1.rearView ? (k1.camAngle + Math.PI) : k1.camAngle;
      renderer.renderViewport({
        track: this.track,
        vy: 0,
        vh: 360,
        horizonY: 132,
        focal: 318,
        camX: k1.x - Math.cos(ang1) * camBack,
        camY: k1.y - Math.sin(ang1) * camBack,
        camZ: 36 + Math.max(0, k1.z) * 0.45,
        camAngle: ang1,
        timeSec: this.timeSec,
        karts: this.karts,
        itemBoxes: this.itemBoxes,
        coins: this.coins,
        hazards: this.hazards,
        particles: this.particles,
        movers: this.movers,
        ghost: this.ghostState,
        hudKart: k1,
        race: this,
        showMinimap: showMinimap,
        debugVisuals: !!debugVisuals
      });
    } else {
      for (var p = 0; p < 2; p++) {
        var kp = this.humanKarts[p];
        var ang = kp.rearView ? (kp.camAngle + Math.PI) : kp.camAngle;
        renderer.renderViewport({
          track: this.track,
          vy: p === 0 ? 0 : 181,
          vh: 179,
          horizonY: 62,
          focal: 224,
          camX: kp.x - Math.cos(ang) * camBack,
          camY: kp.y - Math.sin(ang) * camBack,
          camZ: 27 + Math.max(0, kp.z) * 0.45,
          camAngle: ang,
          timeSec: this.timeSec,
          karts: this.karts,
          itemBoxes: this.itemBoxes,
          coins: this.coins,
          hazards: this.hazards,
          particles: this.particles,
          movers: this.movers,
          ghost: null,
          hudKart: kp,
          race: this,
          showMinimap: showMinimap,
          debugVisuals: !!debugVisuals
        });
      }
      renderer.renderSplitDivider();
    }
  };

  window.MaxiCart.RaceSession = RaceSession;
  window.MaxiCart.GP_POINTS = GP_POINTS;
  window.MaxiCart.ALL_ITEMS = ALL_ITEMS;
  window.MaxiCart.ITEM_META = ITEM_META;
})();

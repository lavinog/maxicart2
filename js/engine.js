/* Maxi Cart 2 — Racing Engine: Silky Powerslide Drifting, Twin Road Tire Marks, Barrier Sliding & Fair AI */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var TOTAL_LAPS = 3;
  var GP_POINTS = [15, 12, 10, 8, 7, 6, 5, 4, 3, 2, 1, 0];
  var RANK_SCORE_RATE = [0, 50, 40, 32, 26, 22, 18, 15, 12, 10, 8, 6, 4]; // pts/sec in 1st..12th
  var FINISH_SCORE_BONUS = [1000, 750, 550, 420, 320, 240, 180, 140, 100, 70, 50, 30];
  var KART_WALL_RADIUS = 12; // Full kart-width barrier collision radius!
  // Weighted rank-bracket item pools (Turkey & Squirrel have reduced rarity weights!)
  var ITEM_POOL_FRONT = [
    { id: 'yarn', w: 30 },
    { id: 'biscuit_pack', w: 30 },
    { id: 'tennis', w: 22 },
    { id: 'treat', w: 18 }
  ];
  var ITEM_POOL_MID = [
    { id: 'treat', w: 15 },
    { id: 'tennis', w: 14 },
    { id: 'squeaky', w: 14 },
    { id: 'yarn', w: 12 },
    { id: 'biscuit_pack', w: 10 },
    { id: 'triple_treat', w: 10 },
    { id: 'leash', w: 10 },
    { id: 'milk', w: 9 },
    { id: 'spaghetti', w: 9 },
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
  window.MaxiCart.TouchState = { left: false, right: false, gas: false, brake: false, drift: false, item: false, horn: false, rear: false };
  window.addEventListener('keydown', function (e) {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) !== -1) {
      if (window.MaxiCart.inRace) e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });
  window.addEventListener('blur', function () { keys = {}; });

  function readInput(playerIndex, is2P) {
    var inp = { gas: false, brake: false, left: false, right: false, drift: false, item: false, horn: false, rear: false, throwBack: false };
    if (!is2P) {
      var ts = window.MaxiCart.TouchState;
      inp.gas = !!(keys.ArrowUp || keys.KeyW || ts.gas);
      inp.brake = !!(keys.ArrowDown || keys.KeyS || ts.brake);
      inp.left = !!(keys.ArrowLeft || keys.KeyA || ts.left);
      inp.right = !!(keys.ArrowRight || keys.KeyD || ts.right);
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
    var disabled = Array.isArray(opts.disabledItems) ? opts.disabledItems : (Array.isArray(saved.disabledItems) ? saved.disabledItems : []);
    this.allowedItems = ALL_ITEMS.filter(function (id) { return disabled.indexOf(id) === -1; });

    this.p1CharId = opts.p1CharId || 'maxi';
    this.p2CharId = opts.p2CharId || 'tito';
    this.onFinish = opts.onFinish || function () {};

    this.paused = false;
    this.finishedAllHumans = false;
    this.finishDelayTimer = 0;
    this.elapsedMs = 0;
    this.timeSec = 0;
    this.countdownTimer = 3.2;
    this.lastBeepCount = 4;
    this.goBannerTimer = 0;
    this.finalLapMusicTriggered = false;

    this.itemBoxes = (this.mode === 'tt' || this.allowedItems.length === 0)
      ? []
      : this.track.itemBoxes.map(function (b) { return { x: b.x, y: b.y, cooldown: 0 }; });
    this.coins = this.track.coins.map(function (c) { return { x: c.x, y: c.y, cooldown: 0 }; });
    this.hazards = [];
    this.particles = [];
    this.movers = this.track.moversDef.map(function (m) {
      return { type: m.type, s: m.s, amp: m.amp, speed: m.speed, phase: m.phase, x: 0, y: 0 };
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
    if (this.mode === 'tt') {
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0 });
    } else {
      var aiChars = allChars.filter(function (c) {
        if (c.id === this.p1CharId) return false;
        if (this.mode === '2p' && c.id === this.p2CharId) return false;
        return true;
      }, this);
      var humanCount = this.mode === '2p' ? 2 : 1;
      var aiTargetCount = Math.max(0, Math.min(aiChars.length, (this.racerCount || allChars.length) - humanCount));
      for (var i = 0; i < aiTargetCount; i++) {
        order.push({ charDef: aiChars[i], isHuman: false, playerIdx: -1 });
      }
      order.push({ charDef: window.MaxiCart.getCharacter(this.p1CharId), isHuman: true, playerIdx: 0 });
      if (this.mode === '2p') {
        order.push({ charDef: window.MaxiCart.getCharacter(this.p2CharId), isHuman: true, playerIdx: 1 });
      }
    }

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
        starTimer: 0,
        giantTimer: 0,
        flattenTimer: 0,
        sauceTimer: 0,
        sauceMax: 8.5,
        sauceSeed: 1,
        spinTimer: 0,
        squirrelTimer: 0,
        fallTimer: 0,
        hornTimer: 0,
        celebrateTimer: 0,
        bannerTimer: 0,
        bannerText: '',
        bannerColor: '#ffd54f',
        seenBiscuitTip: false,
        wrongWayTimer: 0,
        animPhase: 0,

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
        finishTimeMs: 0,
        lapStartMs: 0,
        bestLapMs: Infinity,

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
      var wp = this.track.sampleAtS(m.s);
      var off = Math.sin(t * m.speed + m.phase) * Math.min(m.amp, rw * 0.36);
      m.x = wp.x + wp.nx * off;
      m.y = wp.y + wp.ny * off;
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

  RaceSession.prototype.updateParticles = function (dt) {
    for (var i = this.particles.length - 1; i >= 0; i--) {
      var p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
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

  RaceSession.prototype.update = function (dt) {
    if (this.paused) return;
    dt = Math.min(dt, 0.05);
    this.timeSec += dt;
    this.updateMovers(this.timeSec);
    this.updateParticles(dt);

    var audio = window.MaxiCart.Audio;

    // 1. Countdown Phase (Classic Timed Rocket Start Window!)
    if (this.countdownTimer > 0) {
      this.countdownTimer -= dt;
      var secCeil = Math.ceil(this.countdownTimer);
      if (secCeil < this.lastBeepCount && secCeil >= 1 && secCeil <= 3) {
        this.lastBeepCount = secCeil;
        audio.sfxCountdown(false);
      }

      // Track each human player's pre-launch gas rev during 3-2-1!
      var p1RevFrac = 0;
      var p1Hot = false;
      for (var rh = 0; rh < this.humanKarts.length; rh++) {
        var rhk = this.humanKarts[rh];
        var rhinp = readInput(rhk.playerIdx, this.mode === '2p');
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
          if (rh === 0) {
            p1RevFrac = Math.min(1, rhk.startRevTime / 2.2);
            p1Hot = rhk.startRevTime > 2.05;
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
          var hinp = readInput(hk.playerIdx, this.mode === '2p');
          var rev = hk.startRevTime || 0;
          if (rev > 2.05) {
            // Held Gas too early -> engine overheated & stalled!
            hk.spinTimer = 0.78;
            hk.speed = 0;
            for (var bs = 0; bs < 8; bs++) {
              var ba = (bs / 8) * Math.PI * 2;
              this.spawnParticle(hk.x, hk.y, 4, Math.cos(ba) * 34, Math.sin(ba) * 34, 42, 6, (bs % 2 === 0) ? '#25252e' : '#ff5400', 0.55, null, 110);
            }
            audio.sfxSpinout();
            hk.bannerText = 'STALLED!';
            hk.bannerColor = '#ff5e5e';
            hk.bannerTimer = 1.4;
          } else if (hinp.gas && rev >= 1.05) {
            // Perfect Rocket Start (held Gas from ~2 through GO!)
            hk.boostTimer = 1.05;
            hk.speed = hk.baseMaxSpeed * 0.88;
            this.addScore(hk, 100, 'ROCKET START!');
            audio.sfxBoost();
            hk.bannerText = 'ROCKET START!';
            hk.bannerColor = '#4ade80';
            hk.bannerTimer = 1.3;
          } else if (hinp.gas && rev >= 0.35) {
            // Good Start (held Gas from ~1 through GO!)
            hk.boostTimer = 0.55;
            hk.speed = hk.baseMaxSpeed * 0.68;
            this.addScore(hk, 50, 'GOOD START!');
            audio.sfxBoost();
            hk.bannerText = 'GOOD START!';
            hk.bannerColor = '#ffd54f';
            hk.bannerTimer = 1.2;
          }
          hk.startRevTime = 0;
        }
        audio.setEngine(false, 0, false, false, 0);
      } else {
        audio.setEngine(p1RevFrac > 0.02, p1RevFrac, p1Hot, false, 0);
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

    for (var ki = 0; ki < this.karts.length; ki++) {
      this.updateKart(this.karts[ki], dt);
    }

    this.resolveKartCollisions();
    this.updateHazards(dt);
    this.updateRankings();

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

    // Engine & Drift Screech Audio
    var leadHuman = this.humanKarts[0];
    if (leadHuman && !leadHuman.finished) {
      audio.setEngine(
        true,
        Math.min(1, Math.abs(leadHuman.speed) / leadHuman.baseMaxSpeed),
        leadHuman.boostTimer > 0,
        leadHuman.driftDir !== 0 && leadHuman.z <= 1,
        leadHuman.driftCharge
      );
    } else {
      audio.setEngine(false, 0, false, false, 0);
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
    if (this.finishedAllHumans) {
      this.finishDelayTimer -= dt;
      if (this.finishDelayTimer <= 0 && !this._reportedFinish) {
        this._reportedFinish = true;
        this.onFinish(this.buildResults());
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
    if (k.sauceTimer > 0) {
      // Blind weaving while covered in spaghetti sauce!
      var weaveAmp = this.track.def.isRainbow ? 0.28 : 0.72;
      effectiveLane += Math.sin(this.timeSec * 3.9 + (k.sauceSeed || 0)) * weaveAmp;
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
        inp.item = true;
        k.aiItemDelay = (1.6 + Math.random() * 2.2) * aiCfg.itemDelayMult;
      }
    }
    return inp;
  };

  RaceSession.prototype.updateKart = function (k, dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var audio = window.MaxiCart.Audio;

    if (k.boostTimer > 0) k.boostTimer = Math.max(0, k.boostTimer - dt);
    if (k.starTimer > 0) k.starTimer = Math.max(0, k.starTimer - dt);
    if (k.giantTimer > 0) k.giantTimer = Math.max(0, k.giantTimer - dt);
    if (k.flattenTimer > 0) k.flattenTimer = Math.max(0, k.flattenTimer - dt);
    if (k.sauceTimer > 0) {
      // Speed boosts & Catnip Star blow spaghetti splatter off the screen early!
      var sauceClearRate = (k.boostTimer > 0 || k.starTimer > 0) ? 5.2 : 1.0;
      k.sauceTimer = Math.max(0, k.sauceTimer - dt * sauceClearRate);
    }
    if (k.spinTimer > 0) k.spinTimer = Math.max(0, k.spinTimer - dt);
    if (k.squirrelTimer > 0) k.squirrelTimer = Math.max(0, k.squirrelTimer - dt);
    if (k.hornTimer > 0) k.hornTimer = Math.max(0, k.hornTimer - dt);
    if (k.celebrateTimer > 0) k.celebrateTimer = Math.max(0, k.celebrateTimer - dt);
    if (k.scorePopTimer > 0) k.scorePopTimer = Math.max(0, k.scorePopTimer - dt);
    if (k.bannerTimer > 0) k.bannerTimer = Math.max(0, k.bannerTimer - dt);
    if (k.wallBumpCooldown > 0) k.wallBumpCooldown = Math.max(0, k.wallBumpCooldown - dt);

    // Continuous Score Accumulation (increases with rank AND time held in current place!)
    if (!k.finished && this.countdownTimer <= 0) {
      if (k.rank === k.prevRank) {
        k.placeHoldSec += dt;
      } else {
        k.prevRank = k.rank;
        k.placeHoldSec = 0;
      }
      var holdMult = 1 + Math.min(1.5, k.placeHoldSec * 0.06);
      k.score += (RANK_SCORE_RATE[k.rank] || 4) * holdMult * dt;
    }

    if (k.itemSpinTimer > 0) {
      k.itemSpinTimer -= dt;
      k.itemTickAccum += dt;
      if (k.itemTickAccum >= 0.09) {
        k.itemTickAccum = 0;
        var previewPool = this.allowedItems.length > 0 ? this.allowedItems : ALL_ITEMS;
        k.itemSpinPreview = previewPool[Math.floor(Math.random() * previewPool.length)];
        if (k.isHuman) audio.sfxItemTick();
      }
      if (k.itemSpinTimer <= 0) {
        k.itemSpinTimer = 0;
        if (k.isHuman) audio.sfxItemReady();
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

    var inp = (k.isHuman && !k.finished)
      ? readInput(k.playerIdx, this.mode === '2p')
      : this.computeAIInput(k, dt);
    k.rearView = inp.rear;

    if (inp.horn && !k.prevHornHeld && k.hornTimer <= 0) {
      k.hornTimer = 0.8;
      if (k.isHuman) audio.sfxPetVoice(k.charDef.voice);
    }
    k.prevHornHeld = inp.horn;

    if (inp.item && !k.prevItemHeld && k.item && k.itemSpinTimer <= 0 && k.spinTimer <= 0) {
      if (k.item === 'yarn' && k.isHuman) {
        // Hold Yarn behind kart as a defensive shield until released!
        k.holdingYarn = true;
      } else {
        this.activateItem(k, inp);
      }
    }
    // Release held Yarn Ball to drop it onto the road behind the kart!
    if (k.holdingYarn && k.item === 'yarn') {
      if (!inp.item || k.spinTimer > 0 || k.fallTimer > 0) {
        k.holdingYarn = false;
        this.activateItem(k, inp);
      }
    } else if (k.holdingYarn && k.item !== 'yarn') {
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
        audio.sfxSpinout();
        k.bannerText = lostFall > 0 ? ('FELL OFF! -' + lostFall + ' BISCUITS') : 'FELL OFF!';
        k.bannerColor = '#ff5e5e';
        k.bannerTimer = 1.4;
      }
      return;
    }

    if (terr === TERRAIN.BOOST && k.z <= 2) {
      if (k.boostTimer < 0.65) {
        k.boostTimer = 0.82;
        if (k.isHuman) audio.sfxBoost();
      }
    } else if (terr === TERRAIN.JUMP && k.z <= 1) {
      k.vz = 132;
      k.boostTimer = Math.max(k.boostTimer, 0.50);
      if (k.isHuman) audio.sfxHop();
    }

    // Effective Top Speed
    var coinBonus = Math.min(10, k.coins) * 1.5;
    var topSpd = k.baseMaxSpeed + coinBonus;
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
    if (!k.isHuman && k.sauceTimer > 0) topSpd *= 0.88; // AI slows down ~12% while driving blind in spaghetti!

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
    var steerInput = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    if (inp.drift && !k.prevDriftHeld && k.z <= 0.5 && k.spinTimer <= 0) {
      k.vz = 56; // snappy hop!
      if (k.isHuman) audio.sfxHop();
      if (steerInput !== 0 && k.speed > k.baseMaxSpeed * 0.40) {
        k.driftDir = steerInput;
        k.driftCharge = 0;
      }
    }
    if (inp.drift && k.driftDir === 0 && steerInput !== 0 && k.speed > k.baseMaxSpeed * 0.45 && k.spinTimer <= 0) {
      k.driftDir = steerInput;
      k.driftCharge = 0;
    }
    if (!inp.drift && k.driftDir !== 0) {
      // 3-Tier Drift Mini-Turbo Release! (Cyan -> Orange -> Purple Ultra!)
      if (k.driftCharge >= 2.0) {
        k.boostTimer = Math.max(k.boostTimer, 1.40);
        this.addScore(k, 200, 'ULTRA DRIFT');
        if (k.isHuman) audio.sfxBoost();
      } else if (k.driftCharge >= 1.15) {
        k.boostTimer = Math.max(k.boostTimer, 0.95);
        this.addScore(k, 100, 'SUPER DRIFT');
        if (k.isHuman) audio.sfxBoost();
      } else if (k.driftCharge >= 0.38) {
        k.boostTimer = Math.max(k.boostTimer, 0.55);
        this.addScore(k, 50, 'MINI DRIFT');
        if (k.isHuman) audio.sfxBoost();
      }
      k.driftDir = 0;
      k.driftCharge = 0;
    }
    k.prevDriftHeld = inp.drift;

    if (k.spinTimer > 0) {
      k.speed *= Math.pow(0.28, dt);
      k.driftDir = 0;
      k.driftCharge = 0;
    } else {
      if (inp.gas) {
        var acc = k.accel * (k.boostTimer > 0 ? 1.8 : 1.0) * (k.giantTimer > 0 ? 1.22 : 1.0);
        if (k.speed < topSpd) k.speed = Math.min(topSpd, k.speed + acc * dt);
        else k.speed = Math.max(topSpd, k.speed - 140 * dt);
      } else if (inp.brake) {
        k.speed = Math.max(-46, k.speed - 190 * dt);
      } else {
        k.speed *= Math.pow(0.35, dt);
        if (Math.abs(k.speed) < 2) k.speed = 0;
      }

      if (offroadDrag && k.speed > topSpd) {
        k.speed = Math.max(topSpd, k.speed - 155 * dt);
      }

      var speedFactor = Math.min(1, Math.abs(k.speed) / 48);
      var iceFactor = (terr === TERRAIN.ICE) ? 1.12 : 1.0;

      if (k.driftDir !== 0) {
        if (k.speed < 48) {
          k.driftDir = 0;
          k.driftCharge = 0;
        } else {
          // SMOOTH, EXTRA-SLIDEY POWERSLIDE CURVE CONTROL!
          // Steer IN (+1) = sweeps tightly (0.88x)
          // Neutral  (0)  = wide sliding drift (0.50x)
          // Counter (-1)  = wide outward powerslide (0.12x)
          var align = steerInput * k.driftDir; // -1, 0, or +1
          var turnMult = align > 0 ? 0.88 : (align < 0 ? 0.12 : 0.50);
          k.angle += k.driftDir * k.turnRate * turnMult * dt * iceFactor;

          // Build mini-turbo faster when leaning into the turn (only while tires are on the ground!)
          if (k.z <= 1) {
            var chargeRate = align > 0 ? 1.30 : (align < 0 ? 0.55 : 0.85);
            k.driftCharge += dt * chargeRate;
          }
        }
      } else if (steerInput !== 0) {
        var revSign = k.speed >= 0 ? 1 : -1;
        k.angle += steerInput * k.turnRate * 0.92 * speedFactor * revSign * dt * iceFactor;
      }
    }

    // Extra-Slidey Drift Slip Angle + Velocity Inertia (wider rear-end lateral slide!)
    var targetSlip = k.driftDir !== 0 ? (k.driftDir * 0.48) : 0;
    k.driftSlip += (targetSlip - k.driftSlip) * Math.min(1, dt * (k.driftDir !== 0 ? 5.6 : 7.8));

    // Actual travel heading lags further behind nose angle when drifting or on ice!
    var targetMoveAngle = k.angle - k.driftSlip * 0.94;
    var gripRate = (terr === TERRAIN.ICE) ? 2.6 : (k.driftDir !== 0 ? 3.5 : 13.0);
    k.velAngle = normAngle(k.velAngle + normAngle(targetMoveAngle - k.velAngle) * Math.min(1, dt * gripRate));

    // Vertical Hop/Jump Physics
    if (k.z > 0 || k.vz !== 0) {
      k.z += k.vz * dt;
      k.vz -= 290 * dt;
      if (k.z <= 0) { k.z = 0; k.vz = 0; }
    }

    // Move along actual sliding velocity vector!
    var nx = k.x + Math.cos(k.velAngle) * k.speed * dt;
    var ny = k.y + Math.sin(k.velAngle) * k.speed * dt;

    // --- FULL KART-WIDTH BARRIER COLLISION (PREVENTS WALL CLIPPING & Z-FIGHTING!) ---
    var wallHits = 0;
    var pushX = 0;
    var pushY = 0;
    if (this.track.getTerrain(nx, ny) === TERRAIN.WALL) wallHits++;
    for (var ca = 0; ca < 8; ca++) {
      var cRad = (ca / 8) * Math.PI * 2;
      var cxp = nx + Math.cos(cRad) * KART_WALL_RADIUS;
      var cyp = ny + Math.sin(cRad) * KART_WALL_RADIUS;
      if (this.track.getTerrain(cxp, cyp) === TERRAIN.WALL) {
        wallHits++;
        pushX -= Math.cos(cRad);
        pushY -= Math.sin(cRad);
      }
    }

    if (wallHits > 0) {
      var wpHome = this.track.waypoints[k.wpIdx];
      var dotT = Math.cos(k.velAngle) * wpHome.tx + Math.sin(k.velAngle) * wpHome.ty;
      var slideSpd = k.speed * Math.max(0.45, Math.abs(dotT));
      var slideSign = dotT >= 0 ? 1 : -1;
      var sx = k.x + wpHome.tx * slideSign * slideSpd * dt * 0.85;
      var sy = k.y + wpHome.ty * slideSign * slideSpd * dt * 0.85;

      // Push kart cleanly inward away from colliding barrier perimeter so full kart width stays clear!
      var pLen = Math.hypot(pushX, pushY);
      if (pLen > 0.1) {
        pushX /= pLen;
        pushY /= pLen;
      } else {
        var toCX = wpHome.x - sx;
        var toCY = wpHome.y - sy;
        var toCL = Math.hypot(toCX, toCY) || 1;
        pushX = toCX / toCL;
        pushY = toCY / toCL;
      }
      var pushAmt = Math.min(7.5, 2.8 + wallHits * 0.9);
      k.x = sx + pushX * pushAmt;
      k.y = sy + pushY * pushAmt;
      k.speed = Math.max(35, k.speed * 0.85);
      k.velAngle = normAngle(k.velAngle + normAngle(wpHome.angle - k.velAngle) * 0.28);

      if (k.isHuman && k.wallBumpCooldown <= 0) {
        audio.sfxBump();
        k.wallBumpCooldown = 0.28;
      }
    } else {
      k.x = nx;
      k.y = ny;
    }

    // --- STAMP PERSISTENT TWIN REAR-TIRE SKID MARKS ON ROAD + EMIT TIRE SMOKE! ---
    var isSkidding = (k.driftDir !== 0 && k.z <= 1 && k.speed > 55) || (k.spinTimer > 0 && k.z <= 1 && k.speed > 28);
    if (isSkidding) {
      var visA = k.angle + k.driftSlip * 0.72;
      var backX = k.x - Math.cos(visA) * 5.5;
      var backY = k.y - Math.sin(visA) * 5.5;
      var sideX = -Math.sin(visA) * 5.2;
      var sideY = Math.cos(visA) * 5.2;

      var alpha = k.driftCharge >= 1.15 ? 0.48 : 0.34;
      this.track.stampSkidMark(backX - sideX, backY - sideY, 2, alpha);
      this.track.stampSkidMark(backX + sideX, backY + sideY, 2, alpha);

      // Tire smoke puffs!
      k.smokeAccum += dt;
      if (k.smokeAccum >= 0.065) {
        k.smokeAccum = 0;
        var puffCol = k.driftCharge >= 2.0 ? '#f3b8ff' : (k.driftCharge >= 1.15 ? '#ffe0a3' : '#e2e8f0');
        this.spawnParticle(backX - sideX, backY - sideY, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.32);
        this.spawnParticle(backX + sideX, backY + sideY, 1.5, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 10, 4.5, puffCol, 0.32);
      }
    }

    // Smooth camera follow yaw & speed-locked 4-frame wheel rotation!
    var camTarget = normAngle(k.angle - k.driftSlip * 0.28);
    k.camAngle = normAngle(k.camAngle + normAngle(camTarget - k.camAngle) * Math.min(1, dt * 7.8));
    k.animPhase += dt * (Math.abs(k.speed) * 0.14);

    // Moving Track Hazards
    for (var mi = 0; mi < this.movers.length; mi++) {
      var mv = this.movers[mi];
      if (Math.hypot(k.x - mv.x, k.y - mv.y) < 13 && k.z < 6 && k.spinTimer <= 0) {
        if (k.starTimer <= 0) this.triggerSpinout(k);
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
        if (k.isHuman) {
          audio.sfxCoin();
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
    // Scale Front / Mid / Back rank brackets proportionally to the total number of racers!
    var total = Math.max(2, this.karts.length);
    var rank = Math.max(1, Math.min(total, k.rank || 1));
    var rankPool;
    if (total === 2) {
      rankPool = (rank === 1) ? ITEM_POOL_FRONT : ITEM_POOL_BACK;
    } else if (total === 3) {
      rankPool = (rank === 1) ? ITEM_POOL_FRONT : (rank === 2 ? ITEM_POOL_MID : ITEM_POOL_BACK);
    } else {
      var frac = (rank - 1) / (total - 1);
      rankPool = frac <= 0.18 ? ITEM_POOL_FRONT : (frac <= 0.58 ? ITEM_POOL_MID : ITEM_POOL_BACK);
    }

    // Never give Yarn Ball to the player in last place (unless Yarn is the only enabled item!)
    var isLast = (total > 1 && rank >= total);
    var allowed = this.allowedItems;
    if (isLast) {
      var noYarn = allowed.filter(function (id) { return id !== 'yarn'; });
      if (noYarn.length > 0) allowed = noYarn;
    }
    var entries = rankPool.filter(function (e) { return allowed.indexOf(e.id) !== -1; });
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
    if (item === 'biscuit_pack') {
      // Biscuit Pack! Grants +3 Dog Biscuits (up to 10 cap) & +150 pts!
      var prevC = k.coins;
      k.coins = Math.min(10, k.coins + 3);
      this.addScore(k, 150, '3X BISCUITS!');
      for (var bp = 0; bp < 3; bp++) {
        var ba = (bp / 3) * Math.PI * 2 + 0.4;
        this.spawnParticle(k.x, k.y, k.z + 10, Math.cos(ba) * 32, Math.sin(ba) * 32, 78 + bp * 12, 9, '#ffd54f', 0.85, 'coin', 210);
      }
      if (k.isHuman) {
        if (audio.sfxBiscuitPack) audio.sfxBiscuitPack();
        else audio.sfxCoin();
        k.bannerText = (prevC < 10 && k.coins === 10) ? '10 BISCUITS! MAX SPEED!' : '+3 BISCUITS!';
        k.bannerColor = '#ffd54f';
        k.bannerTimer = 1.3;
      }
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'treat' || item === 'triple_treat') {
      k.boostTimer = Math.max(k.boostTimer, 1.25);
      if (k.isHuman) audio.sfxBoost();
      k.itemCharges--;
      if (k.itemCharges <= 0) k.item = null;
    } else if (item === 'star') {
      k.starTimer = 5.5;
      k.boostTimer = Math.max(k.boostTimer, 1.0);
      if (k.isHuman) audio.sfxBoost();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'yarn') {
      this.hazards.push({
        type: 'yarn', owner: k,
        x: k.x - Math.cos(k.angle) * 18, y: k.y - Math.sin(k.angle) * 18,
        vx: 0, vy: 0, z: 0, life: 35, homing: false
      });
      if (k.isHuman) audio.sfxThrow();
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
        z: 3, life: 12.0, bouncesLeft: 5, homing: false, speed: tSpd, wpIdx: k.wpIdx
      });
      if (k.isHuman) audio.sfxThrow();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'squeaky') {
      var sSpd = Math.max(365, k.speed + 135);
      var sx = k.x + Math.cos(k.angle) * 18;
      var sy = k.y + Math.sin(k.angle) * 18;
      // Lock onto closest rival currently in the player's forward view cone!
      var initTarget = this.findTargetInView(k, sx, sy, k.angle, 580, 0.72);
      this.hazards.push({
        type: 'squeaky', owner: k,
        x: sx, y: sy,
        vx: Math.cos(k.angle) * sSpd, vy: Math.sin(k.angle) * sSpd,
        z: 3, life: 8.0, chaseTimer: 5.0, bouncesLeft: 1,
        homing: true, lockedTarget: initTarget, speed: sSpd, wpIdx: k.wpIdx
      });
      if (k.isHuman) audio.sfxThrow();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'squirrel') {
      if (k.isHuman) audio.sfxSquirrel();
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
            audio.sfxSquirrel();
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
      if (k.isHuman && audio.sfxTurkey) audio.sfxTurkey();
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'leash') {
      // Retractable Leash! Extends forward up to 2s; snags first rival to SWAP PLACES! Cancels on wall or timeout.
      var lsSpd = Math.max(440, k.speed + 245);
      this.hazards.push({
        type: 'leash', owner: k,
        x: k.x + Math.cos(k.angle) * 14, y: k.y + Math.sin(k.angle) * 14,
        vx: Math.cos(k.angle) * lsSpd, vy: Math.sin(k.angle) * lsSpd,
        z: 5, life: 2.0, homing: false, speed: lsSpd, wpIdx: k.wpIdx
      });
      if (k.isHuman && audio.sfxLeashShoot) audio.sfxLeashShoot();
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
        if (audio.sfxGiant) audio.sfxGiant();
        k.bannerText = 'GIANT MILK!';
        k.bannerColor = '#7ce8ff';
        k.bannerTimer = 1.4;
      }
      k.item = null;
      k.itemCharges = 0;
    } else if (item === 'spaghetti') {
      // Spaghetti Bowl! Splatters dripping noodles & marinara across all players ahead of the user!
      if (k.isHuman && audio.sfxSauceSplat) audio.sfxSauceSplat();
      var sauceHits = 0;
      for (var si = 0; si < this.karts.length; si++) {
        var ahead = this.karts[si];
        if (ahead !== k && ahead.rank < k.rank && ahead.starTimer <= 0 && !ahead.finished) {
          ahead.sauceTimer = 8.5;
          ahead.sauceMax = 8.5;
          ahead.sauceSeed = Math.floor(Math.random() * 999) + 1;
          sauceHits++;
          if (ahead.isHuman) {
            if (audio.sfxSauceSplat) audio.sfxSauceSplat();
            ahead.bannerText = 'SPAGHETTI SPLAT!';
            ahead.bannerColor = '#ff7043';
            ahead.bannerTimer = 1.2;
          }
        }
      }
      if (sauceHits > 0) {
        this.addScore(k, Math.min(300, sauceHits * 80), 'SAUCED!');
        this.triggerCelebration(k);
      }
      k.item = null;
      k.itemCharges = 0;
    }
  };

  RaceSession.prototype.addScore = function (k, pts, label) {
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
    if (attacker.isHuman) {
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
    if (k.isHuman) window.MaxiCart.Audio.sfxLoseBiscuits();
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

  RaceSession.prototype.triggerFlatten = function (k, attacker) {
    if (k.starTimer > 0 || k.giantTimer > 0 || k.flattenTimer > 0) return;
    k.flattenTimer = 1.65;
    k.driftDir = 0;
    k.driftCharge = 0;
    k.speed = Math.min(k.speed, k.baseMaxSpeed * 0.45);
    var lost = this.dropBiscuits(k, 2);
    var lostIt = this.dropHeldItem(k);
    if (attacker && attacker !== k) {
      this.addScore(attacker, 250, 'SQUISH!');
      this.triggerCelebration(attacker);
    }
    if ((k.isHuman || (attacker && attacker.isHuman)) && window.MaxiCart.Audio.sfxFlatten) {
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
    k.driftDir = 0;
    k.driftCharge = 0;
    var lost = this.dropBiscuits(k, 3);
    var lostIt = this.dropHeldItem(k);
    if (attacker && attacker !== k) {
      this.addScore(attacker, 300, 'KO!');
      this.triggerCelebration(attacker);
    }
    if (k.isHuman) {
      window.MaxiCart.Audio.sfxSpinout();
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
          a.x -= nx * overlap * (wB / totalW) * 2;
          a.y -= ny * overlap * (wB / totalW) * 2;
          b.x += nx * overlap * (wA / totalW) * 2;
          b.y += ny * overlap * (wA / totalW) * 2;
          if (a.starTimer > 0 && b.starTimer <= 0) this.triggerSpinout(b, a);
          if (b.starTimer > 0 && a.starTimer <= 0) this.triggerSpinout(a, b);
          if (a.giantTimer > 0 && b.giantTimer <= 0 && b.starTimer <= 0) this.triggerFlatten(b, a);
          if (b.giantTimer > 0 && a.giantTimer <= 0 && a.starTimer <= 0) this.triggerFlatten(a, b);
        }
      }
      // Check if any rival runs into a player's trailed held Yarn Ball!
      var holder = karts[i];
      if (holder.holdingYarn && holder.item === 'yarn') {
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
      if (k.isHuman) {
        k.bannerText = 'FINISH!';
        k.bannerColor = '#4ade80';
        k.bannerTimer = 2.5;
        window.MaxiCart.Audio.sfxLap(true);
      }
    } else if (k.isHuman) {
      var isFinal = k.lap === this.totalLaps;
      k.bannerText = isFinal ? 'FINAL LAP!' : ('LAP ' + k.lap + '/' + this.totalLaps);
      k.bannerColor = '#ffd54f';
      k.bannerTimer = 1.8;
      window.MaxiCart.Audio.sfxLap(isFinal);
      if (isFinal && !this.finalLapMusicTriggered) {
        this.finalLapMusicTriggered = true;
        window.MaxiCart.Audio.startMusic(this.track.def.musicTheme, true);
      }
    }
  };

  // Update a kart's track progress after a physical-only Leash swap without stealing/skipping laps!
  // Only completes a lap if the direct short path crossed the start/finish line forward after running the lap.
  RaceSession.prototype.applySwapTrackProgress = function (k, oldS, newS) {
    var deltaS = newS - oldS;
    if (deltaS < -0.5) {
      // Direct short path crossed forward across s=0 (start/finish line)!
      if (oldS < 0.75 && (k.sectorMask & 2)) k.sectorMask |= 4;
      if ((k.sectorMask & 7) === 7 && !k.finished) {
        this.completeKartLap(k);
      }
    } else if (deltaS > 0.5) {
      // Direct short path crossed backward across s=0; never grants a lap!
    } else if (deltaS > 0) {
      // Mark any sequential sectors crossed along the direct forward swap segment
      var sStart = Math.min(3, Math.floor(oldS * 4));
      var sEnd = Math.min(3, Math.floor(newS * 4));
      for (var sec = sStart; sec <= sEnd; sec++) {
        if (sec === 1) k.sectorMask |= 1;
        if (sec === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
        if (sec === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;
      }
    }
    var adjS = (k.sectorMask === 0 && newS > 0.8) ? (newS - 1) : newS;
    k.progress = (k.lap - 1) + adjS;
  };

  RaceSession.prototype.swapKartPlaces = function (a, b) {
    var wps = this.track.waypoints;
    var oldSA = wps[a.wpIdx].s;
    var oldSB = wps[b.wpIdx].s;

    // Swap ONLY physical world position & orientation — NEVER swap lap count or sectorMask!
    var physFields = ['x', 'y', 'z', 'angle', 'velAngle', 'camAngle', 'wpIdx'];
    for (var f = 0; f < physFields.length; f++) {
      var key = physFields[f];
      var tmp = a[key];
      a[key] = b[key];
      b[key] = tmp;
    }

    var newSA = wps[a.wpIdx].s;
    var newSB = wps[b.wpIdx].s;
    this.applySwapTrackProgress(a, oldSA, newSA);
    this.applySwapTrackProgress(b, oldSB, newSB);

    a.driftDir = 0; a.driftSlip = 0; a.driftCharge = 0;
    b.driftDir = 0; b.driftSlip = 0; b.driftCharge = 0;
    a.speed = Math.max(a.speed, a.baseMaxSpeed * 0.55);
    b.speed = Math.max(b.speed, b.baseMaxSpeed * 0.45);

    // Teleport-swap sparkle bursts at BOTH swapped karts!
    var cols = ['#38f2ff', '#ffd54f', '#ffffff', '#2dd4bf'];
    var pair = [a, b];
    for (var p = 0; p < 2; p++) {
      var pk = pair[p];
      for (var s = 0; s < 8; s++) {
        var ang = (s / 8) * Math.PI * 2;
        this.spawnParticle(pk.x, pk.y, pk.z + 8, Math.cos(ang) * 52, Math.sin(ang) * 52, 55, 5, cols[s % cols.length], 0.55, null, 150);
      }
    }
    this.addScore(a, 150, 'LEASH SWAP!');
    this.triggerCelebration(a);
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
    if ((a.isHuman || b.isHuman) && window.MaxiCart.Audio.sfxLeashSwap) {
      window.MaxiCart.Audio.sfxLeashSwap();
    }
  };

  RaceSession.prototype.updateHazards = function (dt) {
    var TERRAIN = window.MaxiCart.TERRAIN;
    var wps = this.track.waypoints;
    var nWp = wps.length;

    for (var i = this.hazards.length - 1; i >= 0; i--) {
      var hz = this.hazards[i];
      hz.life -= dt;
      if (hz.life <= 0) { this.hazards.splice(i, 1); continue; }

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
          if (window.MaxiCart.Audio.sfxEggBlast) window.MaxiCart.Audio.sfxEggBlast();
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
            if (window.MaxiCart.Audio.sfxTurkey) window.MaxiCart.Audio.sfxTurkey();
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

        // Approaching alert sound when the Flying Turkey gets near a targeted human player!
        if (leader && leader.isHuman && distLeader < 400 && !hz.warnSoundPlayed) {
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
          if (leader.isHuman && !hz.hoverSoundPlayed) {
            hz.hoverSoundPlayed = true;
            if (window.MaxiCart.Audio.sfxTurkeyHover) window.MaxiCart.Audio.sfxTurkeyHover();
          }
        }
        continue;
      }

      // --- RETRACTABLE LEASH: EXTENDS FORWARD, SNAGS FIRST RIVAL TO SWAP PLACES! ---
      if (hz.type === 'leash') {
        var lStepDist = Math.hypot(hz.vx * dt, hz.vy * dt);
        var lSubs = Math.max(1, Math.min(4, Math.ceil(lStepDist / 7)));
        var lSubDt = dt / lSubs;
        var lCanceled = false;
        var lSnagged = null;

        for (var ls = 0; ls < lSubs; ls++) {
          var lnx = hz.x + hz.vx * lSubDt;
          var lny = hz.y + hz.vy * lSubDt;
          if (this.track.getTerrain(lnx, lny) === TERRAIN.WALL) {
            // Canceled on wall impact!
            for (var wp2 = 0; wp2 < 5; wp2++) {
              var wa2 = (wp2 / 5) * Math.PI * 2;
              this.spawnParticle(lnx, lny, 5, Math.cos(wa2) * 35, Math.sin(wa2) * 35, 35, 3.5, '#ffd54f', 0.35, null, 150);
            }
            if (hz.owner && hz.owner.isHuman) window.MaxiCart.Audio.sfxBounce();
            lCanceled = true;
            break;
          }
          hz.x = lnx;
          hz.y = lny;

          // Contact check against every rival along clasp tip & leash cord!
          for (var lk = 0; lk < this.karts.length; lk++) {
            var lCand = this.karts[lk];
            if (lCand === hz.owner || lCand.finished || lCand.fallTimer > 0) continue;
            var dTip = Math.hypot(lCand.x - hz.x, lCand.y - hz.y);
            var dSeg = hz.owner ? pointToSegDist(lCand.x, lCand.y, hz.owner.x, hz.owner.y, hz.x, hz.y) : dTip;
            if (dTip < 16 || dSeg < 12) {
              lSnagged = lCand;
              break;
            }
          }
          if (lSnagged) break;
        }

        if (lSnagged && hz.owner && !hz.owner.finished && hz.owner.fallTimer <= 0) {
          this.swapKartPlaces(hz.owner, lSnagged);
          this.hazards.splice(i, 1);
          continue;
        }
        if (lCanceled) {
          this.hazards.splice(i, 1);
          continue;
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
      if (hz.homing) {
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
                if (hz.owner && hz.owner.isHuman) window.MaxiCart.Audio.sfxBounce();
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
                if (hz.owner && hz.owner.isHuman) window.MaxiCart.Audio.sfxBounce();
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
            window.MaxiCart.Audio.sfxBounce();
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
        if (k.z > 8 || k.fallTimer > 0) continue;

        // Held Yarn Shield blocks incoming Tennis Ball & Squeaky Toy attacks!
        if (k.holdingYarn && k.item === 'yarn' && (hz.type === 'tennis' || hz.type === 'squeaky')) {
          var kAng = k.angle + k.driftSlip * 0.72;
          var shX = k.x - Math.cos(kAng) * 16.5;
          var shY = k.y - Math.sin(kAng) * 16.5;
          if (Math.hypot(shX - hz.x, shY - hz.y) < 18 || Math.hypot(k.x - hz.x, k.y - hz.y) < 16) {
            k.holdingYarn = false;
            k.item = null;
            k.itemCharges = 0;
            for (var bp = 0; bp < 6; bp++) {
              var ba = (bp / 6) * Math.PI * 2;
              this.spawnParticle(shX, shY, 4, Math.cos(ba) * 45, Math.sin(ba) * 45, 50, 4.5, '#ff66be', 0.45, null, 180);
            }
            this.addScore(k, 100, 'BLOCK!');
            if (k.isHuman) {
              window.MaxiCart.Audio.sfxBounce();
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
    var bestD2 = Infinity;
    for (var offset = -20; offset <= 24; offset++) {
      var idx = (k.wpIdx + offset + n) % n;
      var dx = wps[idx].x - k.x;
      var dy = wps[idx].y - k.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < bestD2) { bestD2 = d2; bestIdx = idx; }
    }
    var prevS = wps[k.wpIdx].s;
    var newS = wps[bestIdx].s;
    k.wpIdx = bestIdx;

    var sec = Math.min(3, Math.floor(newS * 4));
    if (sec === 1) k.sectorMask |= 1;
    if (sec === 2 && (k.sectorMask & 1)) k.sectorMask |= 2;
    if (sec === 3 && (k.sectorMask & 2)) k.sectorMask |= 4;

    var wp = wps[bestIdx];
    var dotFwd = Math.cos(k.angle) * wp.tx + Math.sin(k.angle) * wp.ty;
    if (dotFwd < -0.45 && k.speed > 20) k.wrongWayTimer += dt;
    else k.wrongWayTimer = Math.max(0, k.wrongWayTimer - dt * 2);

    if (prevS > 0.80 && newS < 0.20 && (k.sectorMask & 7) === 7 && !k.finished) {
      this.completeKartLap(k);
    }

    var adjS = (k.sectorMask === 0 && newS > 0.8) ? (newS - 1) : newS;
    k.progress = (k.lap - 1) + adjS;
  };

  RaceSession.prototype.updateRankings = function () {
    var sorted = this.karts.slice().sort(function (a, b) {
      if (a.finished && b.finished) return a.finishTimeMs - b.finishTimeMs;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });
    for (var i = 0; i < sorted.length; i++) sorted[i].rank = i + 1;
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
        timeMs: k.finishTimeMs || this.elapsedMs,
        bestLapMs: isFinite(k.bestLapMs) ? k.bestLapMs : (k.finishTimeMs || this.elapsedMs),
        score: Math.round(k.score || 0),
        points: GP_POINTS[idx] || 1
      };
    }, this);
    return { mode: this.mode, trackId: this.track.id, cc: this.cc, rows: rows, ghostRecord: this.ghostRecord };
  };

  RaceSession.prototype.render = function (renderer, showMinimap) {
    var is2P = this.mode === '2p' && this.humanKarts.length >= 2;
    var camBack = 60;

    if (!is2P) {
      var k1 = this.humanKarts[0];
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
        showMinimap: showMinimap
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
          showMinimap: showMinimap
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

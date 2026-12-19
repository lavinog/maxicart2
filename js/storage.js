/* Maxi Cart 2 — localStorage Persistence (safe on file://) */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var STORAGE_KEY = 'maxicart2_save_v1';

  function isTouchDevice() {
    return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  }

  function defaultData() {
    return {
      settings: {
        musicVol: 0.65,
        sfxVol: 0.80,
        soundMode: 'hifi',
        crt: false,
        crtMode: 'off',
        pixelSnap: false,
        minimap: true,
        debugVisuals: false,
        touchControls: isTouchDevice(),
        aiDifficulty: 'normal',
        laps: 3,
        racerCount: 12,
        dropItemOnHit: true,
        finishTimeLimit: 30,
        disabledItems: [],
        signalRelay: 'gcp',
        menuMusic: true,
        muted: false
      },
      trophies: {},
      records: {}
    };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      var parsed = JSON.parse(raw);
      var def = defaultData();
      return {
        settings: Object.assign({}, def.settings, parsed.settings || {}),
        trophies: parsed.trophies || {},
        records: parsed.records || {}
      };
    } catch (e) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  var state = load();
  var RANK_ORDER = { bronze: 1, silver: 2, gold: 3 };

  window.MaxiCart.Storage = {
    getSettings: function () { return state.settings; },
    updateSettings: function (patch) {
      Object.assign(state.settings, patch);
      save(state);
    },
    getTrophy: function (cupId, cc) {
      return (state.trophies[cupId] && state.trophies[cupId][String(cc)]) || null;
    },
    getBestCupTrophy: function (cupId) {
      var cupMap = state.trophies[cupId];
      if (!cupMap) return null;
      var best = null;
      Object.keys(cupMap).forEach(function (cc) {
        var t = cupMap[cc];
        if (!best || (RANK_ORDER[t] || 0) > (RANK_ORDER[best] || 0)) best = t;
      });
      return best;
    },
    saveTrophy: function (cupId, cc, medal) {
      if (!medal) return;
      if (!state.trophies[cupId]) state.trophies[cupId] = {};
      var key = String(cc);
      var prev = state.trophies[cupId][key];
      if (!prev || (RANK_ORDER[medal] || 0) > (RANK_ORDER[prev] || 0)) {
        state.trophies[cupId][key] = medal;
        save(state);
      }
    },
    getRecord: function (trackId) { return state.records[trackId] || null; },
    saveTrackScore: function (trackId, score, charId) {
      var rec = state.records[trackId] || {};
      var rounded = Math.round(score || 0);
      var isNewHigh = false;
      if (!rec.bestScore || rounded > rec.bestScore) {
        rec.bestScore = rounded;
        rec.bestScoreChar = charId;
        isNewHigh = true;
        state.records[trackId] = rec;
        save(state);
      }
      return isNewHigh;
    },
    saveTimeTrial: function (trackId, raceMs, lapMs, charId, ghostFrames) {
      var rec = state.records[trackId] || {};
      var newRaceRecord = false;
      var newLapRecord = false;
      if (!rec.bestRaceMs || raceMs < rec.bestRaceMs) {
        rec.bestRaceMs = Math.round(raceMs);
        rec.charId = charId;
        if (ghostFrames && ghostFrames.length > 0) {
          rec.ghost = ghostFrames.map(function (f) {
            return [Math.round(f[0] * 10) / 10, Math.round(f[1] * 10) / 10, Math.round(f[2] * 100) / 100];
          });
        }
        newRaceRecord = true;
      }
      if (!rec.bestLapMs || lapMs < rec.bestLapMs) {
        rec.bestLapMs = Math.round(lapMs);
        newLapRecord = true;
      }
      state.records[trackId] = rec;
      save(state);
      return { newRaceRecord: newRaceRecord, newLapRecord: newLapRecord };
    },
    resetAll: function () {
      var keepSettings = Object.assign({}, state.settings);
      state = defaultData();
      state.settings = keepSettings;
      save(state);
    }
  };
})();

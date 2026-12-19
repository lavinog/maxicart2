/* Maxi Cart 2 — Zero-Dependency WebRTC P2P Multiplayer (Offline LAN + Online Room Codes)
 * Star topology: Host (slot 0) runs authoritative RaceSession; Guests (slots 1..3) send inputs
 * and render interpolated snapshots over unreliable RTCDataChannel ("sim") + reliable ("ctrl").
 */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var MAX_HUMANS = 4;
  var ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var DEFAULT_STUN = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];
  var PRIMARY_SIGNAL_URL = 'https://maxicart-signal-864640622437.us-central1.run.app';
  var BACKUP_SIGNAL_URL = 'https://signalling.neonflume.com';
  var DEFAULT_SIGNAL_URL = PRIMARY_SIGNAL_URL;
  var DEFAULT_ICE_URL = 'https://us-central1-game-servers-159120.cloudfunctions.net/maxicart-turn-creds';

  function isHttpSignalUrl(url) {
    return /^https?:\/\//i.test(String(url || '').trim());
  }

  function getQueryTurnServers() {
    var out = [];
    try {
      var params = new URLSearchParams(window.location.search || '');
      var turn = params.get('turn');
      if (turn) {
        var urls = turn.split(',').map(function (u) { return u.trim(); }).filter(Boolean);
        if (urls.length > 0) {
          var entry = { urls: urls.length === 1 ? urls[0] : urls };
          var u = params.get('turnUser');
          var p = params.get('turnPass');
          if (u) entry.username = u;
          if (p) entry.credential = p;
          out.push(entry);
        }
      }
    } catch (e) {}
    return out;
  }

  function getQueryIceUrl() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      if (params.has('iceUrl')) {
        var v = String(params.get('iceUrl') || '').trim();
        if (!v || v.toLowerCase() === 'off' || v.toLowerCase() === 'none') return '';
        return v;
      }
    } catch (e) {}
    return DEFAULT_ICE_URL;
  }

  function mergeIceServers(extra, custom) {
    var out = [];
    function pushList(list) {
      if (!Array.isArray(list)) return;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].urls) out.push(list[i]);
      }
    }
    pushList(extra);
    pushList(custom);
    pushList(getQueryTurnServers());
    pushList(DEFAULT_STUN);
    return out;
  }

  // --- COMPACT SDP CODEC (Deflate-Raw + Base64Url when available, plain Base64 fallback) ---
  function bytesToBase64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    var b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encodeSignal(kind, desc) {
    // Strip unused media lines? Keep SDP exact for 100% browser compatibility, deflate compresses ~75%!
    var payload = JSON.stringify({ t: desc.type, s: desc.sdp });
    var prefix = kind === 'offer' ? 'MC2O' : 'MC2A';
    if (typeof CompressionStream === 'function' && typeof TextEncoder === 'function') {
      try {
        var inputBytes = new TextEncoder().encode(payload);
        var cs = new CompressionStream('deflate-raw');
        var writer = cs.writable.getWriter();
        writer.write(inputBytes);
        writer.close();
        return new Response(cs.readable).arrayBuffer().then(function (buf) {
          return prefix + 'Z-' + bytesToBase64Url(new Uint8Array(buf));
        }).catch(function () {
          return prefix + 'P-' + bytesToBase64Url(inputBytes);
        });
      } catch (e) {}
    }
    var raw = new Uint8Array(payload.length);
    for (var i = 0; i < payload.length; i++) raw[i] = payload.charCodeAt(i) & 255;
    return Promise.resolve(prefix + 'P-' + bytesToBase64Url(raw));
  }

  function decodeSignal(codeStr) {
    var clean = String(codeStr || '').trim().replace(/\s+/g, '');
    var dash = clean.indexOf('-');
    if (dash < 4) return Promise.reject(new Error('INVALID CODE FORMAT'));
    var tag = clean.slice(0, dash).toUpperCase();
    var body = clean.slice(dash + 1);
    var bytes;
    try {
      bytes = base64UrlToBytes(body);
    } catch (e) {
      return Promise.reject(new Error('CORRUPTED CODE'));
    }
    if (tag.charAt(tag.length - 1) === 'Z') {
      if (typeof DecompressionStream !== 'function') {
        return Promise.reject(new Error('BROWSER MISSING DECOMPRESS'));
      }
      var ds = new DecompressionStream('deflate-raw');
      var writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      return new Response(ds.readable).text().then(function (txt) {
        var obj = JSON.parse(txt);
        return { type: obj.t, sdp: obj.s };
      });
    }
    var txt2 = (typeof TextDecoder === 'function')
      ? new TextDecoder().decode(bytes)
      : String.fromCharCode.apply(null, bytes);
    var obj2 = JSON.parse(txt2);
    return Promise.resolve({ type: obj2.t, sdp: obj2.s });
  }

  function emptyCandStats() {
    return { ip: 0, mdns: 0, srflx: 0, relay: 0, total: 0, samples: [] };
  }

  function parseCandidateLine(raw) {
    var str = '';
    if (typeof raw === 'string') str = raw;
    else if (raw && typeof raw.candidate === 'string') str = raw.candidate;
    if (!str) return null;
    var ln = str.replace(/^a=/, '').trim();
    if (ln.indexOf('candidate:') !== 0) return null;
    var parts = ln.split(/\s+/);
    var proto = (parts[2] || 'udp').toLowerCase();
    var addr = parts[4] || '';
    var port = parts[5] || '';
    var typIdx = parts.indexOf('typ');
    var typ = (typIdx !== -1 && parts[typIdx + 1]) ? parts[typIdx + 1].toLowerCase() : 'host';
    var isMdns = addr.indexOf('.local') !== -1;
    var kind = (typ === 'host' && isMdns) ? 'mdns' : typ;
    return { typ: typ, kind: kind, proto: proto, addr: addr, port: port, isMdns: isMdns };
  }

  function formatCandidateTag(raw) {
    var p = parseCandidateLine(raw);
    if (!p) return 'end';
    if (p.isMdns) return p.proto + '/mdns:' + p.port;
    return p.proto + '/' + p.kind + ' ' + p.addr + ':' + p.port;
  }

  function recordCandidateStat(out, raw) {
    if (!out) return out;
    var p = parseCandidateLine(raw);
    if (!p) return out;
    out.total++;
    if (p.typ === 'srflx') out.srflx++;
    else if (p.typ === 'relay') out.relay++;
    else if (p.isMdns) out.mdns++;
    else out.ip++;
    if (out.samples.length < 6) out.samples.push(p.kind + ':' + p.addr);
    return out;
  }

  function analyzeSdpCandidates(sdp) {
    var out = emptyCandStats();
    if (!sdp) return out;
    var lines = String(sdp).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].indexOf('a=candidate:') === 0) recordCandidateStat(out, lines[i]);
    }
    return out;
  }

  function formatCandSummary(c) {
    if (!c || c.total === 0) return 'NONE';
    var parts = [];
    if (c.ip > 0) parts.push(c.ip + 'IP');
    if (c.mdns > 0) parts.push(c.mdns + 'MDNS');
    if (c.srflx > 0) parts.push(c.srflx + 'STUN');
    if (c.relay > 0) parts.push(c.relay + 'RLY');
    return parts.join(' ');
  }

  function waitForIceComplete(pc, timeoutMs) {
    return new Promise(function (resolve) {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        pc.removeEventListener('icegatheringstatechange', onState);
        pc.removeEventListener('icecandidate', onCand);
        clearTimeout(timer);
        resolve();
      }
      function onState() {
        if (pc.iceGatheringState === 'complete') finish();
      }
      function onCand(ev) {
        if (!ev.candidate) finish();
      }
      pc.addEventListener('icegatheringstatechange', onState);
      pc.addEventListener('icecandidate', onCand);
      var timer = setTimeout(finish, timeoutMs || 1600);
    });
  }

  function makeRoomCode() {
    var out = '';
    for (var i = 0; i < 5; i++) {
      out += ROOM_ALPHABET.charAt(Math.floor(Math.random() * ROOM_ALPHABET.length));
    }
    return out;
  }

  function makeToken() {
    return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  }

  function getDefaultSignalUrl() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var custom = params.get('signal');
      if (custom) return custom;
    } catch (e) {}
    try {
      if (window.MaxiCart && window.MaxiCart.Storage) {
        var st = window.MaxiCart.Storage.getSettings();
        if (st && st.signalRelay === 'backup') return BACKUP_SIGNAL_URL;
      }
    } catch (e) {}
    return PRIMARY_SIGNAL_URL;
  }

  function NetManager() {
    this.role = 'none';       // 'none' | 'host' | 'client'
    this.transport = 'lan';   // 'lan' | 'online'
    this.status = 'IDLE';
    this.error = '';
    this.roomCode = '';
    this.localSlot = 0;
    this.pingMs = 0;

    // LAN serverless handshake scratchpad
    this.pendingSlot = -1;
    this.pendingPc = null;
    this.outgoingCode = '';   // Host's Offer code OR Client's Answer code

    // Live WebRTC ICE / Connection Diagnostics (shown in Lobby & DevTools Console)
    this.diag = {
      iceState: 'NEW',
      pcState: 'NEW',
      gatherState: 'NEW',
      localCands: null,
      remoteCands: null,
      hint: '',
      log: []
    };

    // Online signaling (NeonFlume SSE+REST default, or custom ?signal=ws://... WebSocket)
    this.ws = null;
    this.wsPeerId = '';
    this.wsToken = '';
    this.sse = null;
    this.sseRoom = '';
    this.sseId = '';
    this.sseToken = '';
    this.sseIceServers = null;
    this.customIceServers = null;
    this.onlineTimers = [];
    this.signalUrl = getDefaultSignalUrl();
    this.onlineHostPeerId = '';

    // Active peer links (slot -> { slot, peerId, pc, ctrl, sim, connected, pingMs, lastPingSent })
    this.peers = {};
    this.clientLink = null;

    // Shared lobby state
    this.lobby = {
      cc: 100,
      trackId: 'bark_park',
      laps: 3,
      racerCount: 12,
      dropItemOnHit: true,
      finishTimeLimit: 30,
      disabledItems: [],
      players: []
    };

    // Latest remote inputs on Host (slot -> inputObj) & latest snapshot on Client
    this.remoteInputs = {};
    this.activeRaceId = 0;
    this.latestSnapshot = null;
    this.snapshotSeq = 0;
    this.pingTimer = null;

    // Callbacks hooked by main.js
    this.callbacks = {
      onStatus: null,
      onLobbyUpdate: null,
      onRaceStart: null,
      onRacePause: null,
      onRaceResults: null,
      onReturnLobby: null,
      onSnapshot: null,
      onDisconnect: null
    };
  }

  NetManager.prototype.syncSignalUrl = function () {
    this.signalUrl = getDefaultSignalUrl();
    return this.signalUrl;
  };

  NetManager.prototype.getSignalRelayLabel = function () {
    var u = String(this.signalUrl || getDefaultSignalUrl()).replace(/\/+$/, '');
    if (u === PRIMARY_SIGNAL_URL) return 'GCP';
    if (u === BACKUP_SIGNAL_URL) return 'BACKUP';
    return 'CUSTOM';
  };

  NetManager.prototype.setCallbacks = function (cbs) {
    Object.assign(this.callbacks, cbs || {});
  };

  NetManager.prototype.setStatus = function (msg, err) {
    this.status = msg || '';
    this.error = err || '';
    if (this.callbacks.onStatus) this.callbacks.onStatus(this.status, this.error);
  };

  NetManager.prototype.logDiag = function (msg) {
    var line = String(msg || '');
    this.diag.log.push(line);
    if (this.diag.log.length > 20) this.diag.log.shift();
    try { console.info('[MaxiCart Net]', line); } catch (e) {}
  };

  NetManager.prototype.resetDiag = function () {
    this.diag.iceState = 'NEW';
    this.diag.pcState = 'NEW';
    this.diag.gatherState = 'NEW';
    this.diag.localCands = null;
    this.diag.remoteCands = null;
    this.diag.hint = '';
  };

  NetManager.prototype.attachPcDiag = function (pc, label) {
    var self = this;
    function refreshHint() {
      var st = (pc.iceConnectionState || 'new').toUpperCase();
      var pst = (pc.connectionState || 'new').toUpperCase();
      self.diag.iceState = st;
      self.diag.pcState = pst;
      self.diag.gatherState = (pc.iceGatheringState || 'new').toUpperCase();
      var lc = self.diag.localCands;
      var rc = self.diag.remoteCands;
      if (st === 'CONNECTED' || st === 'COMPLETED' || pst === 'CONNECTED') {
        self.diag.hint = 'P2P DIRECT LINK ESTABLISHED!';
      } else if (st === 'FAILED' || pst === 'FAILED') {
        if (rc && rc.total === 0) {
          self.diag.hint = 'NO REMOTE CANDIDATES RECEIVED - RETRY JOIN';
        } else if (lc && rc && lc.ip === 0 && lc.srflx === 0 && lc.relay === 0 && rc.ip === 0 && rc.srflx === 0 && rc.relay === 0) {
          self.diag.hint = 'MDNS-ONLY BLOCKED BY FIREWALL/WIFI - ALLOW CHROME OR USE TURN';
        } else if (lc && rc && lc.relay === 0 && rc.relay === 0) {
          self.diag.hint = 'DIRECT UDP BLOCKED (ROUTER HAIRPIN / FIREWALL / NAT) - TRY CELLULAR OR TURN';
        } else {
          self.diag.hint = 'UDP BLOCKED (WINDOWS FIREWALL / AP ISOLATION / VPN)';
        }
        self.setStatus('P2P ICE FAILED', self.diag.hint);
      } else if (st === 'CHECKING') {
        self.diag.hint = 'TESTING PEER ROUTES (WAIT UP TO 8S)...';
      }
      if (self.callbacks.onStatus) self.callbacks.onStatus(self.status, self.error);
    }

    pc.addEventListener('icegatheringstatechange', function () {
      self.logDiag(label + ' iceGathering=' + pc.iceGatheringState);
      refreshHint();
    });
    pc.addEventListener('iceconnectionstatechange', function () {
      self.logDiag(label + ' iceConnection=' + pc.iceConnectionState);
      refreshHint();
    });
    pc.addEventListener('connectionstatechange', function () {
      self.logDiag(label + ' connection=' + pc.connectionState);
      refreshHint();
    });
    pc.addEventListener('icecandidateerror', function (ev) {
      self.logDiag(label + ' iceCandErr ' + (ev.errorCode || '') + ' ' + (ev.url || '') + ' ' + (ev.errorText || ''));
    });
  };

  NetManager.prototype.getDiagLine = function () {
    var lc = formatCandSummary(this.diag.localCands);
    var rc = formatCandSummary(this.diag.remoteCands);
    return 'ICE:' + this.diag.iceState + ' PC:' + this.diag.pcState + ' | LOC:' + lc + ' | REM:' + rc;
  };

  NetManager.prototype.isActive = function () {
    return this.role === 'host' || this.role === 'client';
  };

  NetManager.prototype.getConnectedCount = function () {
    return this.lobby.players.filter(function (p) { return p.connected; }).length;
  };

  NetManager.prototype.getReadyCount = function () {
    return this.lobby.players.filter(function (p) { return p.connected && p.ready; }).length;
  };

  NetManager.prototype.isLocalReady = function () {
    if (this.role === 'host') return true;
    for (var i = 0; i < this.lobby.players.length; i++) {
      if (this.lobby.players[i].slot === this.localSlot) return !!this.lobby.players[i].ready;
    }
    return false;
  };

  NetManager.prototype.addOnlineTimer = function (fn, ms) {
    var self = this;
    var id = setTimeout(function () {
      var idx = self.onlineTimers.indexOf(id);
      if (idx !== -1) self.onlineTimers.splice(idx, 1);
      fn();
    }, ms);
    this.onlineTimers.push(id);
    return id;
  };

  NetManager.prototype.clearOnlineTimers = function () {
    for (var i = 0; i < this.onlineTimers.length; i++) {
      clearTimeout(this.onlineTimers[i]);
    }
    this.onlineTimers = [];
  };

  NetManager.prototype.closeSseSession = function () {
    if (this.sse) {
      try { this.sse.close(); } catch (e) {}
      this.sse = null;
    }
    if (this.sseId && this.sseToken && this.sseRoom) {
      var base = String(this.signalUrl || DEFAULT_SIGNAL_URL).replace(/\/+$/, '');
      var leaveUrl = base + '/api/leave?room=' + encodeURIComponent(this.sseRoom);
      var payload = JSON.stringify({ sender: this.sseId, token: this.sseToken });
      try {
        if (typeof fetch === 'function') {
          fetch(leaveUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true
          }).catch(function () {});
        }
      } catch (e) {}
    }
    this.sseRoom = '';
    this.sseId = '';
    this.sseToken = '';
    this.sseIceServers = null;
  };

  NetManager.prototype.disconnect = function (silent) {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
    this.clearOnlineTimers();
    this.closeSseSession();
    if (this.ws) {
      try { this.ws.onclose = null; this.ws.onerror = null; this.ws.close(); } catch (e) {}
      this.ws = null;
    }
    if (this.pendingPc) {
      try { this.pendingPc.close(); } catch (e) {}
      this.pendingPc = null;
    }
    var self = this;
    Object.keys(this.peers).forEach(function (k) {
      var lk = self.peers[k];
      try { if (lk.ctrl) lk.ctrl.close(); } catch (e) {}
      try { if (lk.sim) lk.sim.close(); } catch (e) {}
      try { if (lk.pc) lk.pc.close(); } catch (e) {}
    });
    if (this.clientLink) {
      try { if (this.clientLink.ctrl) this.clientLink.ctrl.close(); } catch (e) {}
      try { if (this.clientLink.sim) this.clientLink.sim.close(); } catch (e) {}
      try { if (this.clientLink.pc) this.clientLink.pc.close(); } catch (e) {}
      this.clientLink = null;
    }
    this.peers = {};
    this.remoteInputs = {};
    this.activeRaceId = 0;
    this.latestSnapshot = null;
    this.outgoingCode = '';
    this.pendingSlot = -1;
    this.roomCode = '';
    this.role = 'none';
    this.localSlot = 0;
    this.pingMs = 0;
    this.lobby.players = [];
    this.resetDiag();
    this.setStatus('IDLE', '');
    if (!silent && this.callbacks.onDisconnect) this.callbacks.onDisconnect();
  };

  NetManager.prototype.findFreeSlot = function () {
    for (var s = 1; s < MAX_HUMANS; s++) {
      var taken = false;
      for (var i = 0; i < this.lobby.players.length; i++) {
        if (this.lobby.players[i].slot === s && this.lobby.players[i].connected) {
          taken = true;
          break;
        }
      }
      if (!taken && this.peers[s]) {
        var lk = this.peers[s];
        var pc = lk && lk.pc;
        var dead = !lk.connected && (!pc ||
          pc.connectionState === 'failed' || pc.connectionState === 'closed' ||
          pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed');
        if (dead) {
          try { if (pc) pc.close(); } catch (e) {}
          if (lk.onRelease) lk.onRelease();
          delete this.peers[s];
          this.logDiag('Reclaimed stale slot P' + (s + 1));
        }
      }
      if (!taken && !this.peers[s]) return s;
    }
    return -1;
  };

  NetManager.prototype.pickUnusedChar = function (preferred) {
    var chars = window.MaxiCart.Characters || [];
    var used = {};
    for (var i = 0; i < this.lobby.players.length; i++) {
      used[this.lobby.players[i].charId] = true;
    }
    if (preferred && !used[preferred]) return preferred;
    for (var j = 0; j < chars.length; j++) {
      if (!used[chars[j].id]) return chars[j].id;
    }
    return preferred || 'maxi';
  };

  NetManager.prototype.initHostLobby = function (transport, hostCharId, cc, trackId) {
    this.disconnect(true);
    var st = window.MaxiCart.Storage ? window.MaxiCart.Storage.getSettings() : {};
    this.role = 'host';
    this.transport = transport;
    this.localSlot = 0;
    this.lobby = {
      cc: cc || 100,
      trackId: trackId || 'bark_park',
      laps: st.laps || 3,
      racerCount: st.racerCount || 12,
      dropItemOnHit: st.dropItemOnHit !== false,
      finishTimeLimit: (st.finishTimeLimit === undefined || st.finishTimeLimit === null) ? 30 : st.finishTimeLimit,
      disabledItems: Array.isArray(st.disabledItems) ? st.disabledItems.slice() : [],
      players: [{
        slot: 0,
        name: 'P1 (HOST)',
        charId: hostCharId || 'maxi',
        ready: true,
        pingMs: 0,
        connected: true
      }]
    };
    this.startPingLoop();
    this.emitLobbyUpdate();
  };

  NetManager.prototype.emitLobbyUpdate = function () {
    if (this.role === 'host') {
      this.broadcastCtrl({ type: 'lobby', lobby: this.lobby });
    }
    if (this.callbacks.onLobbyUpdate) this.callbacks.onLobbyUpdate(this.lobby);
  };

  NetManager.prototype.updateHostLobby = function (patch) {
    if (this.role !== 'host') return;
    if (patch.cc !== undefined) this.lobby.cc = patch.cc;
    if (patch.trackId !== undefined) this.lobby.trackId = patch.trackId;
    if (patch.laps !== undefined) this.lobby.laps = patch.laps;
    if (patch.racerCount !== undefined) this.lobby.racerCount = patch.racerCount;
    if (patch.dropItemOnHit !== undefined) this.lobby.dropItemOnHit = !!patch.dropItemOnHit;
    if (patch.finishTimeLimit !== undefined) this.lobby.finishTimeLimit = patch.finishTimeLimit;
    if (Array.isArray(patch.disabledItems)) this.lobby.disabledItems = patch.disabledItems.slice();
    if (patch.charId !== undefined && this.lobby.players[0]) {
      this.lobby.players[0].charId = patch.charId;
    }
    this.emitLobbyUpdate();
  };

  NetManager.prototype.syncHostRulesFromStorage = function () {
    if (this.role !== 'host' || !window.MaxiCart.Storage) return;
    var st = window.MaxiCart.Storage.getSettings();
    this.updateHostLobby({
      laps: st.laps || 3,
      racerCount: st.racerCount || 12,
      dropItemOnHit: st.dropItemOnHit !== false,
      finishTimeLimit: (st.finishTimeLimit === undefined || st.finishTimeLimit === null) ? 30 : st.finishTimeLimit,
      disabledItems: Array.isArray(st.disabledItems) ? st.disabledItems.slice() : []
    });
  };

  NetManager.prototype.setLocalChar = function (charId) {
    if (this.role === 'host') {
      if (this.lobby.players[0]) this.lobby.players[0].charId = charId;
      this.emitLobbyUpdate();
    } else if (this.role === 'client') {
      this.sendClientCtrl({ type: 'pick_char', charId: charId });
    }
  };

  NetManager.prototype.toggleClientReady = function () {
    if (this.role !== 'client') return;
    var me = this.lobby.players.filter(function (p) { return p.slot === this.localSlot; }, this)[0];
    var nextReady = me ? !me.ready : true;
    if (me) me.ready = nextReady;
    this.sendClientCtrl({ type: 'ready', ready: nextReady });
    this.setStatus(nextReady ? 'YOU ARE READY! WAITING FOR HOST...' : 'NOT READY — PICK YOUR PET', '');
    if (this.callbacks.onLobbyUpdate) this.callbacks.onLobbyUpdate(this.lobby);
  };

  NetManager.prototype.kickPlayer = function (slot) {
    if (this.role !== 'host' || !slot || slot <= 0) return;
    var link = this.peers[slot];
    if (link) {
      this.sendCtrl(link, { type: 'kicked', reason: 'KICKED BY HOST' });
      try { if (link.ctrl) link.ctrl.onclose = null; } catch (e) {}
      if (link.onRelease) link.onRelease();
      delete this.peers[slot];
      setTimeout(function () {
        try { if (link.ctrl) link.ctrl.close(); } catch (e) {}
        try { if (link.sim) link.sim.close(); } catch (e) {}
        try { if (link.pc) link.pc.close(); } catch (e) {}
      }, 90);
    }
    delete this.remoteInputs[slot];
    this.lobby.players = this.lobby.players.filter(function (p) { return p.slot !== slot; });
    this.logDiag('HOST kicked P' + (slot + 1));
    this.setStatus('KICKED P' + (slot + 1) + ' FROM ROOM', '');
    this.emitLobbyUpdate();
  };

  // --- PING / LATENCY LOOP ---
  NetManager.prototype.startPingLoop = function () {
    if (this.pingTimer) clearInterval(this.pingTimer);
    var self = this;
    this.pingTimer = setInterval(function () {
      var now = performance.now();
      if (self.role === 'host') {
        Object.keys(self.peers).forEach(function (k) {
          var lk = self.peers[k];
          if (lk && lk.connected) {
            lk.lastPingSent = now;
            self.sendCtrl(lk, { type: 'ping', t: now });
          }
        });
      } else if (self.role === 'client' && self.clientLink && self.clientLink.connected) {
        self.clientLink.lastPingSent = now;
        self.sendClientCtrl({ type: 'ping', t: now });
      }
    }, 1500);
  };

  // --- LOW-LEVEL DATACHANNEL HELPERS ---
  NetManager.prototype.sendCtrl = function (link, obj) {
    if (!link || !link.ctrl || link.ctrl.readyState !== 'open') return;
    try { link.ctrl.send(JSON.stringify(obj)); } catch (e) {}
  };

  NetManager.prototype.broadcastCtrl = function (obj) {
    var str = JSON.stringify(obj);
    var self = this;
    Object.keys(this.peers).forEach(function (k) {
      var lk = self.peers[k];
      if (lk && lk.ctrl && lk.ctrl.readyState === 'open') {
        try { lk.ctrl.send(str); } catch (e) {}
      }
    });
  };

  NetManager.prototype.sendClientCtrl = function (obj) {
    this.sendCtrl(this.clientLink, obj);
  };

  NetManager.prototype.sendInput = function (inp, seq, raceId) {
    if (this.role !== 'client' || !this.clientLink || !this.clientLink.sim) return;
    if (this.clientLink.sim.readyState !== 'open') return;
    var steerQ = (typeof inp.steer === 'number') ? Math.round(inp.steer * 100) : ((inp.right ? 100 : 0) - (inp.left ? 100 : 0));
    var bits = (inp.gas ? 1 : 0) | (inp.brake ? 2 : 0) | (inp.left ? 4 : 0) | (inp.right ? 8 : 0) |
      (inp.drift ? 16 : 0) | (inp.item ? 32 : 0) | (inp.horn ? 64 : 0) | (inp.rear ? 128 : 0) |
      (inp.throwBack ? 256 : 0);
    try {
      this.clientLink.sim.send(JSON.stringify([bits, steerQ, seq | 0, raceId | 0]));
    } catch (e) {}
  };

  NetManager.prototype.beginHostRace = function () {
    this.activeRaceId = (this.activeRaceId || 0) + 1;
    this.remoteInputs = {};
    return this.activeRaceId;
  };

  NetManager.prototype.sendSnapshot = function (snap) {
    if (this.role !== 'host') return;
    var str = JSON.stringify(snap);
    var self = this;
    Object.keys(this.peers).forEach(function (k) {
      var lk = self.peers[k];
      if (lk && lk.sim && lk.sim.readyState === 'open') {
        try { lk.sim.send(str); } catch (e) {}
      }
    });
  };

  NetManager.prototype.broadcastRaceStart = function (startPayload) {
    if (this.role !== 'host') return;
    this.broadcastCtrl({ type: 'start_race', cfg: startPayload });
  };

  NetManager.prototype.broadcastRacePause = function (paused) {
    if (this.role !== 'host') return;
    this.broadcastCtrl({ type: 'race_pause', paused: !!paused });
  };

  NetManager.prototype.broadcastRaceResults = function (results) {
    if (this.role !== 'host') return;
    this.remoteInputs = {};
    this.broadcastCtrl({ type: 'race_results', results: results });
  };

  NetManager.prototype.broadcastReturnLobby = function () {
    if (this.role !== 'host') return;
    this.remoteInputs = {};
    for (var i = 0; i < this.lobby.players.length; i++) {
      if (this.lobby.players[i].slot > 0) this.lobby.players[i].ready = false;
    }
    this.broadcastCtrl({ type: 'return_lobby' });
    this.emitLobbyUpdate();
  };

  // --- HOST PEER CHANNEL BINDING ---
  NetManager.prototype.bindHostPeer = function (link) {
    var self = this;
    function onChannelReady() {
      if (link.connected) return;
      if (link.ctrl && link.ctrl.readyState === 'open') {
        link.connected = true;
        var existing = null;
        for (var i = 0; i < self.lobby.players.length; i++) {
          if (self.lobby.players[i].slot === link.slot) { existing = self.lobby.players[i]; break; }
        }
        if (!existing) {
          self.lobby.players.push({
            slot: link.slot,
            name: 'P' + (link.slot + 1),
            charId: self.pickUnusedChar(),
            ready: false,
            pingMs: 0,
            connected: true
          });
          self.lobby.players.sort(function (a, b) { return a.slot - b.slot; });
        } else {
          existing.connected = true;
          existing.ready = false;
        }
        self.outgoingCode = '';
        self.pendingPc = null;
        self.pendingSlot = -1;
        self.sendCtrl(link, { type: 'welcome', slot: link.slot, lobby: self.lobby });
        self.setStatus('P' + (link.slot + 1) + ' CONNECTED! (' + self.getConnectedCount() + ' PLAYERS)', '');
        self.emitLobbyUpdate();
      }
    }

    function onDrop() {
      if (self.peers[link.slot] !== link) return;
      delete self.peers[link.slot];
      delete self.remoteInputs[link.slot];
      if (link.onRelease) link.onRelease();
      try { if (link.pc) link.pc.close(); } catch (e) {}
      self.lobby.players = self.lobby.players.filter(function (p) { return p.slot !== link.slot; });
      self.setStatus('P' + (link.slot + 1) + ' DISCONNECTED', '');
      self.emitLobbyUpdate();
    }

    link.pc.addEventListener('connectionstatechange', function () {
      var st = link.pc.connectionState;
      if (st === 'failed' || st === 'disconnected' || st === 'closed') onDrop();
    });

    if (link.ctrl) {
      link.ctrl.onopen = onChannelReady;
      link.ctrl.onclose = onDrop;
      if (link.ctrl.readyState === 'open') onChannelReady();
      link.ctrl.onmessage = function (ev) {
        try {
          var msg = JSON.parse(ev.data);
          if (msg.type === 'ping') {
            self.sendCtrl(link, { type: 'pong', t: msg.t });
          } else if (msg.type === 'pong') {
            link.pingMs = Math.max(1, Math.round(performance.now() - msg.t));
            for (var p = 0; p < self.lobby.players.length; p++) {
              if (self.lobby.players[p].slot === link.slot) self.lobby.players[p].pingMs = link.pingMs;
            }
            self.emitLobbyUpdate();
          } else if (msg.type === 'pick_char') {
            for (var c = 0; c < self.lobby.players.length; c++) {
              if (self.lobby.players[c].slot === link.slot) {
                self.lobby.players[c].charId = msg.charId;
              }
            }
            self.emitLobbyUpdate();
          } else if (msg.type === 'ready') {
            for (var r = 0; r < self.lobby.players.length; r++) {
              if (self.lobby.players[r].slot === link.slot) {
                self.lobby.players[r].ready = !!msg.ready;
              }
            }
            self.emitLobbyUpdate();
          }
        } catch (e) {}
      };
    }

    if (link.sim) {
      link.sim.onmessage = function (ev) {
        try {
          var arr = JSON.parse(ev.data);
          var bits = arr[0] | 0;
          var steerQ = (arr[1] || 0) / 100;
          var seq = (arr[2] || 0) | 0;
          var rid = (arr[3] || 0) | 0;
          if (rid > 0 && self.activeRaceId > 0 && rid !== self.activeRaceId) return;
          var prev = self.remoteInputs[link.slot];
          if (prev && prev.rid === rid && prev.seq && seq > 0 && seq < prev.seq) return;
          self.remoteInputs[link.slot] = {
            gas: !!(bits & 1),
            brake: !!(bits & 2),
            left: !!(bits & 4),
            right: !!(bits & 8),
            drift: !!(bits & 16),
            item: !!(bits & 32),
            horn: !!(bits & 64),
            rear: !!(bits & 128),
            throwBack: !!(bits & 256),
            steer: steerQ,
            seq: seq,
            rid: rid
          };
        } catch (e) {}
      };
    }
  };

  // --- CLIENT PEER CHANNEL BINDING ---
  NetManager.prototype.bindClientChannel = function (link, dc) {
    var self = this;
    if (dc.label === 'ctrl') {
      link.ctrl = dc;
      dc.onopen = function () {
        link.connected = true;
        self.outgoingCode = '';
        self.setStatus('CONNECTED TO HOST!', '');
        self.startPingLoop();
      };
      dc.onclose = function () {
        if (self.role === 'client') {
          self.setStatus('DISCONNECTED FROM HOST', 'HOST CLOSED CONNECTION');
          if (self.callbacks.onDisconnect) self.callbacks.onDisconnect();
        }
      };
      dc.onmessage = function (ev) {
        try {
          var msg = JSON.parse(ev.data);
          if (msg.type === 'welcome') {
            self.localSlot = msg.slot;
            self.lobby = msg.lobby;
            self.setStatus('JOINED AS P' + (msg.slot + 1) + '!', '');
            if (self.callbacks.onLobbyUpdate) self.callbacks.onLobbyUpdate(self.lobby);
          } else if (msg.type === 'lobby') {
            self.lobby = msg.lobby;
            if (self.callbacks.onLobbyUpdate) self.callbacks.onLobbyUpdate(self.lobby);
          } else if (msg.type === 'ping') {
            self.sendClientCtrl({ type: 'pong', t: msg.t });
          } else if (msg.type === 'pong') {
            self.pingMs = Math.max(1, Math.round(performance.now() - msg.t));
          } else if (msg.type === 'start_race') {
            if (self.callbacks.onRaceStart) self.callbacks.onRaceStart(msg.cfg);
          } else if (msg.type === 'race_pause') {
            if (self.callbacks.onRacePause) self.callbacks.onRacePause(!!msg.paused);
          } else if (msg.type === 'race_results') {
            if (self.callbacks.onRaceResults) self.callbacks.onRaceResults(msg.results);
          } else if (msg.type === 'return_lobby') {
            if (self.callbacks.onReturnLobby) self.callbacks.onReturnLobby();
          } else if (msg.type === 'kicked') {
            dc.onclose = null;
            self.disconnect(true);
            self.setStatus('REMOVED FROM ROOM', msg.reason || 'KICKED BY HOST');
            if (self.callbacks.onDisconnect) self.callbacks.onDisconnect();
          }
        } catch (e) {}
      };
    } else if (dc.label === 'sim') {
      link.sim = dc;
      dc.onmessage = function (ev) {
        try {
          var snap = JSON.parse(ev.data);
          self.latestSnapshot = snap;
          self.snapshotSeq++;
          if (self.callbacks.onSnapshot) self.callbacks.onSnapshot(snap);
        } catch (e) {}
      };
    }
  };

  // =========================================================================
  // MODE A: 100% SERVERLESS LOCAL NETWORK (LAN) P2P (Copy/Paste Invite Codes)
  // =========================================================================
  NetManager.prototype.hostLanInvite = function (hostCharId, cc, trackId) {
    if (this.role !== 'host' || this.transport !== 'lan') {
      this.initHostLobby('lan', hostCharId, cc, trackId);
    }
    var slot = this.findFreeSlot();
    if (slot < 0) {
      this.setStatus('LOBBY FULL (MAX 4 PLAYERS)', 'MAX 4 HUMAN PLAYERS');
      return Promise.reject(new Error('LOBBY FULL'));
    }
    if (this.pendingPc) {
      try { this.pendingPc.close(); } catch (e) {}
      this.pendingPc = null;
    }
    // Include STUN alongside local host/mDNS candidates: stays 100% serverless & works offline,
    // while giving two PCs on Wi-Fi a routable fallback when Windows Firewall/AP isolation blocks .local mDNS!
    this.resetDiag();
    var pc = new RTCPeerConnection({ iceServers: DEFAULT_STUN });
    this.attachPcDiag(pc, 'HOST-LAN');
    var ctrl = pc.createDataChannel('ctrl', { ordered: true });
    var sim = pc.createDataChannel('sim', { ordered: false, maxRetransmits: 0 });
    var link = { slot: slot, pc: pc, ctrl: ctrl, sim: sim, connected: false, pingMs: 0, lastPingSent: 0 };
    this.pendingSlot = slot;
    this.pendingPc = pc;
    this.pendingLink = link;
    this.outgoingCode = '';
    this.setStatus('GATHERING LAN + STUN ROUTES FOR P' + (slot + 1) + '...', '');

    var self = this;
    return pc.createOffer()
      .then(function (offer) { return pc.setLocalDescription(offer); })
      .then(function () { return waitForIceComplete(pc, 2600); })
      .then(function () {
        self.diag.localCands = analyzeSdpCandidates(pc.localDescription && pc.localDescription.sdp);
        self.logDiag('HOST offer candidates: ' + JSON.stringify(self.diag.localCands));
        return encodeSignal('offer', pc.localDescription);
      })
      .then(function (code) {
        self.outgoingCode = code;
        self.setStatus('STEP 1: COPY INVITE TO P' + (slot + 1) + ', THEN PASTE THEIR REPLY!', '');
        return code;
      })
      .catch(function (err) {
        self.setStatus('INVITE FAILED', err.message || String(err));
        throw err;
      });
  };

  NetManager.prototype.hostLanAcceptReply = function (replyCode) {
    if (this.role !== 'host' || !this.pendingLink || !this.pendingPc) {
      this.setStatus('CLICK + INVITE FIRST', 'NO PENDING INVITE');
      return Promise.reject(new Error('NO PENDING INVITE'));
    }
    var self = this;
    var link = this.pendingLink;
    this.setStatus('CONNECTING TO P' + (link.slot + 1) + '...', '');
    return decodeSignal(replyCode)
      .then(function (desc) {
        if (desc.type !== 'answer') throw new Error('NEED GUEST REPLY CODE (MC2A)');
        self.diag.remoteCands = analyzeSdpCandidates(desc.sdp);
        self.logDiag('HOST got guest answer candidates: ' + JSON.stringify(self.diag.remoteCands));
        self.peers[link.slot] = link;
        self.bindHostPeer(link);
        return link.pc.setRemoteDescription(new RTCSessionDescription(desc));
      })
      .catch(function (err) {
        delete self.peers[link.slot];
        self.setStatus('INVALID REPLY CODE', err.message || 'CHECK CODE');
        throw err;
      });
  };

  NetManager.prototype.clientLanJoinOffer = function (offerCode) {
    this.disconnect(true);
    this.role = 'client';
    this.transport = 'lan';
    this.resetDiag();
    this.setStatus('PROCESSING HOST INVITE...', '');

    var pc = new RTCPeerConnection({ iceServers: DEFAULT_STUN });
    this.attachPcDiag(pc, 'GUEST-LAN');
    var link = { slot: 1, pc: pc, ctrl: null, sim: null, connected: false, pingMs: 0, lastPingSent: 0 };
    this.clientLink = link;

    var self = this;
    pc.ondatachannel = function (ev) {
      self.bindClientChannel(link, ev.channel);
    };
    pc.onconnectionstatechange = function () {
      if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        self.setStatus('CONNECTION LOST', self.diag.hint || 'RETRY LAN INVITE');
      }
    };

    return decodeSignal(offerCode)
      .then(function (desc) {
        if (desc.type !== 'offer') throw new Error('NEED HOST INVITE CODE (MC2O)');
        self.diag.remoteCands = analyzeSdpCandidates(desc.sdp);
        self.logDiag('GUEST got host offer candidates: ' + JSON.stringify(self.diag.remoteCands));
        return pc.setRemoteDescription(new RTCSessionDescription(desc));
      })
      .then(function () { return pc.createAnswer(); })
      .then(function (ans) { return pc.setLocalDescription(ans); })
      .then(function () { return waitForIceComplete(pc, 2600); })
      .then(function () {
        self.diag.localCands = analyzeSdpCandidates(pc.localDescription && pc.localDescription.sdp);
        self.logDiag('GUEST answer candidates: ' + JSON.stringify(self.diag.localCands));
        return encodeSignal('answer', pc.localDescription);
      })
      .then(function (code) {
        self.outgoingCode = code;
        self.setStatus('COPY YOUR REPLY CODE BACK TO THE HOST!', '');
        return code;
      })
      .catch(function (err) {
        self.disconnect(true);
        self.setStatus('INVALID INVITE CODE', err.message || 'CHECK CODE');
        throw err;
      });
  };

  // =========================================================================
  // MODE B: ONLINE MULTIPLAYER (5-Char Room Codes)
  // Default: NeonFlume Cloudflare Durable Object SSE+REST Hub (https://signalling.neonflume.com)
  // Fallback/Self-Hosted: WebSocket Relay via ?signal=ws://... (signal-server.ps1/.py/.js)
  // =========================================================================
  NetManager.prototype.openNeonFlumeRoom = function (roomCode, onJoined, onRoster, onSignal) {
    var self = this;
    this.closeSseSession();
    var base = String(this.signalUrl || DEFAULT_SIGNAL_URL).replace(/\/+$/, '');
    var room = 'MC2-' + String(roomCode || '').trim().toUpperCase();
    this.sseRoom = room;
    var url = base + '/api/connect?room=' + encodeURIComponent(room);
    this.logDiag('SSE connecting: ' + url);

    if (typeof EventSource !== 'function') {
      this.setStatus('BROWSER MISSING EVENTSOURCE', 'USE LOCAL NET OR MODERN CHROME');
      return;
    }

    var es;
    try {
      es = new EventSource(url);
    } catch (e) {
      this.logDiag('SSE constructor error: ' + (e && e.message ? e.message : e));
      this.setStatus('SIGNAL RELAY UNAVAILABLE', 'USE LOCAL NET OR ?signal= URL');
      return;
    }
    this.sse = es;
    var joined = false;

    var openTimer = this.addOnlineTimer(function () {
      if (!joined && self.sse === es) {
        self.logDiag('SSE joined timeout after 10000ms (readyState=' + es.readyState + ')');
        self.closeSseSession();
        self.setStatus('RELAY TIMEOUT - OFFLINE?', 'TRY BACKUP RELAY IN SETTINGS');
      }
    }, 10000);

    es.addEventListener('joined', function (ev) {
      if (self.sse !== es) return;
      try {
        var info = JSON.parse(ev.data);
        joined = true;
        clearTimeout(openTimer);
        self.sseId = info.id || '';
        self.sseToken = info.token || '';
        self.sseIceServers = Array.isArray(info.iceServers) ? info.iceServers : null;
        self.logDiag('SSE joined room=' + room + ' id=' + self.sseId + (self.sseIceServers ? (' ice=' + self.sseIceServers.length) : ''));
        if (onJoined) onJoined(info);
      } catch (e) {
        self.logDiag('SSE joined parse error: ' + (e && e.message ? e.message : e));
      }
    });

    es.addEventListener('roster', function (ev) {
      if (self.sse !== es) return;
      try {
        var list = JSON.parse(ev.data);
        if (Array.isArray(list)) {
          self.logDiag('SSE roster (' + list.length + '): ' + list.join(','));
          if (onRoster) onRoster(list);
        }
      } catch (e) {
        self.logDiag('SSE roster parse error: ' + (e && e.message ? e.message : e));
      }
    });

    es.addEventListener('signal', function (ev) {
      if (self.sse !== es) return;
      try {
        var wrap = JSON.parse(ev.data);
        var sender = wrap && wrap.sender;
        var sig = wrap && wrap.signal;
        if (!sender || !sig) return;
        var candInfo = (sig.type === 'CANDIDATE' && sig.candidate) ? (' (' + formatCandidateTag(sig.candidate) + ')') : '';
        self.logDiag('SSE RX type=' + (sig.type || '?') + ' from=' + sender.slice(0, 8) + candInfo);
        if (onSignal) onSignal(sender, sig);
      } catch (e) {
        self.logDiag('SSE signal parse error: ' + (e && e.message ? e.message : e));
      }
    });

    es.onerror = function () {
      if (self.sse !== es) return;
      self.logDiag('SSE error (readyState=' + es.readyState + ', joined=' + joined + ')');
      if (!joined && es.readyState === EventSource.CLOSED) {
        clearTimeout(openTimer);
        self.setStatus('SIGNAL RELAY UNREACHABLE', 'TRY BACKUP RELAY IN SETTINGS');
      }
    };
  };

  NetManager.prototype.postNeonFlumeSignal = function (toPeerId, signalObj) {
    if (!this.sseId || !this.sseToken || !this.sseRoom || !toPeerId) {
      this.logDiag('SSE TX skipped (not joined): ' + (signalObj && signalObj.type));
      return;
    }
    var self = this;
    var base = String(this.signalUrl || DEFAULT_SIGNAL_URL).replace(/\/+$/, '');
    var url = base + '/api/signal?room=' + encodeURIComponent(this.sseRoom);
    var body = JSON.stringify({
      sender: this.sseId,
      to: toPeerId,
      token: this.sseToken,
      signal: signalObj
    });
    var txCandInfo = (signalObj && signalObj.type === 'CANDIDATE' && signalObj.candidate)
      ? (' (' + formatCandidateTag(signalObj.candidate) + ')') : '';
    this.logDiag('SSE TX type=' + (signalObj && signalObj.type ? signalObj.type : '?') + ' to=' + toPeerId.slice(0, 8) + txCandInfo);
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body
    }).then(function (res) {
      if (!res.ok) {
        self.logDiag('SSE TX HTTP ' + res.status + ' for ' + (signalObj && signalObj.type));
      }
    }).catch(function (err) {
      self.logDiag('SSE TX fetch err: ' + (err && err.message ? err.message : err));
    });
  };

  NetManager.prototype.openSignalSocket = function (peerId, onReady, onSignalMsg) {
    var self = this;
    this.wsPeerId = peerId;
    this.wsToken = makeToken();
    var base = this.signalUrl || getDefaultSignalUrl();
    var sep = base.indexOf('?') === -1 ? '?' : '&';
    var url = base + sep + 'key=peerjs&id=' + encodeURIComponent(peerId) + '&token=' + encodeURIComponent(this.wsToken) + '&version=1.5.4';
    this.logDiag('WS connecting: ' + url);

    var ws;
    try {
      ws = new WebSocket(url);
    } catch (e) {
      this.logDiag('WS constructor error: ' + (e && e.message ? e.message : e));
      this.setStatus('SIGNAL RELAY UNAVAILABLE', 'USE LOCAL NET OR ?signal= URL');
      return;
    }
    this.ws = ws;
    var opened = false;
    var hbTimer = null;
    var openTimer = setTimeout(function () {
      if (!opened && self.ws === ws) {
        self.logDiag('WS OPEN timeout after 8000ms (readyState=' + ws.readyState + ')');
        try { ws.close(); } catch (e) {}
        self.setStatus('RELAY TIMEOUT - OFFLINE?', 'TRY LOCAL NET OR CUSTOM ?signal=');
      }
    }, 8000);

    ws.onopen = function () {
      self.logDiag('WS socket open, waiting for server OPEN...');
      hbTimer = setInterval(function () {
        if (ws.readyState === WebSocket.OPEN) {
          try { ws.send(JSON.stringify({ type: 'HEARTBEAT' })); } catch (e) {}
        }
      }, 5000);
    };

    ws.onmessage = function (ev) {
      try {
        var msg = JSON.parse(ev.data);
        if (msg.type !== 'HEARTBEAT') {
          self.logDiag('WS RX type=' + msg.type + (msg.src ? (' src=' + msg.src) : '') + (msg.payload && msg.payload.msg ? (' msg=' + msg.payload.msg) : ''));
        }
        if (msg.type === 'OPEN') {
          opened = true;
          clearTimeout(openTimer);
          if (onReady) onReady();
        } else if (msg.type === 'HEARTBEAT') {
          ws.send(JSON.stringify({ type: 'HEARTBEAT' }));
        } else if (msg.type === 'ID-TAKEN') {
          clearTimeout(openTimer);
          self.setStatus('ROOM CODE IN USE', 'TRY CREATING A NEW ROOM');
        } else if (msg.type === 'ERROR') {
          clearTimeout(openTimer);
          self.setStatus('RELAY ERROR', (msg.payload && msg.payload.msg) || 'CONNECTION ERROR');
        } else if (onSignalMsg) {
          onSignalMsg(msg);
        }
      } catch (e) {
        self.logDiag('WS RX parse error: ' + (e && e.message ? e.message : e));
      }
    };

    ws.onerror = function (ev) {
      clearTimeout(openTimer);
      self.logDiag('WS error (readyState=' + ws.readyState + ')');
      self.setStatus('SIGNAL RELAY UNREACHABLE', 'CHECK INTERNET OR USE LOCAL NET');
    };

    ws.onclose = function (ev) {
      clearTimeout(openTimer);
      if (hbTimer) { clearInterval(hbTimer); hbTimer = null; }
      self.logDiag('WS closed code=' + (ev ? ev.code : '?') + ' reason=' + (ev && ev.reason ? ev.reason : 'none'));
      if (self.ws === ws) self.ws = null;
    };
  };

  NetManager.prototype.wsSend = function (obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      if (!obj.src && this.wsPeerId) obj.src = this.wsPeerId;
      if (obj.type !== 'HEARTBEAT') {
        this.logDiag('WS TX type=' + obj.type + (obj.dst ? (' dst=' + obj.dst) : ''));
      }
      try { this.ws.send(JSON.stringify(obj)); } catch (e) {
        this.logDiag('WS TX error: ' + (e && e.message ? e.message : e));
      }
    } else {
      this.logDiag('WS TX skipped (socket not open): ' + obj.type);
    }
  };

  function pushOrQueueCandidate(link, candObj, logFn) {
    if (!link || !link.pc || !candObj) return;
    if (!link.remoteReady) {
      if (!link.pendingCands) link.pendingCands = [];
      link.pendingCands.push(candObj);
      return;
    }
    link.pc.addIceCandidate(new RTCIceCandidate(candObj)).catch(function (err) {
      if (logFn) logFn('addIceCandidate err: ' + (err && err.message ? err.message : err));
    });
  }

  function flushQueuedCandidates(link, logFn) {
    if (!link || !link.pc) return;
    link.remoteReady = true;
    var q = link.pendingCands || [];
    link.pendingCands = [];
    for (var i = 0; i < q.length; i++) {
      link.pc.addIceCandidate(new RTCIceCandidate(q[i])).catch(function (err) {
        if (logFn) logFn('flush addIceCandidate err: ' + (err && err.message ? err.message : err));
      });
    }
  }

  NetManager.prototype.setCustomIceServers = function (list) {
    this.customIceServers = Array.isArray(list) ? list : null;
    this._customIceFetchedAt = this.customIceServers ? Date.now() : 0;
  };

  NetManager.prototype.ensureCustomIceServers = function (timeoutMs) {
    var url = getQueryIceUrl();
    var fresh = this.customIceServers && this._customIceFetchedAt && ((Date.now() - this._customIceFetchedAt) < 45 * 60 * 1000);
    if (!url || fresh || typeof fetch !== 'function') {
      return Promise.resolve(fresh ? this.customIceServers : null);
    }
    var self = this;
    if (!this._iceFetchPromise) {
      this.logDiag('Fetching TURN credentials...');
      this._iceFetchPromise = fetch(url)
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          var list = Array.isArray(data) ? data : (data && Array.isArray(data.iceServers) ? data.iceServers : null);
          if (list && list.length > 0) {
            self.customIceServers = list;
            self._customIceFetchedAt = Date.now();
            self.logDiag('Loaded ' + list.length + ' TURN/ICE server(s)');
          }
          self._iceFetchPromise = null;
          return self.customIceServers;
        })
        .catch(function (err) {
          self.logDiag('TURN credential fetch err: ' + (err && err.message ? err.message : err));
          self._iceFetchPromise = null;
          return self.customIceServers || null;
        });
    }
    var waitMs = timeoutMs || 2500;
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () {
        if (!done) { done = true; resolve(self.customIceServers || null); }
      }, waitMs);
      self._iceFetchPromise.then(function (res) {
        if (!done) { done = true; clearTimeout(t); resolve(res); }
      });
    });
  };

  NetManager.prototype.hostOnlineRoom = function (hostCharId, cc, trackId) {
    this.initHostLobby('online', hostCharId, cc, trackId);
    this.syncSignalUrl();
    var code = makeRoomCode();
    this.roomCode = code;
    this.setStatus('CREATING ONLINE ROOM ' + code + '...', '');
    this.ensureCustomIceServers();

    var self = this;
    var peersById = {};
    var earlyCandsById = {};

    function releasePeerLink(link, reason) {
      if (!link || link._released) return;
      link._released = true;
      if (link._hsTimer) { clearTimeout(link._hsTimer); link._hsTimer = null; }
      if (peersById[link.peerId] === link) delete peersById[link.peerId];
      if (!link.connected) {
        if (self.peers[link.slot] === link) delete self.peers[link.slot];
        try { if (link.ctrl) link.ctrl.close(); } catch (e) {}
        try { if (link.sim) link.sim.close(); } catch (e) {}
        try { if (link.pc) link.pc.close(); } catch (e) {}
        self.logDiag('HOST-ONLINE freed pending slot P' + (link.slot + 1) + ' (' + (reason || 'failed') + ')');
      }
    }

    function handleIncomingOffer(src, sdp, connId, iceServers, sendFn) {
      var prev = peersById[src];
      if (prev) {
        var prevDead = !prev.pc ||
          prev.pc.connectionState === 'failed' || prev.pc.connectionState === 'closed' ||
          prev.pc.iceConnectionState === 'failed' || prev.pc.iceConnectionState === 'closed';
        if (!prevDead) {
          self.logDiag('HOST-ONLINE ignoring duplicate offer from ' + src.slice(0, 8));
          return;
        }
        releasePeerLink(prev, 'replaced');
      }
      var slot = self.findFreeSlot();
      if (slot < 0) {
        self.logDiag('HOST-ONLINE lobby full, rejecting ' + src.slice(0, 8));
        sendFn('ROOM_FULL', src, {});
        return;
      }
      var pc = new RTCPeerConnection({ iceServers: iceServers });
      self.attachPcDiag(pc, 'HOST-ONLINE');
      var link = {
        slot: slot, peerId: src, connId: connId, pc: pc,
        ctrl: null, sim: null, connected: false, pingMs: 0, lastPingSent: 0,
        remoteReady: false, pendingCands: [], _released: false, _hsTimer: null,
        onRelease: function () {
          if (link._hsTimer) { clearTimeout(link._hsTimer); link._hsTimer = null; }
          if (peersById[src] === link) delete peersById[src];
        }
      };
      peersById[src] = link;
      self.peers[slot] = link;

      // Reclaim slot automatically if ICE fails, closes, or hangs before data channels open
      pc.addEventListener('connectionstatechange', function () {
        if (!link.connected && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) {
          releasePeerLink(link, 'pc:' + pc.connectionState);
        }
      });
      pc.addEventListener('iceconnectionstatechange', function () {
        if (!link.connected && (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed')) {
          releasePeerLink(link, 'ice:' + pc.iceConnectionState);
        }
      });
      link._hsTimer = self.addOnlineTimer(function () {
        if (!link.connected && self.peers[slot] === link) {
          releasePeerLink(link, 'handshake-timeout');
        }
      }, 15000);

      self.diag.localCands = emptyCandStats();
      self.diag.remoteCands = analyzeSdpCandidates(sdp && sdp.sdp);
      if (earlyCandsById[src] && earlyCandsById[src].length > 0) {
        var early = earlyCandsById[src];
        delete earlyCandsById[src];
        for (var ei = 0; ei < early.length; ei++) {
          recordCandidateStat(self.diag.remoteCands, early[ei]);
          link.pendingCands.push(early[ei]);
        }
      }

      pc.onicecandidate = function (ev) {
        if (ev.candidate) {
          recordCandidateStat(self.diag.localCands, ev.candidate);
          sendFn('CANDIDATE', src, { candidate: ev.candidate, connectionId: connId });
        } else if (self.diag.localCands.total === 0) {
          self.diag.localCands = analyzeSdpCandidates(pc.localDescription && pc.localDescription.sdp);
        }
      };
      pc.ondatachannel = function (ev) {
        self.logDiag('HOST-ONLINE got datachannel: ' + ev.channel.label);
        if (ev.channel.label === 'ctrl') link.ctrl = ev.channel;
        else if (ev.channel.label === 'sim') link.sim = ev.channel;
        if (link.ctrl && link.sim) {
          if (link._hsTimer) { clearTimeout(link._hsTimer); link._hsTimer = null; }
          self.bindHostPeer(link);
        }
      };

      pc.setRemoteDescription(new RTCSessionDescription(sdp))
        .then(function () {
          flushQueuedCandidates(link, function (m) { self.logDiag(m); });
          return pc.createAnswer();
        })
        .then(function (ans) { return pc.setLocalDescription(ans); })
        .then(function () {
          sendFn('ANSWER', src, { sdp: pc.localDescription, connectionId: connId });
        })
        .catch(function (err) {
          self.logDiag('HOST-ONLINE offer/answer err: ' + (err && err.message ? err.message : err));
          releasePeerLink(link, 'sdp-err');
        });
    }

    if (isHttpSignalUrl(this.signalUrl)) {
      var announced = {};
      this.openNeonFlumeRoom(code, function () {
        self.setStatus('ROOM ' + code + ' READY! SHARE CODE WITH FRIENDS!', '');
        self.emitLobbyUpdate();
      }, function (roster) {
        for (var i = 0; i < roster.length; i++) {
          var pid = roster[i];
          if (pid && pid !== self.sseId && !announced[pid]) {
            announced[pid] = true;
            self.postNeonFlumeSignal(pid, { type: 'HOST_HERE' });
          }
        }
      }, function (sender, sig) {
        if (sig.type === 'FIND_HOST') {
          announced[sender] = true;
          self.postNeonFlumeSignal(sender, { type: 'HOST_HERE' });
        } else if (sig.type === 'OFFER' && sig.sdp) {
          var cid = sig.connectionId || ('dc_' + makeToken());
          var offerSdp = sig.sdp;
          var offerSender = sender;
          self.ensureCustomIceServers(2500).then(function (customIce) {
            if (self.role !== 'host') return;
            var ice = mergeIceServers(self.sseIceServers, customIce);
            handleIncomingOffer(offerSender, offerSdp, cid, ice, function (kind, dst, data) {
              if (kind === 'ANSWER') {
                self.postNeonFlumeSignal(dst, { type: 'ANSWER', sdp: data.sdp, connectionId: data.connectionId });
              } else if (kind === 'CANDIDATE') {
                self.postNeonFlumeSignal(dst, { type: 'CANDIDATE', candidate: data.candidate, connectionId: data.connectionId });
              } else if (kind === 'ROOM_FULL') {
                self.postNeonFlumeSignal(dst, { type: 'ROOM_FULL' });
              }
            });
          });
        } else if (sig.type === 'CANDIDATE' && sig.candidate) {
          var lk = peersById[sender];
          if (lk) {
            if (!self.diag.remoteCands) self.diag.remoteCands = emptyCandStats();
            recordCandidateStat(self.diag.remoteCands, sig.candidate);
            pushOrQueueCandidate(lk, sig.candidate, function (m) { self.logDiag(m); });
          } else {
            if (!earlyCandsById[sender]) earlyCandsById[sender] = [];
            if (earlyCandsById[sender].length < 32) earlyCandsById[sender].push(sig.candidate);
          }
        }
      });
      return;
    }

    // WebSocket fallback (?signal=ws://... or wss://...)
    var hostPeerId = 'mc2room-' + code.toLowerCase();
    this.openSignalSocket(hostPeerId, function () {
      self.setStatus('ROOM ' + code + ' READY! SHARE CODE WITH FRIENDS!', '');
      self.emitLobbyUpdate();
    }, function (msg) {
      var src = msg.src;
      if (!src) return;
      if (msg.type === 'OFFER' && msg.payload && msg.payload.sdp) {
        var connId = (msg.payload && msg.payload.connectionId) || ('dc_' + makeToken());
        var wsIce = mergeIceServers(null, self.customIceServers);
        handleIncomingOffer(src, msg.payload.sdp, connId, wsIce, function (kind, dst, data) {
          if (kind === 'ANSWER') {
            self.wsSend({ type: 'ANSWER', dst: dst, payload: { sdp: data.sdp, type: 'data', connectionId: data.connectionId } });
          } else if (kind === 'CANDIDATE') {
            self.wsSend({ type: 'CANDIDATE', dst: dst, payload: { candidate: data.candidate, type: 'data', connectionId: data.connectionId } });
          }
        });
      } else if (msg.type === 'CANDIDATE' && msg.payload && msg.payload.candidate) {
        var lk = peersById[src];
        if (lk) {
          if (!self.diag.remoteCands) self.diag.remoteCands = emptyCandStats();
          recordCandidateStat(self.diag.remoteCands, msg.payload.candidate);
          pushOrQueueCandidate(lk, msg.payload.candidate, function (m) { self.logDiag(m); });
        } else {
          if (!earlyCandsById[src]) earlyCandsById[src] = [];
          if (earlyCandsById[src].length < 32) earlyCandsById[src].push(msg.payload.candidate);
        }
      }
    });
  };

  NetManager.prototype.joinOnlineRoom = function (roomCodeInput) {
    var cleanCode = String(roomCodeInput || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4) {
      this.setStatus('ENTER A 5-LETTER ROOM CODE', 'INVALID ROOM CODE');
      return;
    }
    this.disconnect(true);
    this.syncSignalUrl();
    this.role = 'client';
    this.transport = 'online';
    this.roomCode = cleanCode;
    this.setStatus('JOINING ROOM ' + cleanCode + '...', '');
    this.ensureCustomIceServers();

    var self = this;
    this.resetDiag();

    if (isHttpSignalUrl(this.signalUrl)) {
      var connId = 'dc_' + makeToken();
      var probed = {};
      var offerStarted = false;
      var hostPeerId = '';
      var link = null;
      var findHostTimer = null;
      var answerTimer = null;

      function startOfferToHost(targetHostId) {
        if (offerStarted || self.role !== 'client') return;
        offerStarted = true;
        hostPeerId = targetHostId;
        self.onlineHostPeerId = targetHostId;
        if (findHostTimer) { clearTimeout(findHostTimer); findHostTimer = null; }
        self.setStatus('HANDSHAKING WITH HOST ' + cleanCode + '...', '');

        self.ensureCustomIceServers(2500).then(function (customIce) {
          if (self.role !== 'client') return;
          self.diag.localCands = emptyCandStats();
          self.diag.remoteCands = emptyCandStats();
          var pc = new RTCPeerConnection({ iceServers: mergeIceServers(self.sseIceServers, customIce) });
          self.attachPcDiag(pc, 'GUEST-ONLINE');
          var ctrl = pc.createDataChannel('ctrl', { ordered: true });
          var sim = pc.createDataChannel('sim', { ordered: false, maxRetransmits: 0 });
          link = {
            slot: 1, peerId: hostPeerId, connId: connId, pc: pc,
            ctrl: ctrl, sim: sim, connected: false, pingMs: 0, lastPingSent: 0,
            remoteReady: false, pendingCands: []
          };
          self.clientLink = link;
          self.bindClientChannel(link, ctrl);
          self.bindClientChannel(link, sim);

          pc.onicecandidate = function (ev) {
            if (ev.candidate) {
              recordCandidateStat(self.diag.localCands, ev.candidate);
              self.postNeonFlumeSignal(hostPeerId, {
                type: 'CANDIDATE', candidate: ev.candidate, connectionId: connId
              });
            } else if (self.diag.localCands.total === 0) {
              self.diag.localCands = analyzeSdpCandidates(pc.localDescription && pc.localDescription.sdp);
            }
          };

          pc.createOffer()
            .then(function (offer) { return pc.setLocalDescription(offer); })
            .then(function () {
              self.postNeonFlumeSignal(hostPeerId, {
                type: 'OFFER', sdp: pc.localDescription, connectionId: connId
              });
              answerTimer = self.addOnlineTimer(function () {
                if (self.role === 'client' && link && !link.remoteReady) {
                  self.logDiag('No ANSWER received from host after 7s');
                  self.setStatus('NO ANSWER FROM ROOM ' + cleanCode, 'HOST BUSY OR LOBBY FULL');
                }
              }, 7000);
            })
            .catch(function (err) {
              self.logDiag('GUEST-ONLINE createOffer err: ' + (err && err.message ? err.message : err));
              self.setStatus('JOIN FAILED', err.message || 'OFFER ERROR');
            });
        });
      }

      this.openNeonFlumeRoom(cleanCode, function () {
        self.setStatus('FINDING HOST FOR ROOM ' + cleanCode + '...', '');
        findHostTimer = self.addOnlineTimer(function () {
          if (self.role === 'client' && !offerStarted) {
            self.logDiag('No host responded in room ' + cleanCode + ' after 7s');
            self.setStatus('ROOM ' + cleanCode + ' NOT FOUND', 'CHECK ROOM CODE OR HOST NOT READY');
          }
        }, 7000);
      }, function (roster) {
        if (offerStarted) return;
        for (var i = 0; i < roster.length; i++) {
          var pid = roster[i];
          if (pid && pid !== self.sseId && !probed[pid]) {
            probed[pid] = true;
            self.postNeonFlumeSignal(pid, { type: 'FIND_HOST' });
          }
        }
      }, function (sender, sig) {
        if (sig.type === 'HOST_HERE' && !offerStarted) {
          startOfferToHost(sender);
        } else if (sig.type === 'ROOM_FULL' && sender === hostPeerId) {
          if (answerTimer) { clearTimeout(answerTimer); answerTimer = null; }
          self.setStatus('ROOM ' + cleanCode + ' IS FULL', 'MAX 4 HUMAN PLAYERS');
        } else if (sig.type === 'ANSWER' && sig.sdp && link && sender === hostPeerId) {
          if (answerTimer) { clearTimeout(answerTimer); answerTimer = null; }
          var ansCands = analyzeSdpCandidates(sig.sdp.sdp);
          if (ansCands.total > 0) self.diag.remoteCands = ansCands;
          link.pc.setRemoteDescription(new RTCSessionDescription(sig.sdp))
            .then(function () {
              flushQueuedCandidates(link, function (m) { self.logDiag(m); });
            })
            .catch(function (err) {
              self.logDiag('GUEST-ONLINE setRemoteDescription err: ' + (err && err.message ? err.message : err));
            });
        } else if (sig.type === 'CANDIDATE' && sig.candidate && link && sender === hostPeerId) {
          if (!self.diag.remoteCands) self.diag.remoteCands = emptyCandStats();
          recordCandidateStat(self.diag.remoteCands, sig.candidate);
          pushOrQueueCandidate(link, sig.candidate, function (m) { self.logDiag(m); });
        }
      });
      return;
    }

    // WebSocket fallback (?signal=ws://... or wss://...)
    var wsHostPeerId = 'mc2room-' + cleanCode.toLowerCase();
    var myPeerId = 'mc2guest-' + makeToken();
    var wsConnId = 'dc_' + makeToken();
    this.onlineHostPeerId = wsHostPeerId;

    this.diag.localCands = emptyCandStats();
    this.diag.remoteCands = emptyCandStats();
    var wsPc = new RTCPeerConnection({ iceServers: mergeIceServers(null, this.customIceServers) });
    this.attachPcDiag(wsPc, 'GUEST-ONLINE');
    var wsCtrl = wsPc.createDataChannel('ctrl', { ordered: true });
    var wsSim = wsPc.createDataChannel('sim', { ordered: false, maxRetransmits: 0 });
    var wsLink = {
      slot: 1, peerId: wsHostPeerId, connId: wsConnId, pc: wsPc,
      ctrl: wsCtrl, sim: wsSim, connected: false, pingMs: 0, lastPingSent: 0,
      remoteReady: false, pendingCands: []
    };
    this.clientLink = wsLink;
    this.bindClientChannel(wsLink, wsCtrl);
    this.bindClientChannel(wsLink, wsSim);

    wsPc.onicecandidate = function (ev) {
      if (ev.candidate) {
        recordCandidateStat(self.diag.localCands, ev.candidate);
        self.wsSend({
          type: 'CANDIDATE', dst: wsHostPeerId,
          payload: { candidate: ev.candidate, type: 'data', connectionId: wsConnId }
        });
      } else if (self.diag.localCands.total === 0) {
        self.diag.localCands = analyzeSdpCandidates(wsPc.localDescription && wsPc.localDescription.sdp);
      }
    };

    var offerTimeout = null;
    this.openSignalSocket(myPeerId, function () {
      self.setStatus('HANDSHAKING WITH HOST ' + cleanCode + '...', '');
      wsPc.createOffer()
        .then(function (offer) { return wsPc.setLocalDescription(offer); })
        .then(function () {
          self.wsSend({
            type: 'OFFER', dst: wsHostPeerId,
            payload: { sdp: wsPc.localDescription, type: 'data', connectionId: wsConnId, label: 'mc2', reliable: true, serialization: 'json' }
          });
          offerTimeout = self.addOnlineTimer(function () {
            if (self.role === 'client' && !wsLink.remoteReady) {
              self.logDiag('No ANSWER received after 6s (host missing or relay dropped OFFER)');
              self.setStatus('NO ANSWER FROM ROOM ' + cleanCode, 'CHECK CODE OR ?signal= RELAY');
            }
          }, 6000);
        })
        .catch(function (err) {
          self.logDiag('GUEST-ONLINE createOffer err: ' + (err && err.message ? err.message : err));
          self.setStatus('JOIN FAILED', err.message || 'OFFER ERROR');
        });
    }, function (msg) {
      if (msg.type === 'ANSWER' && msg.payload && msg.payload.sdp) {
        if (offerTimeout) { clearTimeout(offerTimeout); offerTimeout = null; }
        var wsAnsCands = analyzeSdpCandidates(msg.payload.sdp.sdp);
        if (wsAnsCands.total > 0) self.diag.remoteCands = wsAnsCands;
        wsPc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp))
          .then(function () {
            flushQueuedCandidates(wsLink, function (m) { self.logDiag(m); });
          })
          .catch(function (err) {
            self.logDiag('GUEST-ONLINE setRemoteDescription err: ' + (err && err.message ? err.message : err));
          });
      } else if (msg.type === 'CANDIDATE' && msg.payload && msg.payload.candidate) {
        if (!self.diag.remoteCands) self.diag.remoteCands = emptyCandStats();
        recordCandidateStat(self.diag.remoteCands, msg.payload.candidate);
        pushOrQueueCandidate(wsLink, msg.payload.candidate, function (m) { self.logDiag(m); });
      } else if (msg.type === 'LEAVE' || msg.type === 'EXPIRE') {
        self.setStatus('ROOM ' + cleanCode + ' NOT FOUND', 'CHECK ROOM CODE');
      }
    });
  };

  window.MaxiCart.Net = new NetManager();
  try {
    window.addEventListener('beforeunload', function () {
      if (window.MaxiCart.Net) window.MaxiCart.Net.closeSseSession();
    });
  } catch (e) {}
})();

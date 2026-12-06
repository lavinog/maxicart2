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
    { urls: 'stun:stun1.l.google.com:19302' }
  ];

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

  function analyzeSdpCandidates(sdp) {
    var out = { ip: 0, mdns: 0, srflx: 0, relay: 0, total: 0, samples: [] };
    if (!sdp) return out;
    var lines = String(sdp).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (ln.indexOf('a=candidate:') !== 0) continue;
      out.total++;
      var parts = ln.split(' ');
      var addr = parts[4] || '';
      var typIdx = parts.indexOf('typ');
      var typ = (typIdx !== -1 && parts[typIdx + 1]) ? parts[typIdx + 1] : 'host';
      if (typ === 'srflx') out.srflx++;
      else if (typ === 'relay') out.relay++;
      else if (addr.indexOf('.local') !== -1) out.mdns++;
      else out.ip++;
      if (out.samples.length < 4) out.samples.push(typ + ':' + addr);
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
    return 'wss://0.peerjs.com/peerjs';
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

    // Online signaling WebSocket
    this.ws = null;
    this.wsPeerId = '';
    this.wsToken = '';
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
      players: []
    };

    // Latest remote inputs on Host (slot -> inputObj) & latest snapshot on Client
    this.remoteInputs = {};
    this.latestSnapshot = null;
    this.snapshotSeq = 0;
    this.pingTimer = null;

    // Callbacks hooked by main.js
    this.callbacks = {
      onStatus: null,
      onLobbyUpdate: null,
      onRaceStart: null,
      onRaceResults: null,
      onReturnLobby: null,
      onSnapshot: null,
      onDisconnect: null
    };
  }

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
          self.diag.hint = 'REMOTE CODE HAD 0 CANDIDATES - RETRY INVITE';
        } else if (lc && rc && lc.ip === 0 && lc.srflx === 0 && rc.ip === 0 && rc.srflx === 0) {
          self.diag.hint = 'MDNS-ONLY BLOCKED BY FIREWALL/WIFI - ALLOW CHROME OR USE ONLINE';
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

  NetManager.prototype.disconnect = function (silent) {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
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
    if (patch.charId !== undefined && this.lobby.players[0]) {
      this.lobby.players[0].charId = patch.charId;
    }
    this.emitLobbyUpdate();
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
    this.sendClientCtrl({ type: 'ready', ready: nextReady });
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

  NetManager.prototype.sendInput = function (inp) {
    if (this.role !== 'client' || !this.clientLink || !this.clientLink.sim) return;
    if (this.clientLink.sim.readyState !== 'open') return;
    var steerQ = (typeof inp.steer === 'number') ? Math.round(inp.steer * 100) : ((inp.right ? 100 : 0) - (inp.left ? 100 : 0));
    var bits = (inp.gas ? 1 : 0) | (inp.brake ? 2 : 0) | (inp.left ? 4 : 0) | (inp.right ? 8 : 0) |
      (inp.drift ? 16 : 0) | (inp.item ? 32 : 0) | (inp.horn ? 64 : 0) | (inp.rear ? 128 : 0);
    try {
      this.clientLink.sim.send(JSON.stringify([bits, steerQ]));
    } catch (e) {}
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

  NetManager.prototype.broadcastRaceResults = function (results) {
    if (this.role !== 'host') return;
    this.broadcastCtrl({ type: 'race_results', results: results });
  };

  NetManager.prototype.broadcastReturnLobby = function () {
    if (this.role !== 'host') return;
    this.broadcastCtrl({ type: 'return_lobby' });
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
            ready: true,
            pingMs: 0,
            connected: true
          });
          self.lobby.players.sort(function (a, b) { return a.slot - b.slot; });
        } else {
          existing.connected = true;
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
      if (!self.peers[link.slot]) return;
      delete self.peers[link.slot];
      delete self.remoteInputs[link.slot];
      self.lobby.players = self.lobby.players.filter(function (p) { return p.slot !== link.slot; });
      self.setStatus('P' + (link.slot + 1) + ' DISCONNECTED', '');
      self.emitLobbyUpdate();
    }

    link.pc.onconnectionstatechange = function () {
      var st = link.pc.connectionState;
      if (st === 'failed' || st === 'disconnected' || st === 'closed') onDrop();
    };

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
          self.remoteInputs[link.slot] = {
            gas: !!(bits & 1),
            brake: !!(bits & 2),
            left: !!(bits & 4),
            right: !!(bits & 8),
            drift: !!(bits & 16),
            item: !!(bits & 32),
            horn: !!(bits & 64),
            rear: !!(bits & 128),
            steer: steerQ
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
          } else if (msg.type === 'race_results') {
            if (self.callbacks.onRaceResults) self.callbacks.onRaceResults(msg.results);
          } else if (msg.type === 'return_lobby') {
            if (self.callbacks.onReturnLobby) self.callbacks.onReturnLobby();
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
  // MODE B: ONLINE MULTIPLAYER (5-Char Room Codes via WebSocket Signal Relay)
  // Compatible with PeerJS Cloud (wss://0.peerjs.com/peerjs) & custom signal-server.js!
  // =========================================================================
  NetManager.prototype.openSignalSocket = function (peerId, onReady, onSignalMsg) {
    var self = this;
    this.wsPeerId = peerId;
    this.wsToken = makeToken();
    var base = this.signalUrl || getDefaultSignalUrl();
    var sep = base.indexOf('?') === -1 ? '?' : '&';
    var url = base + sep + 'key=peerjs&id=' + encodeURIComponent(peerId) + '&token=' + encodeURIComponent(this.wsToken);

    var ws;
    try {
      ws = new WebSocket(url);
    } catch (e) {
      this.setStatus('SIGNAL RELAY UNAVAILABLE', 'USE LOCAL NET OR ?signal= URL');
      return;
    }
    this.ws = ws;
    var opened = false;
    var openTimer = setTimeout(function () {
      if (!opened && self.ws === ws) {
        try { ws.close(); } catch (e) {}
        self.setStatus('RELAY TIMEOUT - OFFLINE?', 'TRY LOCAL NET OR CUSTOM ?signal=');
      }
    }, 6000);

    ws.onmessage = function (ev) {
      try {
        var msg = JSON.parse(ev.data);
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
      } catch (e) {}
    };

    ws.onerror = function () {
      clearTimeout(openTimer);
      self.setStatus('SIGNAL RELAY UNREACHABLE', 'CHECK INTERNET OR USE LOCAL NET');
    };

    ws.onclose = function () {
      clearTimeout(openTimer);
      if (self.ws === ws) self.ws = null;
    };
  };

  NetManager.prototype.wsSend = function (obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try { this.ws.send(JSON.stringify(obj)); } catch (e) {}
    }
  };

  NetManager.prototype.hostOnlineRoom = function (hostCharId, cc, trackId) {
    this.initHostLobby('online', hostCharId, cc, trackId);
    var code = makeRoomCode();
    this.roomCode = code;
    var hostPeerId = 'mc2room-' + code.toLowerCase();
    this.setStatus('CREATING ONLINE ROOM ' + code + '...', '');

    var self = this;
    var peersById = {};

    this.openSignalSocket(hostPeerId, function () {
      self.setStatus('ROOM ' + code + ' READY! SHARE CODE WITH FRIENDS!', '');
      self.emitLobbyUpdate();
    }, function (msg) {
      var src = msg.src;
      if (!src) return;
      if (msg.type === 'OFFER' && msg.payload && msg.payload.sdp) {
        var slot = self.findFreeSlot();
        if (slot < 0) return;
        var pc = new RTCPeerConnection({ iceServers: DEFAULT_STUN });
        self.attachPcDiag(pc, 'HOST-ONLINE');
        var link = { slot: slot, peerId: src, pc: pc, ctrl: null, sim: null, connected: false, pingMs: 0, lastPingSent: 0 };
        peersById[src] = link;
        self.peers[slot] = link;

        pc.onicecandidate = function (ev) {
          if (ev.candidate) {
            self.wsSend({ type: 'CANDIDATE', dst: src, payload: { candidate: ev.candidate } });
          }
        };
        pc.ondatachannel = function (ev) {
          if (ev.channel.label === 'ctrl') link.ctrl = ev.channel;
          else if (ev.channel.label === 'sim') link.sim = ev.channel;
          if (link.ctrl && link.sim) self.bindHostPeer(link);
        };

        pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp))
          .then(function () { return pc.createAnswer(); })
          .then(function (ans) { return pc.setLocalDescription(ans); })
          .then(function () {
            self.wsSend({ type: 'ANSWER', dst: src, payload: { sdp: pc.localDescription } });
          })
          .catch(function () {});
      } else if (msg.type === 'CANDIDATE' && msg.payload && msg.payload.candidate) {
        var lk = peersById[src];
        if (lk && lk.pc) {
          lk.pc.addIceCandidate(new RTCIceCandidate(msg.payload.candidate)).catch(function () {});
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
    this.role = 'client';
    this.transport = 'online';
    this.roomCode = cleanCode;
    var hostPeerId = 'mc2room-' + cleanCode.toLowerCase();
    var myPeerId = 'mc2guest-' + makeToken();
    this.onlineHostPeerId = hostPeerId;
    this.setStatus('JOINING ROOM ' + cleanCode + '...', '');

    var self = this;
    this.resetDiag();
    var pc = new RTCPeerConnection({ iceServers: DEFAULT_STUN });
    this.attachPcDiag(pc, 'GUEST-ONLINE');
    var ctrl = pc.createDataChannel('ctrl', { ordered: true });
    var sim = pc.createDataChannel('sim', { ordered: false, maxRetransmits: 0 });
    var link = { slot: 1, peerId: hostPeerId, pc: pc, ctrl: ctrl, sim: sim, connected: false, pingMs: 0, lastPingSent: 0 };
    this.clientLink = link;
    this.bindClientChannel(link, ctrl);
    this.bindClientChannel(link, sim);

    pc.onicecandidate = function (ev) {
      if (ev.candidate) {
        self.wsSend({ type: 'CANDIDATE', dst: hostPeerId, payload: { candidate: ev.candidate } });
      }
    };

    this.openSignalSocket(myPeerId, function () {
      self.setStatus('HANDSHAKING WITH HOST ' + cleanCode + '...', '');
      pc.createOffer()
        .then(function (offer) { return pc.setLocalDescription(offer); })
        .then(function () {
          self.wsSend({ type: 'OFFER', dst: hostPeerId, payload: { sdp: pc.localDescription } });
        })
        .catch(function (err) {
          self.setStatus('JOIN FAILED', err.message || 'OFFER ERROR');
        });
    }, function (msg) {
      if (msg.type === 'ANSWER' && msg.payload && msg.payload.sdp) {
        pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp)).catch(function () {});
      } else if (msg.type === 'CANDIDATE' && msg.payload && msg.payload.candidate) {
        pc.addIceCandidate(new RTCIceCandidate(msg.payload.candidate)).catch(function () {});
      } else if (msg.type === 'LEAVE' || msg.type === 'EXPIRE') {
        self.setStatus('ROOM ' + cleanCode + ' NOT FOUND', 'CHECK ROOM CODE');
      }
    });
  };

  window.MaxiCart.Net = new NetManager();
})();

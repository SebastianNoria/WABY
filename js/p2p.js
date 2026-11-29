/* ============================================================================
   WAVY V3.00NM · Real-Time Co-Breathing & Circle Sync Bridge
   - Dual Transport: Instant local BroadcastChannel + Cross-Device PeerJS WebRTC
   - Supports: Live Dual-Finger Inhalation Sync, Sun Shield, Clear Sky & Vigil
   ============================================================================ */

export class WavyP2PBridge {
  constructor(onEvent) {
    this.onEvent = onEvent;
    this.bc = null;
    this.peer = null;
    this.conns = new Map();
    this.myHandle = '';
    this._initBroadcast();
  }

  _initBroadcast() {
    if (typeof BroadcastChannel !== 'undefined') {
      this.bc = new BroadcastChannel('wavy_v3_sync');
      this.bc.onmessage = (ev) => {
        if (ev && ev.data && ev.data.sender !== this.clientId && this.onEvent) {
          this.onEvent(ev.data);
        }
      };
    }
    this.clientId = 'c_' + Math.random().toString(36).slice(2, 9);
  }

  initPeer(handle) {
    const clean = (handle || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!clean || clean === this.myHandle || typeof window.Peer === 'undefined') return;
    this.myHandle = clean;
    try {
      if (this.peer) this.peer.destroy();
      this.peer = new window.Peer(`wavy-v3-${clean}`);
      this.peer.on('connection', (conn) => this._wireConn(conn));
    } catch {}
  }

  connectToAlly(allyHandle) {
    const clean = (allyHandle || '').trim().toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_-]/g, '');
    if (!clean || !this.peer) return false;
    try {
      const conn = this.peer.connect(`wavy-v3-${clean}`);
      this._wireConn(conn);
      return true;
    } catch {
      return false;
    }
  }

  _wireConn(conn) {
    if (!conn) return;
    conn.on('open', () => {
      this.conns.set(conn.peer, conn);
    });
    conn.on('data', (msg) => {
      if (msg && this.onEvent) this.onEvent(msg);
    });
    conn.on('close', () => this.conns.delete(conn.peer));
  }

  send(type, payload = {}) {
    const packet = { type, sender: this.clientId, fromHandle: this.myHandle, ts: Date.now(), ...payload };
    if (this.bc) {
      try { this.bc.postMessage(packet); } catch {}
    }
    this.conns.forEach((conn) => {
      try { if (conn.open) conn.send(packet); } catch {}
    });
  }
}

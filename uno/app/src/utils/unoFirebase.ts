/* Firebase RTDB transport cho UNO trên Firebase Hosting tĩnh.
   Browser tạo phòng là trọng tài; các client khác gửi intent và nhận view riêng. */
import type { ClientMessage, ServerMessage } from '../shared/unoTypes.ts';
import {
  handleBrowserMessage,
  disconnectBrowserClient,
  handleGuestDisconnect,
  setUnoEmitFn,
  setUnoPublishFn,
  hasUnoRoom,
  isClientInRoom,
} from './unoServerCore.ts';
import type { UnoRoomView } from './unoServerCore.ts';
export type { UnoRoomView } from './unoServerCore.ts';

const CFG = {
  apiKey: 'AIzaSyBL7SP3B4QL6kN4mdKJ_yMtXOXyKagrZ2I',
  authDomain: 'sequence-23c7f.firebaseapp.com',
  databaseURL: 'https://sequence-23c7f-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'sequence-23c7f',
  appId: '1:535984225423:web:53fd014176d3c3b59104fa',
};
const ROOT = 'lotr-fotr-rooms/uno-rooms';
const ROOM_TTL_MS = 30 * 60 * 1000;
const HOST_GRACE_MS = 20_000;

let db: any = null;
let initPromise: Promise<boolean> | null = null;
let identityPromise: Promise<string> | null = null;
let myClientId = '';
let myRoomCode = '';
let myPlayerId = '';
let hasJoinedRoom = false;
let myPlayerToken = '';
let hostAuthority = false;
let hostListening = false;
let onMessage: (msg: ServerMessage) => void = () => {};
let onGuardError: (message: string) => void = () => {};
export function setUnoGuardError(fn: (message: string) => void) { onGuardError = fn; }
const queued: ClientMessage[] = [];

let hostPresenceRef: any = null;
let hostPresenceCode: string | null = null;
let hostWatchRef: any = null;
let hostGoneTimer: ReturnType<typeof setTimeout> | null = null;
let ownConnWatchStarted = false;
let sweepStarted = false;
let guestPresenceRef: any = null;
const guestWatchKeys = new Set<string>();

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('load failed'));
    document.head.appendChild(s);
  });
}

function initialize(): Promise<boolean> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const w = window as any;
      for (const f of ['firebase-app-compat.js', 'firebase-database-compat.js', 'firebase-auth-compat.js']) {
        await loadScript(`https://www.gstatic.com/firebasejs/10.12.2/${f}`);
      }
      if (!w.firebase.apps || !w.firebase.apps.length) w.firebase.initializeApp(CFG);
      db = w.firebase.database();
      const auth = w.firebase.auth();
      await auth.signInAnonymously();
      myClientId = auth.currentUser.uid;

      setUnoEmitFn((clientId, msg) => {
        db.ref(`${ROOT}/views/${clientId}`).set({ ...msg, updatedAt: Date.now() });
      });
      setUnoPublishFn((info, code) => {
        if (!hostAuthority) return; // chỉ host đăng danh sách phòng của mình
        if (info === null) {
          if (code) void db.ref(`${ROOT}/lobby/${code}`).remove().catch(() => {});
          return;
        }
        if (Array.isArray(info)) {
          const updates: Record<string, UnoRoomView> = {};
          for (const r of info) updates[`${ROOT}/lobby/${r.code}`] = r;
          void db.ref().update(updates).catch(() => {});
          return;
        }
        void db.ref(`${ROOT}/lobby/${info.code}`).set(info).catch(() => {});
      });

      auth.onAuthStateChanged((user: any) => {
        if (!user) {
          void auth.signInAnonymously().then((r: any) => { myClientId = r.user.uid; }).catch(() => {});
        } else {
          myClientId = user.uid;
        }
      });
      return true;
    } catch {
      return false;
    }
  })();
  return initPromise;
}

export function getUnoIdentity(): Promise<string> {
  if (!identityPromise) identityPromise = initialize().then(() => myClientId);
  return identityPromise;
}

function cancelHostGoneTimer() {
  if (hostGoneTimer) {
    clearTimeout(hostGoneTimer);
    hostGoneTimer = null;
  }
}

function claimHostPresence(code: string) {
  if (!db || !code) return;
  if (hostPresenceCode === code && hostPresenceRef) return;
  if (hostPresenceRef) {
    try { hostPresenceRef.onDisconnect().cancel(); } catch { /* ignore */ }
  }
  hostPresenceCode = code;
  hostPresenceRef = db.ref(`${ROOT}/state/${code}/hostOnline`);
  hostPresenceRef.onDisconnect().set(false);
  hostPresenceRef.set(true);
}

function stopHostWatch() {
  if (hostWatchRef) {
    hostWatchRef.off();
    hostWatchRef = null;
  }
  cancelHostGoneTimer();
  hostPresenceCode = null;
}

function watchHostPresence(code: string) {
  if (!db || !code || hostWatchRef) return;
  hostWatchRef = db.ref(`${ROOT}/state/${code}/hostOnline`);
  hostWatchRef.on('value', (snap: any) => {
    if (snap.val() === true) {
      cancelHostGoneTimer();
      return;
    }
    if (snap.val() !== false || hostGoneTimer) return;
    hostGoneTimer = setTimeout(() => {
      hostGoneTimer = null;
      try {
        onMessage({ type: 'ROOM_LEFT', reason: 'Chủ phòng đã rời — phòng tự đóng.' });
      } catch { /* ignore */ }
      void db.ref(`${ROOT}/state/${code}`).remove().catch(() => {});
      stopHostWatch();
      myRoomCode = '';
    }, HOST_GRACE_MS);
  });
}

function watchOwnConnection() {
  if (ownConnWatchStarted || !db) return;
  ownConnWatchStarted = true;
  db.ref('.info/connected').on('value', (snap: any) => {
    if (snap.val() === true && hostAuthority && myRoomCode) {
      void db.ref(`${ROOT}/state/${myRoomCode}/hostOnline`).set(true);
    }
  });
}

function startGuestPresence(code: string, playerId: string) {
  if (!db || !code || !playerId) return;
  const ref = db.ref(`${ROOT}/state/${code}/guests/${playerId}`);
  guestPresenceRef = ref;
  ref.set(true);
  ref.onDisconnect().set(false);
}

function stopGuestPresence() {
  if (guestPresenceRef) {
    try { guestPresenceRef.onDisconnect().cancel(); } catch { /* ignore */ }
    try { void guestPresenceRef.set(false).catch(() => {}); } catch { /* ignore */ }
    guestPresenceRef = null;
  }
}

function watchGuestPresence(code: string, playerId: string) {
  if (!db || !hostAuthority) return;
  const key = `${code}/${playerId}`;
  if (guestWatchKeys.has(key)) return;
  const ref = db.ref(`${ROOT}/state/${code}/guests/${playerId}`);
  guestWatchKeys.add(key);
  ref.on('value', (snap: any) => {
    if (snap.val() !== false) return;
    guestWatchKeys.delete(key);
    try { handleGuestDisconnect(code, playerId); } catch { /* keep room alive */ }
    ref.off();
  });
}

function startHostListening() {
  if (hostListening || !db) return;
  hostListening = true;
  db.ref(`${ROOT}/intents`).on('child_added', (snap: any) => {
    const data = snap.val();
    if (!data) return;
    let msg: ClientMessage | null = null;
    try { msg = JSON.parse(data.raw) as ClientMessage; } catch { /* malformed */ }
    if (data.clientId === myClientId) {
      if (msg?.type === 'JOIN_ROOM' && isClientInRoom(msg.roomCode, myClientId)) {
        void db.ref(`${ROOT}/views/${myClientId}`).set({
          type: 'ERROR',
          message: 'Bạn đã có ghế trong phòng này (cùng phiên đăng nhập). Hãy dùng tab/điện thoại khác.',
          updatedAt: Date.now(),
        }).catch(() => {});
      }
      return;
    }
    let code = '';
    try {
      code = String((msg as any)?.roomCode || '').toUpperCase();
    } catch { /* malformed */ }
    if (code && !hasUnoRoom(code)) return;
    try {
      handleBrowserMessage(data.clientId, data.raw);
    } catch { /* keep room alive */ }
    snap.ref.remove();
  });
}

async function sweepStaleRooms(): Promise<void> {
  if (!db) return;
  const cutoff = Date.now() - ROOM_TTL_MS;
  try {
    const mine = await db.ref(`${ROOT}/views/${myClientId}`).once('value');
    const intents = await db.ref(`${ROOT}/intents`).once('value');
    const jobs: Promise<any>[] = [];
    const v = mine.val();
    if (v && (v.updatedAt || 0) < cutoff) jobs.push(mine.ref.remove());
    intents.forEach((snap: any) => {
      const d = snap.val();
      if (d && (d.ts || 0) < cutoff) jobs.push(snap.ref.remove());
    });
    await Promise.all(jobs);
  } catch { /* ignore */ }
}

export async function connectUnoFirebase(
  handler: (msg: ServerMessage) => void
): Promise<boolean> {
  onMessage = handler;
  const ok = await initialize();
  if (!ok) return false;
  void sweepStaleRooms();
  if (!sweepStarted) {
    sweepStarted = true;
    setInterval(() => void sweepStaleRooms(), 10 * 60 * 1000);
  }
  watchOwnConnection();
  db.ref(`${ROOT}/views/${myClientId}`).on('value', (snap: any) => {
    const msg = snap.val();
    if (!msg || typeof msg.type !== 'string') return;
    if (msg.type === 'ROOM_JOINED') {
      myPlayerId = String(msg.playerId || '');
      myPlayerToken = String(msg.playerToken || '');
      hasJoinedRoom = true;
    } else if (msg.type === 'ROOM_LEFT' || msg.type === 'ERROR') {
      hasJoinedRoom = false;
    }
    const code = String(msg.state?.roomCode || msg.roomCode || '').toUpperCase();
    if (code && code !== myRoomCode) {
      myRoomCode = code;
      if (hostAuthority) {
        claimHostPresence(code);
        const players = (msg.state?.players ?? []) as any[];
        const hostId = players.find((p) => p && p.isHost && !p.isAI)?.id;
        for (const p of players) {
          if (!p || p.isAI || p.id === hostId) continue;
          watchGuestPresence(code, String(p.id));
        }
      } else {
        watchHostPresence(code);
        if (myPlayerId) startGuestPresence(code, myPlayerId);
      }
    }
    onMessage(msg);
  });
  if (hostAuthority) startHostListening();
  queued.splice(0).forEach((m) => sendUnoMessage(m));
  return true;
}

export function sendUnoMessage(msg: ClientMessage) {
  if (msg.type === 'CREATE_ROOM') {
    hostAuthority = true;
    startHostListening();
  }
  if (msg.type === 'LEAVE_ROOM') {
    if (!hasJoinedRoom) {
      // Cùng phiên/uid với host → chưa thực sự vào phòng, không gửi intent để tránh xoá host.
      stopHostWatch();
      myRoomCode = '';
      myPlayerId = '';
      myPlayerToken = '';
      hasJoinedRoom = false;
      return;
    }
    const leavingCode = myRoomCode;
    if (hostAuthority && leavingCode && db) {
      void db.ref(`${ROOT}/state/${leavingCode}/hostOnline`).set(false).catch(() => {});
      void db.ref(`${ROOT}/lobby/${leavingCode}`).remove().catch(() => {});
    }
    msg = {
      ...msg,
      roomCode: leavingCode || (msg as { roomCode?: string }).roomCode,
      playerId: myPlayerId || (msg as { playerId?: string }).playerId,
      playerToken: myPlayerToken || (msg as { playerToken?: string }).playerToken,
    };
    stopHostWatch();
    stopGuestPresence();
    myRoomCode = '';
    myPlayerId = '';
    myPlayerToken = '';
    hasJoinedRoom = false;
  }
  if (msg.type === 'JOIN_ROOM') {
    if (hasJoinedRoom) {
      onGuardError(
        'Bạn đã có ghế trong phòng này (cùng phiên đăng nhập). Hãy dùng tab/điện thoại khác.'
      );
      return;
    }
  }
  if (!db || !initPromise) {
    queued.push(msg);
    return;
  }
  const raw = JSON.stringify(msg);
  if (hostAuthority) {
    handleBrowserMessage(myClientId, raw);
  } else {
    db.ref(`${ROOT}/intents`).push({ clientId: myClientId, raw, ts: Date.now() });
  }
}

export function disconnectUnoFirebase() {
  if (!db) return;
  if (hostAuthority && myRoomCode) {
    void db.ref(`${ROOT}/state/${myRoomCode}/hostOnline`).set(false).catch(() => {});
    void db.ref(`${ROOT}/lobby/${myRoomCode}`).remove().catch(() => {});
  }
  if (hostPresenceRef) {
    hostPresenceRef.onDisconnect().cancel();
    hostPresenceRef = null;
  }
  stopHostWatch();
  stopGuestPresence();
  myRoomCode = '';
  db.ref(`${ROOT}/views/${myClientId}`).off();
  db.ref(`${ROOT}/intents`).off();
  disconnectBrowserClient(myClientId);
}

export function subscribeUnoLobby(cb: (rooms: UnoRoomView[]) => void): () => void {
  if (!db) return () => {};
  const ref = db.ref(`${ROOT}/lobby`);
  const handler = (snap: any) => {
    const raw = snap.val() || {};
    const list = Object.values(raw).filter(
      (r: any) => r && r.code && r.status === 'WAITING'
    ) as UnoRoomView[];
    cb(list.sort((a, b) => b.ts - a.ts));
  };
  ref.on('value', handler);
  return () => ref.off('value', handler);
}

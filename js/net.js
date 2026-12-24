// Phones that typed the same code talk directly to each other (WebRTC through PeerJS). Everyone is connected to everyone,
// so a round goes on when anybody leaves.
const Net = (() => {
'use strict';
const SEATS = 8, OLD = 9000, WORDS = 'KORV BOLL GOLF KIWI TROLL GRIS TUPP SVAMP KLUBBA BANAN GURKA PIZZA GLASS HATT KRONA RAKET SPADE TOFFEL BULLE KANEL ZEBRA KAKTUS VALROSS PIRAT LEMUR MANGO TIGER PANDA MUFFIN WAFFEL'.split(' ');
const make = () => WORDS[Math.random()*WORDS.length|0]+(10+Math.random()*90|0), clean = s => String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);
let me; try { me = sessionStorage.getItem('tjoff.pid'); } catch {} if (!me) { me = Math.random().toString(36).slice(2,12); try { sessionStorage.setItem('tjoff.pid',me); } catch {} }
// on: ny(pid) somebody arrived, data(pid, m) a message, andrat() the list changed, dod(why) it did not work, uppe(ok)
function room(code, on) {
  const id = n => `tjoff1-${code.toLowerCase()}-${n}`, links = new Set(), known = new Set(), alla = new Map(); let peer, seat = -1, mine = {}, tries = 0, gone = false;
  const pack = d => ({ i:me, p:mine, d }), put = (m, pid) => { for (const c of links) if (c.open && (!pid || c.pid === pid)) try { c.send(m); } catch {} };
  function link(c) {
    if (links.size > 24) return c.close(); links.add(c); c.born = c.at = Date.now(); known.add(c.peer);
    c.on('open',() => { c.at = Date.now(); try { c.send(pack()); } catch {} });
    c.on('data',m => {
      c.at = Date.now(); if (!m || typeof m !== 'object' || typeof m.i !== 'string' || m.i.length > 20 || m.i === me) return; let n; try { n = JSON.stringify(m).length; } catch { return; } if (n > 90000) return;
      const pid = c.pid = m.i; if (m.bye) { const a = alla.get(pid); if (a) { a.at = 0; } return; } let a = alla.get(pid); const fresh = !a; if (fresh) { if (alla.size >= SEATS-1) return; alla.set(pid,a = { at:0, p:{} }); } a.at = Date.now(); r.varn = false; const s = JSON.stringify(a.p); if (m.p && typeof m.p === 'object') a.p = m.p; if (fresh) on.ny(pid); if (fresh || s !== JSON.stringify(a.p)) on.andrat(); if (m.d) on.data(pid,m.d); });
    c.on('iceStateChanged',s => { if (s === 'failed') { if (!c.open) r.varn = true; links.delete(c); c.close(); on.andrat(); } }); const off = () => links.delete(c); c.on('close',off); c.on('error',off);
  }
  const dial = n => { if (!peer || !peer.open || n === seat || [...links].some(c => c.peer === id(n))) return; const c = peer.connect(id(n),{ reliable:true, serialization:'json' }); if (c) link(c); };
  function sit(n) {
    if (gone) return; if (n >= SEATS) return on.dod('fullt'); const p = peer = new Peer(id(n),window.__peer||{}); let was = false;
    p.on('open',() => { if (gone) return; tries = 0; if (!was) { was = true; r.seat = seat = n; for (let k = 0; k < SEATS; k++) dial(k); } on.uppe(true); }); p.on('connection',link);
    p.on('disconnected',() => { if (gone || !was || p !== peer || p.destroyed) return; on.uppe(false); setTimeout(() => { if (!gone && !p.destroyed && p.disconnected) p.reconnect(); },1500); });
    p.on('error',e => { if (gone || p !== peer) return; const t = e.type;
      if (t === 'peer-unavailable') { const k = String(e.message).match(/tjoff1-\S+/); for (const c of links) if (!c.open && k && c.peer === k[0]) { links.delete(c); known.delete(c.peer); } return; }
      if (t === 'unavailable-id') { if (was) return; p.destroy(); return sit(n+1); } if (t === 'browser-incompatible') return on.dod('gammal'); if (!was) { p.destroy(); if (++tries > 4) return on.dod('natet'); setTimeout(() => sit(n),1200*tries); } });
  }
  const beat = setInterval(() => { const now = Date.now(); let ch = false; put(pack(on.puls())); for (const [k,v] of alla) if (now-v.at > OLD && (v.at || now-(v.bye ||= now) > 4000)) { alla.delete(k); ch = true; } else if (v.at) v.bye = 0; for (const c of links) if (now-(c.open ? c.at : c.born) > OLD) { links.delete(c); c.close(); } for (let n = 0; n < SEATS; n++) if (known.has(id(n))) dial(n); if (ch) on.andrat(); },1500);
  const wake = () => { if (document.hidden || gone) return; if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); put(pack(on.puls())); }, bye = () => put({ i:me, bye:1 }); document.addEventListener('visibilitychange',wake); addEventListener('pagehide',bye); addEventListener('pageshow',wake);
  const r = { code, seat:-1, varn:false, alla, visa(p) { mine = { ...mine, ...p }; put(pack()); on.andrat(); }, send(d) { put(pack(d)); }, till(pid, d) { put(pack(d),pid); }, get mina() { return mine; },
    close() { gone = true; bye(); clearInterval(beat); document.removeEventListener('visibilitychange',wake); removeEventListener('pagehide',bye); removeEventListener('pageshow',wake); const p = peer; setTimeout(() => p && p.destroy(),300); } };
  sit(0); return r;
}
return { room, make, clean, me };
})();

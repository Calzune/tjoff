// Goes through a finished hole once more in the background: the best shot, the biggest crash and what everybody was up to.
// The same events give the same hole on every phone, so a replay is only the list of events and a place in time.
const Repris = (() => {
'use strict';
const C = typeof Core !== 'undefined' ? Core : require('./core.js'), NOLL = () => ({ slag:0, plask:0, ute:0, sand:0, knuff:0, knuffad:0, mynt:0, kant:0, duns:0, sak:0, putt:0, langst:0, traff:0, traffad:0, vant:0, hopp:0, lov:0, under:0, hal:0, chip:0, max:0 });
class Granska { // spec: what Bana.build needs, o: the options of the sim, ev: all events
  constructor(w, o, ev, i, kaos) {
    this.w = w; this.sim = new C.Sim(w,o); this.sim.ev = ev.map(e => ({ ...e })); this.sim.has = new Set(ev.map(e => e.p+':'+e.q)); this.sim.keep = () => {}; this.i = i; this.kaos = kaos; this.ev = ev; this.n = o.n; this.S = Array.from({ length:o.n },NOLL); this.skott = Array.from({ length:o.n },() => null); this.K = []; this.klar = false; this.stilla = Array.from({ length:o.n },() => 0); this.hall = o.cap ? o.cap*C.TPS+10 : 150000;
  }
  steg(ms) { // works for a few milliseconds, answers true when it is done
    if (this.klar) return true; const t = performance.now(), s = this.sim; while (!s.s.over && s.s.k < this.hall) { for (let j = 0; j < 60 && !s.s.over; j++) { s.step(); if (s.fx.length) { for (const e of s.fx) this.sag(e); s.fx.length = 0; } } if (performance.now()-t > ms) return false; }
    for (let p = 0; p < this.n; p++) { this.slutskott(p); const b = s.s.b[p]; this.S[p].slag = b.n; if (b.gone === 2) this.S[p].max++; } this.klar = true; return true;
  }
  avst(b) { const c = C.cupAt(this.w,this.sim.s.k,this.sim.z); return Math.sqrt((b.x-c.x)*(b.x-c.x)+(b.y-c.y)*(b.y-c.y)); }
  slutskott(p, inne) { // a shot has come to its end: how good was it?
    const q = this.skott[p]; if (!q) return; this.skott[p] = null; const s = this.S[p], b = this.sim.s.b[p], d1 = inne ? 0 : this.avst(b), l = Math.sqrt((b.x-q.x)*(b.x-q.x)+(b.y-q.y)*(b.y-q.y)); if (l > s.langst && !q.knuff) s.langst = l; let v = inne ? 300+q.d*1.5+(q.on ? 0 : 260)+q.st*22+q.po*30 : d1 < 70 && !q.on ? 60+(q.d-d1)*.42+q.po*20 : 0; if (q.d < 40) v = 0; if (v > 0) this.K.push({ typ:'slag', v, p, k0:q.k-70, k1:this.sim.s.k+(inne ? 150 : 90), kt:this.sim.s.k, d:q.d, inne:inne ? 1 : 0 });
  }
  sag(e) {
    const s = this.S, k = this.sim.s.k, p = e.p, q = this.skott[p]; if (e.t === 'klack') { const i = p&7, j = p>>3, B = this.sim.s.b, a = B[i], b = B[j]; if (!a || !b) return; const [h,o] = a.mine && !b.mine ? [i,j] : b.mine && !a.mine ? [j,i] : [i,j]; if (e.v > 30) { s[h].knuff++; s[o].knuffad++; } if (e.v > 60) this.K.push({ typ:'krock', v:e.v, p:o, h, k0:k-130, k1:k+210, kt:k, x:e.x, y:e.y }); return; }
    if (!s[p]) return; const S = s[p]; if (e.t === 'slag') { this.slutskott(p); const b = this.sim.s.b[p], on = C.zone(this.w,e.x,e.y); S.vant += k-this.stilla[p]; if (on) S.putt++; this.skott[p] = { k, x:e.x, y:e.y, d:this.avst(b), on:on ? 1 : 0, st:0, po:0 }; }
    else if (e.t === 'still') { this.stilla[p] = k; this.slutskott(p); } else if (e.t === 'ny') this.stilla[p] = k; else if (e.t === 'hal') { S.hal++; if (this.sim.s.b[p].n < this.w.par) S.under++; if (q && !q.on) S.chip++; this.slutskott(p,true); }
    else if (e.t === 'plask' || e.t === 'ute') { S[e.t]++; if (q) this.skott[p] = null; const c = this.K.filter(o => o.typ === 'krock' && o.p === p && k-o.kt < 420).pop(); if (c) { c.v += 150; c.blot = 1; c.k1 = Math.max(c.k1,k+110); } }
    else if (e.t === 'traff') { const j = e.v&7; S.traffad++; if (s[j]) s[j].traff++; } else if (e.t === 'halk') { S.traffad++; } else if (e.t === 'pang') { if (this.sim.s.b.some(b => !b.d && Math.abs(b.x-e.x)+Math.abs(b.y-e.y) < 110)) this.K.push({ typ:'krock', v:170, p, h:p, k0:k-110, k1:k+230, kt:k, x:e.x, y:e.y, bomb:1 }); }
    else if (e.t === 'mynt') S.mynt++; else if (S[e.t] !== undefined && ['sand','sak','lov','hopp'].includes(e.t)) S[e.t]++; else if (e.t === 'kant' && e.v > 25) { S.kant++; if (q) q.st++; } else if (e.t === 'duns') S.duns++; else if (e.t === 'poff') { S.duns++; if (q) q.po++; }
  }
  get basta() { const b = t => this.K.filter(o => o.typ === t).sort((a, c) => c.v-a.v)[0]; return [b('slag'),b('krock')].filter(Boolean).map(o => ({ ...o, v:Math.round(o.v), d:Math.round(o.d||0), i:this.i, n:this.n, kaos:this.kaos, k0:Math.max(0,o.k0), ev:this.ev.filter(e => e.k <= o.k1 && (e.t !== 'b' || e.k > o.k0-300)) })); }
}
// ---- titles ---- everybody gets one. v: how much it fits (0 not at all), t: what it says under the name
const m = v => Math.round(v/2)+' m', g = (n, a, b) => n+' '+(n === 1 ? a : b);
const TITEL = [
  { id:'plask', n:'Vattenråttan', i:'badanka', v:s => s.plask >= 2 ? s.plask*2.2 : 0, t:s => `Bjöd vattnet på ${g(s.plask,'boll','bollar')}` }, { id:'sand', n:'Sandlådechefen', i:'spade', v:s => s.sand >= 2 ? s.sand*1.5 : 0, t:s => `Grävde sig fram ${s.sand} gånger` },
  { id:'knuff', n:'Knuffaren', i:'knall', v:s => s.knuff >= 2 ? s.knuff*1.6 : 0, t:s => `Körde på andra ${s.knuff} gånger` }, { id:'knuffad', n:'Krockkudden', i:'skold', v:s => s.knuffad >= 2 ? s.knuffad*1.5 : 0, t:s => `Blev påkörd ${s.knuffad} gånger` },
  { id:'ute', n:'Upptäckaren', i:'karta', v:s => s.ute ? s.ute*3 : 0, t:s => `Lämnade banan ${g(s.ute,'gång','gånger')}` }, { id:'mynt', n:'Girigbuken', i:'mynt', v:(s, a) => s.mynt >= 4 && a.every(o => o.mynt <= s.mynt) ? 1.5+s.mynt*.28 : 0, t:s => `Plockade ${s.mynt} mynt på vägen` },
  { id:'kant', n:'Flipperkulan', i:'flipper', v:s => s.kant >= 8 ? s.kant*.26 : 0, t:s => `Studsade i kanten ${s.kant} gånger` }, { id:'duns', n:'Trädkramaren', i:'storm', v:s => s.duns >= 3 ? s.duns*.9 : 0, t:s => `Kramade träd och saker ${s.duns} gånger` },
  { id:'sak', n:'Sabotören', i:'bomb', v:s => s.sak >= 3 ? s.sak*1.1 : 0, t:s => `Använde ${s.sak} föremål` }, { id:'langst', n:'Kanonen', i:'raket', v:(s, a) => a.every(o => o.langst <= s.langst) && s.langst > 380 ? 3.4 : 0, t:s => `Längsta slaget: ${m(s.langst)}` },
  { id:'traff', n:'Tomatkastaren', i:'tomat', v:s => s.traff >= 2 ? s.traff*1.1 : 0, t:s => `Träffade andra ${s.traff} gånger` }, { id:'traffad', n:'Måltavlan', i:'banan', v:s => s.traffad >= 2 ? s.traffad*1 : 0, t:s => `Blev träffad ${s.traffad} gånger` },
  { id:'vant', n:'Filosofen', i:'dimma', v:(s, a) => a.length > 1 && a.every(o => o.vant/(o.slag||1) <= s.vant/(s.slag||1)) ? 2.6 : 0, t:s => `Funderade ${g(Math.round(s.vant/(s.slag||1)/120),'sekund','sekunder')} per slag` }, { id:'snabb', n:'Snabbskytten', i:'fart', v:(s, a) => a.length > 1 && a.every(o => o.vant/(o.slag||1) >= s.vant/(s.slag||1)) ? 2.5 : 0, t:s => `Bara ${g(Math.max(1,Math.round(s.vant/(s.slag||1)/120)),'sekund','sekunder')} per slag` },
  { id:'putt', n:'Treputtaren', i:'storhal', v:(s, a, h) => s.putt/h >= 2.6 ? s.putt/h*1.3 : 0, t:(s, h) => `${(s.putt/h).toFixed(1).replace('.',',')} puttar per hål` }, { id:'puttis', n:'Puttproffset', i:'pokal', v:(s, a, h) => s.hal === h && s.putt/h <= 1.7 ? 4-s.putt/h : 0, t:(s, h) => `Bara ${(s.putt/h).toFixed(1).replace('.',',')} puttar per hål` },
  { id:'under', n:'Fågelskådaren', i:'stjarna', v:s => s.under >= 1 ? 2+s.under : 0, t:s => `${g(s.under,'birdie','birdies')} eller bättre` }, { id:'chip', n:'Trollkonstnären', i:'magnet', v:s => s.chip ? 4+s.chip*1.5 : 0, t:s => `Slog i bollen utifrån ${g(s.chip,'gång','gånger')}` },
  { id:'max', n:'Den envisa', i:'uppdrag', v:s => s.max ? 2.4+s.max : 0, t:s => `Gav aldrig upp, fast bollen gjorde det` }, { id:'hopp', n:'Kängurun', i:'matta', v:s => s.hopp >= 3 ? s.hopp*.8 : 0, t:s => `Hoppade ${s.hopp} gånger` }, { id:'snall', n:'Fredsduvan', i:'hjarta', v:(s, a) => a.length > 1 && !s.knuff && !s.traff && !s.sak ? 1.4 : 0, t:() => 'Gjorde inte en fluga förnär' }, { id:'med', n:'Publikfavoriten', i:'vanner', v:() => .2, t:s => `${s.slag} slag med stil` } ];
function titlar(S, h) { // S: the sums for each player, h: number of holes. Gives back [title, text] for each
  const L = []; S.forEach((s, p) => TITEL.forEach((q, j) => { const v = q.v(s,S,h); if (v > 0) L.push([v,p,j]); })); L.sort((a, b) => b[0]-a[0]||a[1]-b[1]||a[2]-b[2]); const ut = S.map(() => null), tagna = new Set(); for (const [,p,j] of L) if (!ut[p] && (!tagna.has(j) || TITEL[j].id === 'med')) { ut[p] = [j,TITEL[j].t(S[p],h)]; tagna.add(j); } return ut;
}
const lagg = (A, B) => { const o = { ...A }; for (const k in B) o[k] = k === 'langst' ? Math.max(o[k]||0,B[k]) : (o[k]||0)+B[k]; return o; };
return { Granska, TITEL, titlar, lagg, NOLL };
})();
if (typeof module !== 'undefined') module.exports = Repris;

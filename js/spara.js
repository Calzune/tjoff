// What is remembered on this phone: coins, bought things, stars, missions.
const Spara = (() => {
'use strict';
const P = typeof Pryl !== 'undefined' ? Pryl : require('./pryl.js'), KEY = 'tjoff.1';
const ls = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k,v); } catch {} } };
const slh = n => Math.random()*n|0, ny = () => ({ v:1, namn:'', look:{ ...P.std(), hud:slh(5), har:slh(P.HAR.length), fris:slh(P.FRIS.length) }, mynt:0, ager:{}, stat:{}, bast:{}, st:{}, set:{ ljud:1, vib:1, kval:'auto', fps:0 }, dag:{ d:'', best:0, rad:0 }, upp:{ d:'', L:[] }, tagit:{}, tips:{}, sista:0, rum:{ race:0, items:1, v:0, n:3, bot:0, niva:1 }, visat:{} });
const int = (v, a, b) => { v = Math.floor(+v); return v >= a && v <= b ? v : a; };
const look = l => { const o = P.std(); if (l && typeof l === 'object') { for (const k in P.KAT) o[k] = int(l[k],0,P.KAT[k].i.length-1); o.hud = int(l.hud,0,P.HUD.length-1); o.har = int(l.har,0,P.HAR.length-1); o.fris = int(l.fris,0,P.FRIS.length-1); } return o; };
const namn = s => String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g,'').trim().slice(0,12);
function las(txt) { const d = ny(); let o; try { o = JSON.parse(txt); } catch {} if (!o || typeof o !== 'object') return d; for (const k in d) if (o[k] !== undefined && typeof o[k] === typeof d[k] && o[k] !== null) d[k] = typeof d[k] === 'object' && !Array.isArray(d[k]) ? { ...d[k], ...o[k] } : o[k]; d.look = look(d.look); d.namn = namn(d.namn); d.mynt = Math.max(0,Math.floor(+d.mynt)||0); if (!Array.isArray(d.upp.L)) d.upp = { d:'', L:[] }; return d; }
let D = las(ls.get(KEY)), on = () => {};
const spara = () => { ls.set(KEY,JSON.stringify(D)); on(); };

// ---- stars and worlds ----
const KRAV = [0,8,18,30,44,60]; // stars needed for each world
const stjarnor = () => Object.values(D.st).reduce((a, b) => a+b,0);
const klar = v => { let n = 0; for (let i = 0; i < 9; i++) if (D.st[v*9+i]) n++; return n; };
const stat = k => k === 'stjarna' ? stjarnor() : k[0] === 'v' && k.length === 2 ? +(klar(+k[1]) === 9) : D.stat[k]||0;
// ---- things ----
const ager = (k, i) => { const q = P.KAT[k].i[i]; if (!q) return false; return !q.pris && !q.krav || !!(D.ager[k] && D.ager[k].includes(i)) || !!q.krav && stat(q.krav[0]) >= q.krav[1]; };
function kop(k, i) { const q = P.KAT[k].i[i]; if (!q || ager(k,i) || !q.pris || D.mynt < q.pris) return false; D.mynt -= q.pris; (D.ager[k] ||= []).push(i); spara(); return true; }
const nya = () => { const L = []; for (const k in P.KAT) P.KAT[k].i.forEach((q, i) => { if (q.krav && !D.visat[k+i] && stat(q.krav[0]) >= q.krav[1]) L.push([k,i]); }); return L; }; // unlocked but not shown yet
// ---- missions ---- t: which stat, n: how many, m: coins
const UPP = [{ t:'hal', n:4, d:'Klara 4 hål', m:40 }, { t:'hal', n:8, d:'Klara 8 hål', m:70 }, { t:'birdie', n:1, d:'Gör en birdie', m:45 }, { t:'birdie', n:3, d:'Gör 3 birdies', m:80 }, { t:'mynt', n:15, d:'Plocka 15 mynt', m:40 }, { t:'mynt', n:30, d:'Plocka 30 mynt', m:65 }, { t:'chip', n:1, d:'Slå i bollen utifrån green', m:70 }, { t:'vinst', n:1, d:'Vinn en runda', m:70 }, { t:'knuff', n:3, d:'Knuffa andras bollar 3 gånger', m:50 }, { t:'sak', n:3, d:'Använd 3 föremål', m:45 }, { t:'dag', n:1, d:'Spela dagens bana', m:40 }, { t:'slump', n:2, d:'Spela 2 slumpbanor', m:45 }, { t:'tre', n:2, d:'Ta 3 stjärnor på 2 hål', m:60 }];
const STEG = [{ t:'hal', n:[10,50,150,400] }, { t:'birdie', n:[5,25,100] }, { t:'eagle', n:[1,5,20] }, { t:'chip', n:[1,5,20] }, { t:'vinst', n:[1,10,40] }, { t:'knuff', n:[10,60,200] }, { t:'mynt', n:[50,250,1000] }, { t:'stjarna', n:[20,70,162] }, { t:'dag', n:[3,10,30] }, { t:'plask', n:[5,30,100] }, { t:'sak', n:[10,60,200] }], LON = [60,150,350,700];
const datum = (d = new Date()) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const tal = s => { let h = 2166136261; for (const c of s) h = Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; };
function dagens() { const d = datum(); if (D.upp.d !== d) { let h = tal(d+'uppdrag'); const L = [], used = new Set(); while (L.length < 3) { h = Math.imul(h^h>>>15,2246822519)+1013904242>>>0; const i = h%UPP.length; if (used.has(UPP[i].t)) continue; used.add(UPP[i].t); L.push({ i, n:0, k:0 }); } D.upp = { d, L }; } return D.upp.L; }
const uppdrag = () => dagens().map((o, j) => ({ ...UPP[o.i], j, har:Math.min(o.n,UPP[o.i].n), klar:o.n >= UPP[o.i].n, hamtad:!!o.k }));
const mal = () => STEG.map(s => { const i = D.tagit[s.t]||0, har = stat(s.t), n = s.n[Math.min(i,s.n.length-1)]; return { t:s.t, i, n, har:Math.min(har,n), slut:i >= s.n.length, klar:i < s.n.length && har >= n, m:LON[i], d:P.krav(s.t,n) }; });
const vantar = () => uppdrag().filter(o => o.klar && !o.hamtad).length+mal().filter(o => o.klar).length;
function hamta(j) { const o = dagens()[j]; if (!o || o.k || o.n < UPP[o.i].n) return 0; o.k = 1; D.mynt += UPP[o.i].m; spara(); return UPP[o.i].m; }
function hamtaMal(t) { const o = mal().find(o => o.t === t); if (!o || !o.klar) return 0; D.tagit[t] = o.i+1; D.mynt += o.m; spara(); return o.m; }
function rakna(t, n = 1) { if (!n) return; D.stat[t] = (D.stat[t]||0)+n; for (const o of dagens()) if (UPP[o.i].t === t) o.n += n; }
// ---- after a hole ---- id: number in the list of holes or null
const stjarn = (n, par) => n <= par-1 ? 3 : n <= par ? 2 : 1;
function halKlart({ id = null, n, par, mynt = 0, i = true }) { // i: the ball went in
  let m = mynt*3, st = 0, rek = false, delar = mynt ? [['Mynt på banan',mynt*3]] : []; const p = (t, v) => { m += v; delar.push([t,v]); }; if (mynt) rakna('mynt',mynt);
  if (i) { rakna('hal'); st = stjarn(n,par); p(n === 1 ? 'Hole in one' : n <= par-2 ? 'Eagle' : n === par-1 ? 'Birdie' : n === par ? 'Par' : 'I hål',n <= par-2 ? 35 : n === par-1 ? 22 : n === par ? 14 : 8); if (n <= par-1) rakna('birdie'); if (n <= par-2) rakna('eagle'); if (st === 3) rakna('tre');
    if (id !== null) { const f = D.st[id]||0; if (!f) p('Första gången',12); if (st > f) { if (st === 3) p('Tre stjärnor',18); D.st[id] = st; } if (!D.bast[id] || n < D.bast[id]) { rek = !!D.bast[id]; D.bast[id] = n; } } }
  D.mynt += m; spara(); return { m, st, rek, delar };
}
const kopia = () => 'TJOFF'+btoa(unescape(encodeURIComponent(JSON.stringify(D)))), hamtaKopia = s => { s = String(s).trim(); if (!s.startsWith('TJOFF')) return false; try { const t = decodeURIComponent(escape(atob(s.slice(5)))); if (JSON.parse(t).v !== 1) return false; D = las(t); spara(); return true; } catch { return false; } };
return { get d() { return D; }, spara, on(f) { on = f; }, KRAV, stjarnor, klar, stat, ager, kop, nya, uppdrag, mal, vantar, hamta, hamtaMal, rakna, halKlart, stjarn, datum, tal, look, namn, kopia, hamtaKopia, ny, las };
})();
if (typeof module !== 'undefined') module.exports = Spara;

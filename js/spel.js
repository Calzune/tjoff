// The round: clock, turns, aiming, camera, computer players and what the phones tell each other.
// S is the state all phones share: { rev, host, ph:'lobby'|'hal'|'res'|'slut', set, seed, lista, i, t0, t1, ros:[{i,n,l,b}], tot, pts }
const Spel = (() => {
'use strict';
const { TPS, CLUBS, ITEMS, MAT, zone, at, Sim, Solo } = Core, { clamp, lerp } = Vy, D = () => Spara.d, KMS = TPS/1000, LAG = 34;
let vy, S = null, w = null, sim = null, me = -1, net = null, lage = '', key = '', off = 0, synk = true, best = [], paus = 0, pausat = 0, last = 0, demo = null, hud = 0, tur = null, vantar = 0, drag = null, pan = null, karta = false, intro = 0, slutAt = 0, klart = [], bot = {}, sk = {}, fore = [], solo, still, titta = -1, borta = new Map(), uppe = 0, vantaS = 0, sent = 0, aimSent = '', lon = '', langsam = 0, snabb = 0, kvar = '', hjalp = 0, introT = 0;
const pid = Net.me, UI = () => Meny, host = () => !net || S && S.host === pid, ledig = () => !sim || sim.s.over;
const nu = () => net ? Date.now()+off : (paus || performance.now())-pausat;
const spec = i => { const q = S.lista[i]; return typeof q === 'number' ? Hal[q] : Bana.slump(q[0],q[1]); };
const jag = () => ({ i:pid, n:D().namn || 'Du', l:D().look }), spelare = i => S.ros[i];

// ---- starting ----
const slumpseed = () => Math.random()*2147483647|0;
function lista(set, seed) { const r = Core.rng(seed), v = set.v; if (v === -2) return Array.from({ length:set.n },() => [r()*2147483647|0,null]); const L = Array.from({ length:v < 0 ? 54 : 9 },(_, i) => v < 0 ? i : v*9+i); if (v >= 0 && set.n >= 9) return L; for (let i = L.length-1; i > 0; i--) { const j = r()*(i+1)|0; [L[i],L[j]] = [L[j],L[i]]; } return L.slice(0,set.n).sort((a, b) => a-b); }
function botar(n, niva, seed, tagna = []) { const r = Core.rng(seed), N = Pryl.NAMN.filter(x => !tagna.includes(x)); return Array.from({ length:n },(_, i) => ({ i:'bot'+i, n:N.splice(r()*N.length|0,1)[0], l:Pryl.slump(r), b:niva+1 })); }
function lokal(l, o) { // o: lista, set, bot
  lamna(true); lage = l; net = null; paus = 0; pausat = 0; const seed = slumpseed(), set = { race:0, items:0, ...o.set }; S = { rev:1, host:pid, ph:'hal', set, seed, lista:o.lista||lista(set,seed), i:0, t0:0, ros:[jag(),...botar(o.bot||0,set.niva||0,seed)], tot:[], pts:[] }; starta();
}
function starta() { // a new hole
  key = S.seed+':'+S.i; demo = null; w = Bana.build(spec(S.i)); const n = S.ros.length, sol = n === 1 && !net; sim = new Sim(w,{ n, items:!!S.set.items && n > 1, race:!!S.set.race, seed:S.seed+S.i, wait:n > 1 ? S.set.race ? 30 : 75 : 0, extra:sol ? 8 : 6, cap:n > 1 ? 420 : 0 }); if (!net) S.t0 = nu();
  me = S.ros.findIndex(p => p.i === pid); vy.hole(w,S.ros); solo = new Solo({ ...w, wx:0, wy:0 }); klart = S.ros.map(() => 0); fore = S.ros.map(() => 0); bot = {}; sk = {}; tur = null; drag = pan = null; karta = false; vantar = 0; slutAt = 0; titta = -1; intro = .01; introT = performance.now(); still = 0; aimSent = ''; Ai.field(w);
  try { const L = JSON.parse(sessionStorage.getItem('tjoff.logg')); if (net && L && L.key === key) for (const e of L.ev) ta(e); } catch {} if (vantaL && vantaL.key === key) for (const e of vantaL.ev) ta(e); vantaL = null;
  vy.look(w.cup.x,w.cup.y,vy.nara); vy.jump(); vy.warm(8); Ljud.luft(w.theme); UI().hal(S,w,me); hud = 0; if (nu()-S.t0 > 4000) intro = 9;
}
let vantaL = null;

// ---- events ----
const rens = e => { if (!e || typeof e !== 'object' || !sim) return null; const i = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (!i(e.k,0,1e7) || !i(e.p,0,sim.s.b.length-1) || !i(e.q,1,2000)) return null; if (e.t === 'i' || e.t === 'd') return { t:e.t, k:e.k, p:e.p, q:e.q }; if (e.t !== 's' || !Array.isArray(e.a) || !Array.isArray(e.s) || !i(e.a[0],-10000,10000) || !i(e.a[1],-10000,10000) || !i(e.w,1,1000) || !i(e.c,0,3) || !i(e.s[0],-100,100) || !i(e.s[1],-100,100)) return null; return { t:'s', k:e.k, p:e.p, q:e.q, a:[e.a[0],e.a[1]], w:e.w, c:e.c, s:[e.s[0],e.s[1]] }; };
function ta(raw) { // an event from here or from another phone
  const e = rens(raw); if (!e) return false; const s = sim.s, k0 = s.k, id = e.p+':'+e.q; let old = null;
  if (sim.has.has(id)) { const j = sim.ev.findIndex(o => o.p === e.p && o.q === e.q), o = sim.ev[j]; if (!o || o.k <= e.k) { if (!o || JSON.stringify(o) === JSON.stringify(e) || o.k < e.k || JSON.stringify(o) < JSON.stringify(e)) return false; } sim.ev.splice(j,1); sim.has.delete(id); old = s.b.map(b => [b.x,b.y]); if (o.k < s.k) sim.back(o.k); } // two phones made the same event: the earlier one counts everywhere
  if (e.k < k0 && !old) old = s.b.map(b => [b.x,b.y]); if (!sim.add(e)) return false; if (e.t === 's' && e.k > k0-60) vy.swing(e.p,e.k,Math.atan2(e.a[1],e.a[0]),e.w/1000);
  if (old) { sim.run(k0); sim.s.b.forEach((b, i) => { const dx = old[i][0]-b.x, dy = old[i][1]-b.y; if (dx*dx+dy*dy < 40000 && !b.d) { vy.off[i][0] += dx; vy.off[i][1] += dy; } }); } return true;
}
const nastaQ = p => sim.ev.reduce((a, e) => e.p === p && e.t !== 'd' ? Math.max(a,e.q) : a,0)+1;
function gor(e) { e.q ??= nastaQ(e.p); if (!ta(e)) return; if (net) { net.send({ e, key }); try { sessionStorage.setItem('tjoff.logg',JSON.stringify({ key, ev:sim.ev })); } catch {} } }

// ---- my turn ----
const boll = () => me >= 0 && sim ? sim.s.b[me] : null;
const kan = () => { const b = boll(); return !!b && b.r && !b.d && !b.wt && !b.gone && b.n < sim.max && sim.s.k > vantar && !sim.s.over && intro >= 9 && !paus && S.ph === 'hal'; };
function auto(b) { const d = Math.hypot(w.cup.x-b.x,w.cup.y-b.y), pw = MAT[at(w,b.x,b.y)].pw; if (zone(w,b.x,b.y)) return 3; return d < 150*(1+pw)/2 ? 2 : d < 265*pw ? 1 : 0; }
function nyTur() { const b = boll(); tur = { a:vy.rikt(b), w:0, c:auto(b), s:[0,0], x:b.x, y:b.y, pts:null }; hud = 0; UI().tur(tur,b); }
function forhand() { // where the ball would go, without wind
  const b = boll(), t = tur, putt = t.c === 3, e = { a:[Math.round(Math.cos(t.a)*10000),Math.round(Math.sin(t.a)*10000)], w:Math.max(1,Math.round(t.w*1000)), c:t.c, s:t.s }, T = [putt ? 3 : 4]; const o = solo.shoot(b,sim.s.k,e,putt ? 170 : 420,T); const P = [[b.x,b.y,0]]; let up = false, len = 0, ring = null;
  for (const q of T.slice(1)) { const h = q[2]-Core.ground(w,q[0],q[1])[0], l = P[P.length-1], d = Math.hypot(q[0]-l[0],q[1]-l[1]); if (d > 60) break; P.push([q[0],q[1],Math.max(0,h)]); len += d; if (h > 3) up = true; if (!putt && up && h < 1.2) { ring = [q[0],q[1]]; break; } if (putt && len > 175) break; }
  if (!putt && !ring && P.length > 1) ring = P[P.length-1].slice(0,2); t.pts = P; t.ring = ring; t.ok = !ring || at(w,ring[0],ring[1]) !== Core.M.vatten;
}
function skjut() { const b = boll(), t = tur; if (!t || t.w <= 0 || !kan()) return; const k = Math.max(sim.s.k+1,Math.floor((nu()-S.t0)*KMS))+LAG; vantar = k; gor({ t:'s', k, p:me, a:[Math.round(Math.cos(t.a)*10000),Math.round(Math.sin(t.a)*10000)], w:clamp(Math.round(t.w*1000),1,1000), c:t.c, s:[Math.round(t.s[0]),Math.round(t.s[1])] }); setTimeout(() => Ljud.S.sving(),Math.max(0,LAG*8-110)); tur = null; still = 0; UI().tur(null); buzz(12); if (net) net.send({ a:null }); }
const buzz = n => { if (D().set.vib && navigator.vibrate) try { navigator.vibrate(n); } catch {} };
function sak() { const b = boll(); if (!b || !b.it || b.d || sim.s.over) return; gor({ t:'i', k:Math.floor((nu()-S.t0)*KMS)+LAG, p:me }); }

// ---- fingers ----
const maxDrag = () => clamp(Math.min(vy.W,vy.H)*.44,120,230);
function tryck(c) {
  const P = new Map(); c.addEventListener('pointerdown',e => { Ljud.start(); if (!sim || demo) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId,[e.clientX,e.clientY]); if (intro < 9 && !net && intro > .35) { intro = 8.99; } if (karta) { karta = false; hud = 0; P.clear(); return; } if (P.size === 2) { drag = null; if (tur) { tur.w = 0; tur.pts = null; } pan = { x:vy.cam.x, y:vy.cam.y, z:vy.cam.z, P0:[...P.values()].map(p => p.slice()), t:0 }; return; } if (P.size > 2) return; if (kan()) { if (!tur) nyTur(); drag = { id:e.pointerId, x:e.clientX, y:e.clientY, t:0 }; } else pan = { x:vy.cam.x, y:vy.cam.y, z:vy.cam.z, P0:[[e.clientX,e.clientY]], t:0 }; });
  c.addEventListener('pointermove',e => { const p = P.get(e.pointerId); if (!p) return; p[0] = e.clientX; p[1] = e.clientY; if (drag && drag.id === e.pointerId && tur) { const dx = drag.x-p[0], dy = drag.y-p[1], l = Math.hypot(dx,dy), o = tur.w; tur.w = clamp((l-16)/(maxDrag()-16),0,1); if (l > 9) tur.a = Math.atan2(dy,dx); if (Math.floor(tur.w*14) !== Math.floor(o*14)) Ljud.S.dra(tur.w); if (tur.w > 0) forhand(); else tur.pts = null; if (tur.w > 0 && hjalp) { hjalp = 0; UI().hjalp(0); } }
    else if (pan) { const Q = [...P.values()], A = pan.P0, m = L => [L.reduce((a, q) => a+q[0],0)/L.length,L.reduce((a, q) => a+q[1],0)/L.length]; if (Q.length !== A.length) return; const a = m(A), b = m(Q); let z = pan.z; if (Q.length === 2) z = clamp(pan.z*Math.hypot(Q[0][0]-Q[1][0],Q[0][1]-Q[1][1])/Math.max(20,Math.hypot(A[0][0]-A[1][0],A[0][1]-A[1][1])),vy.nara*.35,vy.nara*1.8); pan.cx = pan.x-(b[0]-a[0])/z; pan.cy = pan.y-(b[1]-a[1])/z; pan.cz = z; pan.t = 0; } });
  const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (drag && drag.id === e.pointerId) { if (e.type === 'pointerup' && tur && tur.w > .015) skjut(); else if (tur) { tur.w = 0; tur.pts = null; } drag = null; } if (pan) pan.lift = true; }; c.addEventListener('pointerup',up); c.addEventListener('pointercancel',up); c.addEventListener('contextmenu',e => e.preventDefault());
}

// ---- camera ----
function kamera(dt) {
  const z0 = vy.nara, G = z0*1.12; if (karta) return vy.look(w.w/2,w.h/2,Math.min(vy.W/w.w,(vy.H-150)/w.h),6);
  if (intro < 9) { // from the hole back to the tee
    intro += Math.min(.3,(performance.now()-introT)/1000); introT = performance.now(); const T = 2.7, p = clamp((intro-.7)/T,0,1), e = p*p*(3-2*p), L = w.line, q = (1-e)*(L.length-1), i = Math.min(L.length-2,q|0), f = q-i; let x = lerp(L[i][0],L[i+1][0],f), y = lerp(L[i][1],L[i+1][1],f); const c = clamp(1-e*4,0,1); x = lerp(x,w.cup.x,c); y = lerp(y,w.cup.y,c)-e*e*110; vy.look(x,y,z0*.95,9); if (p >= 1) { intro = 9; if (sim.s.k < 700) UI().redo(); hud = 0; } return; }
  if (pan) { if (pan.cx !== undefined) vy.look(pan.cx,pan.cy,pan.cz,16); if (pan.lift && (pan.t += dt) > (kan() ? .9 : 1.6) || !pan.lift && kan() && pan.cx === undefined && (pan.t += dt) > 30) pan = null; return; }
  const s = sim.s; let i = me, b = boll(); if (!b || b.d && s.k-b.d > 200) { let bi = -1, bd = 1e9; s.b.forEach((o, j) => { if (o.d || j === me) return; const d = Math.hypot(o.x-w.cup.x,o.y-w.cup.y)-(o.r ? 0 : 260)-(j === titta ? 180 : 0); if (d < bd) { bd = d; bi = j; } }); if (bi >= 0) { i = titta = bi; b = s.b[bi]; } } if (!b) return vy.look(w.cup.x,w.cup.y,z0,2);
  const moving = !b.r && !b.d, on = zone(w,b.x,b.y), cd = Math.hypot(w.cup.x-b.x,w.cup.y-b.y); if (b.d) return vy.look(w.cup.x,w.cup.y-8,G*1.12,4);
  if (b.wt) return vy.look(b.x,b.y,z0,4); if (moving) { const v = Math.hypot(b.vx,b.vy), h = b.z-Core.ground(w,b.x,b.y)[0]; return vy.look(b.x+b.vx*.16,b.y+b.vy*.16-h*.3,on ? G : z0*(1-Math.min(.1,h/900)),7); }
  const A = i === me && tur ? tur : sk[i]||{ a:vy.rikt(b), w:0, c:0 }, mx = vy.W*.3, my = vy.H*.24;
  if (on || cd < 175) { let z = Math.min(G,vy.W*.74/Math.max(1,Math.abs(w.cup.x-b.x)),vy.H*.46/Math.max(1,Math.abs(w.cup.y-b.y))); z = Math.max(z,z0*.8); const ox = clamp((w.cup.x-b.x)/2,-mx/z,mx/z), oy = clamp((w.cup.y-b.y)/2,-my/z,my/z); return vy.look(b.x+ox,b.y+oy,z,4); }
  const reach = A.w > 0 ? CLUBS[A.c === 3 ? 2 : A.c||0].carry*A.w*.62 : 165; vy.look(b.x+clamp(Math.cos(A.a)*reach,-mx/z0,mx/z0),b.y+clamp(Math.sin(A.a)*reach,-my/z0,my/z0),z0,A.w > 0 ? 6 : 4);
}

// ---- computer players ----
function datorer(k) {
  const s = sim.s; let budget = 3; for (let i = 0; i < S.ros.length; i++) { const p = S.ros[i], b = s.b[i]; if (!p.b || b.d || s.over) continue; const q = bot[i] ||= { v:0, r:Core.rng(S.seed+i*77+S.i*13), t:0, sak:0 };
    if (S.set.items && b.it) { if (!q.sak) q.sak = k+200+q.r()*900|0; else if (k > q.sak && b.n > 0) { q.sak = 0; gor({ t:'i', k:k+LAG, p:i }); } } else q.sak = 0;
    if (!b.r || b.wt || b.n >= sim.max || k <= q.v || k < 380) { q.plan = null; q.t = 0; if (!b.r) delete sk[i]; continue; }
    if (!q.t) { q.t = k+60+q.r()*(S.set.race ? 90 : 200)|0; continue; } if (q.skott) { const o = q.skott, f = clamp(1-(o.k-LAG-k)/70,0,1); sk[i] = { a:Math.atan2(o.a[1],o.a[0]), w:Math.max(.02,f*o.w/1000), c:o.c }; if (net && k-sent > 20) { sent = k; net.send({ b:[i,Math.round(sk[i].a*100),Math.round(sk[i].w*100)] }); } if (k >= o.k-LAG) { q.skott = null; q.v = o.k; q.t = 0; if (Math.hypot(b.x-q.x,b.y-q.y) < 3) gor({ t:'s', k:Math.max(o.k,k+2), p:i, a:o.a, w:o.w, c:o.c, s:o.s }); delete sk[i]; } continue; }
    if (k < q.t || budget <= 0) continue; if (!q.plan) { q.plan = new Ai.Plan(w,b,k+150,p.b-1,q.r); q.x = b.x; q.y = b.y; } if (Math.hypot(b.x-q.x,b.y-q.y) > 3) { q.plan = null; continue; } const n = p.b > 2 ? 3 : 2; budget -= n; if (q.plan.step(n)) { const o = q.plan.pick(); q.plan = null; o.k = Math.max(o.k,k+LAG+70); q.skott = { ...o, s:[Math.round(o.s[0]),Math.round(o.s[1])] }; } }
}

// ---- every picture ----
function bild(ts) {
  requestAnimationFrame(bild); const raw = ts-last, dt = Math.min(.05,raw/1000); if (demo) { if (raw < 30) return; last = ts; return demoBild(dt); } last = ts; if (!sim || !S) return; fart(raw);
  const kf = Math.max(0,(nu()-S.t0)*KMS), k = Math.floor(kf); if (sim.s.k < k && S.ph !== 'lobby') sim.run(Math.min(k,sim.s.k+1800)); const s = sim.s, b = boll();
  if (sim.fx.length) { if (sim.fx.length > 80) sim.fx.length = 0; for (const e of sim.fx) handelse(e); sim.fx.length = 0; }
  s.b.forEach((o, i) => { if (o.d && !klart[i]) { klart[i] = 1; if (!o.gone) { vy.jubel(Pryl.get('ma',S.ros[i].l.ma||0).f,w.cup.x,w.cup.y); if (i === me) { const d = o.n-w.par; Ljud.S.hal(1); if (d < 0) Ljud.S.birdie(); buzz([20,40,60]); UI().jubel(o.n,d); if (fore[me] && fore[me].ute) rakna('chip'); } else { Ljud.S.hal(.4); UI().sag(S.ros[i].n+' är i hål på '+o.n+' slag',i); } } else if (i === me && o.gone === 2) { Ljud.S.upp(); UI().sag('Bollen plockades upp efter '+o.n+' slag',i); } } });
  if (host() && S.ph === 'hal') datorer(k); const min = kan(); if (min && !tur) { still += dt; if (still > .12) nyTur(); } else if (!min && tur) { tur = null; drag = null; UI().tur(null); } if (min && tur && Math.hypot(tur.x-b.x,tur.y-b.y) > 1) { tur.x = b.x; tur.y = b.y; if (tur.w > 0) forhand(); }
  if (net && k-(net.sagt||0) > 14) { const m = tur && tur.w > 0 ? [Math.round(tur.a*100),Math.round(tur.w*100)] : null, t = JSON.stringify(m); if (t !== aimSent) { net.sagt = k; aimSent = t; net.send({ a:m }); } }
  if (sim.s.over && !slutAt) slutAt = nu(); if (host()) vard(); kamera(dt); vy.warm(1); vy.draw(dt,{ sim, f:kf-k < 1 && s.k >= k ? kf-k : 0, me, aim:tur || { a:me >= 0 && b ? vy.rikt(b) : 0, w:0 }, sk, sikte:tur && tur.w > 0 && tur.pts ? tur : null, min:min && tur && tur.w === 0, namn:S.ros.length > 1, karta });
  Ljud.tick(ts/1000); if (ts-hud > 90) { hud = ts; UI().hud({ S, sim, w, me, tur, kan:min, titta, intro, kvar:sim.left(), karta, wait:vantar > s.k }); }
}
const rakna = (t, n) => { Spara.rakna(t,n); };
function handelse(e) {
  const mig = e.p === me, b = sim.s.b[e.p], fv = mig ? 1 : .35; if (e.t === 'hal' || e.t === 'upp' || e.t === 'slut') return; vy.fx(e);
  if (e.t === 'slag') { const on = zone(w,e.x,e.y); fore[e.p] = { ute:!on }; Ljud.S.slag(e.v*fv,on); if (mig) buzz(18); } else if (e.t === 'mynt') { Ljud.S.mynt(e.v); } else if (e.t === 'klack') { Ljud.S.klack(e.v); const i = e.p&7, j = e.p>>3; if ((i === me || j === me) && e.v > 35 && sim.s.b[me].mine) rakna('knuff'); }
  else if (e.t === 'plask') { if (mig || e.v > -1) Ljud.S.plask(); if (mig) { rakna('plask'); UI().sag('Plask! Ett extra slag',me); } } else if (e.t === 'ute' && mig) { Ljud.S.ute(); UI().sag('Utanför banan. Ett extra slag',me); } else if (e.t === 'lada') { if (mig) { Ljud.S.lada(); UI().fick(e.v); } } else if (e.t === 'sak') { Ljud.S.sak(); if (mig) rakna('sak'); else UI().sag(S.ros[e.p].n+' använder '+ITEMS[e.v].n,e.p,ITEMS[e.v].id); } else if (Ljud.S[e.t] && (mig || e.v > 60)) Ljud.S[e.t]((e.v||100)*fv);
}
function fart(ms) { // fewer dots on the screen when the phone cannot keep up
  if (ms > 400) return; vy.ms = vy.ms*.94+ms*.06; const q = D().set.kval; if (q !== 'auto') { const v = q === 'lag' ? .55 : 1; if (vy.q !== v) vy.size(v); return; } if (vy.ms > 23) { langsam += ms; if (langsam > 1600 && vy.q > .5) { langsam = 0; const v = Math.max(.5,vy.q-(vy.ms > 45 ? .34 : .17)); vy.ms = 16; vy.size(v); try { localStorage.setItem('tjoff.q',v+' '+Date.now()); } catch {} } } else langsam = Math.max(0,langsam-ms*2);
}

// ---- the end of a hole ---- only the host decides
function poang(ros, sm) { const L = ros.map((_, i) => i).filter(i => sm.s.b[i].d && !sm.s.b[i].gone).sort((a, b) => sm.s.b[a].d-sm.s.b[b].d), P = [5,3,2,1]; return ros.map((_, i) => L.includes(i) ? P[L.indexOf(i)] : 0); }
function vard() {
  const t = nu(); if (S.ph === 'hal') { if (slutAt && t-slutAt > (net ? 1700 : 1500) && (!boll() || !boll().d || boll().gone || sim.s.k-boll().d > 260)) { const sc = S.ros.map((_, i) => sim.score(i)); nyttS({ ph:'res', tot:[...S.tot.slice(0,S.i),sc], pts:[...S.pts.slice(0,S.i),poang(S.ros,sim)], t1:t+(net ? 11000 : 1e12) }); }
    else if (net) { const now = Date.now(); S.ros.forEach((p, i) => { if (p.b || p.i === pid || sim.s.b[i].d) return; if (net.alla.has(p.i) && !p.ute) borta.delete(p.i); else { if (!borta.has(p.i)) borta.set(p.i,now); if (p.ute || now-borta.get(p.i) > 14000) gor({ t:'d', k:sim.s.k+LAG, p:i, q:1999 }); } }); } }
  else if (S.ph === 'res' && net) { const L = S.ros.filter(p => !p.b && (p.i === pid || net.alla.has(p.i))); if (t > S.t1 || L.every(p => (p.i === pid ? net.mina : net.alla.get(p.i).p).r === key)) nasta(); }
}
function nasta() { // next hole or the end
  if (!host()) return; if (S.i+1 >= S.lista.length) return nyttS({ ph:'slut' }); let { ros, tot, pts } = S; if (net) { const M = medlemmar(); ros = ros.map(p => p.b || p.i === pid || net.alla.has(p.i) ? { ...p, ute:0 } : { ...p, ute:1 }); for (const m of M) { const j = ros.findIndex(p => p.i === m.i); if (j >= 0) { ros[j] = { ...m }; continue; } const f = ros.findIndex(p => p.b); if (f >= 0) ros[f] = m; else if (ros.length < 4) { ros = [...ros,m]; tot = tot.map((r, h) => [...r,Bana.par(spec(h).p,spec(h).g[0])+2]); pts = pts.map(r => [...r,0]); } else { const u = ros.findIndex(p => p.ute); if (u >= 0) ros[u] = m; } } }
  nyttS({ ph:'hal', i:S.i+1, ros, tot, pts, t0:nu()+(net ? 700 : 0) });
}
function nyttS(o) { const f = S; S = { ...S, ...o, rev:(S ? S.rev : 0)+1, host:pid }; if (net) net.send({ S }); byttS(f); }
function byttS(f) { // the shared state is new: show it
  if (S.ph === 'hal' && (!f || f.ph !== 'hal' || key !== S.seed+':'+S.i || !sim)) { if (!synk) { vantaS = 1; return; } vantaS = 0; return starta(); }
  if (S.ph === 'res' && (!f || f.ph !== 'res' || f.i !== S.i)) { tur = null; drag = null; return UI().resultat(S,belona(),w); }
  if (S.ph === 'slut' && (!f || f.ph !== 'slut')) { return UI().slut(S,belonaSlut()); } if (S.ph === 'lobby') { if (f && f.ph !== 'lobby') { sim = null; w = null; hem(); } UI().rum(S); } else if (f && S.ph === f.ph) UI().uppdatera(S);
}
const lonat = k => { const q = D().lonat ||= []; if (q.includes(k)) return true; q.push(k); if (q.length > 30) q.shift(); return false; };
function belona() { const b = boll(); if (!b || lonat(key)) return null; const q = S.lista[S.i], i = b.d && !b.gone; if (lage === 'dag') { if (i) { const d = D().dag, n = Spara.datum(); if (d.d !== n) { const y = new Date(); y.setDate(y.getDate()-1); d.rad = d.d === Spara.datum(y) ? d.rad+1 : 1; d.d = n; d.best = b.n; rakna('dag'); D().mynt += 40; } else if (!d.best || b.n < d.best) d.best = b.n; } } else if (lage === 'slump' && i) rakna('slump'); return Spara.halKlart({ id:typeof q === 'number' ? q : null, n:b.n, par:w.par, mynt:b.co, i:!!i }); }
function stallning() { const race = S.set.race, sum = S.ros.map((_, i) => (race ? S.pts : S.tot).reduce((a, r) => a+(r[i]||0),0)), L = sum.map((v, i) => ({ i, v })).sort((a, b) => race ? b.v-a.v : a.v-b.v); L.forEach((o, j) => { o.p = j && L[j-1].v === o.v ? L[j-1].p : j+1; }); return L; }
function belonaSlut() { if (me < 0 || S.ros.length < 2 || lonat(S.seed+':slut')) return null; const p = stallning().find(o => o.i === me).p, folk = S.ros.some((q, i) => i !== me && !q.b), m = p === 1 ? (folk ? 70 : 25+(S.set.niva||0)*20)+S.lista.length*3 : 12+S.lista.length*2; if (p === 1) rakna('vinst'); D().mynt += m; Spara.spara(); return { m, p }; }

// ---- friends ----
const medlemmar = () => { const L = [jag()]; if (net) for (const [i,v] of net.alla) L.push({ i, n:Spara.namn(v.p.n)||'Spelare', l:Spara.look(v.p.l) }); return L; };
function anslut(code) {
  lamna(true); lage = 'van'; S = null; sim = null; synk = false; best = []; uppe = 0; vantaS = 0; borta.clear();
  net = Net.room(code,{ ny(p) { if (S) net.till(p,{ S, L:sim ? { key, ev:sim.ev } : undefined }); }, puls:() => ({ S:S && S.host === pid ? S : undefined, L:sim && S && S.ph === 'hal' ? { key, ev:sim.ev } : undefined }), data:tala, andrat:folk, uppe(ok) { if (ok && !uppe) uppe = Date.now(); UI().natet(ok); }, dod(v) { const c = net; net = null; if (c) c.close(); lamna(); UI().fel(v); } });
  net.visa({ n:D().namn, l:D().look, r:'', v:typeof VERSION === 'string' ? VERSION : '' }); klocka = setInterval(slag,500);
}
let klocka = 0; const olika = new Set();
function slag() { // twice a second in a room: who is in charge, what time is it
  if (!net) return clearInterval(klocka); const now = Date.now(), A = net.alla; if (!S) { if (uppe && !A.size && now-uppe > (net.seat ? 6500 : 1800) || uppe && now-uppe > 12000) { synk = true; S = { rev:1, host:pid, ph:'lobby', set:{ ...D().rum }, seed:0, lista:[], i:0, t0:0, t1:0, ros:[], tot:[], pts:[] }; folk(); UI().rum(S); net.send({ S }); } return; }
  if (S.host !== pid && !A.has(S.host)) { const L = [...S.ros.filter(p => !p.b).map(p => p.i),pid].filter(i => i === pid || A.has(i)); if (L[0] === pid && synk) nyttS({}); }
  if (++puls%3 === 1) { const m = S.host !== pid ? S.host : synk ? null : [...A.keys()][puls%Math.max(1,A.size)]; if (m && A.has(m)) net.till(m,{ q:now }); } if (S.host === pid && !synk && !A.size) synk = true; if (vantaS && synk) byttS(null); if (document.hidden && S.host === pid && sim && S.ph === 'hal') { const k = Math.floor((nu()-S.t0)*KMS); if (k > sim.s.k) sim.run(Math.min(k,sim.s.k+4000)); if (sim.s.over && !slutAt) slutAt = nu(); datorer(sim.s.k); vard(); }
}
let puls = 0;
const okS = q => q && typeof q === 'object' && Number.isInteger(q.rev) && typeof q.host === 'string' && ['lobby','hal','res','slut'].includes(q.ph) && Array.isArray(q.ros) && q.ros.length <= 4 && Array.isArray(q.lista) && q.lista.length <= 18 && q.lista.every(v => Number.isInteger(v) && v >= 0 && v < 54 || Array.isArray(v) && Number.isInteger(v[0])) && Number.isInteger(q.i) && (q.ph === 'lobby' || q.i >= 0 && q.i < q.lista.length) && q.set && typeof q.set === 'object' && Array.isArray(q.tot) && Array.isArray(q.pts);
function tala(p, m) { // somebody says something
  if (m.q) return net.till(p,{ sv:m.q, h:nu(), ok:synk }); if (m.sv && m.ok && typeof m.h === 'number') { const now = Date.now(), rt = now-m.sv; if (rt >= 0 && rt < 4000) { best.push([rt,m.h+rt/2-now]); if (best.length > 8) best.shift(); const o = best.reduce((a, b) => b[0] < a[0] ? b : a)[1]; if (!synk || Math.abs(o-off) > 60) off = o; else off += (o-off)*.4; if (!synk) { synk = true; if (vantaS) byttS(null); } } return; }
  if (m.S && okS(m.S)) { const q = m.S; if (!S || q.rev > S.rev || q.rev === S.rev && q.host < S.host) { const f = S; S = { ...q, ros:q.ros.map(o => ({ i:String(o.i).slice(0,20), n:Spara.namn(o.n)||'Spelare', l:Spara.look(o.l), b:Number.isInteger(o.b) && o.b > 0 && o.b < 5 ? o.b : 0, ute:o.ute ? 1 : 0 })) }; if (S.host !== pid && !synk) net.till(S.host,{ q:Date.now() }); byttS(f); } }
  if (m.L && Array.isArray(m.L.ev) && m.L.ev.length < 300) { if (sim && m.L.key === key) { for (const e of m.L.ev) ta(e); } else if (S && m.L.key === S.seed+':'+S.i) vantaL = m.L; } if (m.e && m.key === key) ta(m.e);
  if ('a' in m && S && sim) { const i = S.ros.findIndex(o => o.i === p); if (i >= 0) { if (Array.isArray(m.a)) sk[i] = { a:+m.a[0]/100||0, w:clamp(+m.a[1]/100||0,0,1), c:0 }; else delete sk[i]; } } if (Array.isArray(m.b) && sim) { const i = m.b[0]; if (S.ros[i] && S.ros[i].b) sk[i] = { a:+m.b[1]/100||0, w:clamp(+m.b[2]/100||0,0,1), c:0 }; }
  if (Number.isInteger(m.r)) pratat(S && S.ros.findIndex(o => o.i === p),m.r); if (m.hej && S && S.host === pid && S.ph !== 'lobby') { const i = S.ros.findIndex(o => o.i === p); if (i >= 0) nyttS({ ros:S.ros.map((o, j) => j === i ? { ...o, ute:1 } : o) }); }
}
function folk() { // the list of people changed
  if (net && typeof VERSION === 'string') for (const [i,v] of net.alla) if (v.p.v && v.p.v !== VERSION && !olika.has(i)) { olika.add(i); UI().gammal(Spara.namn(v.p.n)||'En spelare'); }
  if (!net || !S) return; if (S.host === pid && S.ph === 'lobby') { const M = medlemmar(), old = S.ros.filter(o => !o.b && M.some(m => m.i === o.i)).map(o => M.find(m => m.i === o.i)), L = [...old,...M.filter(m => !old.some(o => o.i === m.i))].slice(0,4), ros = [...L,...botar(Math.min(S.set.bot,4-L.length),S.set.niva,7,L.map(o => o.n))]; if (JSON.stringify(ros) !== JSON.stringify(S.ros)) nyttS({ ros }); } UI().uppdatera(S);
}
function stall(o) { if (!S || !host()) return; Object.assign(D().rum,o); Spara.spara(); nyttS({ set:{ ...S.set, ...o } }); if (net) folk(); }
function kor() { if (!S || S.host !== pid || S.ph !== 'lobby') return; const seed = slumpseed(); if (S.ros.length < 1) return; nyttS({ ph:'hal', seed, lista:lista(S.set,seed), i:0, tot:[], pts:[], t0:nu()+900 }); }
const SNACK = ['Snyggt!','Oj oj oj','Haha!','Förlåt!','Nästan!','Bra spelat!'];
function prata(i) { if (!S || me < 0) return; pratat(me,i); if (net) net.send({ r:i }); } function pratat(i, n) { if (i >= 0 && SNACK[n] && vy.prat) { vy.prat[i] = { txt:SNACK[n], t:vy.t }; Ljud.S.prat(); } }
function lamna(tyst) { if (net) { try { net.send({ hej:1 }); } catch {} net.close(); net = null; clearInterval(klocka); } S = null; sim = null; tur = null; key = ''; me = -1; synk = true; off = 0; paus = 0; pausat = 0; vantaL = null; Ljud.luft(-1); if (!tyst) { lage = ''; hem(); } }
function pausa(v) { if (net || !sim) return; if (v && !paus) paus = performance.now(); else if (!v && paus) { pausat += performance.now()-paus; paus = 0; } }

// ---- a quiet flight over a hole behind the menus ----
function hem(id) { const v = Math.min(5,D().sista/9|0), h = Hal[id ?? v*9+(Date.now()/6e4|0)%9]; if (demo && demo.h === h) return; w = Bana.build(h); demo = { h, t:0, sim:{ s:{ b:[], k:0, coin:w.coins.map(() => 0), box:w.boxes.map(() => 0), bomb:[] }, o:{ items:false }, max:9 } }; me = -1; vy.hole(w,[]); const q = w.line[0]; vy.look(q[0],q[1]-120,vy.nara*1.05); vy.jump(); }
function demoBild(dt) { const d = demo, L = w.line; d.t += dt; d.sim.s.k = d.t*TPS|0; const f = .5-.5*Math.cos(d.t*.045), q = f*(L.length-1), i = Math.min(L.length-2,q|0); vy.look(lerp(L[i][0],L[i+1][0],q-i),lerp(L[i][1],L[i+1][1],q-i)-60,vy.nara*1.05,1.4); vy.warm(1); vy.draw(dt,{ sim:d.sim, f:0, me:-1, aim:{ a:0, w:0 }, sk:{} }); }
function start(c) { vy = new Vy.Vy(c); vy.prat = {}; let q0 = 1; try { const [v,t] = (localStorage.getItem('tjoff.q')||'').split(' ').map(Number); if (v >= .5 && v < 1 && Date.now()-t < 12096e5) q0 = v; } catch {} vy.size(q0); tryck(c); addEventListener('resize',() => { vy.size(); if (vy.mark && Math.abs(vy.mark.s-Math.min(2.5,Math.max(1.4,vy.d*vy.nara*1.02))) > .5) { vy.mark.drop(); vy.mark = new Mark.Mark(w,Math.min(2.5,Math.max(1.4,vy.d*vy.nara*1.02)),Bild); } }); hem(); requestAnimationFrame(t => { last = t; bild(t); }); }
return { start, lokal, anslut, lamna, nasta, stall, kor, sak, prata, pausa, stallning, hem, SNACK, lista,
  igen() { if (net || !S) return; S = { ...S, seed:slumpseed(), ph:'hal', rev:S.rev+1, tot:S.tot.slice(0,S.i), pts:S.pts.slice(0,S.i) }; starta(); }, klubba(c) { if (tur && c < 3 && tur.c < 3) { tur.c = c; if (tur.w > 0) forhand(); hud = 0; } }, skruv(s) { if (tur) { tur.s = s; hud = 0; } }, kartan() { karta = !karta; pan = null; hud = 0; }, redo() { if (net) net.visa({ r:key }); else nasta(); }, lobby() { if (net && host()) nyttS({ ph:'lobby', ros:[], tot:[], pts:[] }); if (net && host()) folk(); }, look() { if (net) net.visa({ n:D().namn, l:D().look }); }, hjalp(v) { hjalp = v; },
  get S() { return S; }, get net() { return net; }, get lage() { return lage; }, get host() { return host(); }, get me() { return me; }, get sim() { return sim; }, get w() { return w; }, get vy() { return vy; }, get tur() { return tur; }, get synk() { return synk; }, get nu() { return nu(); }, get key() { return key; }, get kan() { return !!sim && kan(); } };
})();

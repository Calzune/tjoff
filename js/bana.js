// Builds a hole from a short description: fairway, hazards and a minigolf green. Same rule as core.js: same answer on every phone.
const Bana = (() => {
'use strict';
const C0 = typeof Core !== 'undefined' ? Core : require('./core.js'), { M, F, C, hash, rng, noise, sin1, cos1 } = C0;

// t: trunk (hard), c: crown (soft), h: height, e: bounce, b: bumper speed
const OBJ = {
  bjork:{ t:5, c:23, h:62 }, ek:{ t:8, c:34, h:60 }, buske:{ t:10, h:17, e:.2 }, bal:{ t:15, h:26, e:.8, b:250 }, stuga:{ t:38, h:72 }, ko:{ t:15, h:28 }, majstang:{ t:7, h:120 }, kvarn:{ t:24, h:120 },
  tall:{ t:5, c:26, h:62 }, sten:{ t:15, h:19 }, fyr:{ t:20, h:150 }, bod:{ t:30, h:58 }, boj:{ t:11, h:26, e:.8, b:250 },
  gran:{ t:6, c:23, h:66 }, storgran:{ t:8, c:31, h:84 }, snogubbe:{ t:13, h:44, e:.8, b:250 }, snosten:{ t:16, h:20 }, fjallstuga:{ t:38, h:72 },
  kaktus:{ t:8, h:62, e:.5 }, klotkaktus:{ t:13, h:24, e:.8, b:250 }, klippa:{ t:22, h:46 }, skalle:{ t:13, h:16 }, palm:{ t:5, c:24, h:64 }, talt:{ t:28, h:44 }, pyramid:{ t:44, h:74 },
  ballong:{ t:3, c:15, h:60 }, popcorn:{ t:17, h:54 }, cirkus:{ t:46, h:92 }, pariserhjul:{ t:36, h:160 }, klubba:{ t:4, c:20, h:58 }, lampa:{ t:4, h:70 }, bumpen:{ t:14, h:24, e:.9, b:270 },
  hoghus:{ t:32, h:170 }, torn:{ t:28, h:190 }, neonpalm:{ t:5, c:23, h:64 }, skylt:{ t:9, h:70 }, kon:{ t:8, h:20 }, neonbump:{ t:14, h:24, e:.9, b:280 },
  spoktrad:{ t:7, c:22, h:64 }, pumpa:{ t:13, h:20 }, grav:{ t:10, h:24 }, svamp:{ t:7, h:26, e:.6 }, kittel:{ t:14, h:26, e:.8, b:260 }, slott:{ t:46, h:130 }, krypta:{ t:30, h:56 }, kista:{ t:13, h:16 },
  djungel:{ t:6, c:27, h:70 }, ormbunke:{ t:7, h:20, e:.1 }, dinoagg:{ t:13, h:26, e:.8, b:260 }, vulkan:{ t:56, h:90 }, skelett:{ t:20, h:36 }, benhog:{ t:14, h:16 }, stock:{ t:14, h:20 },
  kristall:{ t:11, h:40 }, kraterten:{ t:15, h:20 }, antenn:{ t:8, h:66 }, rymdbump:{ t:14, h:24, e:.9, b:290 }, raketen:{ t:24, h:170 }, kupol:{ t:42, h:56 }, ufo:{ t:30, h:40 }, manbil:{ t:20, h:28 } };
const THEMES = [
  { id:'ang', n:'Sommarängen', bas:M.ruff, land:M.ruff, skog:[['bjork',4],['ek',3],['buske',2]], studs:'bal', sten:'sten', tat:.5 },
  { id:'sjo', n:'Skärgården', bas:M.vatten, land:M.ruff, skog:[['tall',4],['sten',2],['bjork',1],['buske',1]], studs:'boj', sten:'sten', tat:.4 },
  { id:'fjall', n:'Fjällvärlden', bas:M.sno, land:M.sno, skog:[['gran',5],['storgran',3],['snosten',1]], studs:'snogubbe', sten:'snosten', tat:.55 },
  { id:'oken', n:'Kaktusdalen', bas:M.grus, land:M.grus, skog:[['kaktus',4],['klippa',2],['klotkaktus',1],['palm',1]], studs:'klotkaktus', sten:'klippa', tat:.3 },
  { id:'tivoli', n:'Nöjesfältet', bas:M.ruff, land:M.ruff, skog:[['klubba',4],['ballong',2],['buske',1],['lampa',1]], studs:'bumpen', sten:'popcorn', tat:.36 },
  { id:'neon', n:'Neonstaden', bas:M.grus, land:M.grus, skog:[['neonpalm',3],['hoghus',2],['torn',1],['skylt',1]], studs:'neonbump', sten:'kon', tat:.34 },
  { id:'spok', n:'Spökskogen', bas:M.ruff, land:M.ruff, skog:[['spoktrad',5],['pumpa',1],['grav',2],['svamp',2]], studs:'kittel', sten:'grav', tat:.5 },
  { id:'dino', n:'Dinodalen', bas:M.ruff, land:M.ruff, skog:[['djungel',5],['ormbunke',4],['benhog',1],['palm',1]], studs:'dinoagg', sten:'stock', tat:.5 },
  { id:'rymd', n:'Rymdbasen', bas:M.grus, land:M.grus, skog:[['kristall',3],['kraterten',4],['antenn',1]], studs:'rymdbump', sten:'kraterten', tat:.26, g:.66 } ];
// for the sections: $sten, $studs, $trad, $stor (big things), $djur: [picture, radius, height]
const STOR = [['stuga','kvarn'],['fyr','bod'],['fjallstuga','storgran'],['pyramid','talt'],['cirkus','pariserhjul'],['torn','hoghus'],['slott','krypta'],['vulkan','skelett'],['raketen','kupol']];
const DJUR = [['ko',13,28],['gas',11,22],['pingvin',11,26],['kamel',14,34],['radiobil',15,24],['bil',14,26],['spoke',13,34],['dino',15,36],['alien',11,28]];
const ORDER = ['land','fair','is','sand','vatten','ofair','bro','green','gsand','gis','gvatten','gbro'];
const TEE = 150;

class Bygg {
  constructor(spec) {
    this.spec = spec; this.th = THEMES[spec.t]; const v = this.vag = vag(spec); this.k = v.k; const K = spec.kant||230, B = [0,0,-TEE,0], to = (x, y, a, b) => { B[0] = Math.min(B[0],x-a); B[1] = Math.max(B[1],x+a); B[2] = Math.min(B[2],y-b); B[3] = Math.max(B[3],y+a); }; // how much room the whole hole needs
    for (const p of v.P) to(p[0],p[1],K,150); { const T = v.T, side = { vinkel:[-90,310], banken:[-90,310], bumerang:[-90,230], spiral:[-170,210], on:[-250,250] }[spec.g[0]]||[-160,160]; for (const x of side) for (const y of [0,470]) to(T.x+x*T.m*T.c+y*T.s,T.y-x*T.m*T.s+y*T.c,110,110); }
    const bred = Math.max(720,B[1]-B[0]), extra = bred-(B[1]-B[0]); this.w = Math.ceil(bred/F)*F; this.h = Math.ceil((B[3]-B[2])/F)*F; this.ox = Math.round(-B[0]+extra/2); this.oy = Math.round(this.h+B[2]);
    this.nx = this.w/F+1; this.ny = this.h/F+1; this.f = {}; this.hgt = new Float32Array(this.nx*this.ny); this.flat = true; this.T = { x:0, y:0, c:1, s:0, m:1 };
    this.segs = []; this.circs = []; this.movs = []; this.spins = []; this.gates = []; this.zones = []; this.coins = []; this.boxes = []; this.rails = []; this.deco = []; this.cup = null; this.steps = [];
  }
  // hole coordinates (x sideways, y forward from the tee) or green coordinates to the map
  p(x, y) { const T = this.T; x *= T.m; if (!T.g) y *= this.k; return [this.ox+T.x+x*T.c+y*T.s,this.oy-T.y+x*T.s-y*T.c]; }
  v(x, y) { const T = this.T; x *= T.m; return [x*T.c+y*T.s,x*T.s-y*T.c]; }
  layer(n) { return this.f[n] ||= new Float32Array(this.nx*this.ny).fill(-99); }
  each(x1, y1, x2, y2, fn) { const a = Math.max(0,Math.floor(x1/F)), b = Math.min(this.nx-1,Math.ceil(x2/F)), c = Math.max(0,Math.floor(y1/F)), d = Math.min(this.ny-1,Math.ceil(y2/F)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) fn(j*this.nx+i,i*F,j*F); }
  rib(n, pts, w0, amp = 0) { // a ribbon along a soft curve; a point may carry its own half width
    const f = this.layer(n), P = curve(pts.map(p => [...this.p(p[0],p[1]),p[2]||w0]));
    for (const [x,y,w] of P) { const q = w+26; this.each(x-q,y-q,x+q,y+q,(o,X,Y) => { const v = w-Math.sqrt((X-x)*(X-x)+(Y-y)*(Y-y))+(amp ? noise(X/46,Y/46,7)*amp : 0); if (v > f[o]) f[o] = v; }); }
  }
  blob(n, x, y, rx, ry = rx, amp = .16) { const f = this.layer(n), [X0,Y0] = this.p(x,y), r = Math.min(rx,ry), sd = (X0*7+Y0)|0; this.each(X0-rx*1.4-30,Y0-ry*1.4-30,X0+rx*1.4+30,Y0+ry*1.4+30,(o,X,Y) => { const a = (X-X0)/rx, b = (Y-Y0)/ry, v = (1-Math.sqrt(a*a+b*b)+noise(X/52,Y/52,sd)*amp)*r; if (v > f[o]) f[o] = v; }); }
  poly(n, pts, grow = 0) { const P = pts.map(p => this.p(p[0],p[1])), f = this.layer(n), xs = P.map(p => p[0]), ys = P.map(p => p[1]), g = grow+26; this.each(Math.min(...xs)-g,Math.min(...ys)-g,Math.max(...xs)+g,Math.max(...ys)+g,(o,X,Y) => { const v = sdf(P,X,Y)+grow; if (v > f[o]) f[o] = v; }); }
  rect(n, x1, y1, x2, y2) { this.poly(n,[[x1,y1],[x1,y2],[x2,y2],[x2,y1]]); }
  seg(x1, y1, x2, y2, r = 5, k = 'vagg', h = 16, e = .74) { const a = this.p(x1,y1), b = this.p(x2,y2); this.segs.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1], r, h, e, k }); }
  rail(pts, closed) { const P = pts.map(p => this.p(p[0],p[1])); if (closed) P.push(P[0]); this.rails.push(P); for (let i = 1; i < P.length; i++) this.segs.push({ x1:P[i-1][0], y1:P[i-1][1], x2:P[i][0], y2:P[i][1], r:4, h:16, e:.76, k:'kant' }); }
  room(pts, closed) { this.poly('green',pts); if (this.th.bas === M.vatten) this.poly('land',pts,30); this.rail(pts,closed); } // green with a rail around it, open between the last and the first point
  obj(k, x, y, o = {}) { const [X,Y] = this.p(x,y); this.put(this.namn(k),X,Y,o); }
  put(k, X, Y, o = {}) { const q = OBJ[k]; this.circs.push({ x:X, y:Y, e:.4, k, ...q, ...o }); }
  studs(x, y) { this.obj(this.th.studs,x,y); }
  mov(x1, y1, x2, y2, r, dx, dy, per, ph = 0, k = 'block', h = 22, lin) { if (k === '$djur') [k,r,h] = DJUR[this.spec.t]; const a = this.p(x1,y1), b = this.p(x2,y2), d = this.v(dx,dy); this.movs.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1], r, h, dx:d[0], dy:d[1], per, ph, k, lin }); }
  spin(x, y, n, l, w, r = 6, ph = 0, k = 'arm') { const a = this.p(x,y); this.spins.push({ x:a[0], y:a[1], n, l, w:w*this.T.m, r, h:20, ph, k }); }
  gate(x1, y1, x2, y2, per, on, ph = 0, k = 'grind') { const a = this.p(x1,y1), b = this.p(x2,y2); this.gates.push({ x1:a[0], y1:a[1], x2:b[0], y2:b[1], r:4, h:40, per, on, ph, k }); }
  zon(t, x, y, a, l, b, o = {}) { const [X,Y] = this.p(x,y), d = this.v(sin1(a),cos1(a)); this.zones.push({ t, x:X, y:Y, ux:d[0], uy:d[1], l, b, ...o }); }
  ror(x, y, x2, y2, a = 0, i = 0) { const A = this.p(x,y), B = this.p(x2,y2), d = this.v(sin1(a),cos1(a)); this.zones.push({ t:'ror', x:A[0], y:A[1], x2:B[0], y2:B[1], ux:d[0], uy:d[1], i }); }
  disc(x, y, r, w) { const [X,Y] = this.p(x,y); this.zones.push({ t:'disc', x:X, y:Y, r, w:w*this.T.m, ux:0, uy:0, l:r, b:r }); }
  kulle(x, y, r, h, ry = r) { this.flat = false; const [X0,Y0] = this.p(x,y); this.each(X0-r,Y0-ry,X0+r,Y0+ry,(o,X,Y) => { const a = (X-X0)/r, b = (Y-Y0)/ry, q = 1-a*a-b*b; if (q > 0) this.hgt[o] += h*q*q; }); }
  steg(y0, y1, h) { this.steps.push({ y0, y1, h, T:{ ...this.T } }); } // the green climbs h between y0 and y1
  sjo(x, y, rx, ry = rx) { if (this.th.bas !== M.vatten) this.blob('vatten',x,y,rx,ry); } // a lake, but not out at sea where there is water already
  holme(x, y, rx, ry = rx) { if (this.th.bas === M.vatten) { this.blob('land',x,y,rx+34,ry+34,.08); this.blob('ofair',x,y,rx,ry,.08); } else this.blob('ofair',x,y,rx,ry,.08); }
  namn(k) { return k[0] !== '$' ? k : k === '$sten' ? this.th.sten : k === '$studs' ? this.th.studs : k === '$trad' ? this.th.skog[0][0] : STOR[this.spec.t][k === '$stor' ? 0 : 1]; }
  mynt(x, y, dx = 0, dy = 0, n = 1) { for (let i = 0; i < n; i++) this.coins.push(this.p(x+dx*i,y+dy*i)); }
  lada(x, y) { this.boxes.push(this.p(x,y)); }
  hal(x, y) { const [X,Y] = this.p(x,y); this.cup = { x:X, y:Y }; }
  val(n, X, Y) { const f = this.f[n]; if (!f) return -99; const i = Math.max(0,Math.min(this.nx-1,Math.round(X/F))), j = Math.max(0,Math.min(this.ny-1,Math.round(Y/F))); return f[j*this.nx+i]; }
  klar() {
    const { spec, th } = this, s = spec, w = { spec, w:this.w, h:this.h, theme:s.t, name:s.n, par:parAv(s), nx:this.nx, ny:this.ny, g:th.g||1, L:this.vag.L };
    w.cw = this.w/C; w.ch = this.h/C; w.mat = new Uint8Array(w.cw*w.ch).fill(th.bas); w.zon = new Uint8Array(w.cw*w.ch);
    const mats = { land:th.land, fair:s.t === 5 ? M.plat : M.fair, ofair:s.t === 5 ? M.plat : M.fair, is:M.is, sand:M.sand, vatten:M.vatten, bro:M.tra, green:M.green, gsand:M.gsand, gis:M.is, gvatten:M.vatten, gbro:M.tra };
    // slopes that belong to the green fade out just outside it
    if (this.steps.length) { this.flat = false; const g = this.f.green; for (const q of this.steps) for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const o = j*this.nx+i, m = Math.min(1,(g[o]+22)/14); if (m <= 0) continue; const dx = i*F-this.ox-q.T.x, dy = this.oy-j*F-q.T.y, my = dx*q.T.s+dy*q.T.c; let t = (my-q.y0)/(q.y1-q.y0); t = t < 0 ? 0 : t > 1 ? 1 : t; this.hgt[o] += q.h*t*t*(3-2*t)*m; } }
    w.lay = []; for (const n of ORDER) if (this.f[n]) { const f = this.f[n], m = mats[n]; w.lay.push({ n, m, f }); const z = n[0] === 'g';
      for (let j = 0; j < this.ny-1; j++) for (let i = 0; i < this.nx-1; i++) { const o = j*this.nx+i, a = f[o], b = f[o+1], c = f[o+this.nx], d = f[o+this.nx+1]; if (a < -20 && b < -20 && c < -20 && d < -20) continue;
        for (let v = 0; v < 2; v++) for (let u = 0; u < 2; u++) { const U = .25+u*.5, V = .25+v*.5; if ((a+(b-a)*U)*(1-V)+(c+(d-c)*U)*V > 0) { const q = (j*2+v)*w.cw+i*2+u; w.mat[q] = m; if (z) w.zon[q] = 1; } } } }
    this.skog(); this.T = { x:0, y:0, c:1, s:0, m:1, g:1 }; w.tees = [[0,11],[-40,11],[40,11],[-20,-15],[20,-15],[60,-15]].map(q => this.p(...q)); w.tee = this.p(0,0);
    Object.assign(w,{ cup:this.cup, segs:this.segs, circs:this.circs, movs:this.movs, spins:this.spins, gates:this.gates, zones:this.zones, coins:this.coins, boxes:this.boxes, rails:this.rails, deco:this.deco, hgt:this.hgt, flat:this.flat });
    w.busy = !!(w.movs.length || w.spins.length || w.gates.length || w.zones.some(z => z.t === 'disc' || z.t === 'band')); w.wind = s.v||[0,0]; w.wx = w.wind[0]*7; w.wy = -w.wind[1]*7; w.line = curve(this.vag.P.map(q => [...this.p(q[0],q[1]),0]));
    let fri = 30; for (const q of w.segs) { const lx = q.x2-q.x1, ly = q.y2-q.y1, l2 = lx*lx+ly*ly||1, x = w.cup.x-q.x1, y = w.cup.y-q.y1; let t = (x*lx+y*ly)/l2; t = t < 0 ? 0 : t > 1 ? 1 : t; fri = Math.min(fri,Math.sqrt((x-lx*t)*(x-lx*t)+(y-ly*t)*(y-ly*t))-q.r-20); } for (const q of w.circs) fri = Math.min(fri,Math.sqrt((w.cup.x-q.x)*(w.cup.x-q.x)+(w.cup.y-q.y)*(w.cup.y-q.y))-q.t-20); w.fri = Math.max(6,Math.round(fri)); // room for a cup that runs about
    C0.index(w); return w;
  }
  skog() { // trees and rocks beside the hole
    const th = this.th, sum = th.skog.reduce((a, q) => a+q[1],0), sd = hash(this.spec.n ? [...this.spec.n].reduce((a, c) => a*31+c.charCodeAt(0)|0,7) : this.spec.seed|0,5), S = 58, own = this.circs.slice(), tat = this.spec.tat ?? th.tat;
    for (let j = 0; j*S < this.h; j++) for (let i = 0; i*S < this.w; i++) {
      const h = hash(i,j,sd), x = (i+.15+(h&255)/360)*S, y = (j+.15+(h>>>8&255)/360)*S, edge = Math.min(x,this.w-x,y,this.h-y), n = noise(x/210,y/210,sd)*.5+.5; let k = null, q = (h>>>16&1023)/1024*sum; for (const [a,b] of th.skog) { if ((q -= b) < 0) { k = a; break; } } k ||= th.skog[0][0];
      const o = OBJ[k], r = Math.max(o.t,o.c||0)+7; if (edge < 26 || (h>>>26)/64 > (edge < 90 ? .85 : n > .42 ? tat*1.5 : tat*.35)) continue;
      if (th.bas === M.vatten ? this.val('land',x,y) < 14 : 0) continue; if (Math.max(this.val('fair',x,y),this.val('green',x,y),this.val('sand',x,y),this.val('vatten',x,y),this.val('is',x,y),this.val('bro',x,y),this.val('gvatten',x,y),this.val('gbro',x,y),this.val('ofair',x,y)) > -r) continue;
      if (Math.abs(x-this.ox) < 80 && y > this.oy-120) continue; if (own.some(c => (c.x-x)*(c.x-x)+(c.y-y)*(c.y-y) < (Math.max(c.t,c.c||0)+r)*(Math.max(c.t,c.c||0)+r)) || this.spins.some(c => (c.x-x)*(c.x-x)+(c.y-y)*(c.y-y) < (c.l+r)*(c.l+r)) || this.movs.some(c => Math.abs((c.x1+c.x2)/2-x) < Math.abs(c.dx)+Math.abs(c.x1-c.x2)/2+c.r+r && Math.abs((c.y1+c.y2)/2-y) < Math.abs(c.dy)+Math.abs(c.y1-c.y2)/2+c.r+r) || this.zones.some(c => c.t !== 'flakt' && (c.x-x)*(c.x-x)+(c.y-y)*(c.y-y) < (c.l+r)*(c.l+r))) continue;
      this.put(k,x,y);
    }
  }
}
const len = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.sqrt((p[i][0]-p[i-1][0])*(p[i][0]-p[i-1][0])+(p[i][1]-p[i-1][1])*(p[i][1]-p[i-1][1])); return l; };
function vag(s) { // the whole way from tee to green in real units: the hole's own points and then its sections
  const k = s.k||stretch(s.p), P = s.p.map(q => [q[0],q[1]*k]), D = []; let e = P[P.length-1], f = P[P.length-2], dir = null; const rikt = () => { const x = e[0]-f[0], y = e[1]-f[1], L = Math.sqrt(x*x+y*y)||1; return [x/L,y/L]; };
  for (const q of s.d||[]) { const [n,o = {}] = typeof q === 'string' ? [q] : q, X = DEL[n](o), [a,b] = rikt(), T = { x:e[0], y:e[1], c:b, s:a, m:o.m ? -1 : 1, g:1 }, U = X.p.slice(1).map(([x,y]) => [T.x+x*T.m*T.c+y*T.s,T.y-x*T.m*T.s+y*T.c]); D.push({ ...X, T }); P.push(...U); e = P[P.length-1]; f = P[P.length-2]; }
  const o = s.g[1]||{}, [a,b] = o.rot === undefined || D.length ? rikt() : [sin1(o.rot),cos1(o.rot)]; return { k, P, D, L:len(P), T:{ x:e[0], y:e[1], c:b, s:a, m:o.m ? -1 : 1, g:1 } };
}
const stretch = p => { const l = len(p); return l < 640 ? 680/l : 1.06; }; // no green within reach of one shot
function curve(P) { // a soft line through the points, evenly sampled
  if (P.length < 2) return P; const out = []; for (let i = 0; i < P.length-1; i++) {
    const a = P[Math.max(0,i-1)], b = P[i], c = P[i+1], d = P[Math.min(P.length-1,i+2)], L = Math.sqrt((c[0]-b[0])*(c[0]-b[0])+(c[1]-b[1])*(c[1]-b[1])), n = Math.max(1,Math.ceil(L/Math.max(5,Math.min(14,(b[2]||40)*.3))));
    for (let k = 0; k < n+(i === P.length-2 ? 1 : 0); k++) { const t = k/n, q = j => .5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t); out.push([q(0),q(1),b[2]+(c[2]-b[2])*t]); } }
  return out;
}
function sdf(P, x, y) { // distance to the edge, positive inside
  let d = 1e9, s = false; for (let i = 0, j = P.length-1; i < P.length; j = i++) { const a = P[i], b = P[j], ex = b[0]-a[0], ey = b[1]-a[1], wx = x-a[0], wy = y-a[1]; let t = (wx*ex+wy*ey)/(ex*ex+ey*ey||1); t = t < 0 ? 0 : t > 1 ? 1 : t; const bx = wx-ex*t, by = wy-ey*t; d = Math.min(d,bx*bx+by*by); if (a[1] > y !== b[1] > y && x < ex*(y-a[1])/ey+a[0]) s = !s; }
  return s ? Math.sqrt(d) : -Math.sqrt(d);
}
const arc = (x, y, r, a, b, n = 14) => Array.from({ length:n+1 },(_, i) => { const t = a+(b-a)*i/n; return [x+sin1(t)*r,y+cos1(t)*r]; }); // turns, 0 = forward

// ---- the greens: small minigolf courses. (0,0) is the way in, y goes forward. o.a and o.b vary them ----
const GREEN = {
  oppen(b, o) { const r = o.r||125; if (b.th.bas === M.vatten) b.blob('land',0,r,r+46,r*1.15+46,.1); b.blob('green',0,r,r,r*1.15,.14); b.kulle(-r*.5,r*1.5,r*.9,o.h||12); b.kulle(r*.55,r*.6,r*.8,-(o.h||12)*.7); b.hal(o.x??40,r*(o.y??1.35)); b.mynt(-50,r*.7,0,34,2); },
  skal(b, o) { const r = o.r||150; b.room(arc(0,r-14,r,.62,1.38,22).map(p => p),0); b.kulle(o.x||0,r+10,r*.95,-(o.h||30)); b.hal(o.x||0,r+10); if (o.b) { b.studs(-60,r-50); b.studs(60,r-50); } b.mynt(-96,r+40); b.mynt(96,r+40); },
  vulkan(b, o) { const r = 150; b.room(arc(0,r-14,r,.62,1.38,22)); b.kulle(0,r+14,o.r||104,o.h||30); b.kulle(0,r+14,30,-9); b.hal(0,r+14); b.mynt(-104,r); b.mynt(104,r); b.mynt(0,r+130); },
  kvarn(b, o) { b.room([[-78,0],[-78,240],[-112,262],[-112,430],[112,430],[112,262],[78,240],[78,0]]); b.seg(-78,200,-20,200,7); b.seg(20,200,78,200,7); b.gate(-20,200,20,200,o.per||2.6,.42,0,'vinge'); b.deco.push({ k:'kvarnport', at:b.p(0,200) }); if (o.a) b.studs(0,300); b.hal(o.x??58,372); b.mynt(0,130); b.mynt(-70,372); },
  sick(b, o) { b.room([[-70,0],[-120,40],[-120,470],[120,470],[120,40],[70,0]]); const g = o.g||44; b.seg(-120,120,120-g*1.6,120); b.seg(120,235,-120+g*1.6,235); b.seg(-120,350,120-g*1.6,350); if (o.a) b.mov(-10,177,30,177,8,55,0,3.2); b.hal(-74,412); b.mynt(88,120); b.mynt(-88,235); b.mynt(88,350); },
  pinball(b, o) { b.room([[-64,0],[-140,60],[-140,330],[-80,410],[80,410],[140,330],[140,60],[64,0]]); for (const [x,y] of o.a ? [[0,120],[-72,180],[72,180],[0,240],[-90,280],[90,280]] : [[-62,130],[62,130],[0,195],[-80,255],[80,255]]) b.studs(x,y); b.hal(0,350); b.mynt(-100,120); b.mynt(100,120); b.mynt(0,150); },
  snurra(b, o) { b.room([[-60,0],[-125,60],[-125,420],[125,420],[125,60],[60,0]]); b.spin(0,175,o.n||2,o.n > 2 ? 92 : 100,o.w||.22); if (o.a) b.spin(0,300,2,60,-.35); b.hal(o.x||0,376); b.mynt(-96,175); b.mynt(96,175); b.mynt(-90,376); },
  bro(b, o) { b.room([[-80,0],[-135,40],[-135,430],[135,430],[135,40],[80,0]]); b.rect('gvatten',-131,120,131,265); const x = o.x??-60; b.rib('gbro',[[x,110],[x+(o.a||0),192],[x,275]],o.b||21); if (o.c) b.rib('gbro',[[-x,110],[-x,275]],14); b.hal(o.h??70,365); b.mynt(x,150,0,42,3); },
  hopp(b, o) { b.room([[-80,0],[-125,40],[-125,460],[125,460],[125,40],[80,0]]); b.rect('gvatten',-121,165,121,290); b.zon('fart',0,72,0,26,30); b.zon('hopp',0,140,0,17,46); if (o.a) b.rib('gbro',[[-100,150],[-100,305]],13); b.rect('gsand',-121,428,121,456); b.hal(o.x||0,385); b.mynt(0,190,0,40,3); },
  ror(b, o) { b.room([[-70,0],[-130,40],[-130,430],[130,430],[130,40],[70,0]]); b.seg(-130,190,130,190,6); const q = [[-85,140],[0,155],[85,140]], z = o.a ? [[0,235,0],[90,240,-.08],[-60,40,.5]] : [[80,240,-.1],[-60,40,.5],[-88,300,.2]]; q.forEach((p, i) => b.ror(p[0],p[1],...z[i],i)); b.seg(-40,300,40,300); b.hal(0,372); b.mynt(-85,100); b.mynt(85,100); b.mynt(-100,390); },
  vinkel(b, o) { b.room([[-66,0],[-66,250],[0,316],[290,316],[290,176],[66,176],[66,0]]); if (o.a) b.mov(150,206,150,226,8,0,34,2.6,0); if (o.b) b.studs(120,246); b.hal(236,246); b.mynt(0,80,0,56,3); b.mynt(150,290); },
  skjut(b, o) { b.room([[-64,0],[-130,60],[-130,440],[130,440],[130,60],[64,0]]); b.mov(-34,150,34,150,9,78,0,o.per||3.4); b.mov(-34,245,34,245,9,-78,0,(o.per||3.4)*.85); if (o.a) b.mov(-30,320,30,320,9,78,0,2.6); b.hal(o.x||0,390); b.mynt(0,198); b.mynt(-100,198); b.mynt(100,290); },
  band(b, o) { b.room([[-70,0],[-130,50],[-130,450],[130,450],[130,50],[70,0]]); b.rect('gvatten',94,110,126,340); b.rect('gvatten',-126,110,-94,340); b.zon('band',0,155,.25,28,92,{ v:95 }); b.zon('band',0,230,-.25,28,92,{ v:105 }); if (!o.a) b.zon('band',0,305,.25,28,92,{ v:95 }); for (const z of b.zones) if (z.t === 'band') { const l = z.l; z.l = z.b; z.b = l; } b.hal(o.x||0,396); b.mynt(0,192); b.mynt(0,268); },
  labyrint(b, o) { b.room([[-50,0],[-150,0],[-150,400],[150,400],[150,0],[50,0]]); const W = o.a ? [[-90,0,-90,140],[-90,200,30,200],[30,70,30,200],[90,130,150,130],[90,130,90,270],[-150,265,-40,265],[-40,265,-40,335],[30,270,90,270],[30,270,30,335]] : [[-50,0,-50,90],[-150,150,10,150],[70,60,70,210],[10,150,10,230],[-90,230,10,230],[100,255,150,255],[-90,300,-90,400],[-20,300,70,300],[-20,300,-20,400]]; for (const s of W) b.seg(...s); b.hal(o.a ? -96 : 26,o.a ? 330 : 350); b.mynt(o.a ? 120 : 110,o.a ? 90 : 120); b.mynt(-120,o.a ? 60 : 190); b.mynt(-120,350); },
  terrass(b, o) { b.room([[-80,0],[-125,50],[-125,470],[125,470],[125,50],[80,0]]); b.steg(110,190,o.h||20); if (!o.a) b.steg(275,350,o.h||20); b.studs(-70,235); b.studs(70,235); b.hal(o.x||0,412); b.mynt(0,235); b.mynt(-90,430); b.mynt(90,430); },
  on(b, o) { const r = o.r||118; b.blob('vatten',0,r+10,r+120,r+105,.12); b.blob('land',0,r+30,r+26,r+26,.06); b.blob('green',0,r+30,r,r,.08); b.kulle(0,r+30,r*1.2,o.h??-14); b.hal(o.x??18,r+46); b.studs(-r*.62,r+92); b.mynt(-40,r); b.mynt(46,r-20); if (o.a) { b.rib('bro',[[-20,-20],[0,40],[0,64]],16); } },
  bumerang(b, o) { b.room([[-60,0],[-60,270],...arc(75,270,135,-.22,.22,10),[210,270],[210,60],[90,60],[90,250],...arc(75,256,15,.2,-.2,4),[60,250],[60,0]]); if (o.a) b.mov(150,170,150,190,8,34,0,2.8); if (o.b) b.studs(75,340); b.hal(150,104); b.mynt(0,120); b.mynt(75,330); b.mynt(150,250); },
  slalom(b, o) { b.room([[-64,0],[-92,30],[-92,480],[92,480],[92,30],[64,0]]); for (let i = 0; i < 6; i++) b.obj(o.k||b.th.sten,i%2 ? 40 : -40,95+i*52,{ t:15, h:20 }); if (o.a) b.gate(-88,398,88,398,3,.4); b.hal(0,436); for (let i = 0; i < 3; i++) b.mynt(i%2 ? -48 : 48,95+i*104); },
  tratt(b, o) { b.room([[-110,0],[-110,120],[-24,230],[-24,265],[-110,300],[-110,430],[110,430],[110,300],[24,265],[24,230],[110,120],[110,0]]); if (o.a) b.gate(-22,248,22,248,2.8,.45); b.kulle(o.x||0,366,58,-12); b.hal(o.x||0,366); b.mynt(-80,60); b.mynt(80,60); b.mynt(0,180); },
  banken(b, o) { const pts = [[-62,0],[-62,210],...arc(110,210,172,-.25,.25,18),[282,60],[160,60],[160,210],...arc(110,210,50,.25,-.25,10),[62,0]]; b.room(pts); b.zon('fart',0,110,0,28,34); if (o.a) b.studs(222,170); b.hal(222,104); b.mynt(110,320); b.mynt(-16,300); b.mynt(236,300); },
  trehal(b, o) { b.room([[-70,0],[-140,50],[-140,450],[140,450],[140,50],[70,0]]); for (const s of [[-140,200,-104,200],[-68,200,-20,200],[20,200,68,200],[104,200,140,200]]) b.seg(...s,6); b.gate(-20,200,20,200,2.4,.6); b.seg(-44,200,-44,300); b.seg(44,200,44,300); b.rect('gsand',-136,250,-50,310); b.seg(44,300,100,340); b.kulle(0,360,70,-12); b.hal(0,365); b.mynt(-86,170); b.mynt(86,170); b.mynt(0,250); },
  karusell(b, o) { b.room([[-64,0],[-140,70],[-140,400],[-90,450],[90,450],[140,400],[140,70],[64,0]]); b.disc(0,200,o.r||100,o.w||.16); b.studs(0,200); if (o.a) { b.studs(-105,325); b.studs(105,325); } b.hal(o.x||0,392); b.mynt(-60,200); b.mynt(60,200); b.mynt(0,265); },
  grindar(b, o) { b.room([[-70,0],[-86,20],[-86,470],[86,470],[86,20],[70,0]]); const p = o.per||2.4; [110,205,300].forEach((y, i) => { b.gate(-82,y,82,y,p,.45,i*.22,'laser'); }); if (o.a) b.gate(-82,370,82,370,p,.4,.7,'laser'); b.hal(o.x||0,424); b.mynt(0,158); b.mynt(0,252); b.mynt(-50,345); },
  spiral(b, o) { const P = [[-60,-10]], A = [], B2 = []; b.room([[-60,0],[-60,60],...arc(20,190,172,.66,1.6,26),[60,24],[60,0]].slice(0,2).concat([[-150,130],[-150,330],[-70,410],[110,410],[190,330],[190,90],[110,10],[60,0]])); b.seg(60,0,60,130); b.seg(-60,60,-60,60); b.seg(60,130,-10,130); b.seg(-70,250,-70,180); b.seg(-70,250,-20,320); b.seg(-20,320,60,320); b.seg(60,320,115,260); b.seg(115,260,115,190); b.kulle(26,215,50,-10); b.hal(26,215); b.mynt(-110,220); b.mynt(20,366); b.mynt(150,220); } };

// ---- sections: the stretches that long holes are made of. (0,0) is where the last one ended and y goes on forward. o.a varies them ----
const DEL = {
  rak:o => ({ p:[[0,0],[0,520]], h:[['sand',-94,200,40,30],['sand',98,370,42,32],['obj','$trad',o.a ? 40 : -44,300],['mynt',0,150,0,90,3]] }),
  sving:o => ({ p:[[0,0],[0,90],[110,260],[-70,480],[-40,660]], h:[['obj','$trad',-10,250],['obj','$trad',30,470],['sand',190,280,40,40],['sand',-150,500,38,42],['mynt',96,220,-10,50,3],...(o.a ? [['studs',-60,430],['studs',10,360]] : [])] }),
  snett:o => ({ p:[[0,0],[0,140],[120,300],[230,440],[230,600]], h:[['sand',30,320,50,36],['obj','$sten',210,330,{ t:18 }],['sand',320,500,34,40],['mynt',60,220,40,54,4]] }),
  krok:o => ({ p:[[0,0],[0,250],[60,390],[200,460],[420,460]], h:[['obj','$trad',90,300],['obj','$trad',130,350],['obj','$trad',150,300],['sand',-50,440,44,50],['mynt',6,280,36,46,4],...(o.a ? [['studs',250,430],['studs',310,490]] : [])] }),
  harnal:o => ({ p:[[0,0],[0,280],[80,450],[260,520],[440,450],[520,280],[520,60]], h:[['obj','$stor',260,230],['sjo',260,380,90,46],['sand',10,460,46,40],['sand',510,460,46,40],['mynt',200,500,60,0,3],['obj','$trad',160,180],['obj','$trad',360,180]] }),
  back:o => ({ p:[[0,0],[-10,260],[0,520]], h:[['a',[[-660,230],[-400,262],[-130,285],[110,255],[400,290],[660,270]],o.a ? 52 : 34],['bro',[[-40,190],[-36,350]],22],['bro',[[52,186],[56,344]],15],['sand',70,440,38,28],['mynt',-38,230,0,40,3]] }),
  damm:o => ({ w:54, p:[[0,0],[-60,110],[-136,280],[-60,450],[0,560]], del:[[[0,0],[-60,110],[-136,280],[-60,450],[0,560]],[[0,0],[60,110],[136,280],[60,450],[0,560]]], h:[['vatten',0,280,74,112],['mynt',136,190,0,60,4],['obj','$sten',-136,300,{ t:15 }],...(o.a ? [['holme',0,280,36,40],['mynt',0,280]] : [])] }),
  oar:o => ({ p:[[0,0],[0,80],[60,300],[-40,500],[0,740]], del:[[[0,0],[0,110]],[[0,640],[0,740]]], h:[['sjo',0,370,210,250],['holme',70,280,70,58],['holme',-60,480,72,58],['bro',[[0,90],[60,250]],14],['bro',[[20,310],[-30,450]],14],['bro',[[-40,510],[0,660]],14],['studs',-60,480],['mynt',30,330,-20,40,3]] }),
  lang:o => ({ p:[[0,0],[0,300],[0,620]], del:[[[0,0],[0,120]],[[0,510],[0,620]]], h:[['sjo',0,315,190,205],['bro',[[0,100],[o.a ? 40 : 0,315],[0,530]],22],['mynt',o.a ? 20 : 0,200,o.a ? 10 : 0,60,4],['obj','$studs',-76,315],['obj','$studs',96,315]] }),
  sicksack:o => ({ w:60, p:[[0,0],[0,70],[160,220],[-90,400],[130,590],[70,740]], h:[['obj','$trad',30,210],['obj','$trad',60,390],['obj','$trad',10,580],['sand',230,230,34,36],['sand',-160,410,34,36],['mynt',130,200,-60,50,4]] }),
  sandhav:o => ({ p:[[0,0],[40,320],[0,640]], h:[['sand',0,320,180,220],['holme',50,250,62,50],['holme',-50,390,60,50],['holme',40,520,50,40],['mynt',50,250],['mynt',-50,390],['mynt',40,520]] }),
  isbana:o => ({ p:[[0,0],[0,330],[0,660]], h:[['is',0,330,150,230],['studs',-50,240],['studs',60,320],['studs',-40,420],['obj','$sten',30,480,{ t:14 }],['mynt',0,190,0,56,5],...(o.a ? [['snurra',0,330,2,54,.2]] : [])] }),
  kullar:o => ({ p:[[0,0],[-40,280],[0,580]], h:[['kulle',-60,160,110,o.a ? 30 : 22],['kulle',50,300,110,-22],['kulle',-50,440,120,o.a ? 32 : 24],['obj','$trad',50,180],['obj','$trad',-90,320],['sand',60,470,40,30],['mynt',-20,120,-6,100,4]] }),
  flipper:o => ({ w:100, p:[[0,0],[0,300],[0,600]], h:[['studs',0,170],['studs',-62,240],['studs',62,240],['studs',0,310],['studs',-62,380],['studs',62,380],['studs',0,450],['mynt',-34,205],['mynt',34,205],['mynt',-34,345],['mynt',34,345],['mynt',0,390]] }),
  snurr:o => ({ w:82, p:[[0,0],[0,300],[0,600]], h:[['snurra',-20,190,o.a ? 4 : 2,66,.17],['snurra',26,400,o.a ? 4 : 2,66,-.19],['mynt',-86,190],['mynt',90,400],['mynt',0,290,0,30,2]] }),
  mur:o => ({ w:84, p:[[0,0],[0,290],[0,580]], h:[['mur',-96,180,26,180],['mur',-26,310,96,310],['mur',-96,440,26,440],['sand',60,400,28,24],['mynt',62,180],['mynt',-60,310],['mynt',62,440]] }),
  blast:o => ({ p:[[0,0],[40,290],[0,580]], h:[['flakt',10,200,80,62,.25,240],['flakt',30,410,80,62,.75,240],['sand',110,250,36,46],['sand',-80,430,36,46],['mynt',10,150,8,70,5]] }),
  gata:o => ({ w:50, p:[[0,0],[0,90],[30,300],[0,560]], h:[...[120,200,280,360,440].flatMap((y, i) => [['obj','$trad',(i%2 ? -78 : -88)+(i === 2 ? 26 : 10),y],['obj','$trad',(i%2 ? 104 : 90)+(i === 2 ? 14 : 0),y+34]]),['fart',14,170,.02],['mynt',16,240,2,60,4]] }),
  hopp:o => ({ p:[[0,0],[0,320],[0,640]], del:[[[0,0],[0,240]],[[0,440],[0,640]]], h:[['sjo',0,340,190,96],['fart',0,130,0],['hopp',0,222,0,54],['bro',[[-86,210],[-86,470]],13],['mynt',0,280,0,46,4],...(o.a ? [['studs',-40,540],['studs',44,540]] : [])] }),
  djur:o => ({ w:80, p:[[0,0],[30,300],[0,600]], h:[['mov',0,170,22,170,13,84,0,6,0,'$djur',28],['mov',16,300,38,300,13,-88,0,7,.3,'$djur',28],['mov',0,430,22,430,13,84,0,5.4,.6,'$djur',28],['sand',-92,240,34,28],['mynt',14,235,2,130,3]] }),
  trafik:o => ({ p:[[0,0],[0,300],[0,600]], h:[['mov',-20,200,20,200,14,430,0,5,0,'$djur',26,1],['mov',-20,262,20,262,14,-430,0,6,.35,'$djur',26,1],['mov',-20,372,20,372,14,430,0,4.6,.6,'$djur',26,1],['mov',-20,434,20,434,14,-430,0,5.6,.1,'$djur',26,1],['mynt',-30,231,30,0,3],['mynt',-30,403,30,0,3]] }),
  karusell:o => ({ w:92, p:[[0,0],[0,300],[0,620]], h:[['skiva',-10,190,84,o.a ? .24 : .15],['skiva',10,420,84,o.a ? -.26 : -.17],['mynt',-10,190],['mynt',10,420],['mynt',-60,305,60,0,3]] }),
  rullband:o => ({ w:80, p:[[0,0],[0,290],[0,580]], h:[['rull',0,150,0,46,70,130],['rull',-36,300,.5,50,34,90],['rull',38,300,0,50,34,150],['rull',0,440,.25,30,74,90],['mynt',38,270,0,40,3],['studs',-86,440]] }),
  ror:o => ({ p:[[0,0],[0,320],[0,640]], h:[['ror',-50,170,-30,560,0],['ror',54,210,150,90,.5],['obj','$sten',0,300,{ t:18 }],['obj','$trad',-70,340],['obj','$trad',70,350],['sand',0,420,56,34],['mynt',-50,120],['mynt',-30,600]] }),
  delt:o => ({ w:58, p:[[0,0],[-140,150],[-200,330],[-130,510],[0,640]], del:[[[0,0],[-140,150],[-200,330],[-130,510],[0,640]]], h:[['sjo',60,320,130,170],['holme',40,220,44,40],['holme',70,420,46,40],['mynt',40,220],['mynt',70,420],['mynt',60,320],['sand',-200,430,34,30],['obj','$trad',-150,330]] }),
  ranna:o => ({ w:70, p:[[0,0],[0,300],[0,640]], h:[['racke',[[-64,90],[-46,130],[-46,520],[-64,560]]],['racke',[[64,90],[46,130],[46,520],[64,560]]],['fart',0,150,0],['fart',0,290,0],['fart',0,430,0],['mynt',0,220,0,140,3],...(o.a ? [['grind',-42,360,42,360,2.8,.4]] : [])] }),
  ring:o => ({ w:52, p:[[0,0],[70,100],[150,280],[70,460],[0,560]], del:[[[0,0],[-70,100],[-150,280],[-70,460],[0,560]],[[0,0],[70,100],[150,280],[70,460],[0,560]]], h:[['obj',o.a ? '$stor2' : '$stor',0,290],['obj','$trad',-60,220],['obj','$trad',60,350],['fart',-140,230,-.04],['mynt',-150,280,0,50,3],['sand',150,330,30,30]] }),
  mattor:o => ({ w:88, p:[[0,0],[0,300],[0,600]], h:[['hopp',-34,160,0,34,1.4],['hopp',38,230,-.05,34,1.4],['hopp',-30,330,.05,34,1.4],['hopp',36,430,0,34,1.4],['sand',0,280,44,26],['mynt',-34,220,72,70,2],['mynt',0,390,0,60,3]] }),
  stenar:o => ({ p:[[0,0],[0,260],[0,530]], h:[['obj','$sten',-34,140,{ t:18 }],['obj','$sten',38,210,{ t:18 }],['obj','$sten',-30,290,{ t:18 }],['obj','$sten',42,360,{ t:18 }],['obj','$sten',-36,430,{ t:18 }],['mynt',20,140,-6,76,4]] }),
  portar:o => ({ w:72, p:[[0,0],[0,300],[0,600]], h:[['grind',-76,180,76,180,2.8,.45,0,o.a ? 'laser' : 'grind'],['grind',-76,310,76,310,2.8,.45,.33,o.a ? 'laser' : 'grind'],['grind',-76,440,76,440,2.8,.45,.66,o.a ? 'laser' : 'grind'],['mynt',0,120,0,130,4]] }),
  knuff:o => ({ w:80, p:[[0,0],[0,300],[0,600]], h:[['mov',-28,160,28,160,10,66,0,3.4],['mov',-28,280,28,280,10,-66,0,4],['mov',-28,400,28,400,10,66,0,3],['mynt',0,220,0,120,3],['studs',-60,480],['studs',60,480]] }) };

// ---- the mad rules that change the course itself ----
function galet(b, kaos) {
  const L = b.vag.P, r = rng(hash(b.w,b.h,7)), ut = []; for (let i = 1; i < L.length; i++) { const [x0,y0] = L[i-1], [x1,y1] = L[i], l = Math.sqrt((x1-x0)*(x1-x0)+(y1-y0)*(y1-y0))||1; for (let t = 0; t < l; t += 10) ut.push([x0+(x1-x0)*t/l,y0+(y1-y0)*t/l,(x1-x0)/l,(y1-y0)/l]); }
  b.T = { x:0, y:0, c:1, s:0, m:1, g:1 }; const fri = (x, y, q) => { const [X,Y] = b.p(x,y); return !b.circs.some(c => (c.x-X)*(c.x-X)+(c.y-Y)*(c.y-Y) < (c.t+q)*(c.t+q)) && !b.spins.some(c => (c.x-X)*(c.x-X)+(c.y-Y)*(c.y-Y) < (c.l+q)*(c.l+q)) && b.val('vatten',X,Y) < 0 && (b.th.bas !== M.vatten || b.val('land',X,Y) > 10); };
  const langs = (steg, fn) => { for (let i = 16; i < ut.length-6; i += steg) { const [x,y,dx,dy] = ut[i+(r()*steg*.5|0)]||ut[i]; fn(x,y,dx,dy,(r()*2-1)*62); } };
  if (kaos.includes('flipper')) langs(8,(x, y, dx, dy, s) => { if (fri(x+dy*s,y-dx*s,22)) b.studs(x+dy*s,y-dx*s); });
  if (kaos.includes('kor')) langs(15,(x, y, dx, dy, s) => { const R1 = DJUR[b.spec.t], v = r() < .5 ? -1 : 1; b.mov(x-11,y,x+11,y,R1[1],dy*v*(70+r()*40),-dx*v*(70+r()*40),4+r()*4,r(),'$djur'); });
  if (kaos.includes('matta')) langs(13,(x, y, dx, dy, s) => { if (!fri(x+dy*s,y-dx*s,30)) return; const [X,Y] = b.p(x+dy*s*.8,y-dx*s*.8), a = (r()-.5)*.8, c = cos1(a/6.28), n = sin1(a/6.28), ux = dx*c+dy*n, uy = dy*c-dx*n; b.zones.push({ t:'hopp', x:X, y:Y, ux, uy:-uy, l:18, b:34, v:1.5 }); });
}

// ---- one hole ----
function build(s, kaos) {
  const b = new Bygg(s), th = b.th, w = s.w||72, sea = th.bas === M.vatten;
  const parts = s.del || [s.p]; // the fairway may be cut into pieces
  if (sea) for (const q of parts) b.rib('land',q,w+46,10); if (sea) b.blob('land',0,-8,120,80,.1);
  for (const q of parts) b.rib('fair',q,w,8); b.blob('fair',0,0,62,46,.04);
  const T0 = b.T, sak = h => { const [t,...a] = h;
    if (t === 'sjo') b.sjo(...a); else if (t === 'holme') b.holme(...a); else if (t === 'mur') b.seg(a[0],a[1],a[2],a[3],6); else if (t === 'racke') b.rail(a[0]); else if (t === 'skiva') b.disc(...a); else if (t === 'rull') b.zon('band',a[0],a[1],a[2]||0,a[3],a[4],{ v:a[5]||110 }); else if (t === 'smal') b.rib('fair',a[0],a[1]||40,4);
    else if (t === 'sand' || t === 'vatten' || t === 'is' || t === 'land' || t === 'fair') b.blob(t,a[0],a[1],a[2],a[3]||a[2]); else if (t === 'a') b.rib('vatten',a[0],a[1],5); else if (t === 'bro') b.rib('bro',a[0],a[1]||24);
    else if (t === 'kulle') b.kulle(...a); else if (t === 'obj') b.obj(...a); else if (t === 'studs') b.studs(...a); else if (t === 'fart') b.zon('fart',a[0],a[1],a[2]||0,30,26); else if (t === 'hopp') b.zon('hopp',a[0],a[1],a[2]||0,18,a[3]||44,{ v:a[4]||1 });
    else if (t === 'flakt') b.zon('flakt',a[0],a[1],a[4]||0,a[3],a[2],{ v:a[5]||260 }); else if (t === 'mov') b.mov(...a); else if (t === 'snurra') b.spin(a[0],a[1],a[2],a[3],a[4],8); else if (t === 'ror') b.ror(...a); else if (t === 'grind') b.gate(...a); else if (t === 'mynt') b.mynt(...a); else if (t === 'lada') b.lada(...a); };
  for (const h of s.h||[]) sak(h);
  for (const q of b.vag.D) { b.T = q.T; for (const r of q.del||[q.p]) { if (sea) b.rib('land',r,(q.w||w)+46,10); b.rib('fair',r,q.w||w,6); } for (const h of q.h||[]) { if (sea && h[0] === 'obj') b.blob('land',h[2],h[3],(OBJ[b.namn(h[1])].t||10)+34); sak(h); } }
  const g = s.g, o = g[1]||{}, P = s.p, e = P[P.length-1], T = { ...b.vag.T }; b.T = { ...T }; if (g[0] !== 'on' || o.a) { b.rib('fair',[[0,-60,w],[0,g[0] === 'on' ? -14 : 8,g[0] === 'on' ? 40 : 62]],w,0); if (sea) b.rib('land',[[0,-60,w+40],[0,10,100]],w); } GREEN[g[0]](b,o);
  if (!s.nolada) { b.lada(-26,-46); b.lada(26,-46); const n = P.length-1, i = Math.max(1,n>>1), q = P[i], r = P[i-1], mx = (q[0]+r[0])/2, my = (q[1]+r[1])/2; b.T = T0; if (!s.del) { b.lada(mx-28,my); b.lada(mx+28,my); } b.vag.D.forEach((q, i) => { if (i%2 && !q.del) { b.T = q.T; const m = q.p.length>>1, a = q.p[m], c = q.p[m-1]; b.lada((a[0]+c[0])/2-24,(a[1]+c[1])/2); b.lada((a[0]+c[0])/2+24,(a[1]+c[1])/2); } }); }
  b.T = T0; if (kaos && kaos.length) galet(b,kaos); return b.klar();
}

// ---- endless holes from a number ----
function slump(seed, t, dif = 1) {
  const r = rng(hash(seed,77)), pick = a => a[r()*a.length|0], R2 = (a, b) => Math.round(a+(b-a)*r()); if (t === undefined || t === null) t = r()*THEMES.length|0; const sea = t === 1;
  const names = Object.keys(GREEN).filter(n => n !== 'spiral'), g = pick(names), len = pick([660,700,760,840]), n = len < 700 ? 1 : len < 1200 ? 2 : 3, p = [[0,0]]; let x = 0; for (let i = 1; i <= n; i++) { x = Math.max(-190,Math.min(190,x+(n === 1 ? R2(-60,60) : R2(-170,170)))); p.push([x,Math.round(len*i/n)]); } if (n > 1) p[n][0] = Math.round((p[n][0]+p[n-1][0])/2);
  const o = { a:r() < .5 ? 1 : 0, m:r() < .5 ? 1 : 0, rot:0 }, h = [], on = i => { const k = Math.min(n-1,Math.floor(i*n)), u = i*n-k; return [p[k][0]+(p[k+1][0]-p[k][0])*u,p[k][1]+(p[k+1][1]-p[k][1])*u]; };
  for (let i = 0, m = R2(2,4+n); i < m; i++) { const u = .25+r()*.62, [cx,cy] = on(u), sd = r() < .5 ? -1 : 1, k = r(); if (cy < 170 || cy > len-90) continue;
    if (k < .4) h.push(['sand',cx+sd*R2(50,95),cy,R2(30,54),R2(24,42)]); else if (k < .52 && !sea) h.push(['vatten',cx+sd*R2(80,130),cy,R2(40,70),R2(36,60)]); else if (k < .66) h.push(['studs',cx+sd*R2(20,60),cy]); else if (k < .76) h.push(['fart',cx+sd*R2(0,30),cy,0]); else if (k < .86) h.push(['mov',cx-30,cy,cx+30,cy,10,60,0,3+r()*2]); else if (k < .93) h.push(['snurra',cx,cy,2,58,.2+r()*.1]); else h.push(['kulle',cx,cy,R2(80,130),R2(10,22)*sd]); }
  if (!sea && n > 1 && r() < .4) { const [,cy] = on(.5), y = cy+30; h.push(['a',[[-420,y-40],[-120,y],[120,y+18],[420,y-20]],26]); h.push(['bro',[[on(.5)[0],y-42],[on(.5)[0],y+44]],26]); }
  for (let i = 0; i < 4; i++) { const [cx,cy] = on(.3+i*.17); h.push(['mynt',cx+R2(-40,40),cy]); }
  const a = r(), s = r()*7*dif; const d = [], N = Object.keys(DEL).filter(n => n !== 'harnal' && (t === 2 || t === 5 || t === 8 || n !== 'isbana') && (n !== 'sandhav' || !sea)); for (let i = 0, m = r() < .3 ? 1 : 2; i < m; i++) d.push([N.splice(r()*N.length|0,1)[0],{ a:r() < .5 ? 1 : 0, m:r() < .5 ? 1 : 0 }]);
  return { n:'Slumphål '+(seed%9973), seed, t, p, d, w:R2(58,78), g:[g,{ a:o.a, m:o.m }], h, v:[Math.round(sin1(a)*s),Math.round(cos1(a)*s)] };
}
const PUTT = { oppen:2, skal:2, vulkan:2, kvarn:2, sick:3, pinball:2, snurra:2, bro:2, hopp:2, ror:3, vinkel:2, skjut:2, band:2, labyrint:3, terrass:2, on:2, bumerang:3, slalom:2, tratt:2, banken:2, trehal:2, karusell:2, grindar:2, spiral:3 };
function par(p, g, d, t = 0, k) { const l = vag({ p, g:[g], d, k }).L*(THEMES[t].g||1); return Math.max(1,Math.round(l/(l > 3300 ? 560 : 510)))+PUTT[g]; }
const parAv = s => s.par||par(s.p,s.g[0],s.d,s.t,s.k);
return { build, slump, par, parAv, vag, DEL, THEMES, DJUR, STOR, OBJ, GREEN, PUTT, curve };
})();
if (typeof module !== 'undefined') module.exports = Bana;

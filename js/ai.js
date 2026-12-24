// The computer players: they try shots in their head with the real physics and pick the best one. Also used to test every hole.
const Ai = (() => {
'use strict';
const C = typeof Core !== 'undefined' ? Core : require('./core.js'), { F, M, R } = C, TAU = Math.PI*2;
function field(w) { // how far it is to the cup from everywhere, around walls
  if (w.dist) return w.dist; const n = w.nx, N = n*w.ny, D = new Float32Array(N).fill(1e9), cost = new Float32Array(N), K = { [M.ruff]:1.35, [M.sand]:2, [M.gsand]:1.6, [M.vatten]:4, [M.sno]:1.5, [M.grus]:1.3 };
  for (let j = 0; j < w.ny; j++) for (let i = 0; i < n; i++) cost[j*n+i] = K[C.at(w,i*F,j*F)]||1;
  const block = (x1, y1, x2, y2, r, v) => { const q = r+R-1; for (let j = Math.max(0,Math.floor((Math.min(y1,y2)-q)/F)); j <= Math.min(w.ny-1,Math.ceil((Math.max(y1,y2)+q)/F)); j++) for (let i = Math.max(0,Math.floor((Math.min(x1,x2)-q)/F)); i <= Math.min(n-1,Math.ceil((Math.max(x1,x2)+q)/F)); i++) { const x = i*F, y = j*F, lx = x2-x1, ly = y2-y1, l2 = lx*lx+ly*ly; let t = l2 ? ((x-x1)*lx+(y-y1)*ly)/l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; if ((x-x1-lx*t)**2+(y-y1-ly*t)**2 < q*q) cost[j*n+i] = v; } };
  for (const s of w.segs) block(s.x1,s.y1,s.x2,s.y2,s.r,16); for (const c of w.circs) block(c.x,c.y,c.x,c.y,c.t,6);
  const hq = [], hd = []; const push = (o, d) => { let i = hq.length; hq.push(o); hd.push(d); while (i) { const p = i-1>>1; if (hd[p] <= d) break; hq[i] = hq[p]; hd[i] = hd[p]; i = p; } hq[i] = o; hd[i] = d; };
  const pop = () => { const o = hq[0], x = hq.pop(), d = hd.pop(), n = hq.length; if (n) { let i = 0; for (;;) { let c = i*2+1; if (c >= n) break; if (c+1 < n && hd[c+1] < hd[c]) c++; if (hd[c] >= d) break; hq[i] = hq[c]; hd[i] = hd[c]; i = c; } hq[i] = x; hd[i] = d; } return o; };
  const node = (x, y) => Math.max(0,Math.min(w.ny-1,Math.round(y/F)))*n+Math.max(0,Math.min(n-1,Math.round(x/F))), pipes = w.zones.filter(z => z.t === 'ror').map(z => [node(z.x2,z.y2),node(z.x,z.y)]);
  const s = node(w.cup.x,w.cup.y); D[s] = 0; push(s,0); const done = new Uint8Array(N);
  while (hq.length) { const o = pop(); if (done[o]) continue; done[o] = 1; const d = D[o], i = o%n, j = o/n|0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b || i+a < 0 || i+a >= n || j+b < 0 || j+b >= w.ny) continue; const q = o+b*n+a, e = d+F*(a && b ? 1.414 : 1)*(cost[o]+cost[q])/2; if (e < D[q]) { D[q] = e; push(q,e); } }
    for (const [x,y] of pipes) if (x === o && d+30 < D[y]) { D[y] = d+30; push(y,d+30); } }
  return w.dist = D;
}
const dist = (w, x, y) => field(w)[Math.max(0,Math.min(w.ny-1,Math.round(y/F)))*w.nx+Math.max(0,Math.min(w.nx-1,Math.round(x/F)))];
function value(w, b) { // about how many strokes are left from here
  if (b.d) return 0; const d = dist(w,b.x,b.y), m = C.at(w,b.x,b.y); return C.zone(w,b.x,b.y) ? .95+d/330 : 1.5+d*(w.g||1)/440+(m === M.sand ? .4 : m === M.fair || m === M.plat ? 0 : .13);
}
const SKILL = [{ n:26, ang:.055, pw:.12 }, { n:55, ang:.026, pw:.06 }, { n:120, ang:.011, pw:.028 }, { n:330, ang:0, pw:0 }];
class Plan {
  constructor(w, b, k, skill, rnd, kaos = []) { this.w = w; this.b = { ...b }; this.k = k; this.q = SKILL[skill]; this.rnd = rnd; this.solo = new C.Solo(w,kaos); this.f = C.langd(w,this.solo.z); this.i = 0; this.best = []; this.list = this.make(); }
  make() {
    const { w, b, q, rnd, f } = this, L = [], z = C.zone(w,b.x,b.y), n = Math.round(q.n*.62), wait = () => w.busy ? (rnd()*3|0)*70 : 0;
    if (z || dist(w,b.x,b.y) < 60) { // putt: straight at the cup, along the way there, and all around
      const c = Math.atan2(w.cup.y-b.y,w.cup.x-b.x), D = field(w); let x = b.x, y = b.y, g = c; for (let i = 0; i < 14; i++) { let bd = 1e9, bx = x, by = y; for (let a = 0; a < 16; a++) { const X = x+Math.cos(a/16*TAU)*12, Y = y+Math.sin(a/16*TAU)*12, d = dist(w,X,Y); if (d < bd) { bd = d; bx = X; by = Y; } } x = bx; y = by; } g = Math.atan2(y-b.y,x-b.x);
      const cd = Math.hypot(w.cup.x-b.x,w.cup.y-b.y);
      for (let i = 0; i < n; i++) { const m = i%4, a = m === 0 ? c+(rnd()-.5)*.09 : m === 1 ? g+(rnd()-.5)*.25 : rnd()*TAU, p = m === 0 && rnd() < .7 ? Math.min(1,.12+cd/520*(.75+rnd()*.7)) : .15+rnd()*.85; L.push({ a, w:p, c:3, s:0, k:wait() }); }
    } else {
      const D0 = dist(w,b.x,b.y), T = [w.cup]; for (const p of w.line) { const d = Math.hypot(p[0]-b.x,p[1]-b.y); if (d > 90 && dist(w,p[0],p[1]) < D0-60) T.push({ x:p[0], y:p[1] }); } const E = w.line[w.line.length-1]; T.push({ x:E[0], y:E[1] });
      const pw = C.MAT[C.at(w,b.x,b.y)].pw; for (let i = 0; i < n; i++) { let t = i%4 === 0 ? w.cup : i%4 === 1 ? T[T.length-1] : T[rnd()*T.length|0]; const d = Math.hypot(t.x-b.x,t.y-b.y), c = d > 335*pw*f ? 0 : d > 190*pw*f ? 1 : 2, u = c === 2 ? (1+pw)/2 : pw, roll = [70,40,14][c]*Math.min(1,d/200);
        L.push({ a:Math.atan2(t.y-b.y,t.x-b.x)+(rnd()-.5)*.12, w:Math.max(.08,Math.min(1,(d-roll*(rnd()*1.3))/(C.CLUBS[c].carry*u*f))), c, s:0, k:wait() }); }
    }
    return L;
  }
  shot(o) { return { a:[Math.round(Math.cos(o.a)*10000),Math.round(Math.sin(o.a)*10000)], w:Math.max(10,Math.min(1000,Math.round(o.w*1000))), c:o.c, s:[o.s||0,o.y||0] }; }
  step(n) { // tries n shots, says true when it has made up its mind
    while (n-- > 0) {
      if (this.i >= this.list.length) { if (this.fine) return true; this.fine = true; this.best.sort((a, b) => a.v-b.v); const m = Math.ceil(this.q.n*.38), L = []; for (let i = 0; i < m; i++) { const o = this.best[i%Math.min(3,this.best.length)].o, f = i < m/2 ? 1 : .35; L.push({ ...o, a:o.a+(this.rnd()-.5)*.07*f, w:Math.min(1,o.w*(1+(this.rnd()-.5)*.24*f)) }); } this.list = L; this.i = 0; if (!L.length) return true; continue; }
      const o = this.list[this.i++], r = this.solo.shoot(this.b,this.k+o.k,this.shot(o),1700); this.best.push({ o, v:value(this.w,r)+r.pen*1.1+(r.d ? 0 : 0)+o.k*.0004 });
    }
    return false;
  }
  pick() { this.best.sort((a, b) => a.v-b.v); const o = this.best[0].o, q = this.q, g = () => this.rnd()+this.rnd()-1, soft = this.b.n > 6 ? .5 : 1; return { ...this.shot({ ...o, a:o.a+g()*q.ang*soft, w:o.w*(1+g()*q.pw*soft) }), k:this.k+o.k, v:this.best[0].v }; }
}
return { Plan, field, dist, value };
})();
if (typeof module !== 'undefined') module.exports = Ai;

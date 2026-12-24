// Physics and rules. Every phone runs this and must get exactly the same answer, so only + - * / and sqrt are used
// on numbers that matter (sin, cos, pow and friends may differ between browsers). Also runs in Node for the tests.
const Core = (() => {
'use strict';
const TPS = 120, DT = 1/TPS, G = 240, R = 6, CUP = 11, SLOPE = 210, F = 8, C = 4;
const TAU = 6.283185307179586;

// ---- numbers that are the same everywhere ----
function sin1(t) { // t in turns
  t -= Math.floor(t); let s = 1; if (t >= .5) { t -= .5; s = -1; } if (t > .25) t = .5-t;
  const a = t*TAU, q = a*a; return s*a*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))));
}
const cos1 = t => sin1(t+.25);
function hash(a, b = 0, c = 0) {
  let h = Math.imul(a|0,0x9E3779B1)^Math.imul((b|0)+0x7F4A7C15,0x85EBCA6B)^Math.imul((c|0)+0x165667B1,0xC2B2AE35);
  h = Math.imul(h^h>>>15,0x2C1B3C6D); h = Math.imul(h^h>>>12,0x297A2D39); return (h^h>>>15)>>>0;
}
function rng(seed) { let a = seed>>>0; return () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15,1|a); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function noise(x, y, s = 0) { // smooth, -1..1
  const i = Math.floor(x), j = Math.floor(y), u = x-i, v = y-j, a = u*u*(3-2*u), b = v*v*(3-2*v), h = (p, q) => hash(p,q,s)/2147483648-1;
  return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;
}

// ---- ground ---- dec: constant braking, drag: braking that grows with speed, e: bounce, keep: speed left after a bounce, pw: shot power
const M = { ruff:0, fair:1, green:2, sand:3, vatten:4, is:5, tra:6, sno:7, gsand:8, grus:9, plat:10 };
const MAT = [
  { n:'Ruff', dec:210, drag:.7, e:.25, keep:.5, pw:.85 }, { n:'Fairway', dec:135, drag:.5, e:.38, keep:.58, pw:1 }, { n:'Green', dec:38, drag:.5, e:.3, keep:.52, pw:1 },
  { n:'Sand', dec:620, drag:3, e:0, keep:.1, pw:.6 }, { n:'Vatten', dec:0, drag:0, e:0, keep:0, pw:1 }, { n:'Is', dec:9, drag:.12, e:.4, keep:.95, pw:.95 },
  { n:'Brygga', dec:48, drag:.4, e:.5, keep:.85, pw:1 }, { n:'Djupsnö', dec:300, drag:1, e:.1, keep:.35, pw:.8 }, { n:'Sand', dec:300, drag:2, e:0, keep:.15, pw:1 },
  { n:'Grus', dec:190, drag:.7, e:.34, keep:.55, pw:.85 }, { n:'Plattor', dec:110, drag:.45, e:.44, keep:.62, pw:1 } ];

// carry in units at full power. sn, cs: sine and cosine of the take-off angle
const CLUBS = [
  { n:'Driver', carry:420, sn:.5150, cs:.8572 }, { n:'Järn', carry:280, sn:.6820, cs:.7314 },
  { n:'Wedge', carry:155, sn:.8829, cs:.4695 }, { n:'Putter', v:460 } ].map(c => (c.v || (c.v = Math.sqrt(c.carry*G/(2*c.sn*c.cs))), c));

const ITEMS = [null,
  { id:'stor', n:'Jätteboll', d:'Din boll blir enorm och knuffar undan alla' }, { id:'raket', n:'Raketslag', d:'Nästa slag går en tredjedel längre' },
  { id:'magnet', n:'Magnet', d:'Hålet drar till sig din boll' }, { id:'tval', n:'Såpa', d:'De andras bollar slutar nästan inte rulla' },
  { id:'vind', n:'Vindstöt', d:'Blåser bort de andra från hålet' }, { id:'bomb', n:'Smällare', d:'Landar hos den som ligger närmast hålet' },
  { id:'byt', n:'Platsbyte', d:'Byt plats med den som leder' }, { id:'skold', n:'Sköld', d:'Inget biter på dig en stund' }, { id:'dimma', n:'Dimma', d:'De andra ser nästan ingenting' },
  { id:'frys', n:'Djupfrys', d:'De andra fryser till is och kan inte slå' }, { id:'skalv', n:'Jordskalv', d:'Allas bollar skuttar i väg åt alla håll' }, { id:'kork', n:'Kork i hålet', d:'De andra kan inte komma i hål en stund' } ];

// Kaosgolf: one mad rule for each hole. f: only for more than one player, b: changes the course itself, s: needs items
const KAOS = [
  { id:'jatte', n:'Jättebollar', d:'Alla bollar är gigantiska' }, { id:'man', n:'Månhopp', d:'Bollen väger nästan ingenting' }, { id:'is', n:'Hal is överallt', d:'Inget vill sluta rulla' },
  { id:'studs', n:'Superstuds', d:'Bollen studsar som en hoppboll' }, { id:'tvart', n:'Tvärtom', d:'Siktet är spegelvänt: höger är vänster' }, { id:'bomb', n:'Bombregn', d:'Det smäller lite varstans' },
  { id:'magnet', n:'Magnetbollar', d:'Bollarna dras till varandra', f:1 }, { id:'sug', n:'Dammsugaren', d:'Hålet suger åt sig alla bollar' }, { id:'spring', n:'Hålet springer', d:'Hålet kan inte stå still' },
  { id:'storm', n:'Virvelstorm', d:'Vinden snurrar runt, runt' }, { id:'sakfest', n:'Sakfest', d:'Alla får nya föremål hela tiden', f:1, s:1 }, { id:'mork', n:'Strömavbrott', d:'Du har bara en ficklampa' },
  { id:'byt', n:'Hela havet stormar', d:'Alla byter plats var tjugonde sekund', f:1 }, { id:'knall', n:'Knallbollar', d:'Bollarna smäller när de krockar', f:1 }, { id:'fart', n:'Slå i farten', d:'Du får slå fast bollen rullar' },
  { id:'storhal', n:'Jättehålet', d:'Hålet är stort som en badbalja' }, { id:'flipper', n:'Flipperspel', d:'Studsare över hela banan', b:1 }, { id:'kor', n:'Djuren är lösa', d:'Någon glömde stänga grinden', b:1 },
  { id:'matta', n:'Studsmattor', d:'Hoppmattor över hela banan', b:1 }, { id:'yr', n:'Yr i mössan', d:'Siktet vinglar hit och dit' }, { id:'spok', n:'Spökbollar', d:'Bollen går rakt igenom träd och väggar' } ];
// what the one who is done can throw at the others, only for show: no ball is ever moved by it. cd: wait before the next one, fl: time in the air (ticks)
const RETAS = [null, { id:'tomat', n:'Tomat', cd:260, fl:66 }, { id:'pust', n:'Vindpust', cd:840, fl:40 }, { id:'banan', n:'Bananskal', cd:480, fl:60 }];

// ---- looking things up in a hole ----
let gh = 0, gx = 0, gy = 0;
function ground(w, x, y) { // height and slope at a point, answers in gh, gx, gy
  if (w.flat) { gh = gx = gy = 0; return; }
  const n = w.nx, fx = x/F, fy = y/F; let i = fx|0, j = fy|0; if (i < 0) i = 0; else if (i > n-2) i = n-2; if (j < 0) j = 0; else if (j > w.ny-2) j = w.ny-2;
  const u = fx-i, v = fy-j, o = j*n+i, h = w.hgt, a = h[o], b = h[o+1], c = h[o+n], d = h[o+n+1];
  gh = (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v; gx = ((b-a)*(1-v)+(d-c)*v)/F; gy = ((c-a)*(1-u)+(d-b)*u)/F;
}
const at = (w, x, y) => { const i = x/C|0, j = y/C|0; return i < 0 || j < 0 || i >= w.cw || j >= w.ch ? 0 : w.mat[j*w.cw+i]; };
const zone = (w, x, y) => { const i = x/C|0, j = y/C|0; return i < 0 || j < 0 || i >= w.cw || j >= w.ch ? 0 : w.zon[j*w.cw+i]; };
const HC = 48;
const near = (w, x, y) => w.hash[(y/HC|0)*w.hw+(x/HC|0)];
function index(w) { // which walls and trees are close to a square
  w.hw = Math.ceil(w.w/HC)+1; const hh = Math.ceil(w.h/HC)+1; w.hash = Array.from({ length:w.hw*hh },() => null);
  const put = (o, key, x1, y1, x2, y2) => { for (let j = Math.max(0,y1/HC|0); j <= Math.min(hh-1,y2/HC|0); j++) for (let i = Math.max(0,x1/HC|0); i <= Math.min(w.hw-1,x2/HC|0); i++) { const c = w.hash[j*w.hw+i] ||= { s:[], c:[], m:[], p:[], g:[], z:[], l:0 }; c[key].push(o); if (key === 'm' || key === 'p' || key === 'g' || o.t === 'disc' || o.t === 'band') c.l = 1; } }; // l: something is alive here
  const m = 2*R+4;
  for (const s of w.segs) put(s,'s',Math.min(s.x1,s.x2)-s.r-m,Math.min(s.y1,s.y2)-s.r-m,Math.max(s.x1,s.x2)+s.r+m,Math.max(s.y1,s.y2)+s.r+m);
  for (const c of w.circs) { const q = Math.max(c.t,c.c||0)+m; put(c,'c',c.x-q,c.y-q,c.x+q,c.y+q); }
  for (const o of w.movs) { const q = o.r+m, a = Math.abs(o.dx), b = Math.abs(o.dy); put(o,'m',Math.min(o.x1,o.x2)-a-q,Math.min(o.y1,o.y2)-b-q,Math.max(o.x1,o.x2)+a+q,Math.max(o.y1,o.y2)+b+q); }
  for (const o of w.spins) { const q = o.l+o.r+m; put(o,'p',o.x-q,o.y-q,o.x+q,o.y+q); } for (const o of w.gates) put(o,'g',Math.min(o.x1,o.x2)-o.r-m,Math.min(o.y1,o.y2)-o.r-m,Math.max(o.x1,o.x2)+o.r+m,Math.max(o.y1,o.y2)+o.r+m);
  for (const o of w.zones) { const q = o.t === 'ror' ? 20 : o.t === 'disc' ? o.r+2 : Math.sqrt(o.l*o.l+o.b*o.b)+2; put(o,'z',o.x-q,o.y-q,o.x+q,o.y+q); }
}
const TOM = { s:[], c:[], m:[], p:[], g:[], z:[], l:0 };
// where moving things are at tick k
const movAt = (o, k) => { const p = k*DT/o.per+(o.ph||0); let s, v; if (o.lin) { const f = p-Math.floor(p); s = f*2-1; v = 2/o.per; } else { s = sin1(p); v = cos1(p)*TAU/o.per; } return { x:o.dx*s, y:o.dy*s, vx:o.dx*v, vy:o.dy*v }; };
const spinAt = (o, k) => (o.ph||0)+o.w*k*DT; // turns
const gateShut = (o, k) => { const p = k*DT/o.per+(o.ph||0); return p-Math.floor(p) < o.on; };

// ---- bumping into things ----
let hit = 0; // how hard the last bump was
function bump(b, r, px, py, th, e, sx, sy) { // the ball against a round thing with radius th at px,py that moves with sx,sy
  let dx = b.x-px, dy = b.y-py; const q = r+th, d2 = dx*dx+dy*dy; if (d2 >= q*q) return false;
  let d = Math.sqrt(d2); if (d < 1e-6) { dx = 0; dy = 1; d = 1; } dx /= d; dy /= d; b.x = px+dx*(q+.01); b.y = py+dy*(q+.01);
  const vn = (b.vx-sx)*dx+(b.vy-sy)*dy; hit = 0;
  if (vn < 0) { hit = -vn; b.vx -= (1+e)*vn*dx; b.vy -= (1+e)*vn*dy; if (hit > 1) { b.r = 0; b.q = 0; } }
  return true;
}
function bumpSeg(b, r, x1, y1, x2, y2, th, e, sx = 0, sy = 0) {
  const lx = x2-x1, ly = y2-y1, l2 = lx*lx+ly*ly; let t = l2 ? ((b.x-x1)*lx+(b.y-y1)*ly)/l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return bump(b,r,x1+lx*t,y1+ly*t,th,e,sx,sy);
}
const inRect = (o, x, y) => { const dx = x-o.x, dy = y-o.y, a = dx*o.ux+dy*o.uy, s = -dx*o.uy+dy*o.ux; return a > -o.l && a < o.l && s > -o.b && s < o.b; };

// ---- the simulation ----
// Events: {t:'s',k,p,q,a:[x,y],w,c,s:[side,back]} a shot, {t:'i',k,p,q} use item, {t:'d',k,p,q} a player is gone. k = tick, p = player, q = running number
const ball = (w, i) => { const t = w.tees[i%w.tees.length]; return { x:t[0], y:t[1], z:0, vx:0, vy:0, vz:0, r:1, q:0, n:0, d:0, wt:0, mine:0, lx:t[0], ly:t[1], cx:0, cy:0, sy:0, lp:0, jc:0, tc:0, sq:0, tm:0, it:0, bg:0, rk:0, mg:0, sl:0, sk:0, fg:0, fz:0, kk:0, fl:0, co:0, gone:0, rt:0 }; };
const rad = (b, z) => b.bg || z.jatte ? R*2 : R;
const cupAt = (w, k, z) => z && z.spring ? { x:w.cup.x+w.fri*sin1(k/1130), y:w.cup.y+w.fri*.8*sin1(k/790) } : w.cup;
class Sim {
  constructor(w, o = {}) {
    this.w = w; this.o = { n:1, items:false, race:false, seed:1, wait:0, extra:6, cap:0, kaos:[], retas:0, ...o }; this.z = {}; for (const i of this.o.kaos) this.z[i] = 1; this.g = G*(w.g||1)*(this.z.man ? .6 : 1); this.max = w.par+this.o.extra; this.fx = []; this.seen = 0; this.ev = []; this.has = new Set(); this.keys = []; this.redo = 0;
    this.s = { k:0, b:Array.from({ length:this.o.n },(_, i) => ball(w,i)), box:w.boxes.map(() => 0), coin:w.coins.map(() => 0), bomb:[], skal:[], kast:[], first:0, over:0 }; this.keep();
  }
  keep() { this.keys.push(Sim.copy(this.s)); }
  static copy(s) { return { k:s.k, b:s.b.map(b => ({ ...b })), box:s.box.slice(), coin:s.coin.slice(), bomb:s.bomb.map(b => ({ ...b })), skal:s.skal.slice(), kast:s.kast.slice(), first:s.first, over:s.over }; }
  add(e) { // a new event, maybe from the past: then time is turned back to it
    const id = e.p+':'+e.q; if (this.has.has(id)) return false; this.has.add(id); let i = this.ev.length; while (i > 0 && Sim.after(this.ev[i-1],e)) i--; this.ev.splice(i,0,e);
    if (e.k < this.s.k) this.back(e.k); return true;
  }
  static after(a, b) { return a.k !== b.k ? a.k > b.k : a.p !== b.p ? a.p > b.p : a.q > b.q; }
  back(k) { while (this.keys.length > 1 && this.keys[this.keys.length-1].k > k) this.keys.pop(); this.s = Sim.copy(this.keys[this.keys.length-1]); this.redo++; }
  run(to) { while (this.s.k < to) this.step(); }
  say(t, x, y, v = 0, p = -1) { if (this.s.k >= this.seen) this.fx.push({ t, x, y, v, p }); }
  step() {
    const s = this.s, k = s.k; if (this.ev.length && this.ev[this.ev.length-1].k >= k) for (const e of this.ev) if (e.k === k) this.apply(e);
    if (!s.over) { for (let i = 0; i < s.b.length; i++) this.ball(s.b[i],i,k); if (s.b.length > 1) this.pairs(); this.things(k); this.rules(k); }
    if (k >= this.seen) this.seen = k+1; s.k++; if (s.k%30 === 0) this.keep();
  }
  apply(e) {
    const s = this.s, w = this.w, b = s.b[e.p]; if (!b || s.over) return;
    if (e.t === 'd') { if (!b.d) { b.gone = 1; b.d = s.k+1; } return; }
    if (e.t === 'b') { // teasing from the one who is done
      const q = RETAS[e.v]; if (!q || !this.o.retas || !b.d || b.gone || s.k < b.rt) return; const x = Math.max(16,Math.min(w.w-16,e.a[0])), y = Math.max(16,Math.min(w.h-16,e.a[1])); b.rt = s.k+q.cd; s.kast.push({ v:e.v, x, y, p:e.p, k:s.k+q.fl }); return this.say('kast',x,y,e.v,e.p);
    }
    if (b.d) return;
    if (e.t === 's') {
      if (b.wt || b.fz || b.n >= this.max) return; const v = launch(w,b,e); if (!v) return;
      Object.assign(b,v); b.n++; b.r = 0; b.q = 0; b.tm = 0; b.mine = 1; b.rk = 0; this.say('slag',b.x,b.y,e.w/1000,e.p);
    } else if (e.t === 'i' && b.it) this.item(b,e.p);
  }
  item(b, p) {
    const s = this.s, id = ITEMS[b.it].id, w = this.w; b.it = 0; this.say('sak',b.x,b.y,ITEMS.findIndex(o => o && o.id === id),p);
    const foes = s.b.filter(o => o !== b && !o.d && !o.wt && o.n > 0 && !o.sk), dist = o => (o.x-w.cup.x)*(o.x-w.cup.x)+(o.y-w.cup.y)*(o.y-w.cup.y);
    let lead = null; for (const o of foes) if (!lead || dist(o) < dist(lead)) lead = o;
    if (id === 'stor') b.bg = 1800; else if (id === 'raket') b.rk = 1; else if (id === 'magnet') b.mg = 2400; else if (id === 'skold') b.sk = 2400;
    else if (id === 'tval') for (const o of foes) o.sl = 1500;
    else if (id === 'dimma') for (const o of foes) o.fg = 840;
    else if (id === 'vind') for (const o of foes) { let dx = o.x-w.cup.x, dy = o.y-w.cup.y; const d = Math.sqrt(dx*dx+dy*dy)||1; o.vx += dx/d*230; o.vy += dy/d*230; o.vz = 80; o.r = 0; o.q = 0; o.tm = 0; if (!o.mine) o.mine = 0; }
    else if (id === 'frys') for (const o of foes) o.fz = 540; else if (id === 'kork') for (const o of foes) o.kk = 1080;
    else if (id === 'skalv') foes.concat(b.n && !b.d ? [b] : []).forEach((o, i) => { const a = hash(this.o.seed,s.k,i)/4294967296; o.vx += sin1(a)*130; o.vy += cos1(a)*130; o.vz = 95; o.z += .1; o.r = 0; o.q = 0; o.tm = 0; });
    else if (id === 'bomb') { const t = lead||b; s.bomb.push({ x:t.x, y:t.y, k:s.k+230, p }); }
    else if (id === 'byt' && lead) { for (const f of ['x','y','z']) { const v = b[f]; b[f] = lead[f]; lead[f] = v; } for (const o of [b,lead]) { o.vx = o.vy = o.vz = 0; o.r = 1; o.lx = o.x; o.ly = o.y; o.mine = 0; ground(w,o.x,o.y); o.z = gh; o.r = 0; o.q = 0; } if (b.n === 0) b.n = 0; }
  }
  ball(b, i, k) {
    if (b.d) return; const w = this.w, z = this.z; if (b.wt > 0) { if (--b.wt === 0) { b.x = b.lx; b.y = b.ly; b.vx = b.vy = b.vz = 0; ground(w,b.x,b.y); b.z = gh; b.r = 1; this.say('ny',b.x,b.y,0,i); } return; }
    if (b.sl) b.sl--; if (b.bg) b.bg--; if (b.mg) b.mg--; if (b.sk) b.sk--; if (b.fg) b.fg--; if (b.fz) b.fz--; if (b.fl) b.fl--; if (b.kk) b.kk--; if (b.lp) b.lp--; if (b.jc) b.jc--; if (b.tc) b.tc--; if (b.sq) b.sq--;
    const r = rad(b,z), c0 = near(w,b.x,b.y)||TOM; if (b.r && !c0.l) return; // nothing moves here and the ball lies still
    ground(w,b.x,b.y); let m = at(w,b.x,b.y); const air = b.z > gh+.02 || b.vz > 0; b.tm++;
    let sx = 0, sy = 0; // the surface moves: belts and turntables
    if (!air && c0.l) for (const o of c0.z) {
      if (o.t === 'disc') { const dx = b.x-o.x, dy = b.y-o.y; if (dx*dx+dy*dy < o.r*o.r) { sx = -o.w*TAU*dy; sy = o.w*TAU*dx; } }
      else if (o.t === 'band' && inRect(o,b.x,b.y)) { sx = o.ux*o.v; sy = o.uy*o.v; }
    }
    if (b.r) { if (sx || sy) { b.x += sx*DT; b.y += sy*DT; b.vx = sx; b.vy = sy; if (at(w,b.x,b.y) === M.vatten) return this.splash(b,i); } }
    else if (air) {
      b.vz -= this.g*DT; const high = b.z-gh; if (high > 8) { b.vx += (w.wx+b.cx)*DT; b.vy += (w.wy+b.cy)*DT; if (z.storm) { const a = k/1080; b.vx += sin1(a)*170*DT; b.vy += cos1(a)*170*DT; } }
      b.x += b.vx*DT; b.y += b.vy*DT; b.z += b.vz*DT; ground(w,b.x,b.y);
      if (b.z <= gh && b.vz <= 0) { m = at(w,b.x,b.y); this.land(b,m,i); if (b.wt) return; }
    } else {
      let ax = -SLOPE*gx, ay = -SLOPE*gy, vx = b.vx-sx, vy = b.vy-sy, v = Math.sqrt(vx*vx+vy*vy); const q = MAT[m], sl = (b.sl ? .25 : 1)*(z.is ? .16 : 1), dec = q.dec*sl, dr = q.drag*sl;
      if (b.mg) { const dx = w.cup.x-b.x, dy = w.cup.y-b.y, d = Math.sqrt(dx*dx+dy*dy); if (d < 170 && d > 1) { ax += dx/d*150; ay += dy/d*150; } }
      if (z.sug) { const cu = cupAt(w,k,z), dx = cu.x-b.x, dy = cu.y-b.y, d = Math.sqrt(dx*dx+dy*dy); if (d < 300 && d > 1) { const f = 210*(1-d/340); ax += dx/d*f; ay += dy/d*f; } }
      if (z.storm) { const a = k/1080; ax += sin1(a)*34; ay += cos1(a)*34; }
      const push = Math.sqrt(ax*ax+ay*ay);
      if (v < 7 && push < dec*1.12) { b.vx = sx; b.vy = sy; if (++b.q > 8) { b.r = 1; b.tm = 0; b.sy = 0; b.cx = b.cy = 0; if (b.mine) this.say('still',b.x,b.y,0,i); b.mine = 0; } }
      else { b.q = 0; if (v > 0) { const f = Math.max(0,v-(dec+dr*v)*DT)/v; vx *= f; vy *= f; } b.vx = vx+ax*DT+sx; b.vy = vy+ay*DT+sy; }
      b.x += b.vx*DT; b.y += b.vy*DT; ground(w,b.x,b.y); b.z = gh; m = at(w,b.x,b.y);
      if (m === M.vatten) return this.splash(b,i);
      if (b.tm > 2400) { b.r = 1; b.vx = b.vy = 0; b.tm = 0; b.mine = 0; }
    }
    if (b.x < 14 || b.y < 14 || b.x > w.w-14 || b.y > w.h-14) { this.say('ute',b.x,b.y,0,i); b.wt = 100; if (b.mine) b.n++; b.r = 0; return; }
    const c1 = near(w,b.x,b.y)||TOM; this.solids(b,r,i,k,c1); if (b.r) return; const h = b.z-gh;
    if (c1.z.length) for (const o of c1.z) {
      if (o.t === 'fart') { if (h < 3 && inRect(o,b.x,b.y)) { const a = b.vx*o.ux+b.vy*o.uy; if (a < 560) { b.vx += (o.ux*1700-(b.vx-a*o.ux)*4)*DT; b.vy += (o.uy*1700-(b.vy-a*o.uy)*4)*DT; } if (!b.jc) { this.say('fart',b.x,b.y,0,i); b.jc = 30; } } }
      else if (o.t === 'hopp') { if (h < 3 && !b.jc && inRect(o,b.x,b.y)) { const a = b.vx*o.ux+b.vy*o.uy; if (a > 60) { b.vz = (a*.5+40)*(o.v||1); b.z = gh+1; b.jc = 60; this.say('hopp',b.x,b.y,a,i); } } }
      else if (o.t === 'flakt') { if (h < 140 && inRect(o,b.x,b.y)) { b.vx += o.ux*o.v*DT; b.vy += o.uy*o.v*DT; b.q = 0; } }
      else if (o.t === 'ror') { const dx = b.x-o.x, dy = b.y-o.y; if (h < 9 && !b.tc && dx*dx+dy*dy < 225) { let v = Math.sqrt(b.vx*b.vx+b.vy*b.vy); v = v < 150 ? 150 : v > 330 ? 330 : v; b.x = o.x2; b.y = o.y2; ground(w,b.x,b.y); b.z = gh; b.vz = 0; b.vx = o.ux*v; b.vy = o.uy*v; b.tc = 60; this.say('ror',o.x,o.y,0,i); } }
    }
    if (b.wt) return; if (h < 5 && this.s.skal.length) for (const o of this.s.skal) { const dx = b.x-o.x, dy = b.y-o.y; if (dx*dx+dy*dy < 260 && o.p !== i) { this.s.skal = this.s.skal.filter(q => q !== o); this.say('halk',o.x,o.y,o.p,i); break; } } // only for show
    this.cup(b,i,k);
    if (k%6 === 0 && m !== M.vatten && !b.d) this.safe(b,h);
  }
  land(b, m, i) {
    const q = MAT[m], n = -b.vz, z = this.z; if (m === M.vatten) return this.splash(b,i);
    b.z = gh; const px = b.vx, py = b.vy; let keep = q.keep, e = q.e; if (z.is && keep < .85) keep = .85; if (z.studs) { if (keep < .84) keep = .84; if (e < .76) e = .76; } if (b.sy) { keep += b.sy*.3; if (keep < .05) keep = .05; if (keep > .97) keep = .97; }
    b.vx = b.vx*keep-gx*n*.7; b.vy = b.vy*keep-gy*n*.7; const v = Math.sqrt(px*px+py*py);
    if (b.sy < 0 && v > 1 && q.e) { b.vx += px/v*b.sy*85; b.vy += py/v*b.sy*85; } b.sy *= .35; if (b.sy < .03 && b.sy > -.03) b.sy = 0;
    b.vz = n*e; if (b.vz < 26) b.vz = 0; b.cx = b.cy = 0; this.say(m === M.sand || m === M.gsand ? 'sand' : 'studs',b.x,b.y,n,i);
  }
  splash(b, i) { this.say('plask',b.x,b.y,0,i); b.wt = 110; b.r = 0; b.vx = b.vy = b.vz = 0; if (b.mine) b.n++; }
  safe(b, h) { // remember the last good spot, for the ball that ends up in the water
    const w = this.w, x = b.x, y = b.y; if (h > 3 && zone(w,x,y)) return; if (x < 40 || y < 40 || x > w.w-40 || y > w.h-40) return;
    if (at(w,x-16,y) === M.vatten || at(w,x+16,y) === M.vatten || at(w,x,y-16) === M.vatten || at(w,x,y+16) === M.vatten) return;
    const c = near(w,x,y); if (c) { for (const o of c.c) { const dx = x-o.x, dy = y-o.y, q = o.t+R+4; if (dx*dx+dy*dy < q*q) return; } if (h > 3) for (const o of c.s) { const lx = o.x2-o.x1, ly = o.y2-o.y1, l2 = lx*lx+ly*ly; let t = l2 ? ((x-o.x1)*lx+(y-o.y1)*ly)/l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = x-o.x1-lx*t, dy = y-o.y1-ly*t, q = o.r+R+4; if (dx*dx+dy*dy < q*q) return; } }
    b.lx = x; b.ly = y;
  }
  solids(b, r, i, k, c) {
    const h = b.z-gh, v0 = Math.abs(b.vx)+Math.abs(b.vy), stu = this.z.studs ? 1.35 : 1;
    if (c.l) {
      for (const o of c.m) if (h < o.h) { const p = movAt(o,k); if (bumpSeg(b,r,o.x1+p.x,o.y1+p.y,o.x2+p.x,o.y2+p.y,o.r,.55,p.vx,p.vy)) { b.sq += 2; if (hit > 25) this.say('duns',b.x,b.y,hit,i); } }
      for (const o of c.p) if (h < o.h) { const dx = b.x-o.x, dy = b.y-o.y, q = o.l+r+o.r; if (dx*dx+dy*dy < q*q) { const a = spinAt(o,k), om = o.w*TAU; for (let j = 0; j < o.n; j++) { const c = cos1(a+j/o.n), s = sin1(a+j/o.n); let t = dx*c+dy*s; t = t < 0 ? 0 : t > o.l ? o.l : t; if (bump(b,r,o.x+c*t,o.y+s*t,o.r,.5,-om*s*t,om*c*t)) { b.sq += 2; if (hit > 25) this.say('duns',b.x,b.y,hit,i); } } } }
      for (const o of c.g) if (h < o.h && gateShut(o,k) && bumpSeg(b,r,o.x1,o.y1,o.x2,o.y2,o.r,.5)) { if (hit > 25) this.say('duns',b.x,b.y,hit,i); }
      if (b.sq > 60) { b.sq = 0; b.z = gh+1; b.vz = 135; b.r = 0; b.q = 0; } // squeezed: hop over
      if (b.r && !b.vx && !b.vy) return;
    }
    if (this.z.spok) return;
    if (b.fl < 46) for (const o of c.s) if (h < o.h && bumpSeg(b,r,o.x1,o.y1,o.x2,o.y2,o.r,o.e*stu)) { b.vx *= .985; b.vy *= .985; if (hit > 25) this.say(o.k === 'sten' ? 'duns' : 'kant',b.x,b.y,hit,i); }
    for (const o of c.c) {
      if (o.t && h < o.h && bump(b,r,o.x,o.y,o.t,o.e*stu)) { if (o.b) { const v = Math.sqrt(b.vx*b.vx+b.vy*b.vy)||1, u = Math.min(420,Math.max(v,o.b)); if (hit > 12) { b.vx *= u/v; b.vy *= u/v; this.say('poff',o.x,o.y,hit,i); } } else if (hit > 20) this.say('duns',b.x,b.y,hit,i); }
      if (o.c && !b.fl && h > 10 && h < o.h) { const dx = b.x-o.x, dy = b.y-o.y; if (dx*dx+dy*dy < o.c*o.c) { b.vx *= .955; b.vy *= .955; if (b.vz > 0) b.vz *= .96; if (v0 > 120 && k%14 === 0) this.say('lov',b.x,b.y,h,i); } }
    }
  }
  cup(b, i, k) {
    const w = this.w, z = this.z, cu = cupAt(w,k,z), dx = cu.x-b.x, dy = cu.y-b.y, d2 = dx*dx+dy*dy, cr = z.storhal ? 34 : b.bg || z.jatte ? CUP+5 : CUP; if (d2 > 1600 || d2 > 26*26 && !z.storhal || b.kk) return; const d = Math.sqrt(d2), v = Math.sqrt(b.vx*b.vx+b.vy*b.vy), h = b.z-gh;
    if (h < 5 && d < cr && v < (z.storhal ? 420 : 270)*(1-d/cr*.6) || h < 6 && b.vz < 0 && d < cr-3 && v < 300) { b.d = k+1; b.x = cu.x; b.y = cu.y; b.z = gh; b.vx = b.vy = b.vz = 0; b.r = 0; if (!this.s.first) this.s.first = k+1; return this.say('hal',b.x,b.y,b.n,i); }
    if (h > 1) return;
    if (d < cr*.75 && !b.lp) { b.vz = v*.14; b.vx *= .82; b.vy *= .82; b.lp = 14; this.say('kant',b.x,b.y,v,i); }
    else if (d < cr+3 && v < 60 && d > .5) { b.vx += dx/d*110*DT; b.vy += dy/d*110*DT; b.q = 0; }
  }
  pairs() { // balls hit each other
    const B = this.s.b, z = this.z, kr = z.knall ? 2.1 : 1; for (let i = 0; i < B.length; i++) for (let j = i+1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.d || b.d || a.wt || b.wt || !a.n || !b.n) continue; const ra = rad(a,z), rb = rad(b,z), q = ra+rb; let dx = b.x-a.x, dy = b.y-a.y, dz = (b.z+rb-a.z-ra)*.6; const d2 = dx*dx+dy*dy+dz*dz;
      if (z.magnet && d2 < 48400 && d2 > 4*q*q*.3 && !(a.r && b.r)) { const d = Math.sqrt(dx*dx+dy*dy)||1, f = 260*(1-d/260)*DT; if (!a.r) { a.vx += dx/d*f; a.vy += dy/d*f; } if (!b.r) { b.vx -= dx/d*f; b.vy -= dy/d*f; } }
      if (d2 >= q*q) continue;
      let d = Math.sqrt(d2); if (d < 1e-6) { dx = 1; dy = dz = 0; d = 1; } dx /= d; dy /= d; dz /= d; const ma = a.sk ? 60 : a.bg ? 6 : 1, mb = b.sk ? 60 : b.bg ? 6 : 1, mt = ma+mb, o = q-d;
      a.x -= dx*o*mb/mt; a.y -= dy*o*mb/mt; b.x += dx*o*ma/mt; b.y += dy*o*ma/mt;
      const vn = (b.vx-a.vx)*dx+(b.vy-a.vy)*dy+(b.vz-a.vz)*dz; if (vn >= 0) continue; const J = -1.92*vn*kr/(1/ma+1/mb);
      a.vx -= J/ma*dx; a.vy -= J/ma*dy; b.vx += J/mb*dx; b.vy += J/mb*dy; if (a.z > 2 || b.z > 2) { a.vz -= J/ma*dz; b.vz += J/mb*dz; }
      for (const c of [a,b]) if (c.r && c.vx*c.vx+c.vy*c.vy > 9) { c.r = 0; c.q = 0; c.tm = 0; c.mine = 0; }
      if (z.knall && vn < -14) { a.vz = 95; b.vz = 95; a.z += .2; b.z += .2; this.say('knall',(a.x+b.x)/2,(a.y+b.y)/2,-vn,i); }
      if (vn < -8) this.say('klack',(a.x+b.x)/2,(a.y+b.y)/2,-vn,j*8+i);
    }
  }
  things(k) { // coins, boxes and bangs
    const s = this.s, w = this.w, z = this.z;
    if (z.bomb && k > 500 && k%300 === 0) { const L = s.b.filter(b => !b.d && b.n), h = hash(this.o.seed,k,5); if (L.length) { const b = L[h%L.length], a = (h>>>8&255)/256, d = 24+(h>>>16&127)*.7; s.bomb.push({ x:Math.max(20,Math.min(w.w-20,b.x+sin1(a)*d)), y:Math.max(20,Math.min(w.h-20,b.y+cos1(a)*d)), k:k+230, p:-1 }); } }
    if (z.sakfest && k > 300 && k%780 === 0) s.b.forEach((b, i) => { if (!b.d && !b.it) { b.it = 1+hash(this.o.seed,i*8+3,k)%(ITEMS.length-1); this.say('lada',b.x,b.y,b.it,i); } });
    if (z.byt && k > 0 && k%2400 === 0) { const L = s.b.filter(b => !b.d && !b.wt && b.n && b.n < this.max); if (L.length > 1) { const a = L.map(b => [b.x,b.y,b.z,b.lx,b.ly]); L.forEach((b, i) => { [b.x,b.y,b.z,b.lx,b.ly] = a[(i+1)%a.length]; b.vx = b.vy = b.vz = 0; b.r = 0; b.q = 0; b.tm = 0; b.mine = 0; this.say('ror',b.x,b.y,1,s.b.indexOf(b)); }); } }
    if (s.kast.length) this.kasta(k);
    for (let i = 0; i < s.b.length; i++) { const b = s.b[i]; if (b.d || b.wt || !b.n) continue; ground(w,b.x,b.y); const h = b.z-gh; if (h > 26) continue;
      for (let j = 0; j < w.coins.length; j++) if (!s.coin[j]) { const c = w.coins[j], dx = b.x-c[0], dy = b.y-c[1]; if (dx*dx+dy*dy < 330) { s.coin[j] = 1; b.co++; this.say('mynt',c[0],c[1],j,i); } }
      if (this.o.items) for (let j = 0; j < w.boxes.length; j++) if (k >= s.box[j]) { const c = w.boxes[j], dx = b.x-c[0], dy = b.y-c[1]; if (dx*dx+dy*dy < 520) { s.box[j] = k+1100; if (!b.it) b.it = 1+hash(this.o.seed,j*8+i,k)%(ITEMS.length-1); this.say('lada',c[0],c[1],b.it,i); } }
    }
    if (s.bomb.length) { for (const o of s.bomb) if (o.k === k) { this.say('pang',o.x,o.y,0,o.p); for (const b of s.b) { if (b.d || b.wt || b.sk || !b.n) continue; let dx = b.x-o.x, dy = b.y-o.y; const d = Math.sqrt(dx*dx+dy*dy); if (d > 120) continue; if (d < 1) { dx = (w.w/2 > b.x ? 1 : -1); dy = .6; } else { dx /= d; dy /= d; } const v = 330*(1-d/160); b.vx += dx*v; b.vy += dy*v; b.vz = 130*(1-d/160); b.r = 0; b.q = 0; b.tm = 0; } } s.bomb = s.bomb.filter(o => o.k > k); }
  }
  kasta(k) { // what was thrown lands
    const s = this.s, w = this.w; for (const o of s.kast) { if (o.k !== k) continue; const id = RETAS[o.v].id, rr = id === 'tomat' ? 62 : 150; this.say(id,o.x,o.y,o.v,o.p); if (id === 'banan') { if (at(w,o.x,o.y) === M.vatten) continue; const egna = s.skal.filter(q => q.p === o.p); s.skal = s.skal.filter(q => egna.length < 3 || q !== egna[0]).concat([{ x:o.x, y:o.y, p:o.p }]); continue; }
      s.b.forEach((b, i) => { const dx = b.x-o.x, dy = b.y-o.y; if (!b.d && !b.wt && dx*dx+dy*dy < rr*rr) this.say('traff',b.x,b.y,o.v*8+o.p,i); }); }
    s.kast = s.kast.filter(o => o.k > k);
  }
  rules(k) {
    const s = this.s, o = this.o; let left = 0; for (const b of s.b) { if (!b.d && b.r && b.n >= this.max) { b.d = k+1; b.gone = b.gone||2; this.say('upp',b.x,b.y,0,s.b.indexOf(b)); } if (!b.d) left++; }
    if (!left || o.wait && s.first && k > s.first+o.wait*TPS || o.cap && k > o.cap*TPS) { s.over = k+1; for (const b of s.b) if (!b.d) { b.gone = 3; } this.say('slut',0,0); }
  }
  left() { const s = this.s, o = this.o; let t = Infinity; if (o.wait && s.first) t = (s.first+o.wait*TPS-s.k)/TPS; if (o.cap) t = Math.min(t,(o.cap*TPS-s.k)/TPS); return t; }
  score(i) { const b = this.s.b[i]; return b.d && !b.gone ? b.n : Math.max(b.n+1,this.max); } // strokes that count
}
function launch(w, b, e) { // what a shot does to the ball, also used for the aiming line
  const l = Math.sqrt(e.a[0]*e.a[0]+e.a[1]*e.a[1]); if (!l) return null; const dx = e.a[0]/l, dy = e.a[1]/l, m = MAT[at(w,b.x,b.y)], c = zone(w,b.x,b.y) ? 3 : e.c, q = CLUBS[c];
  if (c === 3) return { vx:dx*q.v*e.w/1000*(b.rk ? 1.2 : 1), vy:dy*q.v*e.w/1000*(b.rk ? 1.2 : 1), vz:0, cx:0, cy:0, sy:0, fl:0 };
  const pw = e.w/1000*(b.rk ? 1.35 : 1)*(c === 2 ? (1+m.pw)/2 : m.pw), v = q.v*Math.sqrt(pw), s = e.s||[0,0];
  return { vx:dx*v*q.cs, vy:dy*v*q.cs, vz:v*q.sn, cx:-dy*s[0]*.8, cy:dx*s[0]*.8, sy:s[1]/100, fl:60 }; // fl: a lofted shot gets over the rail it lies against and out from under the tree
}
// one ball alone, for aiming lines and the computer players
class Solo extends Sim { constructor(w, kaos = []) { super(w,{ n:1, extra:99, kaos }); this.seen = 1e12; }
  shoot(b, k, e, max = 1500, trail) { const s = this.s, o = { ...b, n:b.n||1, it:0 }; s.k = k; s.b[0] = o; s.first = 0; s.over = 0; const v = launch(this.w,o,e); Object.assign(o,v); o.r = 0; o.q = 0; o.tm = 0; o.mine = 1; o.rk = 0; o.n++;
    const n0 = o.n; let t = 0; while (t++ < max && !o.d && !o.r && !o.wt) { this.ball(o,0,s.k++); if (trail && t%trail[0] === 0) trail.push([o.x,o.y,o.z]); } o.pen = o.n-n0; if (o.wt) { o.x = o.lx; o.y = o.ly; } o.t = t; return o; } }
const langd = (w, z) => 1/((w.g||1)*(z && z.man ? .6 : 1)); // how much longer the shots fly here
return { TPS, DT, G, R, CUP, F, C, M, MAT, CLUBS, ITEMS, KAOS, RETAS, cupAt, rad, langd, sin1, cos1, hash, rng, noise, ground:(w, x, y) => { ground(w,x,y); return [gh,gx,gy]; }, at, zone, index, movAt, spinAt, gateShut, Sim, Solo, launch };
})();
if (typeof module !== 'undefined') module.exports = Core;

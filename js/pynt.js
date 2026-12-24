// Flags for the hole and plates for the names. Only for looks.
const Pynt = (() => {
'use strict';
const TAU = Math.PI*2, FW = 72, FH = 48, bilder = {}, REGN = ['#ff4d3d','#ff9a3d','#ffe14d','#4fd06a','#37b9f1','#8a5cff'];
const hjarta = (x, r) => { x.beginPath(); x.moveTo(0,r*.9); x.bezierCurveTo(-r*1.5,-r*.2,-r*.7,-r*1.2,0,-r*.4); x.bezierCurveTo(r*.7,-r*1.2,r*1.5,-r*.2,0,r*.9); x.closePath(); };
const krona = (x, r) => { x.beginPath(); for (const [a,b] of [[-1,.7],[-1.1,-.5],[-.5,.05],[0,-.85],[.5,.05],[1.1,-.5],[1,.7]]) x.lineTo(a*r,b*r); x.closePath(); };
const fyll = (x, c) => { x.fillStyle = c; x.fillRect(0,0,FW,FH); };
const FLAGG = {
  rod(x) { fyll(x,'#ff4030'); }, bla(x) { fyll(x,'#2f8cf0'); }, vit(x) { fyll(x,'#ffffff'); x.fillStyle = '#5a6478'; x.font = '400 17px "Titan One",sans-serif'; x.textAlign = 'center'; x.fillText('Jag ger',38,22); x.fillText('upp',38,39); },
  rutig(x) { fyll(x,'#ffffff'); x.fillStyle = '#20242e'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i+j)%2) x.fillRect(i*12,j*12,12,12); }, svensk(x) { fyll(x,'#1f66c1'); x.fillStyle = '#ffd42e'; x.fillRect(0,19,FW,10); x.fillRect(22,0,10,FH); },
  prick(x) { fyll(x,'#ff7fb8'); x.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i*16+(j%2 ? 14 : 6),j*14+4,4.4,0,TAU); x.fill(); } },
  pirat(x) { fyll(x,'#1d2029'); x.save(); x.translate(38,21); x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(-15,8); x.lineTo(15,20); x.moveTo(15,8); x.lineTo(-15,20); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(0,-2,11,0,TAU); x.fill(); x.fillRect(-6,4,12,9); x.fillStyle = '#1d2029'; for (const k of [-4.4,4.4]) { x.beginPath(); x.arc(k,-2,3.1,0,TAU); x.fill(); } x.fillRect(-2.6,8,1.4,5); x.fillRect(1.2,8,1.4,5); x.restore(); },
  hjarta(x) { fyll(x,'#fff3f7'); x.save(); x.translate(38,25); x.fillStyle = '#ff3f6f'; hjarta(x,15); x.fill(); x.restore(); }, regn(x) { REGN.forEach((c, i) => { x.fillStyle = c; x.fillRect(0,i*8,FW,8.4); }); },
  fika(x) { fyll(x,'#ffe0b0'); x.save(); x.translate(35,26); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(13,2,7,-1.4,1.4); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-14,-8,27,22,6); x.fill(); x.fillStyle = '#7a4a24'; x.fillRect(-11,-8,21,5); x.strokeStyle = '#b98a5b'; x.lineWidth = 2.4; for (const k of [-6,1,8]) { x.beginPath(); x.moveTo(k,-12); x.quadraticCurveTo(k+4,-16,k,-20); x.stroke(); } x.restore(); },
  banan(x) { fyll(x,'#6a4bd6'); x.save(); x.translate(38,18); x.rotate(-.3); x.strokeStyle = '#ffd83d'; x.lineWidth = 10; x.lineCap = 'round'; x.beginPath(); x.arc(0,-4,17,.35,2.6); x.stroke(); x.fillStyle = '#5b3a1c'; x.beginPath(); x.arc(17,3,3.6,0,TAU); x.arc(-15,6,3.4,0,TAU); x.fill(); x.restore(); },
  eld(x) { fyll(x,'#20242e'); for (const [c,h] of [['#ff4d1e',1],['#ffb21e',.7],['#fff0a0',.4]]) { x.fillStyle = c; x.beginPath(); x.moveTo(0,FH); for (let i = 0; i <= 6; i++) { x.lineTo(i*12,FH-(i%2 ? 40 : 18)*h); } x.lineTo(FW,FH); x.fill(); } },
  krona(x) { fyll(x,'#5a2fa0'); x.fillStyle = '#ffc93d'; x.fillRect(0,0,FW,5); x.fillRect(0,FH-5,FW,5); x.save(); x.translate(38,25); krona(x,14); x.fill(); x.restore(); } };
function flagga(f) { // the cloth, 72 x 48
  let c = bilder[f]; if (!c) { c = bilder[f] = document.createElement('canvas'); c.width = FW; c.height = FH; (FLAGG[f]||FLAGG.rod)(c.getContext('2d')); } return c;
}
function vaja(x, f, X, Y, w, h, t, dir = 1) { // the cloth in the wind, hanging from X,Y
  const c = flagga(f), n = 12; for (let i = 0; i < n; i++) { const a = i/n, y = Math.sin(t*5.2-a*6.4)*a*3.4, s = Math.cos(t*5.2-a*6.4); x.drawImage(c,a*FW,0,FW/n+.6,FH,dir > 0 ? X+a*w : X-(a+1/n)*w,Y+y,w/n+.5,h); x.fillStyle = s > 0 ? `rgba(255,255,255,${s*.2*a})` : `rgba(0,0,20,${-s*.22*a})`; x.fillRect(dir > 0 ? X+a*w : X-(a+1/n)*w,Y+y,w/n+.3,h); }
}
// a plate with a name, the middle at 0,0. c: the player's colour. Gives back the width
function skylt(x, n, f, c, t = 0, stor = 1) {
  x.save(); x.scale(stor,stor); x.font = '600 11.5px Fredoka,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = f !== 'std', tw = x.measureText(n).width+(s ? 27 : 13), box = (r = 9, o = 0) => { x.beginPath(); x.roundRect(-tw/2-o,-9-o,tw+o*2,18+o*2,r+o); }; let ink = '#fff', kant = null;
  if (!s) { x.fillStyle = c; box(); x.globalAlpha = .92; x.fill(); x.globalAlpha = 1; } else {
    if (f === 'tra') { x.fillStyle = '#6b431f'; box(4,1.6); x.fill(); x.fillStyle = '#b57b43'; box(4); x.fill(); x.strokeStyle = 'rgba(90,50,20,.5)'; x.lineWidth = 1; for (const y of [-4,1,5]) { x.beginPath(); x.moveTo(-tw/2+3,y); x.quadraticCurveTo(0,y+2,tw/2-3,y); x.stroke(); } kant = '#5b3614'; }
    else if (f === 'ko') { x.fillStyle = '#fff'; box(); x.fill(); x.save(); box(); x.clip(); x.fillStyle = '#d3d8e2'; for (let i = 0; i < tw/11; i++) { x.beginPath(); x.ellipse(-tw/2+i*11+4,(i*7)%14-7,5,4,i,0,TAU); x.fill(); } x.restore(); x.strokeStyle = '#2b2f3a'; x.lineWidth = 1.8; box(); x.stroke(); ink = '#1d2029'; }
    else if (f === 'varning') { x.save(); box(4,2.4); x.clip(); x.fillStyle = '#20242e'; x.fillRect(-tw,-20,tw*2,40); x.fillStyle = '#ffc91e'; for (let i = -3; i < tw/9+3; i++) { x.beginPath(); x.moveTo(-tw/2+i*12,12); x.lineTo(-tw/2+i*12+6,12); x.lineTo(-tw/2+i*12+18,-12); x.lineTo(-tw/2+i*12+12,-12); x.fill(); } x.restore(); x.fillStyle = '#20242e'; x.beginPath(); x.roundRect(-tw/2+1,-7,tw-2,14,3); x.fill(); ink = '#ffd94a'; }
    else if (f === 'hjarta') { x.fillStyle = '#ff5f9a'; box(); x.fill(); x.fillStyle = '#ffb3d0'; for (const [k,y,r] of [[-tw/2+1,-8,5],[tw/2-2,-8,4],[tw/2+2,6,3.4]]) { x.save(); x.translate(k,y+Math.sin(t*4+k)*.8); hjarta(x,r); x.fill(); x.restore(); } }
    else if (f === 'is') { const g = x.createLinearGradient(0,-9,0,9); g.addColorStop(0,'#f2fdff'); g.addColorStop(1,'#8fdcff'); x.fillStyle = g; box(5); x.fill(); x.fillStyle = '#c9f1ff'; for (let i = 0; i < tw/9-1; i++) { x.beginPath(); x.moveTo(-tw/2+i*9+3,8); x.lineTo(-tw/2+i*9+7,15-(i%3)*2); x.lineTo(-tw/2+i*9+10,8); x.fill(); } ink = '#1a5a86'; }
    else if (f === 'neon') { x.fillStyle = '#12143a'; box(); x.fill(); const p = Math.sin(t*5) > -.9; x.strokeStyle = p ? '#ff4fd8' : '#7a2a70'; x.lineWidth = 2; box(9,1); x.stroke(); x.globalAlpha = .35; x.lineWidth = 5; x.stroke(); x.globalAlpha = 1; ink = '#7df4ff'; }
    else if (f === 'regn') { const g = x.createLinearGradient(-tw/2,0,tw/2,0); for (let i = 0; i < 7; i++) g.addColorStop(i/6,REGN[(i+Math.floor(t*3))%6]); x.fillStyle = g; box(); x.fill(); kant = 'rgba(20,20,50,.65)'; }
    else if (f === 'eld') { for (const [q,o] of [['#ff4d1e',9],['#ffb21e',5]]) { x.fillStyle = q; x.beginPath(); x.moveTo(-tw/2,6); for (let i = 0; i <= 10; i++) x.lineTo(-tw/2+i*tw/10,-7-(i%2 ? o+Math.sin(t*9+i*2)*2.4 : 0)); x.lineTo(tw/2,6); x.fill(); } x.fillStyle = '#c8310e'; box(); x.fill(); }
    else if (f === 'guld') { const g = x.createLinearGradient(0,-9,0,9); g.addColorStop(0,'#fff0a8'); g.addColorStop(.5,'#ffc933'); g.addColorStop(1,'#d99200'); x.fillStyle = '#8a5a00'; box(9,1.4); x.fill(); x.fillStyle = g; box(); x.fill(); x.save(); box(); x.clip(); const a = (t*.5%1.6)*tw*1.4-tw*.8; x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.moveTo(a,-10); x.lineTo(a+9,-10); x.lineTo(a+3,10); x.lineTo(a-6,10); x.fill(); x.restore(); ink = '#4a2f00'; }
    else { x.fillStyle = '#ffc93d'; box(9,1.8); x.fill(); x.fillStyle = '#5a2fa0'; box(); x.fill(); x.save(); x.translate(0,-15); x.fillStyle = '#ffc93d'; krona(x,6.4); x.fill(); x.restore(); }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(-tw/2+9.4,0,5.4,0,TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.arc(-tw/2+9.4,0,4,0,TAU); x.fill(); }
  if (kant) { x.strokeStyle = kant; x.lineWidth = 2.6; x.lineJoin = 'round'; x.strokeText(n,s ? 6 : 0,.8); } x.fillStyle = ink; x.fillText(n,s ? 6 : 0,.8); x.restore(); return tw*stor;
}
return { flagga, vaja, skylt, FLAGG, krona };
})();

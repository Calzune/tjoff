// Draws the app icons with the game's own ball. node tools/ikon.js (needs playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname,'..');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.setContent('<canvas></canvas>'); for (const f of ['core','pryl','gubbe']) await p.addScriptTag({ content:fs.readFileSync(path.join(R,'js',f+'.js'),'utf8') });
  for (const [n,s,z,runt] of [['ikon-512',512,1,1],['ikon-192',192,1,1],['ikon-180',180,1,0],['ikon-mask',512,.8,0]]) {
    const u = await p.evaluate(([s,z,runt]) => { const c = document.querySelector('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.scale(s/512,s/512); if (runt) { x.beginPath(); x.roundRect(0,0,512,512,112); x.clip(); }
      x.fillStyle = '#8ed44f'; x.fillRect(0,0,512,512); x.fillStyle = '#a4e566'; x.save(); x.translate(256,256); x.rotate(-.2); for (let i = -6; i < 6; i++) for (let j = -6; j < 6; j++) if ((i+j)&1) x.fillRect(i*86,j*86,86,86); x.restore(); x.translate(256,256); x.scale(z,z); x.translate(-256,-256);
      x.lineCap = x.lineJoin = 'round'; x.fillStyle = 'rgba(18,53,43,.25)'; x.beginPath(); x.ellipse(262,428,150,34,0,0,7); x.fill(); // shadow
      x.strokeStyle = '#12352b'; x.lineWidth = 46; const L = [[118,150,72,96],[256,104,256,40],[394,150,440,96]]; const pil = () => { for (const [a,b,c,d] of L) { x.beginPath(); x.moveTo(a,b); x.lineTo(c,d); x.stroke(); } }; pil(); x.strokeStyle = '#ffc933'; x.lineWidth = 24; pil();
      x.fillStyle = '#12352b'; x.beginPath(); x.arc(256,290,154,0,7); x.fill(); Gubbe.boll(x,0,256,290,141,-.25); return c.toDataURL('image/png'); },[s,z,runt]); fs.writeFileSync(path.join(R,'img',n+'.png'),Buffer.from(u.split(',')[1],'base64'));
  } await b.close();
})();

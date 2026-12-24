// Everything that can be collected. Only for looks: nothing here changes how the ball flies.
// pris: coins. krav: [stat, amount] gives it for free when reached.
const Pryl = (() => {
const STAT = { hal:'Klara {n} hål', birdie:'Gör {n} birdies eller bättre', eagle:'Gör {n} eagles eller bättre', chip:'Slå i bollen utifrån green {n} gånger', plask:'Plaska i vattnet {n} gånger', vinst:'Vinn {n} rundor mot andra', knuff:'Knuffa andras bollar {n} gånger', mynt:'Plocka {n} mynt på banorna', dag:'Spela dagens bana {n} dagar', stjarna:'Samla {n} stjärnor', v0:'Klara alla hål på Sommarängen', v1:'Klara alla hål i Skärgården', v2:'Klara alla hål i Fjällvärlden', v3:'Klara alla hål i Kaktusdalen', v4:'Klara alla hål på Nöjesfältet', v5:'Klara alla hål i Neonstaden', v6:'Klara alla hål i Spökskogen', v7:'Klara alla hål i Dinodalen', v8:'Klara alla hål på Rymdbasen', sak:'Använd {n} föremål', kaos:'Klara {n} hål i Kaosgolf', regler:'Klara {n} olika kaosregler', traff:'Träffa andra {n} gånger när du retas', titel:'Få {n} titlar efter rundor' };
const krav = (t, n) => n === 1 && { birdie:'Gör en birdie', eagle:'Gör en eagle eller bättre', chip:'Slå i bollen utifrån green', vinst:'Vinn en runda mot andra' }[t] || STAT[t].replace('{n}',n);
const KAT = {
 kl:{ n:'Klubbor', i:[
  { n:'Trotjänaren', f:'std', a:'#c9d1db', b:'#39424f' }, { n:'Röda faran', f:'std', a:'#e8eef5', b:'#ff3f3f', pris:120 }, { n:'Havsblå', f:'std', a:'#bfe8ff', b:'#1f7fe0', pris:120 }, { n:'Farfars träklubba', f:'std', a:'#8a5a33', b:'#c98a4e', pris:160 },
  { n:'Hockeyklubban', f:'hockey', pris:260 }, { n:'Kvasten', f:'kvast', pris:300 }, { n:'Åran', f:'ara', pris:300 }, { n:'Stekpannan', f:'panna', pris:360 }, { n:'Paraplyet', f:'paraply', pris:380 },
  { n:'Baguetten', f:'baguette', pris:420 }, { n:'Moroten', f:'morot', pris:420 }, { n:'Isglassen', f:'glass', pris:460 }, { n:'Yxan', f:'yxa', krav:['v2',1] }, { n:'Treudden', f:'treudd', krav:['v1',1] },
  { n:'Blixten', f:'blixt', pris:750 }, { n:'Ljusstaven', f:'ljus', pris:950 }, { n:'Trollstaven', f:'troll', krav:['dag',7] }, { n:'Guldklubban', f:'std', a:'#ffe48a', b:'#ffbe1e', krav:['birdie',40] }, { n:'Kristallen', f:'kristall', pris:1500 },
  { n:'Gäddan', f:'fisk', pris:340 }, { n:'Flugsmällan', f:'flug', pris:280 }, { n:'Spaden', f:'spade', pris:320 }, { n:'Elgitarren', f:'gitarr', pris:820 }, { n:'Lien', f:'lie', krav:['v6',1] }, { n:'Urtidsbenet', f:'ben', krav:['v7',1] }, { n:'Strålkanonen', f:'strale', krav:['v8',1] } ] },
 bo:{ n:'Bollar', i:[
  { n:'Klassikern', f:'golf', a:'#ffffff' }, { n:'Solen', f:'golf', a:'#ffd83d', pris:60 }, { n:'Tuggummit', f:'golf', a:'#ff8fc4', pris:60 }, { n:'Apelsinen', f:'golf', a:'#ff9a3d', pris:60 }, { n:'Minten', f:'golf', a:'#6fe3c1', pris:60 },
  { n:'Fotbollen', f:'fot', pris:180 }, { n:'Basketbollen', f:'basket', pris:180 }, { n:'Tennisbollen', f:'tennis', pris:180 }, { n:'Badbollen', f:'bad', pris:220 }, { n:'Vattenmelonen', f:'melon', pris:260 },
  { n:'Glada gubben', f:'glad', pris:320 }, { n:'Polkagrisen', f:'polka', pris:320 }, { n:'Jordgloben', f:'jord', krav:['hal',54] }, { n:'Månen', f:'mane', krav:['stjarna',60] }, { n:'Ankungen', f:'anka', krav:['plask',20] },
  { n:'Eldklotet', f:'eld', pris:700 }, { n:'Discokulan', f:'disco', krav:['v4',1] }, { n:'Neonbollen', f:'neon', krav:['v5',1] }, { n:'Guldbollen', f:'guld', krav:['vinst',15] }, { n:'Galaxen', f:'galax', pris:1400 },
  { n:'Ögat', f:'oga', pris:300 }, { n:'Munken', f:'munk', pris:300 }, { n:'Tärningen', f:'tarning', krav:['kaos',10] }, { n:'Åttan', f:'svans', pris:240 }, { n:'Pumpan', f:'pumpa', krav:['v6',1] }, { n:'Dinoägget', f:'agg', krav:['v7',1] }, { n:'Planeten', f:'planet', krav:['v8',1] } ] },
 ha:{ n:'Hattar', i:[
  { n:'Ingen', f:'' }, { n:'Röd keps', f:'keps', a:'#ff4d3d' }, { n:'Blå keps', f:'keps', a:'#2f8cf0', pris:80 }, { n:'Solskärm', f:'skarm', a:'#ffffff', b:'#ff5f9a', pris:100 }, { n:'Stickad mössa', f:'mossa', a:'#2f9d72', b:'#fff', pris:140 }, { n:'Halmhatt', f:'hatt', a:'#efcf84', b:'#e0483a', r:20, h:8, pris:180 },
  { n:'Cowboyhatt', f:'cowboy', a:'#9a6238', pris:260 }, { n:'Kockmössa', f:'kock', pris:260 }, { n:'Partyhatt', f:'party', pris:220 }, { n:'Hörlurar', f:'lurar', pris:300 }, { n:'Propellerkeps', f:'propeller', pris:360 }, { n:'Tomteluva', f:'tomte', pris:300 },
  { n:'Midsommarkrans', f:'krans', krav:['v0',1] }, { n:'Kaptensmössa', f:'kapten', krav:['v1',1] }, { n:'Sombrero', f:'hatt', a:'#e8a13c', b:'#d8392b', r:27, h:13, krav:['v3',1] }, { n:'Hög hatt', f:'hog', pris:480 }, { n:'Vikingahjälm', f:'viking', krav:['knuff',50] }, { n:'Golfhålet', f:'flagga', krav:['chip',10] },
  { n:'Rymdhjälm', f:'rymd', pris:900 }, { n:'Gloria', f:'gloria', krav:['eagle',10] }, { n:'Kunglig krona', f:'krona', pris:2000 },
  { n:'Trafikkonen', f:'kon', pris:240 }, { n:'Ankan', f:'anka', pris:380 }, { n:'Hajen', f:'haj', pris:520 }, { n:'Äggskalet', f:'agg', pris:280 }, { n:'Pumphuvudet', f:'pumpa', krav:['v6',1] }, { n:'Dinohuvan', f:'dino', krav:['v7',1] }, { n:'Antennerna', f:'antenner', krav:['v8',1] } ] },
 tr:{ n:'Tröjor', i:[
  { n:'Vit piké', f:'pike', a:'#f7f9fc', b:'#d5dde8' }, { n:'Röd piké', f:'pike', a:'#ff5a4a', b:'#fff', pris:60 }, { n:'Blå piké', f:'pike', a:'#3b8ff0', b:'#fff', pris:60 }, { n:'Randig tröja', f:'rand', a:'#fff', b:'#1f5fbf', pris:140 }, { n:'Rutig slipover', f:'rutig', a:'#3f9b5a', b:'#ffe08a', pris:200 }, { n:'Luvtröja', f:'luva', a:'#8a6bf0', b:'#6a4bd6', pris:220 },
  { n:'Hawaiiskjorta', f:'hawaii', a:'#ff7a5a', b:'#ffe169', pris:280 }, { n:'Lusekofta', f:'lus', a:'#2c4a7a', b:'#fff', pris:320 }, { n:'Flytväst', f:'vast', a:'#ff7a2f', b:'#ffe14d', pris:260 }, { n:'Reflexväst', f:'vast', a:'#d8f23c', b:'#e6e9ee', pris:260 }, { n:'Landslagströja', f:'lag', a:'#ffd42e', b:'#1f66c1', pris:300 },
  { n:'Smoking', f:'smoking', a:'#20242e', b:'#fff', pris:600 }, { n:'Skelettet', f:'skelett', a:'#1d2029', b:'#f4f6fa', pris:480 }, { n:'Superhjälten', f:'hjalte', a:'#2f6bf0', b:'#ff3f4f', pris:850 }, { n:'Rymddräkten', f:'rymd', a:'#eef2f8', b:'#ff7a2f', krav:['v5',1] }, { n:'Guldkavajen', f:'smoking', a:'#ffc93d', b:'#2a2230', krav:['vinst',25] } ] },
 by:{ n:'Byxor', i:[
  { n:'Beige', a:'#d9bf94' }, { n:'Marinblå', a:'#2b3f66', pris:50 }, { n:'Röda', a:'#e0483a', pris:50 }, { n:'Jeansshorts', a:'#5a8fd0', kort:1, pris:90 }, { n:'Rosa shorts', a:'#ff8fc4', kort:1, pris:90 }, { n:'Golfbyxor', a:'#8a5f3a', b:'#c9e2a0', knick:1, pris:200 }, { n:'Rutiga', a:'#d8392b', b:'#1f7f4a', ruta:1, pris:260 },
  { n:'Pyjamas', a:'#bfe0ff', b:'#7fb2f0', ruta:1, pris:180 }, { n:'Zebra', a:'#ffffff', b:'#20242e', rand:1, pris:320 }, { n:'Neontights', a:'#ff4fd8', b:'#39e6ff', rand:1, krav:['sak',40] }, { n:'Guldbyxor', a:'#ffc93d', pris:1100 } ] },
 sp:{ n:'Spår', i:[
  { n:'Vit linje', f:'linje', a:'#ffffff' }, { n:'Bubblor', f:'bubbla', pris:120 }, { n:'Blad', f:'blad', pris:120 }, { n:'Hjärtan', f:'hjarta', pris:180 }, { n:'Snöflingor', f:'sno', pris:180 }, { n:'Noter', f:'not', pris:220 }, { n:'Pixlar', f:'pixel', pris:240 },
  { n:'Regnbåge', f:'regn', pris:400 }, { n:'Stjärnor', f:'stjarna', krav:['stjarna',30] }, { n:'Mynt', f:'mynt', krav:['mynt',250] }, { n:'Eld', f:'eld', pris:650 }, { n:'Blixtar', f:'blixt', pris:800 },
  { n:'Tassavtryck', f:'tass', pris:160 }, { n:'Blommor', f:'blomma', pris:200 }, { n:'Rök', f:'rok', pris:260 }, { n:'Bananer', f:'banan', krav:['traff',10] } ] },
 ma:{ n:'Måljubel', i:[
  { n:'Konfetti', f:'konfetti' }, { n:'Stjärnregn', f:'stjarnor', pris:200 }, { n:'Hjärtregn', f:'hjartan', pris:200 }, { n:'Fyrverkeri', f:'fyrverk', pris:450 }, { n:'Myntfontän', f:'fontan', pris:500 }, { n:'Vulkanutbrott', f:'vulkan', krav:['v3',1] }, { n:'Regnbågen', f:'regnbage', pris:600 }, { n:'Blixtnedslag', f:'nedslag', pris:800 },
  { n:'Ballonger', f:'ballonger', pris:300 }, { n:'Tomatregn', f:'tomater', krav:['traff',25] }, { n:'Spökena kommer', f:'spoken', krav:['v6',1] }, { n:'Dinodans', f:'dinos', krav:['v7',1] }, { n:'Rymdskeppet', f:'ufo', krav:['v8',1] } ] },
 fo:{ n:'Fordon', i:[
  { n:'Golfbilen', f:'bil', s:9 }, { n:'Sparkcykeln', f:'spark', s:7, pris:150 }, { n:'Skateboarden', f:'skate', s:9, pris:200 }, { n:'Kundvagnen', f:'kund', s:9, o:1, pris:280 }, { n:'Gräsklipparen', f:'klipp', s:15, pris:340 }, { n:'Badankan', f:'anka', s:14, krav:['plask',10] }, { n:'Grisen', f:'gris', s:27, pris:450 },
  { n:'Hönan', f:'hona', s:27, pris:520 }, { n:'Flygande mattan', f:'matta', s:11, l:9, krav:['kaos',25] }, { n:'Molnet', f:'moln', s:12, l:12, pris:700 }, { n:'Raketen', f:'raket', s:23, l:7, pris:950 }, { n:'Tefatet', f:'ufo', s:17, l:14, krav:['v8',1] } ] },
 da:{ n:'Danser', i:[
  { n:'Glädjeskuttet', f:'hopp' }, { n:'Snurran', f:'snurr', pris:120 }, { n:'Vaggan', f:'vagg', pris:180 }, { n:'Helikoptern', f:'heli', pris:240 }, { n:'Kycklingen', f:'kyckling', pris:280 }, { n:'Discot', f:'disco', krav:['v4',1] }, { n:'Roboten', f:'robot', pris:360 }, { n:'Luftgitarren', f:'gitarr', pris:420 }, { n:'Ormen', f:'ormen', pris:480 }, { n:'Kosacken', f:'kosack', krav:['vinst',5] } ] },
 dr:{ n:'Dräkter', i:[
  { n:'Ingen', f:'' }, { n:'Hajen', f:'haj', tr:{ f:'mage', a:'#7f97b2', b:'#f4f8fc' }, by:{ a:'#7f97b2' }, ha:{ f:'haj' }, hand:'#7f97b2', pris:900 },
  { n:'Dinosaurien', f:'dino', tr:{ f:'mage', a:'#5fc75a', b:'#dff2a4' }, by:{ a:'#5fc75a' }, ha:{ f:'dino' }, hand:'#5fc75a', pris:900 },
  { n:'Pingvinen', f:'pingvin', tr:{ f:'mage', a:'#2b3240', b:'#ffffff' }, by:{ a:'#2b3240' }, ha:{ f:'pingvin' }, hand:'#2b3240', pris:800 },
  { n:'Korven', f:'korv', tr:{ f:'senap', a:'#d9603a', b:'#ffd83d' }, by:{ a:'#d9603a' }, ha:{ f:'korv' }, pris:1200 },
  { n:'Bananen', f:'banan', tr:{ f:'std', a:'#ffd83d', b:'#ffd83d' }, by:{ a:'#ffd83d' }, ha:{ f:'banan' }, krav:['traff',40] },
  { n:'Mjölkkon', f:'ko', tr:{ f:'flack', a:'#ffffff', b:'#2b2f3a' }, by:{ a:'#ffffff', b:'#2b2f3a', rand:0 }, ha:{ f:'kohuva' }, hand:'#ffffff', pris:950 },
  { n:'Spöket', f:'spok', tr:{ f:'std', a:'#f4f6ff', b:'#f4f6ff' }, by:{ a:'#d9def0' }, ha:{ f:'spok' }, hand:'#f4f6ff', krav:['v6',1] },
  { n:'Astronauten', f:'astro', tr:{ f:'rymd', a:'#eef2f8', b:'#ff7a2f' }, by:{ a:'#eef2f8' }, ha:{ f:'rymd' }, hand:'#ff7a2f', krav:['v8',1] },
  { n:'Riddaren', f:'riddare', tr:{ f:'plat', a:'#aeb8c8', b:'#76829a' }, by:{ a:'#8f9ab0' }, ha:{ f:'riddare' }, hand:'#8f9ab0', pris:1300 },
  { n:'Enhörningen', f:'enhorn', tr:{ f:'mage', a:'#ffffff', b:'#ffe3f2' }, by:{ a:'#ffffff' }, ha:{ f:'enhorn' }, hand:'#ffc6e4', pris:1500 },
  { n:'Guldstatyn', f:'guld', tr:{ f:'std', a:'#ffc93d', b:'#ffc93d' }, by:{ a:'#f0b020' }, ha:{ f:'' }, hand:'#ffd96a', hud:'#ffd257', har:'#e09a10', pris:3000 } ] },
 hu:{ n:'Husdjur', i:[
  { n:'Inget', f:'' }, { n:'Hunden', f:'h_hund', pris:350 }, { n:'Katten', f:'h_katt', pris:350 }, { n:'Kaninen', f:'h_kanin', h:9, pris:300 }, { n:'Sköldpaddan', f:'h_skold', h:1, pris:280 }, { n:'Gåsen', f:'gas', h:3, pris:260 }, { n:'Räven', f:'h_rav', pris:550 }, { n:'Pingvinen', f:'pingvin', v:1, krav:['v2',1] },
  { n:'Lilla spöket', f:'spoke', s:.8, l:7, krav:['v6',1] }, { n:'Minidinon', f:'dino', s:.62, krav:['v7',1] }, { n:'Utomjordingen', f:'alien', s:.8, h:8, krav:['v8',1] }, { n:'Drakungen', f:'h_drake', l:9, pris:1800 } ] },
 fl:{ n:'Flaggor', i:[
  { n:'Röd', f:'rod' }, { n:'Blå', f:'bla', pris:50 }, { n:'Målflaggan', f:'rutig', pris:140 }, { n:'Svenska flaggan', f:'svensk', pris:140 }, { n:'Jag ger upp', f:'vit', pris:120 }, { n:'Prickig', f:'prick', pris:160 }, { n:'Pirat', f:'pirat', krav:['v1',1] }, { n:'Hjärtat', f:'hjarta', pris:220 },
  { n:'Regnbågen', f:'regn', pris:320 }, { n:'Fikapaus', f:'fika', pris:300 }, { n:'Bananflaggan', f:'banan', krav:['traff',60] }, { n:'Lågorna', f:'eld', pris:550 }, { n:'Kungaflaggan', f:'krona', krav:['vinst',10] } ] },
 sk:{ n:'Namnskyltar', i:[
  { n:'Vanlig', f:'std' }, { n:'Träskylt', f:'tra', pris:120 }, { n:'Kofläckig', f:'ko', pris:180 }, { n:'Varning', f:'varning', pris:200 }, { n:'Hjärtlig', f:'hjarta', pris:220 }, { n:'Isbiten', f:'is', pris:260 }, { n:'Neon', f:'neon', krav:['v5',1] }, { n:'Regnbåge', f:'regn', pris:400 },
  { n:'Lågor', f:'eld', pris:600 }, { n:'Guldskylten', f:'guld', krav:['titel',15] }, { n:'Kunglig', f:'krona', pris:1600 } ] } };
const HUD = ['#ffd9b8','#f3bd92','#d99a6c','#a96a42','#7a4a2e','#8fd66b','#8fc7ff'], HAR = ['#5b3a22','#2a2320','#e8b84a','#c8562b','#b9bec8','#ff7fb2','#5a6bf0'], FRIS = ['Kort','Lugg','Tofsar','Burr','Skallig'];
const RUTA = ['#ff4d3d','#2f8cf0','#ffb21e','#9a5cf0','#ff6fb5','#16b8a6'], NAMN = ['Birdie-Bosse','Ruff-Rut','Studs-Sture','Hybrid-Hedda','Mulligan-Malte','Putt-Pia','Bunker-Berra','Wedge-Vera','Fore-Frida','Eagle-Elis','Slice-Sixten','Green-Greta','Bogey-Britt','Tee-Tore'];
const std = () => ({ kl:0, bo:0, ha:1, tr:0, by:0, sp:0, ma:0, fo:0, da:0, dr:0, hu:0, fl:0, sk:0, hud:1, har:0, fris:0 });
const slump = r => { const o = {}; for (const k in KAT) o[k] = r()*KAT[k].i.length|0; if (r() < .7) o.dr = 0; if (r() < .5) o.hu = 0; o.hud = r()*5|0; o.har = r()*HAR.length|0; o.fris = r()*FRIS.length|0; return o; };
return { KAT, STAT, krav, HUD, HAR, FRIS, RUTA, NAMN, std, slump, get:(k, i) => KAT[k].i[i]||KAT[k].i[0] };
})();
if (typeof module !== 'undefined') module.exports = Pryl;

// The commentator: a line of text now and then about what just happened. Every phone picks the same line.
const Kommentator = (() => {
'use strict';
const RAD = {
  start:['Välkomna till {b}. Ingen här har tränat.','Vi är på {b}. Stämningen är hög, nivån är okej.','{b}, par {p}. Eller som vissa säger: ungefär tio.','Nu kör vi {b}. Håll i hatten.','{b} väntar. Och {b} förlåter ingenting.'],
  jatte:['Jättehål! Ta med matsäck.','Det här är ett jättehål. Vi ses på andra sidan.','Jättehål. Någon borde ringa hem och säga att det dröjer.'],
  lang:['{n} drog till ordentligt!','Den där bollen behöver pass.','{n} har ätit gröt i dag.','Vilken kanon av {n}!','Bollen hälsar hem.'],
  kort:['Den där räknas tyvärr.','{n} smekte bollen. Den blev generad.','Vi kallar det en uppvärmning.','Snigeln till höger vann.','Det var tanken som räknades. Och slaget.'],
  plask:['Plask! {n} matar fiskarna.','{n} hittade vattnet direkt.','Den bollen kan simma nu.','Dykarna får övertid i dag.','{n} ville bara svalka bollen.','Vattnet tackar {n} för gåvan.'],
  plask2:['{n} igen! Fiskarna har börjat samla.','{n} har årskort i sjön.','Vid det här laget borde {n} ha flytväst.','Någon borde skylta om för {n}.'],
  lava:['Den bollen är välgräddad nu.','{n} grillar. Fel sak, men ändå.','Lava ett, {n} noll.','Någon hade på för hög värme.'],
  rymd:['{n} satte bollen i omloppsbana.','Den bollen landar om fyrtio år.','I rymden hör ingen när {n} svär.'],
  ute:['{n} lämnade banan. Och kommunen.','Bollen valde ett annat liv.','{n} spelar visst ett eget hål.','Den där får grannen behålla.'],
  sand:['{n} bygger sandslott.','Strandläge för {n}.','Någon glömde hink och spade.','{n} i bunkern. Vi låtsas inte se.'],
  knuff:['Oj! {n} sa inte ens förlåt.','Det där var ingen olycka.','{n} öppnade för billek.','Krock! Skriv en skadeanmälan.','{n} behövde visst den platsen.'],
  blot:['Knuffad rakt i vattnet! Brutalt.','Det där blir det snack om i bilen hem.','Vänskapen är härmed pausad.'],
  kant:['{n} testar varje kant. Alla höll.','Kanten fick jobba hårt nu.','Snart har {n} polerat hela kanten.'],
  trad:['Trädet stod där hela tiden, {n}.','Naturen ett, {n} noll.','{n} hälsade på ett träd.','{n} beskär träden gratis.','Fåglarna där uppe är inte glada, {n}.'],
  duns:['Bonk! Det stod faktiskt i vägen, {n}.','Banan ett, {n} noll.','{n} siktade väl inte på den där?','Rakt på. Imponerande på fel sätt.','Där tog det stopp för {n}.'],
  nara:['Så nära! Det gjorde ont ända hit.','En millimeter till och {n} hade varit odräglig.','Någon borde blåsa lite.','Hålet tittade bort.'],
  stopp:['{n} är framme på green. Nu börjar problemen.','Snyggt inspel av {n}!','Där ligger den bra. Misstänkt bra.'],
  etta:['Hole in one! Vi kommer aldrig få höra slutet på det här.','{n} satte den på ett slag! Kolla efter magneter.'],
  under:['{n} under par! Ge inte beröm, det stiger åt huvudet.','Birdie eller bättre av {n}. Irriterande snyggt.','{n} gjorde det där med flit!','Applåd till {n}. En kort en.'],
  par:['Par för {n}. Helt lagom.','{n} på par. Mamma är nöjd.','Prydligt av {n}. Nästan tråkigt.'],
  over:['{n} i hål. Till slut.','{n} tog den natursköna vägen.','Bollen är i. Vi pratar inte om hur.','{n} fick valuta för avgiften.'],
  langt:['{n} i hål! Festkommittén hade nästan gått hem.','{n} gav aldrig upp. Det borde bollen ha gjort.','Så många slag att räknaren bad om paus.'],
  upp:['Bollen plockades upp. Den hade lidit nog.','{n} och hålet får ses en annan gång.','Vi stryker det där ur protokollet. Nej, det gör vi inte.'],
  bomb:['Pang! Det där står inte i regelboken.','Greenkeepern gråter.','Explosivt golfspel i dag.'],
  sak:['{n} spelar fult. Vi älskar det.','Är det där ens lagligt, {n}?','{n} har visst lämnat samvetet hemma.'],
  tomat:['Rätt i nyllet på {n}!','{n} blev just en sallad.','Tomaten träffade. Publiken jublar.','Mer sås till {n}!'],
  banan:['{n} hittade bananskalet. Klassiker.','Åttio år gammalt skämt, fortfarande roligt.'],
  pust:['{n} fick luft under vingarna.','Lite drag här, {n}?'],
  sist:['Bara {n} kvar. Ingen press.','Alla tittar på {n} nu. Alla.','{n} är ensam kvar. Andas.'],
  tid:['Klockan går! Nu är det bråttom på riktigt.','En i hål. Resten kan börja svettas.'],
  djur:['Någon får ringa bonden.','{n} spelade på vilt. Bokstavligen.'],
  byt:['Hela havet stormar! Vem är vem?','Alla byter plats. Rättvist? Nej.'],
  hopp:['Där flög {n}!','{n} tog hopptrafiken.'], ror:['Ner i röret och borta!','{n} tog tunnelbanan.'],
  still:['Alla tänker. Det hörs.','Någon får gärna slå snart.','Här händer det grejer. Snart.'] };
const VIKT = { start:9, jatte:9, etta:10, blot:9, plask:6, plask2:7, lava:6, rymd:6, ute:6, under:8, par:5, over:5, langt:7, upp:6, bomb:6, tomat:5, banan:6, pust:3, knuff:5, sak:3, nara:7, lang:3, kort:4, stopp:3, sand:3, kant:3, duns:3, trad:3, sist:6, tid:5, djur:5, byt:6, hopp:2, ror:2, still:1 };
let sist = {}, nu = -1e9, sv = 0; // sist: the last line of each kind, so that it is not said twice in a row
function rad(t, o, h) { // o: n name, b hole, p par. h: a number that is the same on every phone
  const L = RAD[t]; if (!L) return ''; let i = h%L.length; if (sist[t] === i) i = (i+1)%L.length; sist[t] = i; return L[i].replace(/\{(\w)\}/g,(_, k) => o[k] ?? '');
}
function far(t, ts) { const v = VIKT[t]||1, d = ts-nu; if (d < 2600 && v <= sv+1 || d < 7500-v*480) return false; nu = ts; sv = v; return true; } // not too often, but the big things get through
return { rad, far, RAD, nolla() { nu = -1e9; sv = 0; } };
})();
if (typeof module !== 'undefined') module.exports = Kommentator;

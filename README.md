# Tjoff

Golf uppifrån för mobilen. Slå långt över fairway, landa på green och putta i bollen som i minigolf, med studsar mot kanten, väderkvarnar och allt annat som står i vägen. Upp till fyra spelar ihop på var sin telefon, och alla slår samtidigt.

**Spela:** https://calzune.github.io/tjoff/

## Så spelar man

- **Slå:** lägg fingret var som helst, dra bakåt och släpp. Ju längre du drar, desto längre går bollen. Ringen visar var den landar.
- **Klubbor:** Driver, Järn och Wedge väljer du längst ner. På green får du alltid puttern.
- **Skruv:** tryck på bollen nere till höger och välj var du vill träffa den.
- **Karta:** kartknappen visar hela hålet. Dra med två fingrar för att titta runt.
- **Bollarna krockar:** träffar du någon annans boll puttas den vidare.
- **Vatten och utanför banan** kostar ett extra slag.

## Spela med vänner

Tryck på *Med vänner* och *Skapa ett rum*. Dela länken, visa QR-koden eller läs upp koden. Den som startade rummet väljer:

- vem som vinner: minst antal slag eller först i hålen
- om sabotage med föremål är på eller av
- banor, antal hål och datorspelare på lediga platser

Telefonerna pratar direkt med varandra. Om någon tappar kontakten eller stänger spelet kan de andra fortsätta, och samma länk tar en tillbaka.

## Mynt och utmaningar

Mynt får du på banan, för bra slag, vinster och uppdrag. De går till klubbor, bollar, hattar, tröjor, byxor, spår efter bollen och måljubel. Vissa saker går bara att vinna genom att klara något. Allt är bara utseende, ingen slår bättre av det, och det finns inget att köpa för riktiga pengar.

## Lägg på hemskärmen

- **iPhone:** öppna länken i Safari, tryck på dela-knappen och välj *Lägg till på hemskärmen*.
- **Android:** öppna länken i Chrome, tryck på menyn och välj *Lägg till på startskärmen* eller *Installera app*.

Efter första gången startar spelet även utan internet. Spel med vänner behöver internet.

## För den som vill ändra

Inget byggsteg, bara filer. Starta en webbserver i mappen, till exempel `python3 -m http.server`.

| Fil | Innehåll |
| --- | --- |
| `js/core.js` | Bollfysik, klubbor, föremål och regler. Räknar exakt likadant på alla telefoner |
| `js/bana.js`, `js/hal.js` | Bygger hålen. 54 hål i sex världar, plus slumpade |
| `js/ai.js` | Datorspelaren |
| `js/spel.js`, `js/net.js` | Turer, kamera, sikte, rum och kontakten mellan telefonerna |
| `js/vy.js`, `js/mark.js`, `js/gubbe.js` | Allt som ritas |
| `js/pryl.js`, `js/spara.js` | Saker att låsa upp, mynt, stjärnor och uppdrag |
| `js/meny.js`, `stil.css` | Menyer och knappar |

**Kör `node tools/version.js` före varje uppladdning.** Annars märker telefonerna inte att det finns en ny version.

Test:

```
node test/regler.js              regler, krockar och att alla telefoner räknar lika
sh test/snabb.sh 3 3             datorn spelar alla 54 hål tre gånger
node test/app.js                 hemskärm, utan internet, ny version (playwright)
node test/webb.js <mapp> runda   fyra webbläsare i samma rum (playwright och peer)
```

Bilderna görs med `node tools/baka.js <mapp med three>` och ikonerna med `node tools/ikon.js`.

Typsnitten [Titan One](https://fonts.google.com/specimen/Titan+One) och [Fredoka](https://fonts.google.com/specimen/Fredoka) har licensen SIL OFL. [PeerJS](https://peerjs.com) har licensen MIT.

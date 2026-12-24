# Tjoff

Golf uppifrån för mobilen. Slå långt över fairway, landa på green och putta i bollen som i minigolf, med studsar mot kanten, väderkvarnar och allt annat som står i vägen. Upp till sex spelar ihop på var sin telefon, och alla slår samtidigt. Det finns 90 hål i nio världar, från Sommarängen till Rymdbasen, och varje värld slutar med ett jättehål.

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
- **Kaosgolf:** varje hål får en galen regel som ingen vet i förväg, till exempel jättebollar, strömavbrott eller ett hål som springer iväg. På sista hålet är det två på en gång
- om de som är klara får retas med tomater, blåst och bananskal. Det syns och låter, men flyttar aldrig en boll
- hur länge de andra får hålla på när någon är i hål
- banor, antal hål och datorspelare på lediga platser

En textkommentator har åsikter om allt ni gör. När rundan är slut visas rundans krock och rundans slag i repris, alla får en titel och vinnaren tar **vandringspokalen** tills någon annan vinner. Under *Med vänner* syns ställningen mot varje kompis.

Telefonerna pratar direkt med varandra. Om någon tappar kontakten eller stänger spelet kan de andra fortsätta, och samma länk tar en tillbaka.

## Mynt och utmaningar

Mynt får du på banan, för bra slag, vinster och uppdrag. De går till dräkter, husdjur, fordon, danser, klubbor, bollar, kläder, flaggor, namnskyltar, spår efter bollen och måljubel. Vissa saker går bara att vinna genom att klara något. Allt är bara utseende, ingen slår bättre av det, och det finns inget att köpa för riktiga pengar.

## Lägg på hemskärmen

- **iPhone:** öppna länken i Safari, tryck på dela-knappen och välj *Lägg till på hemskärmen*.
- **Android:** öppna länken i Chrome, tryck på menyn och välj *Lägg till på startskärmen* eller *Installera app*.

Efter första gången startar spelet även utan internet. Spel med vänner behöver internet.

## För den som vill ändra

Inget byggsteg, bara filer. Starta en webbserver i mappen, till exempel `python3 -m http.server`.

| Fil | Innehåll |
| --- | --- |
| `js/core.js` | Bollfysik, klubbor, föremål och regler. Räknar exakt likadant på alla telefoner |
| `js/bana.js`, `js/hal.js` | Bygger hålen. 90 hål i nio världar, plus slumpade |
| `js/ai.js` | Datorspelaren |
| `js/spel.js`, `js/net.js` | Turer, kamera, sikte, rum och kontakten mellan telefonerna |
| `js/repris.js`, `js/kommentator.js` | Repriser och titlar, kommentatorns repliker |
| `js/vy.js`, `js/mark.js`, `js/gubbe.js`, `js/pynt.js` | Allt som ritas |
| `js/pryl.js`, `js/spara.js` | Saker att låsa upp, mynt, stjärnor och uppdrag |
| `js/meny.js`, `stil.css` | Menyer och knappar |

**Kör `node tools/version.js` före varje uppladdning.** Annars märker telefonerna inte att det finns en ny version.

Test:

```
node test/regler.js              regler, krockar och att alla telefoner räknar lika
sh test/snabb.sh 3 3             datorn spelar alla 90 hål tre gånger
node test/app.js                 hemskärm, utan internet, ny version (playwright)
node test/webb.js <mapp> runda   sex webbläsare i samma rum (playwright och peer). Finns även: ladda, varden, sen, kaos
```

Bilderna görs med `node tools/baka.js <mapp med three>` och ikonerna med `node tools/ikon.js`.

Typsnitten [Titan One](https://fonts.google.com/specimen/Titan+One) och [Fredoka](https://fonts.google.com/specimen/Fredoka) har licensen SIL OFL. [PeerJS](https://peerjs.com) har licensen MIT.

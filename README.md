# Léiere mam Leo 🦁

Eine Tablet-App, mit der eine Schülerin der 4. Klasse aus Portugal **mündlich** Luxemburgisch lernt.
Schreiben braucht sie dafür nicht. Das Maskottchen ist Leo, der rote Löwe.

## Aufbau

**8 Themen:** Moien! · An der Schoul · Zuelen · Faarwen · Mäi Kierper · Meng Famill · Iessen an Drénken · Déieren (87 Wörter/Sätze)

Für jedes Thema gibt es 3 Übungen:

| Übung | Was die Schülerin tut |
|---|---|
| 📖 **Léieren** | Bildkarten ansehen, Wort anhören (🔊), weiterblättern |
| 👂 **Lauschteren** | Ein Wort hören und aus 4 Bildern das richtige antippen (8 Runden) |
| 🎤 **Nosoen** | Wort hören, sich selbst aufnehmen, die eigene Aufnahme und Leo vergleichen, dann selbst bewerten (😊 Gutt! / 🔁 Nach eng Kéier) |

* **Portugiesisch** steht immer klein unter jedem Bild und Ausdruck. Der **🇵🇹-Knopf** (oben rechts) blendet zusätzlich eine Anleitung auf Portugiesisch ein.
* **Sterne** (bis zu 3 pro Übung) werden nur auf dem Tablet gespeichert. Es gibt kein Konto und keine Datenübertragung.
* Die Sprachaufnahmen bleiben im Arbeitsspeicher und werden **nicht** gespeichert oder verschickt.

## Stimmen einsprechen (kostenlos)

Die Wörter werden von **Ihnen oder einer luxemburgischsprachigen Person** direkt auf dem Tablet eingesprochen:

1. Auf der Startseite ganz unten **„🎙️ Fir Erwuessener · Para adultos“** antippen und bestätigen.
2. Ein Thema wählen. Bei jedem Wort **🎤** antippen, langsam und deutlich sprechen, dann **⏹️** antippen (nach 8 Sekunden stoppt die Aufnahme automatisch).
3. Mit **▶️** anhören. Ist die Aufnahme nicht gut, einfach noch einmal 🎤 drücken oder mit 🗑️ löschen.
4. Der Reiter **🦁 Leo** enthält die Lobsätze („Super!“, „Bravo!“ …).

Tipps:
* In einem ruhigen Raum aufnehmen, etwa 20 cm vom Tablet entfernt.
* Bei „Ech heeschen Ana.“ können Sie den Namen der Schülerin einsetzen.
* Ein Wort ohne Aufnahme bleibt stumm. Die App zeigt dann „nach net opgeholl“.

**Sicherung:** Die Aufnahmen werden nur im Browser dieses Tablets gespeichert.
Mit **„💾 Sécherung späicheren“** entsteht eine Datei `leo-opnamen.json`. Diese Datei sollten Sie aufbewahren.
Mit **„📂 Sécherung lueden“** lädt man sie wieder, auch auf einem anderen Gerät.
So können Sie z. B. alles auf Ihrem eigenen Tablet aufnehmen und dann auf das Tablet der Schülerin übertragen.

> ⚠️ Bitte lassen Sie die luxemburgischen Texte in `data.js` vorher von einer Lehrkraft gegenlesen.

(Optional: Liegt eine Datei `audio/<id>.mp3` im Ordner, wird sie benutzt, wenn es keine eigene Aufnahme gibt.
Die Liste der Dateinamen steht in `audio/AUDIO-LISTE.tsv`.)

## Auf das Tablet bringen

Für das Mikrofon muss die App über **https** laufen (z. B. GitHub Pages, Netlify oder den Schulserver).
Einfach den ganzen Ordner hochladen und auf dem Tablet öffnen:

* **iPad:** Safari → Teilen → „Zum Home-Bildschirm“
* **Android:** Chrome → ⋮ → „App installieren“

Nach dem ersten Öffnen funktioniert die App auch offline.

Zum Testen auf dem Computer:
```bash
cd leo-app && python3 -m http.server 8000
```
Danach http://localhost:8000 öffnen (Mikrofon funktioniert auf localhost).

## Wörter ändern oder ergänzen

Alles steht in `data.js`. Ein neues Wort braucht `id`, `lb`, `pt`, `pic` (Emoji) und eine passende Datei `audio/<id>.mp3`.

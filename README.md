# Spielbucht
Android ab 8 mit aktuellem System WebView. APK im Dateimanager öffnen, Installation bei Bedarf für diese Quelle erlauben. Die APK ist privat signiert. Eigene Builds haben einen anderen Schlüssel. Eine Deinstallation löscht die Freischaltungen. Für eigene Updates kit/key.p12 und kit/password privat sichern und versionCode erhöhen.
Browser: assets/index.html lokal öffnen. Der Browser muss lokalen Speicher für Dateien zulassen. Gleiches Profil und gleicher Dateipfad empfohlen. Kein Abgleich zwischen Browser und Android. Nur abgeschlossene Level werden gespeichert.
## Bauen
Linux x86_64 mit Java 21, keytool, Python 3, curl, openssl, unzip und zip. Im Ordner Spielbucht bash build.sh ausführen. Beim ersten Mal werden Werkzeuge von Maven Central und Google heruntergeladen. Ausgabe ../Spielbucht.apk. Zum reinen Web-Build genügt python3 assemble.py.
## Module
shell.html enthält gemeinsame Styles, Hauptmenü und Registry. Neue Datei games/<id>.js als abgeschlossene Funktion wie gezeiten.js schreiben. Über games.push ein Objekt mit id, title, type, art(), progress(), menu() und eigenen Aktionen registrieren. Nur eigene vertrauenswürdige Grafiken einbetten. Aktionen über active aufrufen, für Rückkehr home(). Laufende Timer bei Verlassen entwerten. Regeln und Level bleiben im Modul. assemble.py bündelt alle Module in einer lokalen HTML-Datei.
Pro Spiel <id>.done (a-z, 0-9 und Unterstrich, maximal 32 Zeichen vor dem Punkt) für 0 bis 999 abgeschlossene Level. Android prompt('get',key) bzw. prompt(String(n),key) über Game.java an SharedPreferences. Browser localStorage[key]. Für komplexe Spielstände vorab Speicherschnittstelle erweitern.
## Geplante Spiele
Block-Puzzle mit Formen und Linien, 2048 mit Wischzügen, Sudoku mit lokalen Rätseln, Solitaire mit Kartenstapeln. Noch nicht umgesetzt. Jeweils eigenes Modul und eigener Spielstand.
## Tests
Python Playwright und Chromium (in den Testdateien /tmp/chromium anpassen). python3 smoke.py spielt die ausgelieferte Datei per Touch. python3 test.py verwendet eine temporäre instrumentierte Kopie für Gesten und automatisierte Leveltests. Keine Android-Gerätetests.

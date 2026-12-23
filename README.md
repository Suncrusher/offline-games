# Spielbucht 2.0

Fünf lokale Spiele für Android und Browser. Keine externen Inhalte, Konten, Datenbanken oder Werbung. Bedienung und Speicherformat stehen in [SPECS.md](SPECS.md).

## Browser und PWA

Im Projektverzeichnis mit Python 3.10 oder neuer ausführen.

    python3 assemble.py
    python3 pwa.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

Unter Windows in PowerShell im Projektordner mit Python 3.10 oder neuer (alternativ für alle drei Befehle `py -3` anstelle von `python3` verwenden):

    python3 .\assemble.py
    python3 .\pwa.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory .\dist

Im Browser auf demselben Rechner http://127.0.0.1:8000/offline-games/ öffnen. Für vorhandene Spielstände den bisherigen Hostnamen und Port beibehalten. Die Skripte verwenden UTF-8 unabhängig von der Windows-Codepage. Server mit Strg+C beenden.

Die einzelne Datei assets/index.html kann direkt geöffnet werden. Bei file-URLs ist die Speicherung browserabhängig. Für die installierbare PWA http://localhost:8000/offline-games/ im Browser desselben Geräts aufrufen. Beim fertigen PWA-ZIP stattdessen im entpackten Ordner mit dem Unterordner offline-games den Server ohne --directory dist starten. Für das Handy den kompletten Inhalt von dist/offline-games/ auf einem autorisierten HTTPS-Host unter einem festen Pfad bereitstellen. Eine HTTP-LAN-Adresse des Rechners reicht für die PWA auf dem Telefon nicht aus. GitHub Pages wäre nach separater Freigabe eine Option. Es wurde keine Website veröffentlicht.

Beim ersten Besuch online bleiben, bis der Service Worker alle vier Dateien geladen hat. Im kompatiblen Browser im Menü die App installieren oder zum Startbildschirm hinzufügen. Danach lässt sich die Sammlung offline starten. Bei Updates alle Dateien am selben Ort ersetzen. Nach einem Online-Aufruf alle alten Tabs und App-Fenster schließen und neu öffnen. Der Cache erhält bei Inhaltsänderungen eine neue Version. Nur veraltete Spielbucht-Caches desselben Pfads werden entfernt.

Browserdaten sind an Profil und Origin (Protokoll, Host und Port) gebunden. Verschiedene Pfade derselben Origin teilen localStorage. Löschen der Websitedaten, privater Modus oder Speicherbereinigung können Spielstände entfernen. Kein Transfer zwischen APK und Browser.

## Android

Android 8 oder höher mit aktuellem WebView. Die signierte APK im Dateimanager öffnen. Beim Wechsel von Version 1 als Update installieren. Die Vorgängerversion nicht deinstallieren, sonst gehen Spielstände verloren.

Build auf Linux x86_64 mit Java 21 inklusive keytool, Python 3, bash, curl, openssl, unzip und zip.

    bash build.sh

Das Skript lädt beim ersten Lauf die festgelegten Versionen von AAPT2, Android-API-Stubs, ECJ, dx und apksig von Google und Maven Central nach ../kit. Es erzeugt ../Spielbucht-2.apk und prüft die Signatur. Für einen eigenen Build wird dort ein eigener Schlüssel generiert. ../kit/key.p12 und ../kit/password privat sichern, nie einchecken. Ausschließlich der bisherige Schlüssel erlaubt Updates der gelieferten APK. Für neue Releases versionCode erhöhen. Das Buildverfahren ist wiederholbar, Binärdateien sind durch Signatur und Zeitstempel nicht bytegleich.

## Tests

    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 assemble.py
    python3 pwa.py
    python3 test_encoding.py
    python3 smoke.py
    python3 test.py
    python3 integration.py
    python3 test_kings.py
    python3 test_foundations.py

Optional CHROMIUM auf eine vorhandene Chromium-Binärdatei setzen. smoke.py bedient die reale HTML-Datei per Touch. test.py verwendet zusätzlich eine temporäre instrumentierte Kopie für die zwölf Level. integration.py prüft unter localhost die PWA und spielt offline mit Touch. Für Endzustände kommen gezielt vorbereitete Spielstände zum Einsatz. Kein Android-Gerätetest.

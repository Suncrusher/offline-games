# Spielbucht installieren

## Android

Android 8 oder neuer mit aktuellem WebView. Öffne die [Releases](https://github.com/Suncrusher/offline-games/releases/latest), lade unter Assets die APK herunter und öffne sie im Dateimanager. Erlaube bei Bedarf dieser Quelle die Installation. Die Datei SHA256SUMS enthält den Prüfwert.

Für ein Update die APK über die bestehende Installation installieren. Die Vorgängerversion nicht deinstallieren und keine App-Daten löschen. Selbst signierte Builds benötigen für Updates genau ihren ursprünglichen Schlüssel.

## Web-App

[Spielbucht öffnen](https://suncrusher.github.io/offline-games/). Beim ersten Besuch online bleiben, bis der Service Worker alle lokalen Dateien geladen hat. Im kompatiblen Browser im Menü die App installieren oder zum Startbildschirm hinzufügen. Danach lässt sich die Sammlung offline starten. Bei Updates alle Dateien am selben Ort ersetzen. Nach einem Online-Aufruf alle alten Tabs und App-Fenster schließen und neu öffnen. Der Cache erhält bei Inhaltsänderungen eine neue Version. Nur veraltete Spielbucht-Caches desselben Pfads werden entfernt.

Browserdaten sind an Profil und Origin (Protokoll, Host und Port) gebunden. Verschiedene Pfade derselben Origin teilen localStorage. Löschen der Websitedaten, privater Modus oder Speicherbereinigung können Spielstände entfernen. Kein Transfer zwischen APK und Browser.

## Lokal starten

Im Projektverzeichnis mit Python 3.10 oder neuer ausführen.

    python3 assemble.py
    python3 pwa.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory dist

Unter Windows in PowerShell im Projektordner mit Python 3.10 oder neuer (alternativ für alle drei Befehle `py -3` anstelle von `python3` verwenden):

    python3 .\assemble.py
    python3 .\pwa.py
    python3 -m http.server 8000 --bind 127.0.0.1 --directory .\dist

Im Browser auf demselben Rechner http://127.0.0.1:8000/offline-games/ öffnen. Für vorhandene Spielstände den bisherigen Hostnamen und Port beibehalten. Die Skripte verwenden UTF-8 unabhängig von der Windows-Codepage. Server mit Strg+C beenden.

Die einzelne Datei assets/index.html kann direkt geöffnet werden. Bei file-URLs ist die Speicherung browserabhängig. Für die installierbare PWA http://127.0.0.1:8000/offline-games/ im Browser desselben Geräts aufrufen. Beim fertigen PWA-ZIP stattdessen im entpackten Ordner mit dem Unterordner offline-games den Server ohne --directory dist starten. Für das Handy den kompletten Inhalt von dist/offline-games/ auf einem autorisierten HTTPS-Host unter einem festen Pfad bereitstellen. Eine HTTP-LAN-Adresse des Rechners reicht für die PWA auf dem Telefon nicht aus. Siehe auch [Entwicklung und Hosting](DEVELOPMENT.md).


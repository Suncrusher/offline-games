# Spielbucht 2.8

[Im Browser spielen](https://suncrusher.github.io/offline-games/) · [Android-Releases](https://github.com/Suncrusher/offline-games/releases)

Sechs lokale Spiele für Android und Browser. Keine externen Inhalte, Konten, Datenbanken oder Werbung. Bedienung und Speicherformat stehen in [SPECS.md](docs/SPECS.md).

Riffwacht bietet acht Karten mit 10 bis 25 Wellen, sechs Turmtypen und einem Schlussgegner. Lupe und doppeltes Tempo erleichtern lange Runden. Pause, Kartenmenü und Wellenende sichern die aktuelle Runde. „Fortsetzen“ lädt sie. Vor einem Neustart oder Kartenwechsel zeigt ein Dialog Karte und Welle an. Nur „Partie ersetzen“ verwirft den Zwischenstand. Im Hochformat dreht sich die Karte. Die Lupe erlaubt Verschieben. Kartenfreischaltungen bleiben erhalten. [LAN-Entwurf](docs/LAN.md) beschreibt die geplante Erweiterung. Der Solomodus benötigt kein Netzwerk.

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

Die einzelne Datei assets/index.html kann direkt geöffnet werden. Bei file-URLs ist die Speicherung browserabhängig. Für die installierbare PWA http://127.0.0.1:8000/offline-games/ im Browser desselben Geräts aufrufen. Beim fertigen PWA-ZIP stattdessen im entpackten Ordner mit dem Unterordner offline-games den Server ohne --directory dist starten. Für das Handy den kompletten Inhalt von dist/offline-games/ auf einem autorisierten HTTPS-Host unter einem festen Pfad bereitstellen. Eine HTTP-LAN-Adresse des Rechners reicht für die PWA auf dem Telefon nicht aus. Für GitHub Pages siehe unten.

Beim ersten Besuch online bleiben, bis der Service Worker alle vier Dateien geladen hat. Im kompatiblen Browser im Menü die App installieren oder zum Startbildschirm hinzufügen. Danach lässt sich die Sammlung offline starten. Bei Updates alle Dateien am selben Ort ersetzen. Nach einem Online-Aufruf alle alten Tabs und App-Fenster schließen und neu öffnen. Der Cache erhält bei Inhaltsänderungen eine neue Version. Nur veraltete Spielbucht-Caches desselben Pfads werden entfernt.

Browserdaten sind an Profil und Origin (Protokoll, Host und Port) gebunden. Verschiedene Pfade derselben Origin teilen localStorage. Löschen der Websitedaten, privater Modus oder Speicherbereinigung können Spielstände entfernen. Kein Transfer zwischen APK und Browser.

## Projektstruktur

- `src/` enthält das Menü, Styles, den Service Worker, gemeinsame Funktionen in `shared/` und sechs Module in `games/`.
- `tools/` bündelt die Build-Skripte. Die Einstiegspunkte im Projektstamm bleiben stabil.
- `android/` enthält WebView, Manifest, APK-Build und Signaturprüfung.
- `tests/` trennt Browser, Integration und deterministische Simulation.
- `docs/` erklärt Spielregeln, Erweiterungen und den LAN-Entwurf.
- `.github/workflows/` prüft den Build und veröffentlicht ausschließlich `dist/offline-games/` auf Pages.

## Android

Android 8 oder höher mit aktuellem WebView. Die signierte APK im Dateimanager öffnen. Beim Wechsel von Version 1 bis 2.3 als Update installieren. Die Vorgängerversion nicht deinstallieren, sonst gehen Spielstände verloren.

Build auf Linux x86_64 mit Java 21 inklusive keytool, Python 3, bash, curl, openssl, unzip und zip.

    bash build.sh

Das Skript lädt beim ersten Lauf die festgelegten Versionen von AAPT2, Android-API-Stubs, ECJ, dx und apksig von Google und Maven Central nach ../kit. Es erzeugt ../Spielbucht-2.8.apk und prüft die Signatur. Für einen eigenen Build wird dort ein eigener Schlüssel generiert. ../kit/key.p12 und ../kit/password privat sichern, nie einchecken. Ausschließlich der bisherige Schlüssel erlaubt Updates der gelieferten APK. Für neue Releases versionCode erhöhen. Das Buildverfahren ist wiederholbar, Binärdateien sind durch Signatur und Zeitstempel nicht bytegleich.

## Tests

    python3 -m pip install playwright
    python3 -m playwright install chromium
    python3 assemble.py
    python3 pwa.py
    python3 tests/integration/test_encoding.py
    python3 tests/browser/test_waves.py
    python3 tests/browser/test_blocks.py
    python3 tests/browser/smoke.py
    python3 tests/browser/test.py
    python3 tests/integration/integration.py
    python3 tests/browser/test_kings.py
    python3 tests/browser/test_foundations.py
    python3 tests/browser/test_reef.py
    python3 tests/browser/test_reef_layout.py
    node tests/simulation/test_reef.cjs

Der separate Kerntest test_reef.cjs benötigt Node.js ab 18, keine zusätzlichen Pakete. test_reef.py prüft die Offline-PWA mit Maus und Touch und beschleunigt längere Wellen über den Bildtakt.

Optional CHROMIUM auf eine vorhandene Chromium-Binärdatei setzen. smoke.py bedient die reale HTML-Datei per Touch. test.py verwendet zusätzlich eine temporäre instrumentierte Kopie für die zwölf Level. integration.py prüft unter 127.0.0.1 die PWA und spielt offline mit Touch. Für Endzustände kommen gezielt vorbereitete Spielstände zum Einsatz. Kein Android-Gerätetest.

### APK selbst bauen unter Windows mit WSL 2

Für die normale Installation genügt die signierte APK. Zum Selbstbauen Ubuntu 24.04 unter WSL 2 auf einem x86-64-Rechner öffnen. Das private Repository mit dem eigenen autorisierten Git-Zugang im Linux-Heimverzeichnis auschecken. Damit bleiben Unix-Zeilenenden und die Dateiberechtigungen für die Schlüssel erhalten.

    sudo apt update
    sudo apt install git openjdk-21-jdk-headless python3 curl openssl zip unzip
    mkdir -p ~/spielbucht-build
    cd ~/spielbucht-build
    git clone https://github.com/Suncrusher/offline-games.git
    cd offline-games
    bash build.sh
    sha256sum ../Spielbucht-2.8.apk
    explorer.exe ..

Die APK aus dem übergeordneten Ordner auf das Telefon übertragen. Ein eigener Build ohne vorhandenes Schlüsselpaar ist separat signiert. Er kann die gelieferte App nicht aktualisieren. Zum Erhalt der Spielstände die vorhandene Installation und deren Daten behalten. Version 2.8 nutzt Paket de.spielbucht.puzzle und Versionscode 10.

## GitHub Pages

In Settings → Pages → Build and deployment als Source **GitHub Actions** wählen. Unter Actions → Spielbucht Pages → Run workflow den Branch main wählen. Weitere Pushes auf main starten den Workflow automatisch. Erst nach erfolgreichem Deployment die Adresse aus der Umgebung github-pages öffnen. Bei der Standardadresse liegt die App im Unterpfad /offline-games/. Die PWA benötigt beim ersten Besuch eine Verbindung.

Der Build verwendet Python 3 und braucht nur Lesezugriff auf die Inhalte. Der separate Deploy-Job erhält pages: write und id-token: write. Es sind keine eigenen Secrets nötig. Das Artefakt enthält ausschließlich den Inhalt von dist/offline-games mit acht geprüften Dateien. Der Android-Build läuft separat. Bei einem Wechsel von lokaler Adresse zu GitHub Pages bleiben die bisherigen Spielstände im ursprünglichen Browser-Ursprung.

    python3 assemble.py
    python3 pwa.py
    python3 tools/check_pages.py

Optionaler lokaler HTTPS-Test mit Playwright und eigenem Testzertifikat für die Loopback-Adresse (Dateien außerhalb des Repositories aufbewahren):

    python3 tests/integration/test_pages.py /pfad/loopback.crt /pfad/loopback.key

## App-Icon

Der editierbare Generator tools/app_icons.py zeichnet die vier Spielsteine in Python ohne zusätzliche Pakete. pwa.py erzeugt PNGs für Browser, Apple und die maskierbare PWA. build.sh erzeugt Android-Ressourcen in fünf Dichten und ein adaptives Icon mit getrennten Ebenen. Die generierten Bilder gehören in die Build-Ausgabe.

## Sound in Riffwacht

Der Lautsprecher neben der Wellentaste schaltet von 25 % auf Aus, 10 %, 50 % und wieder 25 %. Der Wert bleibt auf dem Gerät gespeichert. Ein pausiertes oder neu geladenes Spiel bleibt still, bis neue Aktionen stattfinden.

Die 13 kurzen MP3-Clips in `src/games/reef/clips.json` wurden mit Sound erzeugt, geschnitten und als Base64 gespeichert. Der Build bettet sie in die lokale HTML-Datei ein. Die APK und der Service Worker enthalten damit alle Effekte. Die Web Audio API spielt nur aufgezeichnete Clips ab. Der Simulationstakt bleibt unabhängig.

    python3 tests/browser/test_reef_audio.py

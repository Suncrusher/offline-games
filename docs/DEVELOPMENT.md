# Entwicklung und Veröffentlichung

[Lokaler Start unter Windows und Linux](INSTALL.md)

## Projektstruktur

- `src/` enthält das Menü, Styles, den Service Worker, gemeinsame Funktionen in `shared/` und elf Module in `games/`.
- `tools/` bündelt die Build-Skripte. Die Einstiegspunkte im Projektstamm bleiben stabil.
- `android/` enthält WebView, Manifest, APK-Build und Signaturprüfung.
- `tests/` trennt Browser, Integration und deterministische Simulation.
- `docs/` erklärt Spielregeln, Erweiterungen und den LAN-Entwurf.
- `.github/workflows/` prüft den Build und veröffentlicht ausschließlich `dist/offline-games/` auf Pages.

## Android-Build

Build auf Linux x86_64 mit Java 21 inklusive keytool, Python 3, bash, curl, openssl, unzip und zip.

    bash build.sh

Das Skript lädt beim ersten Lauf die festgelegten Versionen von AAPT2, Android-API-Stubs, ECJ, dx und apksig von Google und Maven Central nach ../kit. Es erzeugt ../Spielbucht-3.0.apk und prüft die Signatur. Für einen eigenen Build wird dort ein eigener Schlüssel generiert. ../kit/key.p12 und ../kit/password privat sichern, nie einchecken. Ausschließlich der bisherige Schlüssel erlaubt Updates der gelieferten APK. Für neue Releases versionCode erhöhen. Das Buildverfahren ist wiederholbar, Binärdateien sind durch Signatur und Zeitstempel nicht bytegleich.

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
    python3 tests/browser/test_reef_audio.py
    python3 tests/browser/test_solitaire_layout.py
    python3 tests/browser/test_sudoku.py
    python3 tests/browser/test_awards.py
    python3 tests/browser/test_pearls.py
    node tests/simulation/test_pearls.cjs
    node tests/simulation/test_four.cjs
    node tests/simulation/test_maze.cjs
    node tests/simulation/test_orbit.cjs
    python3 tests/browser/test_four.py
    python3 tests/browser/test_maze.py
    python3 tests/browser/test_orbit.py
    python3 tests/integration/test_collection.py
    node tests/simulation/test_reef.cjs

Der separate Kerntest test_reef.cjs benötigt Node.js ab 18, keine zusätzlichen Pakete. test_reef.py prüft die Offline-PWA mit Maus und Touch und beschleunigt längere Wellen über den Bildtakt.

Optional CHROMIUM auf eine vorhandene Chromium-Binärdatei setzen. smoke.py bedient die reale HTML-Datei per Touch. test.py verwendet zusätzlich eine temporäre instrumentierte Kopie für die zwölf Level. integration.py prüft unter 127.0.0.1 die PWA und spielt offline mit Touch. Für Endzustände kommen gezielt vorbereitete Spielstände zum Einsatz. Kein Android-Gerätetest.

### APK selbst bauen unter Windows mit WSL 2

Für die normale Installation genügt die signierte APK. Zum Selbstbauen Ubuntu 24.04 unter WSL 2 auf einem x86-64-Rechner öffnen. Das öffentliche Repository im Linux-Heimverzeichnis auschecken. Damit bleiben Unix-Zeilenenden und die Dateiberechtigungen für die Schlüssel erhalten.

    sudo apt update
    sudo apt install git openjdk-21-jdk-headless python3 curl openssl zip unzip
    mkdir -p ~/spielbucht-build
    cd ~/spielbucht-build
    git clone https://github.com/Suncrusher/offline-games.git
    cd offline-games
    bash build.sh
    sha256sum ../Spielbucht-3.0.apk
    explorer.exe ..

Die APK aus dem übergeordneten Ordner auf das Telefon übertragen. Ein eigener Build ohne vorhandenes Schlüsselpaar ist separat signiert. Er kann die gelieferte App nicht aktualisieren. Zum Erhalt der Spielstände die vorhandene Installation und deren Daten behalten. Version 3.0 nutzt Paket de.spielbucht.puzzle und Versionscode 12.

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


## Signiertes Release

Erhöhe Versionsname und Versionscode in `android/AndroidManifest.xml`. `tools/version.py` liest diese Quelle für den Infobereich, den APK-Dateinamen und den Release-Workflow. Baue lokal mit dem bisherigen privaten Schlüssel außerhalb des Projekts. Verifiziere Paket, Signatur und SHA-256. Der Release-Workflow verwendet eine separat über die GitHub Git-Blobs-API bereitgestellte, bereits signierte APK. Diese Datei liegt außerhalb der main-Historie. Für jede Ausgabe Blob-ID, Prüfsumme, Version, Zielpfad und Release-Notizen gemeinsam aktualisieren. Unreferenzierte Blobs können bereinigt werden. Bewahre die signierte Ausgabe daher bis zur Veröffentlichung auf.

Der Workflow prüft Prüfsumme, Signatur, Paket und eingebettetes HTML, erstellt Tag und Release und vergleicht den heruntergeladenen Installer mit der geprüften Datei. Die privaten Schlüssel bleiben lokal. Für eine spätere Kopie eines veröffentlichten Installers die Release-Assets verwenden.

## Mehrere Browser-Tabs

Block-Puzzle, Sudoku, 2048 und Solitaire lesen beim Öffnen den aktuellen Stand und vergleichen vor dem Schreiben die zuletzt gelesene Fassung. Bei einem Konflikt wird das neuere Brett geladen. Vier gewinnt kehrt zur Modusauswahl zurück. Frostpfad vergleicht den gesamten Spielstand einschließlich Freischaltungen und lädt beim Fortsetzen den aktuellen Lauf. Bei einem Schreibkonflikt öffnet sich die Pfadauswahl. Änderungen werden nicht zusammengeführt. Der Vergleich ist keine Sperre gegen exakt gleichzeitige Schreibzugriffe. Schlüssel, JSON-Formate und der native Speicherweg bleiben erhalten. Nach dem PWA-Build prüft `python3 tests/integration/test_tabs.py` den Ablauf mit zwei Tabs derselben Origin.

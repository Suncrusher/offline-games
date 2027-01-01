# Spielregeln und Architektur

src/shell.html und src/styles.css bilden das Menü und die gemeinsame Gestaltung. Für ein neues Spiel src/games/<id>/index.js in MODULES in tools/assemble.py aufnehmen und einen eigenen Speicherschlüssel wählen. Bestehende IDs bleiben stabil. Browser-Tests unter tests/browser ergänzen. Neue Module kapseln Zustand, Aktionen, Zeichenfunktion und Regeln. moduleGame in src/shared/common.js registriert eine Spielkarte mit ID, Titel, Untertitel und Symbol. init erzeugt JSON-Daten, logic liefert draw und Aktionen. paint speichert und aktualisiert die Ansicht. home kehrt zur Auswahl zurück.

- Gezeiten verwendet weiterhin gezeiten.done als Zahl von 0 bis 12. Nachbarfelder antippen oder wischen. Nur Tauschaktionen mit einer Reihe kosten einen Zug. Kaskaden zählen mit. Der Zug wird vor der Animation vollständig berechnet. Bei einem Sieg ist die Freischaltung bereits vor dem Tauschbild gespeichert. Rücktausch, Treffer und Fallbewegung verwenden keine Spielzufallszahlen. Bei reduzierter Bewegung werden die Animationen übersprungen. Ziel vor Ablauf der Züge erreichen. Nur abgeschlossene Level bleiben erhalten.
- Block-Puzzle verwendet blocks.state. Form und linken oberen Zielstein antippen. Volle Zeilen und Spalten werden gleichzeitig gezählt und entfernt. Zehn Linien gewinnen. Passt keine angebotene Form, endet die Runde.
- 2048 verwendet merge.state. Pfeile oder Wischgesten verschieben alle Zahlen. Je Zug verschmilzt ein Stein höchstens einmal. Nur nach Veränderung kommt ein Stein hinzu. Beim ersten Erreichen von 2048 lässt sich über „Weiter spielen“ die laufende Partie fortsetzen. Ohne legale Bewegung endet die Partie.
- Sudoku verwendet sudoku.state. Zahlen und Zeilen bzw. Spalten innerhalb zulässiger Gruppen werden aus einer festen Vorlage permutiert. Die Auswahl markiert Zeile, Spalte und gleiche Ziffern. Auch Vorgaben lassen sich auswählen, aber nicht ändern. Pfeiltasten bewegen die Auswahl. Falsche Eingaben lassen sich unbegrenzt korrigieren. Alle 81 richtigen Felder lösen das Rätsel.
- Klondike verwendet cards.state. Doppelklick oder Doppeltipp auf die oberste offene Karte einer Spalte oder der Ablage legt sie bei passender Reihenfolge auf ihr Fundament. Einzelkarten ziehen, Talon beliebig oft durchlaufen. Karte oder sichtbaren oberen Rand einer Folge antippen, dann Ziel wählen. Schwarz und Rot abwechselnd absteigend, freie Spalten nur für Könige. Ablagen nach Farbe von Ass bis König. Die oberste Ablagekarte darf zurück. Der letzte Zug auf die vier vollständigen Fundamente speichert den Sieg und zeigt einmalig einen Kartenfächer. Bei reduzierter Bewegung oder erneutem Öffnen bleibt die Siegesmeldung statisch. Die Prüfung erkennt unmittelbar zuglose Stellungen einschließlich aller Karten im Talon. Sie beurteilt nicht die Lösbarkeit zyklischer Stellungen. Neu startet jederzeit eine neue Partie.

Block-Puzzle, 2048, Sudoku und Solitaire sichern jeweils die aktuelle Partie nach Aktionen. In Android speichert Game.java unter levels in SharedPreferences den bisherigen Integer und neue JSON-Strings über den auf die lokale Startseite eingeschränkten Prompt-Handler. Im Browser liegen dieselben Schlüssel in localStorage. Keine externe Synchronisation. PWA-Ressourcen entstehen separat mit pwa.py und sw.js.

## Riffwacht

Die drei bisherigen Karten behalten Indizes, Wege und Bauplätze. reef.done enthält den höchsten Abschluss (0 bis 8). reef.state speichert einen einzelnen JSON-Zwischenstand der Simulation v2. Bauen, Wellenstart, Pause, Hintergrundwechsel und Wellenende sichern den Zustand. Fortsetzen einer laufenden Welle öffnet diese pausiert. Nur die ausdrückliche Bestätigung „Partie ersetzen“ verwirft beim Neustart oder Kartenwechsel den offenen Stand. Abbrechen ist die Vorauswahl und lässt die gespeicherten Daten unverändert. Ein Ergebnis löscht den Zwischenstand. Im Hochformat wird die Ansicht gedreht. Wegkoordinaten und Bauplatz-IDs bleiben gleich.

Die 16 Karten wachsen von 9 × 7 bis 19 × 15 Feldern. Die Auswahl zeigt die Routen in vier Regionen.

| Region | Karten in Freischaltreihenfolge | Wellen |
|---|---|---|
| Küsten | Sonnenbucht, Mondriff, Sturmkap, Korallentor | 10, 12, 15, 18 |
| Inseln | Perlensund, Nebelhafen, Lagunentor, Tiefenkrone | 20, 22, 24, 25 |
| Sunde | Muschelpass, Gezeitenfall, Wrackgarten, Klippenbogen | 26, 26, 27, 28 |
| Tiefsee | Quallensee, Nordlichtkai, Nachtatoll, Abgrundtor | 29, 30, 31, 32 |

Sonnenbucht bleibt der Einstieg. Auf allen weiteren Karten wechseln ab Welle sechs schnelle und gepanzerte Gruppen. Je nach Region kommen Zwischenbosse in jeder sechsten, fünften oder vierten Welle ab Welle sechs. Auf den acht neuen Karten kommen im Finale zwei Bosse. Ein Boss kostet bei Durchbruch drei Leben, ein normaler Gegner eines. Widerstand steigt über zwölf Wellen an, danach wächst nur der Grundwert weiter.

Die Karten 1–8 behalten alle Wege und Bauplatznummern. Nur neue Partien erhalten das Merkmal `challenge: true`. Ohne dieses Merkmal gelten bis zum Ende der Partie die bisherigen Wellen, Gegnerwerte und ein Leben Verlust pro Durchbruch. `reef.done = 8` öffnet unmittelbar den Muschelpass.

Start mit sechs Leben und 100 Gold, ab Karte vier je 15 zusätzlich pro Karte. Gegner folgen den Pfeilen vom Strudel zum Leuchtturm. Gegner bringen 5 bzw. 10 Gold, Zwischenwellen 20. Verkauf erstattet abgerundet 75 Prozent. Die Lupe öffnet einen verschiebbaren Ausschnitt. Tempo 2× ändert nur den Takt der Anzeige und Fortschaltung, keine Spielregeln.

Harpune (40) feuert rasch, Frost (45) halbiert das Tempo für 24 Ticks, Mörser (60) trifft Gegner im Umkreis. Blitz (65) springt bis zu zweimal weiter. Blase (55) bremst Gruppen für 12 Ticks. Kristall (80) trifft weit und wirkt doppelt gegen Panzer und Boss. Jeder Turm lässt sich bis Stufe 3 verbessern. Der Kern berechnet sofortige Treffer, die Anzeige illustriert sie separat mit eigenen Effekten. Reduzierte Bewegung schaltet Effekte aus.

Alle Karten sind mit regulärem Budget in deterministischen Testpartien lösbar. Der Test nutzt keine zusätzlichen Ressourcen. Der [LAN-Entwurf](LAN.md) beschreibt eine mögliche spätere Erweiterung.

## Perlenstrom

Der Werfer zeigt die aktuelle Perle in der Mitte und die nächste darunter. Ziehen oder mit der Maus zielen, dann loslassen. Ein kurzer Tipp schießt direkt. Farben und Zeichen kennzeichnen die Gruppen. Der rote Strudel am Ende der Bahn ist das Ziel der Kette. Eine geräumte Bahn öffnet die nächste.

| Bahn | Farben | Startkette | Gesamt | Einheiten/s ab 3.3.0 | 3.1.1–3.2.3 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Muschelbogen | 3 | 11 | 26 | 8 | 8 |
| Seerose | 4 | 14 | 48 | 20 | 16 |
| Doppelbucht | 4 | 18 | 60 | 26 | 21 |
| Windrad | 4 | 21 | 74 | 28 | 23 |
| Seestern | 5 | 18 | 76 | 30 | 24 |
| Strudel | 5 | 14 | 92 | 33 | 25 |

Die Prozentanzeige misst die Position der vordersten Perle auf der Bahn und warnt ab 80 %. Eine Perlenbreite sind 25 Einheiten. Im Strudel rückt die Kette außerhalb der Lückenschließung um 1,32 Perlenbreiten je Sekunde vor. Seine kurze Spirale lässt weniger Reserve als der Seestern. Kurven, Trefferabstand, Schussgeschwindigkeit und Farbwahl des Werfers bleiben unverändert. Zusätzlich zum normalen Farbzug wird die vorherige Farbe bei geeigneten Einzelperlen mit einer Chance von 1/3, 1/7, 1/10, 1/14, 1/8 oder 1/8 wiederholt. Vorgefertigte Dreier sind ausgeschlossen. Die letzten Bahnen verlangen gezielte Paare/Kaskaden statt blindem Schießen.

Neue Partien tragen `surge: true`. Fehlt das Merkmal, gilt bis zum Neustart das gespeicherte Regelwerk (`tide: true` für die vorherige Version, sonst die ursprüngliche Geschwindigkeit). Die gespeicherte Kette, der Nachschub und der Generatorzustand werden direkt übernommen.

Der Simulationstest vergleicht zehn Wartezeiten von 30 bis 75 Takten nach Schuss und Lückenschluss. Er zielt entweder auf die erste passende Farbe oder bevorzugt Paare mit gleichfarbigen Nachbarn auf beiden Seiten. Beide Verfahren verwenden nur sichtbare Farben und reguläre Schüsse. Die Ergebnisse gelten für die festen Kursfolgen und sind keine Gewinnquoten menschlicher Spieler.

Der Kern in `src/games/pearls/core.js` arbeitet mit 60 Schritten pro Sekunde. Jede Bahn hat eine eigene Kurve mit 721 Stützpunkten. Die Bewegung nutzt die zurückgelegte Strecke entlang der Kurve. Ein Startwert pro Bahn bestimmt Nachschub und Munition. Die Spiellogik ist von Darstellung, Eingaben und Speicher getrennt.

1. Die Kette kommt im Abstand von 25 Einheiten aus der Quelle. Der Werfer bietet Farben an, die auf der Bahn vorkommen.
2. Es fliegt jeweils eine Perle. Beim ersten Kontakt bestimmt die Richtung der Bahn am Treffer die Einfügeseite. Ohne Gruppe verlängert sich die Kette um eine Perle.
3. Mindestens drei zusammenhängende gleiche Perlen verschwinden. Der vordere Teil gleitet zurück. Beim Schließen wird die Naht auf weitere Gruppen geprüft. Währenddessen wartet der Werfer.
4. Sind Kette und Zulauf leer, ist die Bahn gewonnen. Erreicht die vorderste Perle den Strudel, ist die Runde verloren.

`pearls.done` hält die höchste Freischaltung. `pearls.state` enthält maximal eine laufende Partie einschließlich Generatorzustand, Flug, Lücke, Kette und Zulauf. Gespeichert wird beim Schuss, bei Treffern, alle zwei Simulationssekunden, bei Pause und beim Verlassen. Wiederaufnahme erfordert „Fortsetzen“. Neustart und Bahnwechsel fragen vor dem Ersetzen nach. Das Ergebnis entfernt nur die offene Partie. Frühere Freischaltungen bleiben bestehen.

## Erfolgsanzeigen

Erfolge werden erst nach der regulären Speicherung angezeigt. Ein erneuter Aufruf erzeugt keine zweite Feier. Bei reduzierter Bewegung treten statische Hervorhebungen an die Stelle der Animationen.

- Sudoku lässt alle 81 Ziffern einmal in zufällig gestaffelter Reihenfolge aufleuchten.
- Gezeiten zeigt einen Wellenwirbel, Riffwacht ein Leuchtfeuer und Perlenstrom einen Perlenkranz.
- 2048 hebt den ersten Zielstein hervor. Der Wert `continued` verhindert eine Wiederholung im freien Spiel.
- Block-Puzzle feiert fünf und zehn Linien. Die Zwischenmarke blockiert keinen weiteren Zug. Eine Niederlage löst keine Feier aus.
- Solitaire behält seinen Kartenfächer.

## Neue Spiele ab Version 3.0

- [Vier gewinnt](FOUR.md) für eine oder zwei Personen am selben Gerät
- [Riffkurier](MAZE.md) mit vier Labyrinthen
- [Aurora](ORBIT.md) mit Orbitalstation und Bestlauf-Wiedereinstieg

## Frostpfad

[Spielregeln, Steuerung, lokale Speicherung und Tests](FROST.md)

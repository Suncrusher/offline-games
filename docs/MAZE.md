# Riffkurier

Der türkisfarbene Rochen sammelt alle Perlen einer Karte. Wischen, Pfeiltasten und die vier Schaltflächen wählen eine Richtung. Eine vor der Kreuzung eingegebene Richtung bleibt vorgemerkt, bis ein passender Gang erreicht ist. Die Runde startet mit der ersten möglichen Bewegung.

Die vier Karten Seegärten, Kelpkanal, Mondhafen und Sternensund bestehen aus eigenen horizontalen und vertikalen Gängen. Der Kern erzeugt daraus einen Graphen. Die Verfolger bewegen sich mit unterschiedlichen Intervallen und wählen ihre Richtung nach der Entfernung durch die Gänge. Der Korallenfisch verfolgt, der Stern versucht abzufangen und die Krabbe wechselt ihre Route.

- Der Rochen bewegt sich je nach Karte alle 20, 19, 18 oder 17 Takte um ein Feld (3 bis 3,53 Felder pro Sekunde). Die Verfolger beginnen langsamer und holen mit jeder Karte etwas auf.
- Kleine Perle 10 Punkte, Sonnenperle 50 Punkte, vertriebener Jäger 100 Punkte.
- Eine Sonnenperle schützt für 330 Schritte bei 60 Schritten pro Sekunde. Jäger fliehen. Bei Kontakt kehren sie vorübergehend zum Start zurück.
- Drei Leben gelten nur für die laufende Runde. Ein ungeschützter Kontakt kostet ein Leben. Nach einer Kollision wartet der Rochen auf eine neue Richtung.
- Die letzte Perle öffnet die nächste Karte. Die höchste Freischaltung und die offene Partie mit Punkten, Gegnern und verbleibenden Perlen stehen gemeinsam in `maze.state`.

Pause, Ausstieg und Hintergrundwechsel speichern die Partie. Während des Spiels wird zusätzlich regelmäßig gesichert. Eine neue Karte fragt vor dem Ersetzen nach.

[Erreichbarkeit und komplette Testläufe](../tests/simulation/test_maze.cjs) · [Browserprüfung](../tests/browser/test_maze.py)

## Daumensteuerung ab 3.0.3

Den runden Stick antippen oder in eine Richtung ziehen. Der Rochen läuft nach dem Loslassen weiter. Die nächste Abbiegung kann schon vor der Kreuzung gewählt werden. Der innere Ruhebereich und eine Toleranz beim Wechsel der Achse verhindern zufällige Eingaben. Wischen auf der Karte, Richtungstasten und Tastatur bleiben verfügbar.

Die Darstellung bewegt jede Figur gleichmäßig von Feld zu Feld. Kollisionen, Punkte und der Schutz durch Sonnenperlen folgen weiterhin dem festen Spieltakt. Bei reduzierter Bewegung entfällt die Interpolation.

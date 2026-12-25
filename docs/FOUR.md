# Vier gewinnt

Koralle beginnt. Jede Person tippt eine Spalte an. Der Stein fällt in die unterste freie Position. Punkt und Raute unterscheiden die beiden Farben. Vier eigene Steine in einer waagerechten, senkrechten oder diagonalen Reihe gewinnen. Auf dem vollen Brett ohne Sieger endet die Partie unentschieden.

**Zu zweit** wechselt die Eingabe auf demselben Gerät. **Normal** und **Schwer** verwenden die lokale Computersuche mit zwei oder fünf Halbzügen. Sie betrachtet alle 69 Viererlinien, bevorzugt schnelle Siege und bewertet offene Reihen. Alpha-Beta-Suche überspringt Zweige, die die Entscheidung nicht verbessern können.

Die 42 Felder, Zugfarbe, Modus, Ergebnis und Gewinnlinie liegen in `four.state`. Jeder Zug wird vor der Animation gespeichert. Beim Verlassen wird der Computer-Timer abgebrochen. Nach dem Fortsetzen entscheidet ausschließlich die gespeicherte Zugfarbe, ob eine Antwort aussteht. Neue Partien ersetzen einen offenen Spielstand nach Bestätigung.

[Regeltests](../tests/simulation/test_four.cjs) · [Browserprüfung](../tests/browser/test_four.py)

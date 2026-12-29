# Frostpfad

Sechs Pässe führen die Nordlichtwache vom Schneehain zum Königsgipfel. Ziehe seitlich auf dem Schneepfad oder steuere mit den Pfeiltasten. Dein Trupp feuert automatisch. Folge zum Schluss dem wandernden Eisriesen und besiege ihn vor dem Zusammenstoß.

| Bahn | Wirkung |
| --- | --- |
| Links · Blau | Drei Treffer, ab dem vierten Pass vier, geben dauerhaft für diesen Lauf +1 oder +2 Kraft. |
| Mitte · Rot | Die Zahl zeigt die restliche Stärke der Wache. Pro angefangene sechs Punkte verlierst du bei Kontakt ein Mitglied, auch auf den Seitenbahnen. |
| Rechts · Gold | Fülle den Trefferbalken wie links und gewinne drei bis sechs Mitglieder. Jedes volle Quartett erhöht die Kraft zusätzlich um eins. |

Der Trupp beginnt mit acht Mitgliedern und fünf Kraft. Die Kraft im Kopfbereich entspricht dem Schaden einer Salve gegen die Wachen und den Riesen. Ein Haken zeigt ein erledigtes Ziel. Du kannst sofort die Bahn wechseln oder ein weiteres Ziel in Reichweite treffen. Wer nur seitlich sammelt, riskiert hohe Verluste in der Mitte.

## Ablauf und Speicherung

Der Kern arbeitet mit 60 Schritten pro Sekunde. Alle 14 Schritte startet eine Salve, die nach weiteren 14 Schritten einmalig am anvisierten Ziel ankommt. Pro Pass gibt es 16 bis 26 Wachen und genauso viele Ziele je Seitenbahn. Die drei Spuren sind versetzt. Ein leichter zeitlicher Versatz innerhalb jeder Spur variiert den Abstand um den Mittelwert von 156 bis 126 Schritten. Farbige Punkte am Horizont kündigen Ziele an. Die Leuchtspuren gehören jeweils zur selben Salve. Das letzte Duell dauert höchstens 460 Schritte.

Der lokale Eintrag `frost.state` hält Freischaltungen und den Lauf einschließlich fliegender Salve fest. Fortsetzen öffnet pausiert. Läufe aus 3.2.0 ohne `rules: 2` verwenden bis zum Ende ihre alten Tore, Schilde und Zeitabstände. Läufe aus 3.2.1 behalten ihre synchronen Reihen. Neue Läufe verwenden den versetzten Strom mit dem Merkmal `stream`.

Die Simulation in `tests/simulation/test_frost.cjs` vergleicht sechs Spielweisen pro Pass. Der Browserlauf in `tests/browser/test_frost.py` prüft die Steuerung und das Fortsetzen.

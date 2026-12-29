# Frostpfad

Führe die Nordlichtwache durch Schneehain, Blaugrat, Nebelpass, Eisbrücke, Polarwacht und Königsgipfel. Jeder Pass endet bei einem Eisriesen.

Drücke **Loslaufen**. Ziehe den Finger oder die Maus auf dem Weg seitwärts. Antippen setzt ein Ziel. Links und rechts auf der Tastatur wechseln die Spur. Der Trupp läuft und feuert selbst. **Pause** hält die Runde an. Beim Verlassen wird der Lauf lokal gesichert.

## Die nächste Reihe lesen

- Eine grüne Zahl oder blaue Helfer vergrößern die Truppe. Ein rotes Tor zieht die angegebene Zahl ab.
- Über roten Schildträgern steht die verbleibende Schildstärke. Bleib in ihrer Spur, bis der Schild bricht. Die befreiten Helfer bringen drei Personen mehr als die sichere Route. Bei einem ungebrochenen Schild verlierst du ein Drittel der Reststärke, aufgerundet.
- Folge dem Eisriesen seitwärts, bevor er den Trupp erreicht. Die Zahl oben zählt alle Mitglieder. Die Formation zeigt aus Platzgründen bis zu 21 Figuren.

## Ablauf und Tests

Der Kern arbeitet mit 60 Schritten pro Sekunde. Die Zahl der Reihen steigt von 9 auf 14, der Abstand sinkt von 136 auf 101 Schritte. Der Riese wächst von 150 auf 600 Stärke. Ein Impuls alle 15 Schritte wirkt mit 55 Prozent der Truppgröße, aufgerundet. Der Abstand zur eigenen Spur bestimmt, ob ein Ziel getroffen wird.

`frost.state` enthält die höchste Freischaltung und einen unterbrechbaren Lauf. `frost_audio.state` verwaltet die Lautstärke. Vier kurze Effekte aus einer eigenen Sound-Aufnahme liegen eingebettet vor. Für einen Neustart einer offenen Partie ist eine Bestätigung erforderlich. Unterbrochene Läufe starten pausiert.

- `node tests/simulation/test_frost.cjs` prüft alle sechs Pässe mit drei Lenkstrategien und Wiederaufnahme.
- `python3 tests/browser/test_frost.py` prüft den ersten Pass mit beschleunigter Bildzeit, echten Browser-Eingaben, Ton, Unterbrechung, Sieg und Niederlage.

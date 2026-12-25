# Aurora

Die Orbitalstation verteidigt sich automatisch gegen Gestein, pinke Flitzer, Kristalldrohnen und den großen Schlussgegner. Der gestrichelte Kreis zeigt die Reichweite. Die Station priorisiert die nächsten Objekte. Eine Nova trifft alle sichtbaren Objekte mit doppelter Energie und lädt neun Sekunden lang nach.

Jedes zerstörte Objekt bringt je nach Art 5, 5, 8 oder 15 Credits. Durchgebrochene Objekte bringen nichts. Kraft steigert die Energie je Treffer. Tempo erhöht die Impulsrate. Radius vergrößert die Reichweite. Ziele erlaubt parallele Treffer. Hülle erhöht Maximum und aktuellen Zustand um 20. Reparatur stellt bis zu 35 Punkte wieder her. Die Preise stehen auf den Schaltflächen. Eingekauft wird vor oder während einer Welle. Alle Credits und Ausbauten gehören zum Lauf.

## Wellen und Wiedereinstieg

Der Kern rechnet mit 60 Schritten pro Sekunde. Pro Level erscheinen acht plus zweimal die Levelnummer an Objekten. Geschwindigkeit und Widerstand steigen, das Intervall sinkt bis zu einer Untergrenze. Der Abschluss öffnet die Ausbaupause. Erst beim Start der nächsten Welle gilt ihr Level als erreicht.

`orbit.state` enthält den aktuellen Lauf und seine Levelstarts. Nach dem Einkauf beim Start einer Welle landen Credits, Hülle, fünf Ausbaustufen, Generatorzustand und Zahl bisheriger Zerstörungen in einer kompakten Kopie. Ein neuer Rekord schreibt die bisherige Folge der Startstände unabhängig nach `orbit_best.state`. Kürzere oder gleich lange Läufe ersetzen diesen Rekord nicht.

Bei einer Niederlage bleibt der Rekord erhalten. Ab einem besten Level von vier steht als Alternative zum Neustart der abgerundete halbe Bestlevel zur Wahl. Bei Level 13 wird also der echte Start von Level 6 geladen. Die Wiederaufnahme erfolgt pausiert. Der neue Lauf übernimmt die damalige Ausrüstung und den damaligen Kontostand, ohne spätere Erträge hinzuzurechnen.

## Ton

Der Lautsprecher wechselt von 25 % auf Aus, 10 %, 50 % und wieder 25 %. Die Einstellung liegt in `orbit_audio.state`. Acht mit Sound erstellte Effekte sind lokal eingebettet. Die Wiedergabe beginnt erst nach Interaktion. Gefechtsgeräusche haben mindestens 155 Millisekunden Abstand und höchstens zwei Stimmen gleichzeitig. Pause und Hintergrundwechsel beenden die Wiedergabe.

[Simulation und Bestlaufprüfung](../tests/simulation/test_orbit.cjs) · [Browserprüfung](../tests/browser/test_orbit.py)

## Ausbau ab 3.0.2

Die ersten Stufen bleiben unverändert. Die nächste Stufe kostet den Grundpreis plus einen festen Zuschlag pro bereits gekaufter Stufe.

| System | Stufen | Preis ab / Zuschlag | Wirkung |
|---|---:|---:|---|
| Kraft | 30 | 20 / +18 | Ab 10 Energie siebenmal +5, dann +2 bis 91 |
| Tempo | 9 | 25 / +18 | Von 27 Takten pro Impuls fünfmal −3, dann −1 bis 8 Takte |
| Radius | 10 | 18 / +18 | Ab 100 fünfmal +13, dann +3 bis 180 |
| Ziele | 4 | 55 / +85 | Je ein weiteres Ziel bis zu fünf gleichzeitig |

Wer nur Kraft kauft, kann von mehreren schnellen Objekten überrannt werden. Tempo und zusätzliche Ziele helfen gegen solche Gruppen. Gegner, Nova-Nachladezeit und Auszahlungen bleiben gleich. Bestehende Stufen gelten unverändert in laufenden Runden und im gespeicherten Bestlauf.

## Einkommen und Spieltempo ab 3.0.3

- **Bonus** bringt pro Stufe einen zusätzlichen Credit pro zerstörtem Objekt, auch durch Nova. Die vier Stufen kosten 80, 240, 400 und 560 Credits.
- **Einkommen** bringt pro Stufe einen Credit pro aktiver Spielsekunde. Die vier Stufen kosten 45, 130, 215 und 300 Credits. Bruchteile bleiben bei Wellenwechsel, Kauf und Wiedereinstieg erhalten. In der Pause, zwischen Wellen und bei geschlossener App gibt es kein Einkommen.
- **Spieltempo** schaltet kostenlos zwischen 1×, 1,5×, 2×, 3× und 0,5× um. Die Einstellung bleibt auf diesem Gerät gespeichert. Alle Abläufe nutzen dieselben 60 Schritte pro Spielsekunde. Takt bestimmt weiterhin die Impulsrate der Station.
- Alte Spielstände beginnen bei beiden neuen Verbesserungen mit Stufe 0. Die bisherigen neun Werte eines Wellenstarts behalten ihre Position. Angehängt werden Bonus, Einkommen und der Rest in Sechzigstel-Credits.

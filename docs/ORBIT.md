# Aurora

Die Orbitalstation verteidigt sich automatisch gegen Gestein, pinke Flitzer, Kristalldrohnen und Eliteobjekte. Ab 3.3.0 wartet außerdem nach den normalen Gegnern jedes zehnten Levels ein großer Endboss. Der gestrichelte Kreis zeigt die Reichweite. Die Station priorisiert die nächsten Objekte. Eine Nova trifft alle sichtbaren Objekte; ihre Stärke und Nachladezeit können ausgebaut werden. Ab 3.3.1 können bis zu sechs kreisende Rammsatelliten im Weg eintreffender Objekte und ein automatischer oder manuell auslösbarer 360°-Repulsor den verkleinerten Kern schützen.

Im neuen Regelwerk bringt jedes normale Objekt je nach Art 4, 4, 6 oder 12 Credits; Endbosse bringen einen zusätzlichen großen Betrag. Durchgebrochene Objekte bringen nichts. Kraft steigert die Energie je Treffer. Tempo erhöht die Impulsrate. Radius vergrößert die Reichweite. Ziele erlaubt parallele Treffer. Hülle erhöht Maximum und aktuellen Zustand um 20. Reparatur stellt bis zu 35 Punkte wieder her. Die Preise stehen auf den Schaltflächen. Eingekauft wird vor oder während einer Welle. Alle Credits und Ausbauten gehören zum Lauf.

## Wellen und Wiedereinstieg

Der Kern rechnet mit 60 Schritten pro Sekunde. Pro Level erscheinen acht plus zweimal die Levelnummer und je fünf Level ein weiteres Objekt. Gegner erscheinen mit größerem Abstand und fliegen langsamer als vorher, haben jedoch mehr Widerstand. Boss-Level schließen nach allen normalen Gegnern mit einem eigenen Bosskampf ab. Der Abschluss öffnet die Ausbaupause. Erst beim Start der nächsten Welle gilt ihr Level als erreicht.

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

## 3.3.0 – Schwierigkeit und taktische Systeme

Die Gruppen **Angriff**, **Schutz**, **Systeme** und **Wirtschaft** bündeln die Verbesserungen. Nova, Repulsor und Pause/Levelstart bleiben jederzeit im Gefecht sichtbar. Das kostenlose Spieltempo ist in Systeme. Auf dem Bildschirm sieht man nur die ausgewählte Gruppe, ohne für alle zwölf Ausbauten Platz zu benötigen.

| System | Stufen | Wirkung |
| --- | ---: | --- |
| Satelliten | 4 | Bis zu vier unabhängige Satelliten feuern auf Gegner innerhalb von 165 Einheiten. |
| Repulsor | 5 | Aktive Rückstoßwelle für Objekte innerhalb von 150 Einheiten. Bei Bossen halbiert sich die Rückstoßdistanz. Nachladezeit sinkt mit Rang. |
| Nova-Kern | 5 | Je Rang +8 Nova-Energie; die Nachladezeit sinkt von 13 auf 6 Sekunden. |
| Panzerung | 6 | Je Rang drei Punkte weniger Hüllenschaden bei normalen Durchbrüchen (mindestens drei Punkte Restschaden). |

Endbosse erscheinen in Level 10, 20, 30 usw. erst nach Beseitigung der regulären Welle; eigene Lebensanzeige, stärkeres Design und beschleunigter Anflug unter halber Hülle. Ein Boss-Durchbruch beendet die Partie. Ein gezielter Einsatz von Nova und Repulsor bringt wichtige zusätzliche Zeit. Die ersten Gegner bewegen sich mit 263 statt 437 Tausendsteln je Tick (rund 40 % langsamer), das erste Spawn-Intervall beträgt 77 statt 52 Takte. Zähere Gegner, angepasste Auszahlungen und höhere Ausbaukosten erhöhen trotzdem die Herausforderung.

Die obigen historischen Preisangaben für 3.0.2/3.0.3 gelten unverändert für bereits begonnene alte Wellen; neue Wellen verwenden sichtbar die aktuellen Preise. Alte Spielstände und Bestlauf-Checkpoints behalten ihre Ausrüstung, Credits und bisherige Folge von Levelstarts. Laufende alte Wellen werden nach alten Regeln beendet und am Dock automatisch auf das neue Regelwerk umgestellt. Ein alter Bestlauf-Wiedereinstieg reproduziert zunächst die alte Welle; anschließend greift das neue Regelwerk. Neue Levelstarts hängen Regelversion und vier Systemränge an das alte Speicherformat an. Neue Aktionen sind im alten laufenden Gefecht erst ab dem nächsten Dock verfügbar.

Deterministischer Test: ohne Upgrades Level 5, nur klassische Käufe ohne Nova Level 10, gezielter Systemausbau samt taktischen Fähigkeiten Level 39 (drei Boss-Level überwunden). Das sind Vergleichsstrategien, keine menschlichen Gewinnquoten. Kein Zwang, den bestehenden Spielstand zurückzusetzen.

## 3.3.1 – Rammsatelliten und echte Rückstoßwelle

Fünf kompakte Gruppen: Angriff, Schutz, Satelliten, Wellen und Wirtschaft. Nova, Repulsor und Start/Pause bleiben erreichbar.

- **Satelliten (6 Stufen):** Sechs gleichmäßig verteilbare Raumfahrzeuge kreisen 64 Anzeigeeinheiten um den Kern. Sie feuern keine Strahlen mehr, sondern treffen nur bei räumlicher Kollision. Normale Objekte werden beim Rammen zerstört, Eliteobjekte und Bosse erleiden Schaden. Ein Satellit muss sich eine halbe Spielsekunde lang nach Kontakt erholen. Er bleibt erhalten.
- **Satellitentempo (6 weitere Stufen):** von 42°/s bis 150°/s. Der Ausbau ist erst nach dem ersten Satelliten möglich. Die gezeichnete Position folgt direkt dem simulierten Winkel, auch bei reduzierten Bewegungen. Die Winkel und Erholungszeiten werden gespeichert.
- **Repulsor-Kraft (6 Stufen):** eine vollständige, sichtbare 360°-Welle wächst von der Station bis zum äußeren Rand und wirft berührte Objekte einmal pro Welle nach außen (34 bis 69 Einheiten, bei Bossen die Hälfte). Sie verursacht keinen direkten Schaden. Kein Treffer durch eine rein dekorative Animation.
- **Repulsor-Frequenz (6 weitere Stufen):** von 18 auf 7,2 Sekunden Nachladezeit; sie ist unabhängig von der Kraft. Auto löst bei nahen Gegnern aus, Manuell lässt den Zeitpunkt der Rundumwelle dem Spieler. Der Modus lässt sich in Wellen umschalten; die Gefechtstaste löst bei freiem System auch manuell aus. Eine laufende Welle und die bereits getroffenen Objekte bleiben beim Pausieren und Laden erhalten.
- **Kleinere Station:** Durchmesser der Grafik 68 statt 94 Anzeigeeinheiten; der Kollisionsradius sinkt von 25,5 auf 19. Die äußere Spielfläche und die bisherigen Steuerflächen bleiben gleich. Die langsamere Gegnerbewegung aus 3.3.0 bleibt erhalten. Gegner ab Level 6 haben etwas mehr Widerstand, Bosse 12 % mehr, damit der neue Ausbau eine echte Entscheidung bleibt.

Bereits angefangene Wellen (einschließlich alter Bestlauf-Wiedereinstiege) benutzen bis zum Dock exakt das jeweilige ursprüngliche Regelwerk. Am Dock werden vorhandene Ränge, Credits, Hülle und Rekorde beibehalten; der alte Repulsor-Rang wird zusätzlich als Anfangsrang der Frequenz übernommen, da er zuvor auch die Nachladezeit verkürzte. Zwei neue Ränge und der Automatikschalter werden im erweiterten Levelstart gespeichert. Neue Wellen starten mit Regelversion 3.

Simulation: Ohne Käufe Level 5, nur klassische Käufe Level 10, gezielter Mix aus Satelliten, Takt, Kraft, Repulsor und aktiven Fähigkeiten Level 53 (fünf Endbosse bezwungen). Das sind deterministische Vergleichsläufe, keine menschlichen Gewinnquoten. Kollision auf der falschen Umlaufseite, tatsächliche Kollision, Boss-Rammung, einzeln getroffene Objekte, unabhängige Frequenz/Kraft, Automatik, Pause und 20 Zeit-/Bildratenkombinationen wurden geprüft.

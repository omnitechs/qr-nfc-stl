# QR- und NFC-Anhänger erstellen

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Erstelle einen Anhänger oder ein Schild mit erhabenem QR-Code und einer geschlossenen Aussparung für einen NFC-Aufkleber.

![Vorschau · QR- und NFC-Anhänger erstellen](preview.png)

## Erstes Modell mit Node.js 24 im entpackten Projektordner

```sh
npm ci
node generate.ts --kind tag --url https://example.org --out out
```

Ersetze das Beispiel durch eine kurze öffentliche HTTPS-Adresse. Nutze `--kind plaque` für ein rechteckiges Schild. Prüfe anhand von STL und zugehöriger JSON-Datei, ob Modulgröße und Aussparung zu Extrusionsbreite und Aufkleber passen.

Prüfe jede Schicht. Nutze `pauseAtMm` als Anhaltspunkt für die Pause, bevor sich die Aussparung schließt. Kontrolliere die Schicht im Slicer. Wähle kontrastreiches Filament und teste QR und NFC getrennt.

Beschreibe und prüfe den Chip separat. Die URL steht in beiden Dateien öffentlich lesbar. Bei gleicher Breite ergeben längere Adressen kleinere Module. Verwende keine Zugangsdaten.

## Lokal testen

Führe die Tests nach der Installation im Projektverzeichnis aus.

```sh
npm test
```

## Herkunft und Dokumentation

Entwickelt von [OmniTechs](https://omnitechs.nl/de) in den Niederlanden. [Zum Leitfaden](https://omnitechs.nl/de/google-bewertung-qr-code)

[Versionen](https://github.com/omnitechs/qr-nfc-stl/releases) · [Mitmachen](CONTRIBUTING.md) · [Zitieren](CITATION.cff) · [MIT-Lizenz](LICENSE)

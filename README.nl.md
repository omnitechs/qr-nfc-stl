# QR- en NFC-label maken

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Maak een hanger of bordje met een verhoogde QR-code en een ingesloten vak voor een NFC-sticker.

![Voorbeeld · QR- en NFC-label maken](preview.png)

## Eerste model met Node.js 24 in de uitgepakte projectmap

```sh
npm ci
node generate.ts --kind tag --url https://example.org --out out
```

Vervang het voorbeeld door een korte openbare HTTPS-link. Kies `--kind plaque` voor een rechthoekig bordje. Vergelijk de QR-module en het vak in de STL en bijbehorende JSON met je extrusiebreedte en sticker.

Bekijk elke laag. Gebruik `pauseAtMm` als richtlijn en controleer de pauzelaag in je slicer voordat het vak sluit. Kies contrasterend filament. Test de QR-code en NFC apart.

Programmeer en controleer de chip zelf. De URL is openbaar in beide bestanden. Langere adressen verkleinen de modules bij dezelfde breedte. Neem geen inloggegevens op.

## Lokaal testen

Voer na de installatie deze opdrachten uit in de hoofdmap van het project.

```sh
npm test
```

## Herkomst en documentatie

Ontwikkeld door [OmniTechs](https://omnitechs.nl/) in Nederland. [Lees de handleiding](https://omnitechs.nl/google-review-qr-nfc)

[Versies](https://github.com/omnitechs/qr-nfc-stl/releases) · [Bijdragen](CONTRIBUTING.md) · [Citeren](CITATION.cff) · [MIT-licentie](LICENSE)

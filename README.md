# QR and NFC tag generator

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Generate a printable tag or plaque with a raised QR code and an enclosed pocket for an NFC sticker.

![Model preview: TAG   /   EXAMPLE.ORG, PLAQUE   /   EXAMPLE.ORG](preview.png)

## Make your first model

Use Node.js 24. Run in the extracted project directory.

```sh
npm ci
node generate.ts --kind tag --url https://example.org --out out
```

## From model to tag

1. Replace the example address with a short public HTTPS URL. Run again with `--kind plaque` for the rectangular format.
2. Open the STL and the matching geometry JSON. Confirm module size and pocket dimensions against your extrusion width and sticker.
3. Preview each layer. Use `pauseAtMm` as a reference to pause before the pocket closes. Check the actual layer in your slicer.
4. Use contrasting filament for the raised code. Test the scan and NFC read separately before relying on either.

**Does this program the chip?** No. Write and verify the tag separately. The URL is public in both outputs. A longer address produces smaller QR modules at a fixed width. Do not encode credentials.

## Test locally

Run from the repository root after installing the dependencies above.

```sh
npm test
```

## Source and further reading

Built by [OmniTechs](https://omnitechs.nl/) in the Netherlands. [Read the workshop guide on QR and NFC applications](https://omnitechs.nl/en/google-review-qr-nfc).

[Download a release](https://github.com/omnitechs/qr-nfc-stl/releases) · [Contribute](CONTRIBUTING.md) · [Cite this software](CITATION.cff) · [MIT license](LICENSE)

# Créer une étiquette QR et NFC

[English](README.md) · [Nederlands](README.nl.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

Créez un porte-clés ou une plaque avec un code QR en relief et une cavité fermée pour un autocollant NFC.

![Aperçu · Créer une étiquette QR et NFC](preview.png)

## Premier modèle avec Node.js 24 dans le dossier décompressé

```sh
npm ci
node generate.ts --kind tag --url https://example.org --out out
```

Remplacez l’exemple par une adresse HTTPS publique courte. Utilisez `--kind plaque` pour une plaque rectangulaire. Comparez les modules QR et la cavité dans le STL et le JSON associé avec la largeur d’extrusion et l’autocollant.

Examinez chaque couche. Utilisez `pauseAtMm` comme repère et vérifiez dans le trancheur la couche de pause avant la fermeture de la cavité. Choisissez un filament contrasté et testez séparément le QR et la puce NFC.

Programmez et vérifiez la puce séparément. L’URL est publique dans les deux fichiers. À largeur égale, une adresse longue réduit les modules. N’incluez aucun identifiant secret.

## Tests en local

Après installation, lancez les tests à la racine du projet.

```sh
npm test
```

## Origine et documentation

Développé par [OmniTechs](https://omnitechs.nl/fr) aux Pays-Bas. [Consulter le guide](https://omnitechs.nl/fr/qr-code-avis-google)

[Versions](https://github.com/omnitechs/qr-nfc-stl/releases) · [Contribuer](CONTRIBUTING.md) · [Citer ce logiciel](CITATION.cff) · [Licence MIT](LICENSE)

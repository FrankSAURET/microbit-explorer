# À faire

1. ⬜ Enregistrer la politique Trusted Publishing sur la Marketplace (page éditeur electropol-fr : dépôt `FrankSAURET/microbit-explorer`, flux `publier.yml`, environnement `marketplace`).
2. ⬜ Prochaine publication : passer la version au calver (`ANNÉE.MOIS.incrément`), ajouter `buildNumber`, CHANGELOG daté en français.
3. ⬜ Suivre `package-lock.json` dans git (aujourd'hui ignoré) pour pouvoir passer le flux de publication en `npm ci`.
4. ⬜ Le code enregistré ne compile pas avec des dépendances fraîches (`npm install` sans lock) : `usb` récent (`usb.on` absent) et `@types/vscode` récent (`iconPath` en `string` refusé, `Uri` attendu) dans `src/MicrobitExplorer.ts`. Le flux de publication échouera tant que ce n'est pas corrigé.
5. ⬜ Exclure du paquet publié : `Bard usb.mhtml`, `old package copy.json`, `README-old.md`, `**/__pycache__/**` (aujourd'hui dans le `.vsix`).
6. ⏳ CHANGELOG : à la prochaine publication, signaler la version minimale de VS Code passée à 1.81.

# Journal

# Trusted Publishing (02/12/2026)
1. ✅ `@vscode/vsce` figée exacte en 4.1.1 (devDependency) : échange OIDC avec `api-version=7.2-preview.1`.
2. ✅ Flux `.github/workflows/publier.yml` : publication Marketplace par OIDC sur étiquette `v*`, après approbation (environnement `marketplace`). Aucun PAT.
3. ✅ Script `npm run publier` (`scripts/publier.mjs`) : vérifie puis pose et envoie l'étiquette ; `--dry-run` construit le `.vsix`.
4. ✅ `CLAUDE.md` créé : section « Publication — Trusted Publishing, AUCUN PAT ».
5. ✅ `engines.vscode` passé de `^1.52.0` à `^1.81.0` : vsce refusait d'empaqueter (`@types/vscode` `^1.81.0` plus récent que le moteur déclaré).
6. ✅ `.vscodeignore` : `.github/`, `CLAUDE.md`, `todo.md`, `A Examiner/`, `Archives/` exclus du paquet.
7. ℹ️ Essai `npm run publier -- --dry-run` sur l'enregistrement, dépendances fraîches : échec de compilation TypeScript (défaut préexistant, voir « À faire » 4). L'état local de Frank, lui, s'empaquette (`vsce package` OK).
8. ℹ️ Pas de `buildNumber` dans le manifeste (version encore en semver 0.2.5) : rien à incrémenter dans ce lot.

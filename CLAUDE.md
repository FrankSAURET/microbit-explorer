# microbit-explorer (electropol-fr.microbit-explorer)

## Publication — Trusted Publishing, AUCUN PAT (depuis le 02/12/2026)
Le PAT Marketplace est **supprimé** : plus de publication depuis le poste. La seule voie : une étiquette `v<version>` déclenche [publier.yml](.github/workflows/publier.yml) (GitHub Actions, OIDC), qui publie sur le Marketplace. Pas d'Open VSX pour cette extension.
1. « On prépare la publication » : version calver du jour dans package.json, CHANGELOG daté, todo, compilation, enregistrement + envoi sur `main`.
2. « Publie » : `npm run publier` (vérifie CHANGELOG, enregistrement envoyé, étiquette libre, puis pose et envoie `v<version>`). `npm run publier -- --dry-run` construit le `.vsix` sans rien poser.
3. Frank approuve : Actions → le travail → **Review deployments** → `marketplace`. Je surveille (`gh run watch <id>`), puis vérifie en ligne : `npx @vscode/vsce show electropol-fr.microbit-explorer`. Compter ~12 min entre « Published » et l'affichage.
4. Échec avant publication → corriger, retirer l'étiquette (`git push origin :v<version>` + `git tag -d`) et la reposer.
- **`@vscode/vsce` ≥ 4.1.1** obligatoire : la 4.0.0 envoie l'échange OIDC sans `api-version` (400 de la Marketplace). Version figée exacte dans package.json.
- `package-lock.json` est ignoré par git ici : le flux fait `npm install`, pas `npm ci`.
- Version en ligne : 0.2.5 (encore en semver). Passage au calver à la prochaine publication.

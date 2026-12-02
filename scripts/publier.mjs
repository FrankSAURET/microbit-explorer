/**
 * Lance la publication de la version courante en posant l'étiquette git « v<version> ».
 * Usage : npm run publier              (vérifie, pose et envoie l'étiquette)
 *         npm run publier -- --dry-run  (vérifie et construit le .vsix, ne pose rien)
 *         npm run publier -- --force    (passe outre le garde-fou du CHANGELOG)
 *
 * La publication elle-même ne se fait plus ici : l'étiquette déclenche .github/workflows/publier.yml,
 * qui publie par Trusted Publishing (OIDC, aucun PAT) après approbation de Frank dans GitHub Actions
 * (Review deployments → marketplace). Les PAT ont été supprimés le 02/12/2026.
 *
 * Pourquoi « publier » et non « publish » : npm déclenche tout script nommé « publish » sur un
 * « npm publish », même avec --dry-run. Le manifeste est en outre marqué « private ».
 *
 * Script identique dans toutes les extensions de Frank : seule la constante OPTIONS_PAQUET change.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

// Options propres au projet pour « vsce package » (ex. ['--no-dependencies'], ['--yarn']).
const OPTIONS_PAQUET = [];

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifeste = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'));
const args = new Set(process.argv.slice(2));
const essai = args.has('--dry-run');
const forcer = args.has('--force');
const etiquette = `v${manifeste.version}`;

const echec = (message) => {
	console.error(`\nErreur : ${message}`);
	process.exit(1);
};

// Sortie d'une commande git, sans passer par un shell.
const git = (...a) => {
	const r = spawnSync('git', a, { cwd: racine, encoding: 'utf8' });
	return { ok: r.status === 0, sortie: (r.stdout ?? '').trim() };
};

// Garde-fou : une section « prochaine publication » en tête du CHANGELOG signifie que le lot n'est pas
// prêt (« on prépare la publication » n'a pas eu lieu). Le flux de publication refuse aussi ce cas.
const chemin = join(racine, 'CHANGELOG.md');
if (existsSync(chemin)) {
	const titre = readFileSync(chemin, 'utf8').split(/\r?\n/).find((ligne) => ligne.startsWith('## ')) ?? '';
	if (/prochaine publication/i.test(titre) && !forcer) {
		echec(`la section de tête du CHANGELOG est « ${titre} ». Préparer la publication d'abord, ou ajouter --force.`);
	}
	if (!titre.includes(manifeste.version)) {
		echec(`la section de tête du CHANGELOG (« ${titre} ») ne contient pas la version ${manifeste.version}.`);
	}
}

if (!existsSync(join(racine, '.github', 'workflows', 'publier.yml'))) {
	echec('.github/workflows/publier.yml absent : rien ne publierait l\'étiquette.');
}

// Ce que publie le flux, c'est l'enregistrement étiqueté : package.json et CHANGELOG doivent y être.
const modifies = git('status', '--porcelain', '--', 'package.json', 'CHANGELOG.md').sortie;
if (modifies) {
	echec(`package.json ou CHANGELOG.md non enregistrés :\n${modifies}`);
}

if (essai) {
	// npx est un .cmd sous Windows : Node refuse de le lancer sans « shell: true ».
	const fichier = `${manifeste.name}-${manifeste.version}.vsix`;
	const r = spawnSync('npx', ['vsce', 'package', ...OPTIONS_PAQUET, '--out', fichier], { cwd: racine, stdio: 'inherit', shell: true });
	if (r.status !== 0) {
		echec(`construction du paquet en échec (code ${r.status ?? 'inconnu'}).`);
	}
	console.log(`\nEssai terminé : ${fichier} construit, aucune étiquette posée.`);
	process.exit(0);
}

// L'enregistrement courant doit être sur le serveur, sinon le flux ne le trouverait pas.
git('fetch', '--quiet', 'origin');
const amont = git('rev-parse', '@{u}');
if (!amont.ok) {
	echec('la branche courante ne suit aucune branche distante.');
}
if (git('rev-parse', 'HEAD').sortie !== amont.sortie) {
	echec('enregistrement local différent de la branche distante : envoyer (git push) avant de publier.');
}
if (git('rev-parse', '--verify', '--quiet', `refs/tags/${etiquette}`).ok || git('ls-remote', '--tags', 'origin', etiquette).sortie) {
	echec(`l'étiquette ${etiquette} existe déjà : version déjà publiée, ou essai précédent à retirer.`);
}

if (!git('tag', etiquette).ok) {
	echec(`pose de l'étiquette ${etiquette} impossible.`);
}
if (!git('push', 'origin', etiquette).ok) {
	echec(`envoi de l'étiquette ${etiquette} impossible (elle reste posée en local : git tag -d ${etiquette}).`);
}

const depot = String(manifeste.repository?.url ?? manifeste.repository ?? '').replace(/^git\+/, '').replace(/\.git$/, '');
console.log(`\nÉtiquette ${etiquette} envoyée. Approuver la publication : ${depot ? `${depot}/actions` : 'onglet Actions du dépôt'} → Review deployments → marketplace.`);

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

const envFile = resolve(rootDir, '.env');
const secretsFile = resolve(rootDir, '.env.secrets');
const yamlFile = resolve(rootDir, 'env.config.yml');

const stage = process.argv[2];

if (!stage || !['dev', 'prod'].includes(stage)) {
	console.error('Usage: node scripts/env-from-yaml.js [dev|prod]');
	process.exit(1);
}

let config;
try {
	const yamlContent = readFileSync(yamlFile, 'utf8');
	config = yaml.load(yamlContent);
} catch (err) {
	console.error(`Failed to read ${yamlFile}:`, err);
	process.exit(1);
}

const stageKey = stage === 'prod' ? 'production' : 'development';

const stageConfig = config?.[stageKey];

if (!stageConfig) {
	console.error(`No configuration found for stage "${stageKey}" in ${yamlFile}`);
	process.exit(1);
}

const secrets = {};
if (existsSync(secretsFile)) {
	const raw = readFileSync(secretsFile, 'utf8');
	raw.split(/\r?\n/).forEach((line) => {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) return;
		const [key, ...rest] = trimmed.split('=');
		if (!key) return;
		secrets[key.trim()] = rest.join('=').trim();
	});
}

const finalEnv = { ...stageConfig, ...secrets };

const envLines = Object.entries(finalEnv)
	.map(([key, value]) => `${key}=${value}`)
	.join('\n');

writeFileSync(envFile, `${envLines}\n`, 'utf8');

const secretsInfo = Object.keys(secrets).length ? ` (+ secrets from ${secretsFile})` : '';
console.log(`Loaded ${stageKey} environment variables from env.config.yml into .env${secretsInfo}`);

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const envConfigPath = join(rootDir, 'env.config.yml');

const stageArg = (process.argv[2] ?? 'production').toLowerCase();
const stageMap = {
	production: { target: 'production', configKey: 'production' },
	prod: { target: 'production', configKey: 'production' },
	preview: { target: 'preview', configKey: 'production' },
	development: { target: 'development', configKey: 'development' },
	dev: { target: 'development', configKey: 'development' }
};

const stageInfo = stageMap[stageArg];
if (!stageInfo) {
	console.error(`Unknown stage "${stageArg}". Use production, preview, or development.`);
	process.exit(1);
}

let stageDefaults = {};
if (existsSync(envConfigPath)) {
	try {
		const config = yaml.load(readFileSync(envConfigPath, 'utf8')) ?? {};
		stageDefaults = config[stageInfo.configKey] ?? {};
	} catch (error) {
		console.error(`Unable to read ${envConfigPath}: ${error.message}`);
		process.exit(1);
	}
}

const envDefinitions = [
	{ key: 'PUBLIC_SUPABASE_URL', fallbacks: ['SUPABASE_PROJECT_URL'], allowStageDefault: true, sensitive: false },
	{ key: 'PUBLIC_SUPABASE_ANON_KEY', fallbacks: ['SUPABASE_ANON_KEY'], allowStageDefault: true, sensitive: false },
	{ key: 'PUBLIC_SITE_URL', allowStageDefault: true, sensitive: false },
	{ key: 'PUBLIC_ADMIN_URL', allowStageDefault: true, sensitive: false },
	{ key: 'PUBLIC_WORKER_URL', allowStageDefault: true, sensitive: false },
	{ key: 'PUBLIC_CANDIDATE_URL', allowStageDefault: true, sensitive: false },
	{ key: 'JWT_SECRET', sensitive: true },
	{ key: 'SMTP_HOST', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_PORT', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_SECURE', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_NO_REPLY_PASS', sensitive: true },
	{ key: 'SMTP_OPERATIONS_USER', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_NOTIFICATION_TO_OPERATIONS', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_CAREERS_USER', allowStageDefault: true, sensitive: true },
	{ key: 'SMTP_NOTIFICATION_TO_CAREERS', allowStageDefault: true, sensitive: true }
];

function getEnvValue(definition) {
	const { key, fallbacks = [], allowStageDefault = false } = definition;
	const keysToCheck = [key, ...fallbacks];

	for (const currentKey of keysToCheck) {
		const value = process.env[currentKey];
		if (value && value.trim().length > 0) {
			return value.trim();
		}
	}

	if (allowStageDefault && Object.prototype.hasOwnProperty.call(stageDefaults, key)) {
		const value = stageDefaults[key];
		if (value === undefined || value === null) {
			return undefined;
		}
		return String(value);
	}

	return undefined;
}

function requireEnvValue(definition) {
	const value = getEnvValue(definition);
	if (!value) {
		throw new Error(`Missing required environment variable: ${definition.key}`);
	}
	return value;
}

function requireProcessEnv(key) {
	const value = process.env[key];
	if (!value) {
		throw new Error(`Missing required process environment variable: ${key}`);
	}
	return value.trim();
}

async function upsertEnvVariable({ key, value, sensitive }) {
	const url = new URL(`/v10/projects/${encodeURIComponent(projectId)}/env?upsert=true`, 'https://api.vercel.com');
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${vercelToken}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			type: sensitive ? 'encrypted' : 'plain',
			key,
			value,
			target: [stageInfo.target]
		})
	});

	if (!res.ok) {
		const errorBody = await res.text();
		throw new Error(`Failed to sync ${key}: ${res.status} ${res.statusText} - ${errorBody}`);
	}
}

const vercelToken = requireProcessEnv('VERCEL_TOKEN');
const projectId = requireProcessEnv('VERCEL_PROJECT_ID');

async function main() {
	for (const definition of envDefinitions) {
		const value = requireEnvValue(definition);
		await upsertEnvVariable({
			key: definition.key,
			value,
			sensitive: definition.sensitive !== false
		});
		console.log(`Synced ${definition.key} to Vercel ${stageInfo.target} environment.`);
	}

	console.log('Vercel environment variables synced successfully.');
}

main().catch((error) => {
	console.error(error.message || error);
	process.exit(1);
});

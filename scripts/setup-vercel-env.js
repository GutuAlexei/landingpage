import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const vercelDir = join(rootDir, '.vercel');
const projectJsonPath = join(vercelDir, 'project.json');
const envConfigPath = join(rootDir, 'env.config.yml');
let stageDefaults = {};

if (existsSync(envConfigPath)) {
	const config = yaml.load(readFileSync(envConfigPath, 'utf8')) ?? {};
	stageDefaults = config.production ?? {};
}

function ensureDir(path) {
	mkdirSync(path, { recursive: true });
}

function getEnvValue(key, fallbackKeys = []) {
	const keysToCheck = [key, ...fallbackKeys];
	for (const currentKey of keysToCheck) {
		const value = process.env[currentKey];
		if (value && value.trim().length > 0) {
			return value.trim();
		}
	}
	if (Object.prototype.hasOwnProperty.call(stageDefaults, key)) {
		const value = stageDefaults[key];
		if (value === undefined || value === null) {
			return undefined;
		}
		return String(value);
	}
	return undefined;
}

function requireEnv(key, fallbackKeys = []) {
	const value = getEnvValue(key, fallbackKeys);
	if (!value) {
		throw new Error(`Missing required environment variable: ${key}`);
	}
	return value;
}

function optionalEnv(key, fallbackKeys = []) {
	const keysToCheck = [key, ...fallbackKeys];
	for (const currentKey of keysToCheck) {
		const value = process.env[currentKey];
		if (value && value.trim().length > 0) {
			return value.trim();
		}
	}
	return undefined;
}

function ensureProjectSettings() {
	if (!existsSync(projectJsonPath)) {
		throw new Error(
			'Missing .vercel/project.json. Run `vercel pull --yes --environment=production` before running this script.'
		);
	}

	let existingConfig = {};
	try {
		existingConfig = JSON.parse(readFileSync(projectJsonPath, 'utf8')) ?? {};
	} catch (error) {
		throw new Error(`Unable to read existing project settings: ${error.message}`);
	}

	if (!existingConfig.settings) {
		throw new Error(
			'Invalid .vercel/project.json (missing settings). Run `vercel pull --yes --environment=production` before running this script.'
		);
	}

	const projectId = requireEnv('VERCEL_PROJECT_ID');
	const orgId = requireEnv('VERCEL_ORG_ID');
	const projectName = optionalEnv('VERCEL_PROJECT_NAME') ?? existingConfig.projectName ?? 'solidusgrid';

	const projectConfig = {
		...existingConfig,
		projectId,
		orgId,
		projectName
	};

	writeFileSync(projectJsonPath, JSON.stringify(projectConfig, null, 2), 'utf8');
}

function writeEnvFile() {
	const envMap = {
		PUBLIC_SUPABASE_URL: ['SUPABASE_PROJECT_URL'],
		PUBLIC_SUPABASE_ANON_KEY: ['SUPABASE_ANON_KEY'],
		PUBLIC_SITE_URL: [],
		PUBLIC_ADMIN_URL: [],
		PUBLIC_WORKER_URL: [],
		PUBLIC_CANDIDATE_URL: [],
		JWT_SECRET: [],
		SMTP_HOST: [],
		SMTP_PORT: [],
		SMTP_SECURE: [],
		SMTP_OPERATIONS_USER: [],
		SMTP_NOTIFICATION_TO_OPERATIONS: [],
		SMTP_CAREERS_USER: [],
		SMTP_NOTIFICATION_TO_CAREERS: [],
		SMTP_NO_REPLY_PASS: []
	};

	const lines = [];
	const missing = [];

	for (const [targetKey, fallbacks] of Object.entries(envMap)) {
		try {
			const value = requireEnv(targetKey, fallbacks);
			lines.push(`${targetKey}=${value}`);
		} catch (err) {
			missing.push(err.message.replace('Missing required environment variable: ', ''));
		}
	}

	if (missing.length > 0) {
		throw new Error(`Missing required environment variables for Vercel deployment: ${missing.join(', ')}`);
	}

	writeFileSync(join(vercelDir, '.env.production'), `${lines.join('\n')}\n`, 'utf8');
}

try {
	ensureDir(vercelDir);
	ensureProjectSettings();
	writeEnvFile();
	console.log('Vercel project and environment files generated from CI variables.');
} catch (error) {
	console.error(error.message);
	process.exit(1);
}

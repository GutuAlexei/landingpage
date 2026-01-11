import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

const CONFIG_PATH = path.resolve('env.config.yml');
const SAFE_PRIVATE_KEYS = new Set([
	'SMTP_HOST',
	'SMTP_PORT',
	'SMTP_SECURE',
	'SMTP_OPERATIONS_USER',
	'SMTP_NOTIFICATION_TO_OPERATIONS'
]);

function resolveTargetEnv() {
	const explicit = process.env.APP_ENV || process.env.VITE_ENV || '';
	if (explicit) {
		return explicit;
	}
	return process.env.NODE_ENV === 'production' ? 'production' : 'development';
}

export function loadPublicEnvFromYaml() {
	if (!fs.existsSync(CONFIG_PATH)) {
		return;
	}

	const target = resolveTargetEnv();
	const config =
		/** @type {Record<string, Record<string, unknown>>} */ (
			yaml.load(fs.readFileSync(CONFIG_PATH, 'utf8')) ?? {}
		);
	const block = config[target] ?? {};

	Object.entries(block).forEach(([key, value]) => {
		const isPublicVar = key.startsWith('PUBLIC_');
		const isSafePrivateVar = SAFE_PRIVATE_KEYS.has(key);
		if (!isPublicVar && !isSafePrivateVar) {
			return;
		}

		if (process.env[key] === undefined) {
			process.env[key] = value == null ? '' : String(value);
		}
	});
}

loadPublicEnvFromYaml();

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { json } from '@sveltejs/kit';
import nodemailer from 'nodemailer';
import type { RequestHandler } from './$types';

type ConsultationPayload = {
	name?: string;
	email?: string;
	company?: string;
	project_scope?: string;
	timeslots?: string[];
};

const getEnv = (key: string) => process.env[key]?.trim();

let localEnvLoaded = false;

const loadEnvFile = (fileName: string) => {
	const filePath = resolve(process.cwd(), fileName);
	if (!existsSync(filePath)) return;

	const raw = readFileSync(filePath, 'utf8');
	for (const line of raw.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;

		const separatorIndex = trimmed.indexOf('=');
		if (separatorIndex <= 0) continue;

		const key = trimmed.slice(0, separatorIndex).trim();
		let value = trimmed.slice(separatorIndex + 1).trim();

		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}

		if (process.env[key] === undefined) {
			process.env[key] = value;
		}
	}
};

const ensureLocalEnv = () => {
	if (localEnvLoaded) return;
	loadEnvFile('.env');
	localEnvLoaded = true;
};

const getSmtpConfig = () => {
	ensureLocalEnv();

	return {
		host: getEnv('SMTP_HOST') ?? '',
		port: Number(getEnv('SMTP_PORT') ?? '587'),
		secure: (getEnv('SMTP_SECURE') ?? 'false').toLowerCase() === 'true',
		user: getEnv('SMTP_OPERATIONS_USER') ?? '',
		pass: getEnv('SMTP_NO_REPLY_PASS') ?? '',
		notifyTo: getEnv('SMTP_NOTIFICATION_TO_OPERATIONS') ?? ''
	};
};

const getMissingSmtpFields = (smtpConfig: ReturnType<typeof getSmtpConfig>) => {
	const missing: string[] = [];
	if (!smtpConfig.host) missing.push('SMTP_HOST');
	if (!smtpConfig.port) missing.push('SMTP_PORT');
	if (!smtpConfig.user) missing.push('SMTP_OPERATIONS_USER');
	if (!smtpConfig.pass) missing.push('SMTP_NO_REPLY_PASS');
	return missing;
};

const buildTransporter = (smtpConfig: ReturnType<typeof getSmtpConfig>) =>
	nodemailer.createTransport({
		host: smtpConfig.host,
		port: smtpConfig.port,
		secure: smtpConfig.secure,
		auth: {
			user: smtpConfig.user,
			pass: smtpConfig.pass
		}
	});

const normalizeString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const POST: RequestHandler = async ({ request }) => {
	let payload: ConsultationPayload;

	try {
		payload = (await request.json()) as ConsultationPayload;
	} catch {
		return json({ success: false, error: 'Invalid request payload.' }, { status: 400 });
	}

	const name = normalizeString(payload.name);
	const email = normalizeString(payload.email);
	const company = normalizeString(payload.company);
	const projectScope = normalizeString(payload.project_scope);
	const timeslots = Array.isArray(payload.timeslots)
		? payload.timeslots.map(normalizeString).filter(Boolean)
		: [];

	if (!name || !email) {
		return json({ success: false, error: 'Name and email are required.' }, { status: 400 });
	}

	const smtpConfig = getSmtpConfig();
	const missingFields = getMissingSmtpFields(smtpConfig);
	if (missingFields.length > 0) {
		return json(
			{
				success: false,
				error: `Consultation inbox is not configured. Missing: ${missingFields.join(', ')}.`
			},
			{ status: 503 }
		);
	}

	const recipient = smtpConfig.notifyTo || smtpConfig.user;
	const subject = `New consultation request from ${name}`;
	const text = [
		`Name: ${name}`,
		`Email: ${email}`,
		company ? `Company: ${company}` : 'Company: (not provided)',
		projectScope ? `Project focus: ${projectScope}` : 'Project focus: (not provided)',
		timeslots.length ? `Timeslots: ${timeslots.join(', ')}` : 'Timeslots: (not provided)'
	].join('\n');

	try {
		const transporter = buildTransporter(smtpConfig);
		await transporter.sendMail({
			from: `SolidusGrid Website <${smtpConfig.user}>`,
			to: recipient,
			replyTo: email,
			subject,
			text
		});
	} catch (error) {
		console.error('Failed to send consultation email', error);
		return json({ success: false, error: 'Unable to send consultation request.' }, { status: 500 });
	}

	return json({ success: true });
};

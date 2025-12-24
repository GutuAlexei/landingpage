export type PortalRole = 'client' | 'specialist' | 'admin';

export type PortalConfig = {
	site: string;
	admin: string;
	worker: string;
	candidate: string;
};

const FALLBACK_SITE = 'https://solidusgrid.com';

const sanitize = (value?: string | null) => (value ? value.replace(/\/$/, '') : undefined);

export function normalizePortalConfig(partial: Partial<PortalConfig> = {}): PortalConfig {
	const site = sanitize(partial.site) ?? FALLBACK_SITE;

	return {
		site,
		admin: sanitize(partial.admin) ?? `${site}/dashboard`,
		worker: sanitize(partial.worker) ?? `${site}/portal/worker`,
		candidate: sanitize(partial.candidate) ?? `${site}/portal/candidate`
	};
}

export function getPortalUrlForRole(role: string | null | undefined, config: PortalConfig) {
	if (role === 'admin') return config.admin;
	if (role === 'specialist') return config.worker;
	return config.candidate;
}

export function getPortalHost(url: string) {
	try {
		return new URL(url).hostname;
	} catch {
		return url.replace(/^https?:\/\//, '').split('/')[0];
	}
}

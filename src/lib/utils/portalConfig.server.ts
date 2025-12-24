import { env } from '$env/dynamic/public';
import { normalizePortalConfig } from './portalConfig';

export const serverPortalConfig = normalizePortalConfig({
	site: env.PUBLIC_SITE_URL,
	admin: env.PUBLIC_ADMIN_URL,
	worker: env.PUBLIC_WORKER_URL,
	candidate: env.PUBLIC_CANDIDATE_URL
});

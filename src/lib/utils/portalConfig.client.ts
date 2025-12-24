import {
	PUBLIC_SITE_URL,
	PUBLIC_ADMIN_URL,
	PUBLIC_WORKER_URL,
	PUBLIC_CANDIDATE_URL
} from '$env/static/public';
import { normalizePortalConfig } from './portalConfig';

export const clientPortalConfig = normalizePortalConfig({
	site: PUBLIC_SITE_URL,
	admin: PUBLIC_ADMIN_URL,
	worker: PUBLIC_WORKER_URL,
	candidate: PUBLIC_CANDIDATE_URL
});

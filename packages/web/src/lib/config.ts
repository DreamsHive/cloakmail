import { env } from '$env/dynamic/public';

export const APP_NAME = env.PUBLIC_APP_NAME || 'CloakMail';
export const EMAIL_DOMAIN = env.PUBLIC_EMAIL_DOMAIN || 'cloakmail.com';

// Mirrors EMAIL_TTL_SECONDS on the server, the same way PUBLIC_EMAIL_DOMAIN mirrors
// DOMAIN. The UI has no other way to learn the retention window: the API returns
// receivedAt but no expiry. Keep the default in step with the server's own default.
const DEFAULT_EMAIL_TTL_SECONDS = 86400;
const parsedTtl = Number(env.PUBLIC_EMAIL_TTL_SECONDS);
export const EMAIL_TTL_SECONDS =
	Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl : DEFAULT_EMAIL_TTL_SECONDS;

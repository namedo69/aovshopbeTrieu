import { randomBytes } from 'node:crypto';

let warnedAboutTemporarySecret = false;

export const getJwtSecret = () => {
    const configuredSecret = process.env.JWT_SECRET?.trim();
    if (configuredSecret) return configuredSecret;

    if (process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET is required in production');
    }

    // Keep one strong secret for the lifetime of the local development process.
    // Restarting the server intentionally invalidates tokens issued with it.
    const temporarySecret = randomBytes(48).toString('base64url');
    process.env.JWT_SECRET = temporarySecret;

    if (!warnedAboutTemporarySecret) {
        console.warn('[Auth] JWT_SECRET is not configured; using a temporary development secret. Existing sessions will expire when the server restarts.');
        warnedAboutTemporarySecret = true;
    }

    return temporarySecret;
};

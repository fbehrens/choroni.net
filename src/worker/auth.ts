// Admin auth via Cloudflare Access (Google login). Access sits in front of /admin* and /api/admin*;
// the Worker additionally verifies the Access JWT so a misconfigured Access app cannot expose the API.
import { createRemoteJWKSet, jwtVerify } from 'jose';

export type AuthEnv = { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string; DEV_ADMIN_EMAIL?: string };

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

/** Returns the admin's email, or null if the request is not authenticated. */
export async function adminEmail(req: Request, env: AuthEnv): Promise<string | null> {
  if (env.DEV_ADMIN_EMAIL) return env.DEV_ADMIN_EMAIL; // local development only (.dev.vars)
  const token = req.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  const issuer = `https://${env.ACCESS_TEAM_DOMAIN}`;
  jwks ??= createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    return typeof payload.email === 'string' ? payload.email : null;
  } catch {
    return null;
  }
}

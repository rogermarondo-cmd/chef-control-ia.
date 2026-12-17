// Server-only module. Requires Node 20+; never publish in static site.
export async function verifiedUser(authorization, {url, publishableKey}, fetcher = fetch) {
  if (typeof authorization !== 'string' || !/^Bearer [A-Za-z0-9._~-]+$/.test(authorization) || authorization.length > 8192) return null;
  if (!url || !publishableKey) throw new Error('Authentication not configured');
  const base = new URL(url);
  if (base.protocol !== 'https:' || base.username || base.password) throw new Error('Invalid authentication URL');
  const response = await fetcher(new URL('/auth/v1/user', base), {
    method: 'GET', headers: {apikey: publishableKey, Authorization: authorization},
    redirect: 'error', signal: AbortSignal.timeout(5000), cache: 'no-store'
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error('Authentication unavailable');
  const user = await response.json();
  if (typeof user.id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id) || !user.email_confirmed_at || typeof user.email !== 'string') return null;
  return {id: user.id, email: user.email};
}
// Call only on the server. Identity is not authorization: check membership separately.

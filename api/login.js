// Sign in with a username or an email. The username is resolved to an email on the
// server only, so no client can learn another user's email from a username.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(500).json({ error: 'Missing server configuration' });

  const login = String(req.body?.login || '').trim();
  const password = String(req.body?.password || '');
  if (!login || !password || login.length > 254 || password.length > 200) {
    return res.status(400).json({ error: 'invalid_credentials' });
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const fail = async () => {
    await new Promise(r => setTimeout(r, 600));
    return res.status(401).json({ error: 'invalid_credentials' });
  };

  try {
    let email = login;
    if (!login.includes('@')) {
      if (!/^[A-Za-z0-9._-]{3,30}$/.test(login)) return fail();
      const r = await fetch(`${url}/rest/v1/rpc/login_email`, {
        method: 'POST',
        headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_login: login })
      });
      if (!r.ok) return res.status(500).json({ error: 'lookup_failed' });
      email = await r.json();
      if (!email || typeof email !== 'string') return fail();
    }

    const headers = { apikey: key, 'Content-Type': 'application/json' };
    if (ip) headers['X-Forwarded-For'] = ip;
    const t = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email, password })
    });
    const data = await t.json().catch(() => ({}));
    if (t.status === 429) return res.status(429).json({ error: 'too_many_attempts' });
    if (!t.ok || !data.access_token || !data.refresh_token) return fail();

    return res.status(200).json({ access_token: data.access_token, refresh_token: data.refresh_token });
  } catch (e) {
    return res.status(500).json({ error: 'server_error' });
  }
}

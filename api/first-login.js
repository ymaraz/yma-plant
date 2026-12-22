// First sign-in of a user opened by the admin: the worker enters an email and replaces the first password.
// Works only for the signed-in user himself, and only while first_setup is 'pending'.
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const url = process.env.SUPABASE_URL?.trim(), key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return res.status(500).json({ error: 'Missing server configuration' });
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'יש להתחבר מחדש' });
  const email = String(req.body?.email || '').trim().toLowerCase(), password = String(req.body?.password || '');
  if (email.length > 254 || !/^[^\s@<>"',;:()]+@[^\s@<>"',;:()]+\.[a-z]{2,}$/.test(email) || email.endsWith('.invalid')) return res.status(400).json({ error: 'כתובת האימייל לא תקינה' });
  if (password.length < 12 || Buffer.byteLength(password) > 72) return res.status(400).json({ error: 'בחר סיסמה באורך 12 תווים לפחות' });

  const srv = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
  try {
    const u = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: auth } });
    if (!u.ok) return res.status(401).json({ error: 'יש להתחבר מחדש' });
    const user = await u.json(), row = `${url}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`;
    const p = await fetch(`${row}&select=first_setup`, { headers: srv }), rows = p.ok ? await p.json() : [];
    if (rows[0]?.first_setup !== 'pending') return res.status(409).json({ error: 'הפרטים כבר הוגדרו' });

    // The password the admin saw must be replaced
    const same = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: user.email, password }) });
    if (same.ok && user.email !== email) return res.status(400).json({ error: 'יש לבחור סיסמה שונה מזו שקיבלת' });

    const c = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, { method: 'PUT', headers: srv, body: JSON.stringify({ email, password, email_confirm: true }) });
    if (!c.ok) {
      const e = await c.json().catch(() => ({})), t = `${e.error_code || e.code || ''} ${e.msg || e.message || ''}`;
      if (/email_exists|already been registered/i.test(t)) return res.status(409).json({ error: 'כתובת האימייל כבר בשימוש' });
      if (/weak_password|password/i.test(t)) return res.status(400).json({ error: 'הסיסמה חלשה מדי. בחר סיסמה אחרת' });
      return res.status(502).json({ error: 'השמירה נכשלה. נסה שוב' });
    }
    for (let i = 0; i < 3; i++) {
      const s = await fetch(row, { method: 'PATCH', headers: { ...srv, Prefer: 'return=minimal' }, body: JSON.stringify({ email, first_setup: 'done' }) });
      if (s.ok) return res.status(200).json({ ok: true });
    }
    return res.status(502).json({ error: 'השמירה נכשלה. נסה שוב' });
  } catch (e) {
    return res.status(500).json({ error: 'השמירה נכשלה. נסה שוב' });
  }
}

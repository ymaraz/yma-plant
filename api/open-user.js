// Opens the prepared user of a worker, or gives an opened one a new first password.
// The caller must be the main admin: every database step runs with the caller's own token and is checked there.
// The password is returned once and is not stored or logged.
import { randomInt } from 'node:crypto';

const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
// 8 characters, always with letters and at least one digit
const newPassword = () => { for (;;) { const p = Array.from({ length: 8 }, () => ABC[randomInt(ABC.length)]).join(''); if (/\d/.test(p) && /[a-z]/.test(p)) return p; } };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const url = process.env.SUPABASE_URL?.trim(), key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return res.status(500).json({ error: 'Missing server configuration' });
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'יש להתחבר מחדש' });
  const worker = String(req.body?.worker || ''), reset = req.body?.action === 'reset';
  if (!UUID.test(worker)) return res.status(400).json({ error: 'העובד לא נמצא' });

  const rpc = async (name, args) => {
    const r = await fetch(`${url}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: key, Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error(j?.message || 'database error'), { status: r.status === 401 ? 401 : 403 });
    return j;
  };
  const admin = (path, method, body) => fetch(`${url}/auth/v1/admin/users${path}`, { method, headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });

  try {
    const list = await rpc('yma_worker_users'), password = newPassword();
    if (reset) {
      const u = list.open.find(x => x.id === worker && x.byname);
      if (!u) return res.status(404).json({ error: 'המשתמש לא נמצא' });
      const r = await admin(`/${u.user}`, 'PUT', { password });
      if (!r.ok) return res.status(502).json({ error: 'שמירת הסיסמה נכשלה' });
      // The new first password must be replaced at the next sign-in too
      const m = await fetch(`${url}/rest/v1/profiles?id=eq.${u.user}`, { method: 'PATCH', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ first_setup: 'pending' }) });
      if (!m.ok) return res.status(502).json({ error: 'שמירת הסיסמה נכשלה' });
      return res.status(200).json({ login: u.login, password, name: u.name, phone: u.phone, lang: u.lang });
    }
    const w = list.waiting.find(x => x.id === worker);
    if (!w) return res.status(404).json({ error: 'המשתמש כבר נפתח או נמחק' });
    if (!w.login) return res.status(409).json({ error: 'יש להגדיר לעובד מספר עובד לפני הפתיחה' });
    // No email is needed: this address cannot receive mail and only identifies the account
    const c = await admin('', 'POST', { email: `${w.login}@ymaraz.invalid`, password, email_confirm: true });
    const user = await c.json().catch(() => null);
    if (!c.ok || !user?.id) return res.status(502).json({ error: 'יצירת החשבון נכשלה' });
    try { await rpc('yma_link_user', { p_worker: worker, p_user: user.id }); }
    catch (e) { await admin(`/${user.id}`, 'DELETE'); throw e; }
    return res.status(200).json({ login: w.login, password, name: w.name, phone: w.phone, lang: w.lang });
  } catch (e) {
    return res.status(e.status || 500).json({ error: e.status ? e.message : 'server_error' });
  }
}

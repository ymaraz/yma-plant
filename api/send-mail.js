// Sends one grower one mail with a PDF file. The database checks the caller's own permission and gives the address from the grower's card,
// so the browser can never choose who gets the mail. The mailbox is set in Vercel: MAIL_USER (the address) and MAIL_PASS (an app password).
// Optional: MAIL_HOST and MAIL_PORT (Google by default), MAIL_NAME (the sender's name), MAIL_LABEL (the label every mail from the site gets).
import nodemailer from 'nodemailer';
import { ImapFlow } from 'imapflow';

export const config = { maxDuration: 45 };
const line = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);

// Gmail keeps every sent mail in its own Sent folder. Copying it from there to a label adds the label to the same mail; it makes no second one.
async function tag(user, pass, id) {
  const box = new ImapFlow({ host: process.env.MAIL_IMAP?.trim() || 'imap.gmail.com', port: Number(process.env.MAIL_IMAP_PORT) || 993, secure: true, auth: { user, pass }, logger: false, connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 8000 });
  box.on('error', () => {});
  let clock;
  const work = async () => {
    await box.connect();
    const label = line(process.env.MAIL_LABEL, 100) || 'מיילים יוצאים YmaRaz';
    const sent = (await box.list()).find(m => m.specialUse === '\\Sent')?.path;
    if (!sent) throw new Error('no sent folder');
    await box.mailboxCreate(label);
    await box.mailboxOpen(sent);
    for (let i = 0; i < 6; i++) {
      const found = await box.search({ header: { 'message-id': id } }, { uid: true });
      if (found && found.length) { if (await box.messageCopy(found, label, { uid: true })) return true; throw new Error('copy refused'); }
      await new Promise(r => setTimeout(r, 700));
      await box.noop();
    }
    throw new Error('not in sent folder yet');
  };
  try { return await Promise.race([work(), new Promise((_, no) => { clock = setTimeout(() => no(new Error('timeout')), 10000); })]); }
  finally { clearTimeout(clock); box.close(); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const url = process.env.SUPABASE_URL?.trim(), key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return res.status(500).json({ error: 'Missing server configuration' });
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'יש להתחבר מחדש' });
  const user = process.env.MAIL_USER?.trim(), pass = process.env.MAIL_PASS?.replace(/\s/g, '');
  if (!user || !pass) return res.status(503).json({ error: 'תיבת המייל עוד לא חוברה לאתר. מנהל ראשי מחבר אותה ב-Vercel.' });

  const b = req.body || {}, subject = line(b.subject, 200), text = String(b.text ?? '').slice(0, 5000).trim(), file = line(b.file, 100).replace(/[\\/:*?"<>|]/g, ' ') || 'YMARAZ';
  if (!subject || !text) return res.status(400).json({ error: 'חסר נושא או הודעה' });
  const pdf = Buffer.from(typeof b.pdf === 'string' ? b.pdf : '', 'base64');
  if (pdf.length < 100 || pdf.subarray(0, 5).toString('latin1') !== '%PDF-') return res.status(400).json({ error: 'קובץ ה-PDF לא נוצר. נסו שוב.' });

  let to;
  try {
    const r = await fetch(`${url}/rest/v1/rpc/mail_to`, { method: 'POST', headers: { apikey: key, Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_kind: String(b.kind || ''), p_refs: Array.isArray(b.refs) ? b.refs.slice(0, 51).map(String) : [], p_grower: String(b.grower || '') }) });
    to = await r.json().catch(() => null);
    if (!r.ok || !to?.email) return res.status(r.status === 401 ? 401 : 403).json({ error: r.status === 401 ? 'יש להתחבר מחדש' : to?.message || 'אין לך הרשאה לפעולה הזאת' });
  } catch { return res.status(502).json({ error: 'אין חיבור למסד הנתונים. נסו שוב.' }); }

  const port = Number(process.env.MAIL_PORT) || 465;
  let id;
  try {
    ({ messageId: id } = await nodemailer.createTransport({ host: process.env.MAIL_HOST?.trim() || 'smtp.gmail.com', port, secure: port === 465, requireTLS: port !== 465, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 })
      .sendMail({ from: { name: line(process.env.MAIL_NAME, 80) || 'בית אריזה י.מ.ע.רז אלקיים', address: user }, to: to.email, subject, text, html: `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;white-space:pre-line">${text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</div>`, attachments: [{ filename: file + '.pdf', content: pdf, contentType: 'application/pdf' }] }));
  } catch (e) {
    console.error('mail', e.code, e.responseCode);
    return res.status(502).json({ error: e.code === 'EAUTH' ? 'תיבת המייל דחתה את הסיסמה. מנהל ראשי מעדכן אותה ב-Vercel.' : e.responseCode >= 550 ? 'המייל נדחה. בדקו את הכתובת בכרטיס המגדל.' : 'המייל לא נשלח. נסו שוב.' });
  }
  // The mail is already out, so a failure here is told apart from a failure to send
  const l = await fetch(`${url}/rest/v1/yma_mails`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ kind: b.kind, ref: to.ref, grower: to.grower, email: to.email, subject, season: to.season, sent_by: to.by }) }).catch(() => null);
  if (!l?.ok) console.error('mail log', l?.status);
  const labelled = await tag(user, pass, id).catch(e => { console.error('mail label', e.code || '', e.responseText || e.message); return false; });
  return res.status(200).json({ ok: true, email: to.email, logged: !!l?.ok, labelled });
}

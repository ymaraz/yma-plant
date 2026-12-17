import webpush from 'web-push';

// Sends notifications that were created in the database but not yet pushed to phones.
// Called every few minutes by a scheduled job in Supabase. Each notification is claimed
// once (pushed_at is set atomically), so repeated or parallel calls never send duplicates.
export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const url = process.env.SUPABASE_URL?.trim();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;

    if (!url || !key || !publicKey || !privateKey || !subject) {
      return res.status(500).json({ error: 'Missing server configuration' });
    }

    const headers = {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    };

    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jerusalem',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());

    // Claim due notifications that were not pushed yet.
    const claim = await fetch(
      `${url}/rest/v1/notifications?pushed_at=is.null&notification_date=lte.${today}&select=id,user_id,title,message`,
      {
        method: 'PATCH',
        headers: { ...headers, Prefer: 'return=representation' },
        body: JSON.stringify({ pushed_at: new Date().toISOString() })
      }
    );

    if (!claim.ok) {
      return res.status(500).json({ error: 'Failed to claim notifications' });
    }

    const rows = await claim.json();

    if (!rows.length) {
      return res.status(200).json({ claimed: 0, sent: 0, failed: 0 });
    }

    const byUser = new Map();
    for (const row of rows) {
      if (!row.user_id) continue;
      if (!byUser.has(row.user_id)) byUser.set(row.user_id, []);
      byUser.get(row.user_id).push(row);
    }

    const ids = [...byUser.keys()];
    const subsResponse = await fetch(
      `${url}/rest/v1/push_subscriptions?user_id=in.(${ids.map(encodeURIComponent).join(',')})&select=user_id,endpoint,p256dh,auth`,
      { headers }
    );

    if (!subsResponse.ok) {
      return res.status(500).json({ error: 'Failed to load subscriptions' });
    }

    const subs = await subsResponse.json();
    webpush.setVapidDetails(subject, publicKey, privateKey);

    let sent = 0;
    let failed = 0;
    const expired = [];

    for (const sub of subs) {
      const list = byUser.get(sub.user_id) || [];
      const payloads = list.length > 3
        ? [{ title: 'YmaPlan', body: `יש לך ${list.length} התראות חדשות`, url: '/' }]
        : list.map(n => ({
            title: n.title || 'YmaPlan',
            body: n.message || '',
            url: '/'
          }));

      for (const payload of payloads) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify(payload),
            { TTL: 86400 }
          );
          sent++;
        } catch (error) {
          failed++;
          if (error.statusCode === 404 || error.statusCode === 410) {
            expired.push(sub.endpoint);
            break;
          }
          console.error('Push dispatch error:', { status: error.statusCode });
        }
      }
    }

    // Remove subscriptions of devices that unsubscribed or uninstalled.
    for (const endpoint of expired) {
      await fetch(
        `${url}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`,
        { method: 'DELETE', headers }
      ).catch(() => {});
    }

    return res.status(200).json({
      claimed: rows.length,
      sent,
      failed,
      removed: expired.length
    });
  } catch (error) {
    console.error('Push dispatch server error:', error.name);
    return res.status(500).json({ error: 'Server error' });
  }
}

import webpush from 'web-push';

// Sends notifications that were created in the database but not yet pushed to phones.
// Called every few minutes by a scheduled job in Supabase. Each notification is claimed
// once (pushed_at is set atomically), so repeated or parallel calls never send duplicates.
const T = {
  'בדיקת התראות YMARAZ': ['YMARAZ notification test', 'ทดสอบการแจ้งเตือน YMARAZ'],
  'בדיקת התראות': ['Notification test', 'ทดสอบการแจ้งเตือน'],
  'דיווחי נוכחות חסרים': ['Missing attendance reports', 'ลงเวลาไม่ครบ'],
  'סיכום עדכוני נוכחות של העובדים': ['Summary of workers’ attendance corrections', 'สรุปการแก้ไขเวลาของพนักงาน'],
  'סיכום נוכחות חודשי': ['Monthly attendance summary', 'สรุปการลงเวลารายเดือน'],
  'לא מילאו': ['Did not report', 'ไม่ได้ลงเวลา'],
  'חרגו מהשעות': ['Over their hours', 'ทำงานเกินชั่วโมง'],
  'הודעה מהמנהל': ['Message from your manager', 'ข้อความจากผู้จัดการ'],
  'עדכונים': ['Corrections', 'การแก้ไข'],
  'חודש': ['Month', 'เดือน'],
  'עובדים': ['Workers', 'พนักงาน'],
  'ועוד': ['and more:', 'และอีก'],
  'משימה שטרם בוצעה': ['Task not done yet', 'งานที่ยังไม่ได้ทำ'],
  'משימה למחר': ['Task for tomorrow', 'งานพรุ่งนี้'],
  'משימה באיחור': ['Overdue task', 'งานเลยกำหนด'],
  'משימה להיום': ['Task for today', 'งานวันนี้'],
  'הוצאת פלסטיק מהצדדים': ['Removing plastic from the sides', 'เอาพลาสติกด้านข้างออก'],
  'הוצאת פלסטיק מהאמצע': ['Removing plastic from the middle', 'เอาพลาสติกตรงกลางออก'],
  'הורדת פלסטיק חממה': ['Removing greenhouse plastic', 'ถอดพลาสติกโรงเรือน'],
  'גלגול פלסטיק': ['Rolling plastic', 'ม้วนพลาสติก'],
  'ניקוש עשבים': ['Weeding', 'กำจัดวัชพืช'],
  'הפיכת אדמה': ['Soil turning', 'พลิกดิน'],
  'גופרית': ['Sulfur', 'กำมะถัน'],
  'קונפידור': ['Confidor', 'คอนฟิดอร์'],
  'הורמון': ['Hormone', 'ฮอร์โมน'],
  'קטיף': ['Harvest', 'เก็บเกี่ยว'],
  'שתילה': ['Planting', 'ปลูก'],
  'חיסול': ['Clean-up', 'เก็บแปลง'],
  'טיפול': ['Treatment', 'การดูแล'],
  'חלקה': ['Field', 'แปลง'],
  'תאריך': ['Date', 'วันที่'],
  'זוהי התראת ניסיון ממערכת': ['This is a test notification from', 'นี่คือการแจ้งเตือนทดสอบจาก'],
  'בדיקה נוספת – אם ההודעה הגיעה לפלאפון, ההתראות עובדות': ['Another test – if this reached your phone, notifications work', 'ทดสอบอีกครั้ง – ถ้าข้อความนี้มาถึงโทรศัพท์ แสดงว่าการแจ้งเตือนใช้งานได้'],
  'אם ההודעה הזו הגיעה לפלאפון – ההתראות עובדות': ['If this reached your phone, notifications work', 'ถ้าข้อความนี้มาถึงโทรศัพท์ แสดงว่าการแจ้งเตือนใช้งานได้']
};
const KEYS = Object.keys(T).sort((a, b) => b.length - a.length);
const RX = new RegExp('(?<![\\u0590-\\u05FF])(?:' + KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\u0590-\\u05FF])', 'g');

function translate(text, lang) {
  if (!text || lang === 'he' || !T[KEYS[0]]) return text;
  const i = lang === 'en' ? 0 : 1;
  return String(text).replace(RX, m => T[m][i]);
}

function summary(count, lang) {
  if (lang === 'en') return `You have ${count} new notifications`;
  if (lang === 'th') return `คุณมีการแจ้งเตือนใหม่ ${count} รายการ`;
  return `יש לך ${count} התראות חדשות`;
}

// Apple rejects the VAPID token unless the subject is a clean mailto: address or https URL.
function vapidSubject(value) {
  const s = String(value || '').trim();
  if (/^https:\/\/[^\s]+$/.test(s)) return s;
  const mail = s.replace(/^mailto:\s*/i, '').replace(/[<>\s]/g, '');
  if (/^[^@]+@[^@]+\.[a-z]{2,}$/i.test(mail) && !/localhost$/i.test(mail)) return 'mailto:' + mail;
  return 'https://yma-plant.vercel.app';
}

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
      `${url}/rest/v1/notifications?pushed_at=is.null&notification_date=lte.${today}&select=id,user_id,title,message,source_type`,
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
      `${url}/rest/v1/push_subscriptions?user_id=in.(${ids.map(encodeURIComponent).join(',')})&select=user_id,endpoint,p256dh,auth,lang`,
      { headers }
    );

    if (!subsResponse.ok) {
      return res.status(500).json({ error: 'Failed to load subscriptions' });
    }

    const subs = await subsResponse.json();
    webpush.setVapidDetails(vapidSubject(subject), publicKey.trim(), privateKey.trim());

    let sent = 0;
    let failed = 0;
    const errors = [];
    const expired = [];

    for (const sub of subs) {
      const list = byUser.get(sub.user_id) || [];
      const lang = ['he', 'en', 'th'].includes(sub.lang) ? sub.lang : 'he';
      const payloads = list.length > 3
        ? [{ title: 'YMARAZ', body: summary(list.length, lang), url: '/' }]
        : list.map(n => ({
            title: translate(n.title, lang) || 'YMARAZ',
            body: translate(n.message, lang) || '',
            lang,
            // workers' messages open the clock, and a reminder is no use hours later
            url: ['yt_remind', 'yt_messages'].includes(n.source_type) ? '/clock.html' : '/',
            ttl: n.source_type === 'yt_remind' ? 7200 : 86400
          }));

      for (const { ttl = 86400, ...payload } of payloads) {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            JSON.stringify(payload),
            { TTL: ttl }
          );
          sent++;
        } catch (error) {
          failed++;
          errors.push({ host: new URL(sub.endpoint).host, status: error.statusCode, reason: String(error.body || '').slice(0, 120) });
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
      removed: expired.length,
      errors
    });
  } catch (error) {
    console.error('Push dispatch server error:', error.name);
    return res.status(500).json({ error: 'Server error' });
  }
}

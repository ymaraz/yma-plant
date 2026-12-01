import webpush from 'web-push';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const url = process.env.SUPABASE_URL?.trim();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT;

    if (!url || !key || !publicKey || !privateKey || !subject) {
      return res.status(500).json({
        error: 'Missing server configuration'
      });
    }

    const token = req.headers.authorization;

    if (!token || !token.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Unauthorized'
      });
    }

    const userResponse = await fetch(
      `${url}/auth/v1/user`,
      {
        headers: {
          apikey: key,
          Authorization: token
        }
      }
    );

    if (!userResponse.ok) {
      return res.status(401).json({
        error: 'Invalid session'
      });
    }

    const user = await userResponse.json();

    const response = await fetch(
      `${url}/rest/v1/push_subscriptions?user_id=eq.${encodeURIComponent(user.id)}&select=endpoint,p256dh,auth`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        }
      }
    );

    if (!response.ok) {
      return res.status(500).json({
        error: 'Failed to load subscriptions'
      });
    }

    const subscriptions = await response.json();

    webpush.setVapidDetails(
      subject,
      publicKey,
      privateKey
    );

    const payload = JSON.stringify({
      title: 'YmaPlan',
      body: 'מערכת ההתראות פועלת בהצלחה!',
      url: '/'
    });

    let sent = 0;
    let failed = 0;

    for (const sub of subscriptions) {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth
            }
          },
          payload
        );

        sent++;
      } catch (error) {
        failed++;

        console.error('Push send error:', {
          status: error.statusCode
        });
      }
    }

    return res.status(200).json({
      success: sent > 0,
      sent,
      failed
    });

  } catch (error) {
    console.error('Push server error:', error.name);

    return res.status(500).json({
      error: 'Server error'
    });
  }
}

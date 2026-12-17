export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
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
    const sub = req.body?.subscription;

    if (
      !sub?.endpoint ||
      !sub?.keys?.p256dh ||
      !sub?.keys?.auth
    ) {
      return res.status(400).json({
        error: 'Invalid subscription'
      });
    }

    const endpoint = new URL(sub.endpoint);

    if (endpoint.protocol !== 'https:') {
      return res.status(400).json({
        error: 'Invalid endpoint'
      });
    }

    const response = await fetch(
      `${url}/rest/v1/push_subscriptions?on_conflict=endpoint`,
      {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          user_id: user.id,
          endpoint: sub.endpoint,
          p256dh: sub.keys.p256dh,
          auth: sub.keys.auth,
          lang: ['he', 'en', 'th'].includes(req.body?.lang) ? req.body.lang : 'he'
        })
      }
    );

    if (!response.ok) {
  const details = await response.json().catch(() => ({}));

  console.error('Supabase save error:', {
    status: response.status,
    code: details.code
  });

  return res.status(500).json({
    error: 'Failed to save subscription'
  });
}

    return res.status(200).json({
      success: true
    });

  } catch (error) {
    console.error('Push subscribe error:', {
      name: error.name,
      message: error.message,
      code: error.cause?.code
    });

    return res.status(500).json({
      error: 'Server error'
    });
  }
}

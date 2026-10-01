const { createClient } = require('@supabase/supabase-js');

// [table, column] pairs holding the user's data. Removed before the auth user
// so nothing is left behind even where a foreign key has no ON DELETE CASCADE.
const USER_ROWS = [
  ['reviews', 'user_id'],
  ['broker_reviews', 'user_id'],
  ['truck_stop_reviews', 'user_id'],
  ['detention_logs', 'user_id'],
  ['post_upvotes', 'user_id'],
  ['community_posts', 'user_id'],
  ['subscriptions', 'user_id'],
  ['referral_signups', 'referrer_user_id'],
  ['referrals', 'user_id'],
  ['content_reports', 'reporter_id'],
  ['blocked_users', 'blocker_id'],
  ['blocked_users', 'blocked_id'],
  ['profiles', 'id'],
];

module.exports = async (req, res) => {
  // Allow CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('delete-account: missing Supabase URL or SUPABASE_SERVICE_ROLE_KEY');
    return res.status(500).json({ error: 'Server not configured' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) {
    return res.status(401).json({ error: 'Missing access token' });
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // The user id always comes from the verified token, never from the request body
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    const userId = userData?.user?.id;
    if (userError || !userId) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    // Stop web billing so a deleted account is never charged again
    if (process.env.STRIPE_SECRET_KEY) {
      try {
        const { data: sub } = await supabase
          .from('subscriptions')
          .select('stripe_subscription_id')
          .eq('user_id', userId)
          .maybeSingle();
        if (sub?.stripe_subscription_id) {
          const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
          await stripe.subscriptions.cancel(sub.stripe_subscription_id);
        }
      } catch (err) {
        console.error('delete-account: Stripe cancel failed:', err.message);
      }
    }

    for (const [table, column] of USER_ROWS) {
      const { error } = await supabase.from(table).delete().eq(column, userId);
      // A table that doesn't exist in this project is fine; log anything else
      if (error) console.error(`delete-account: ${table}.${column}: ${error.message}`);
    }

    const { error: deleteError } = await supabase.auth.admin.deleteUser(userId);
    if (deleteError) {
      console.error('delete-account: deleteUser failed:', deleteError.message);
      return res.status(500).json({ error: 'Failed to delete account' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('delete-account error:', error);
    return res.status(500).json({ error: 'Failed to delete account' });
  }
};

/**
 * Vercel Serverless Function: /api/resolve-login
 * Resolves a registered Email Address from a Mobile Number (for Employee & Customer phone+password login)
 * using SUPABASE_SERVICE_ROLE_KEY (server-side only).
 */
const { createClient } = require('@supabase/supabase-js');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { identifier = '', role = '' } = req.body || {};
  const raw = String(identifier).trim();
  if (!raw) {
    return res.status(400).json({ error: 'Email or mobile number is required.' });
  }
  if (raw.includes('@')) {
    return res.status(200).json({ email: raw });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || 'https://ehasqprgidduxblmswsv.supabase.co').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!serviceRoleKey) {
    return res.status(500).json({ error: 'Server missing SUPABASE_SERVICE_ROLE_KEY.' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const digits = raw.replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  const matchesPhone = (p) => {
    const pd = String(p || '').replace(/\D/g, '');
    if (!pd || !last10) return false;
    return pd === digits || (last10.length === 10 && pd.endsWith(last10));
  };

  try {
    if (!role || role === 'employee') {
      const { data: emps } = await adminClient.from('employees').select('email, phone');
      const hit = (emps || []).find((e) => matchesPhone(e.phone));
      if (hit?.email) return res.status(200).json({ email: hit.email });
    }
    if (!role || role === 'customer') {
      const { data: custs } = await adminClient.from('customers').select('email, phone');
      const hit = (custs || []).find((c) => matchesPhone(c.phone));
      if (hit?.email) return res.status(200).json({ email: hit.email });
    }
    const { data: profs } = await adminClient.from('profiles').select('email, phone, role');
    const hit = (profs || []).find((p) => matchesPhone(p.phone) && (!role || p.role === role))
      || (profs || []).find((p) => matchesPhone(p.phone));
    if (hit?.email) return res.status(200).json({ email: hit.email });

    return res.status(404).json({ error: 'No account found with that mobile number.' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to resolve mobile number.' });
  }
};

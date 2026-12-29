/**
 * Vercel Serverless Function: /api/admin-user
 * Creates Supabase Auth users & generates secure recovery/setup links
 * using SUPABASE_SERVICE_ROLE_KEY (server-side only, never exposed to browser).
 */
const { createClient } = require('@supabase/supabase-js');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || 'https://ehasqprgidduxblmswsv.supabase.co';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    return res.status(500).json({
      error: 'Missing SUPABASE_SERVICE_ROLE_KEY environment variable on server.',
    });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Verify caller is authenticated Admin or Employer
  const { data: callerData, error: callerErr } = await adminClient.auth.getUser(token);
  if (callerErr || !callerData?.user) {
    return res.status(401).json({ error: 'Invalid session token' });
  }

  const { data: callerProfile } = await adminClient
    .from('profiles')
    .select('role')
    .eq('id', callerData.user.id)
    .single();

  if (!callerProfile || !['admin', 'employer'].includes(callerProfile.role)) {
    return res.status(403).json({ error: 'Forbidden: Admin privileges required' });
  }

  const { action, email, password, name, phone, role, workMode } = req.body || {};

  if (action === 'create') {
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'email, password, name, and role are required' });
    }
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, phone, role },
    });
    if (createErr) return res.status(400).json({ error: createErr.message });

    const uid = created.user.id;
    const { error: profErr } = await adminClient.from('profiles').upsert({
      id: uid,
      role,
      name,
      email,
      phone: phone || null,
      status: 'Active',
      work_mode: workMode || 'Work From Office',
    });
    if (profErr) return res.status(400).json({ error: profErr.message });

    const { data: linkData } = await adminClient.auth.admin.generateLink({
      type: 'recovery',
      email,
    });

    return res.status(200).json({
      userId: uid,
      setupLink: linkData?.properties?.action_link || null,
    });
  }

  if (action === 'reset_password') {
    const { userId, newPassword } = req.body || {};
    if (!userId || !newPassword) {
      return res.status(400).json({ error: 'userId and newPassword are required' });
    }
    const { error: updErr } = await adminClient.auth.admin.updateUserById(userId, {
      password: newPassword,
    });
    if (updErr) return res.status(400).json({ error: updErr.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Unknown action' });
};

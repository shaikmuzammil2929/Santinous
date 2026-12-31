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

  const supabaseUrl = (process.env.SUPABASE_URL || 'https://ehasqprgidduxblmswsv.supabase.co').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYXNxcHJnaWRkdXhibG1zd3N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NDQ5NTMsImV4cCI6MjExNDEyMDk1M30.4svX3O3btkgF54lW2IpnPA6G9cGYaUhEuIebT4IZ8a0').trim();
  if (!serviceRoleKey) {
    return res.status(500).json({
      error: 'Missing SUPABASE_SERVICE_ROLE_KEY environment variable on server.',
    });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Verify caller is authenticated Admin or Employer (try service client, anon client, then direct GoTrue /auth/v1/user)
  let callerRes = await adminClient.auth.getUser(token);
  if (callerRes.error || !callerRes.data?.user) {
    const publicClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    callerRes = await publicClient.auth.getUser(token);
  }
  if (callerRes.error || !callerRes.data?.user) {
    try {
      const authResp = await fetch(`${supabaseUrl}/auth/v1/user`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
      });
      if (authResp.ok) {
        const userJson = await authResp.json();
        if (userJson?.id) callerRes = { data: { user: userJson }, error: null };
      }
    } catch (_) {}
  }
  const { data: callerData, error: callerErr } = callerRes;
  if (callerErr || !callerData?.user) {
    return res.status(401).json({ error: `Invalid session token: ${callerErr?.message || 'Please log out and log in again.'}` });
  }

  const { data: adminProf, error: adminProfErr } = await adminClient
    .from('profiles')
    .select('role, status')
    .eq('id', callerData.user.id)
    .maybeSingle();

  let callerProfile = adminProf;
  if (!callerProfile) {
    const userClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userProf } = await userClient
      .from('profiles')
      .select('role, status')
      .eq('id', callerData.user.id)
      .maybeSingle();
    if (userProf) {
      return res.status(500).json({
        error: `Server key error: SUPABASE_SERVICE_ROLE_KEY in Vercel cannot read public.profiles (${adminProfErr?.message || 'wrong key'}). Paste the service_role secret key from Supabase → Project Settings → API and redeploy.`,
      });
    }
    callerProfile = userProf;
  }

  const callerRole = String(callerProfile?.role || '').trim().toLowerCase();
  if (!callerProfile || !['admin', 'employer'].includes(callerRole)) {
    return res.status(403).json({
      error: `Forbidden: Admin privileges required (role=${callerRole || 'none'}).`,
    });
  }

  const { action, email, password, name, phone, role, workMode } = req.body || {};

  if (action === 'create') {
    if (!email || !password || !name || !role) {
      return res.status(400).json({ error: 'email, password, name, and role are required' });
    }
    let uid = null;
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, phone, role },
    });
    if (createErr) {
      if (String(createErr.message || '').toLowerCase().includes('already')) {
        const { data: existingProf } = await adminClient.from('profiles').select('id, role').eq('email', email).maybeSingle();
        if (existingProf?.id) {
          if (existingProf.role && existingProf.role !== role) {
            return res.status(400).json({ error: `Email ${email} already belongs to a ${existingProf.role} account. Please use a different email.` });
          }
          uid = existingProf.id;
        } else {
          const { data: listData } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
          const found = (listData?.users || []).find((u) => (u.email || '').toLowerCase() === email.toLowerCase());
          if (found?.id) uid = found.id;
        }
      }
      if (!uid) return res.status(400).json({ error: createErr.message });
    } else {
      uid = created.user.id;
    }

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
    const { userId, newPassword, password: bodyPassword } = req.body || {};
    const targetPassword = newPassword || bodyPassword;
    if (!userId || !targetPassword) {
      return res.status(400).json({ error: 'userId and password are required' });
    }
    const { error: updErr } = await adminClient.auth.admin.updateUserById(userId, {
      password: targetPassword,
    });
    if (updErr) return res.status(400).json({ error: updErr.message });
    return res.status(200).json({ ok: true });
  }

  if (action === 'delete') {
    const { userId } = req.body || {};
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    const { error: delErr } = await adminClient.auth.admin.deleteUser(userId);
    if (delErr) return res.status(400).json({ error: delErr.message });
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Unknown action' });
};

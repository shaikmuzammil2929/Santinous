/**
 * Vercel Serverless Function: /api/update-stage
 * Allows an assigned Employee (or Admin) to update project stage status
 * and sync task_submissions / project_history / notifications reliably.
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
    return res.status(500).json({ error: 'Missing SUPABASE_SERVICE_ROLE_KEY on server.' });
  }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let caller = null;
  const { data: cData } = await adminClient.auth.getUser(token);
  caller = cData?.user || null;
  if (!caller) {
    const pub = createClient(supabaseUrl, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: pData } = await pub.auth.getUser(token);
    caller = pData?.user || null;
  }
  if (!caller) {
    return res.status(401).json({ error: 'Invalid session token.' });
  }

  const { projectId, updates, historyNote, submission, notifyAdminTitle, notifyAdminMsg } = req.body || {};
  if (!projectId || !updates || typeof updates !== 'object') {
    return res.status(400).json({ error: 'Missing projectId or updates.' });
  }

  const { data: prof } = await adminClient.from('profiles').select('id, name, role').eq('id', caller.id).maybeSingle();
  if (!prof) return res.status(403).json({ error: 'Profile not found.' });

  if (prof.role === 'customer') {
    const { data: custRow } = await adminClient.from('customers').select('id').eq('profile_id', caller.id).maybeSingle();
    if (!custRow) return res.status(403).json({ error: 'Customer record not found.' });
    const { data: pc } = await adminClient
      .from('project_customers')
      .select('project_id')
      .eq('project_id', projectId)
      .eq('customer_id', custRow.id)
      .maybeSingle();
    if (!pc) return res.status(403).json({ error: 'You are not linked to this project.' });
  } else if (prof.role !== 'admin') {
    const { data: empRow } = await adminClient.from('employees').select('id').eq('profile_id', caller.id).maybeSingle();
    if (!empRow) return res.status(403).json({ error: 'Employee record not found.' });
    const { data: assign } = await adminClient
      .from('project_assignments')
      .select('project_id')
      .eq('project_id', projectId)
      .eq('employee_id', empRow.id)
      .maybeSingle();
    if (!assign) return res.status(403).json({ error: 'You are not assigned to this project.' });
  }

  const { error: upErr } = await adminClient.from('projects').update(updates).eq('id', projectId);
  if (upErr) return res.status(500).json({ error: upErr.message });

  if (historyNote) {
    await adminClient.from('project_history').insert({
      project_id: projectId,
      status: historyNote.status || 'Stage Updated',
      changed_by: prof.name || 'Employee',
      note: historyNote.note || '',
    }).catch(() => {});
  }

  if (submission) {
    const { error: subErr } = await adminClient.from('task_submissions').insert(submission);
    if (subErr) return res.status(500).json({ error: `Submission insert failed: ${subErr.message}` });
  }

  if (notifyAdminTitle) {
    await adminClient.from('notifications').insert({
      recipient_role: 'admin',
      recipient_id: null,
      title: notifyAdminTitle,
      message: notifyAdminMsg || '',
      is_read: false,
    }).catch(() => {});
  }

  return res.status(200).json({ ok: true });
};

/**
 * Vercel Serverless Function: /api/google-meet
 * Real Google Calendar + Google Meet conference creation using OAuth2.
 * Secrets (GOOGLE_CLIENT_SECRET, SUPABASE_SERVICE_ROLE_KEY) stay server-side only.
 */
const { createClient } = require('@supabase/supabase-js');

const DEFAULT_CLIENT_ID = '991149276716-eb3av67een87pgcmsdfscl13a6mcekas.apps.googleusercontent.com';

function toIsoDateTime(dateStr, timeStr) {
  const d = dateStr || new Date().toISOString().slice(0, 10);
  const raw = String(timeStr || '11:00 AM').trim();
  const m = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  let hh = 11;
  let mm = 0;
  if (m) {
    hh = parseInt(m[1], 10);
    mm = parseInt(m[2], 10);
    const ap = (m[3] || '').toUpperCase();
    if (ap === 'PM' && hh < 12) hh += 12;
    if (ap === 'AM' && hh === 12) hh = 0;
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d}T${pad(hh)}:${pad(mm)}:00+05:30`;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = (process.env.SUPABASE_URL || 'https://ehasqprgidduxblmswsv.supabase.co').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYXNxcHJnaWRkdXhibG1zd3N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NDQ5NTMsImV4cCI6MjExNDEyMDk1M30.4svX3O3btkgF54lW2IpnPA6G9cGYaUhEuIebT4IZ8a0').trim();
  const clientId = (process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID).trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();

  if (!serviceRoleKey) {
    return res.status(500).json({ error: 'Missing SUPABASE_SERVICE_ROLE_KEY on server.' });
  }

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return res.status(401).json({ error: 'Missing Authorization Bearer token' });

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let callerRes = await adminClient.auth.getUser(token);
  if (callerRes.error || !callerRes.data?.user) {
    const publicClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    callerRes = await publicClient.auth.getUser(token);
  }
  const uid = callerRes.data?.user?.id;
  if (!uid) return res.status(401).json({ error: 'Invalid session token' });

  const { data: prof } = await adminClient.from('profiles').select('role').eq('id', uid).maybeSingle();
  const role = String(prof?.role || '').trim().toLowerCase();
  if (!['admin', 'employer'].includes(role)) {
    return res.status(403).json({ error: 'Forbidden: Admin privileges required' });
  }

  const { action, redirectUri, code, title, description, meetingDate, startTime, endTime, attendeeEmails, eventId } = req.body || {};

  if (action === 'status') {
    const { data: integ } = await adminClient.from('google_integrations').select('connected_email, refresh_token, access_token').eq('id', 'default').maybeSingle();
    return res.status(200).json({
      clientId,
      hasClientSecret: Boolean(clientSecret),
      connected: Boolean(integ?.refresh_token || integ?.access_token),
      email: integ?.connected_email || null,
    });
  }

  if (action === 'auth_url') {
    if (!clientSecret) {
      return res.status(400).json({ error: 'GOOGLE_CLIENT_SECRET is not set in Vercel Environment Variables.' });
    }
    const rUri = redirectUri || req.headers.origin || 'https://santinous.vercel.app';
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: rUri,
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email',
      access_type: 'offline',
      prompt: 'consent select_account',
      state: 'gmeet_oauth',
    });
    return res.status(200).json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
  }

  if (action === 'exchange_code') {
    if (!clientSecret) return res.status(400).json({ error: 'Missing GOOGLE_CLIENT_SECRET in Vercel.' });
    if (!code) return res.status(400).json({ error: 'Missing OAuth authorization code.' });
    const rUri = redirectUri || req.headers.origin || 'https://santinous.vercel.app';
    const tokResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: rUri,
        grant_type: 'authorization_code',
      }),
    });
    const tokJson = await tokResp.json();
    if (!tokResp.ok) return res.status(400).json({ error: tokJson.error_description || tokJson.error || 'Token exchange failed' });
    if (!String(tokJson.scope || '').includes('calendar')) {
      return res.status(400).json({
        error: 'Google Calendar permission was not granted. Click Reconnect and make sure to CHECK the Google Calendar checkbox on the consent screen.',
      });
    }

    let connectedEmail = null;
    if (tokJson.access_token) {
      const uResp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokJson.access_token}` },
      });
      if (uResp.ok) {
        const uJson = await uResp.json();
        connectedEmail = uJson.email || null;
      }
    }

    const { data: existingInteg } = await adminClient.from('google_integrations').select('refresh_token').eq('id', 'default').maybeSingle();
    const finalRefresh = tokJson.refresh_token || existingInteg?.refresh_token || null;

    const { error: upErr } = await adminClient.from('google_integrations').upsert({
      id: 'default',
      connected_email: connectedEmail,
      access_token: tokJson.access_token || null,
      refresh_token: finalRefresh,
      expiry_date: Date.now() + Number(tokJson.expires_in || 3600) * 1000,
      updated_at: new Date().toISOString(),
    });
    if (upErr) return res.status(400).json({ error: upErr.message });
    return res.status(200).json({ connected: Boolean(finalRefresh || tokJson.access_token), email: connectedEmail });
  }

  async function getValidAccessToken() {
    if (!clientSecret) throw new Error('GOOGLE_CLIENT_SECRET is missing in Vercel Environment Variables.');
    const { data: integ } = await adminClient.from('google_integrations').select('*').eq('id', 'default').maybeSingle();
    if (!integ) throw new Error('Google Calendar is not connected. Click "Connect Google Meet" in Meetings first.');
    if (integ.access_token && integ.expiry_date && Date.now() < integ.expiry_date - 60000) {
      return integ.access_token;
    }
    if (!integ.refresh_token) throw new Error('Google Calendar token expired. Click "Connect Google Meet" again.');
    const rResp = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: integ.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const rJson = await rResp.json();
    if (!rResp.ok || !rJson.access_token) {
      throw new Error(rJson.error_description || 'Failed to refresh Google OAuth token. Reconnect Google Meet.');
    }
    await adminClient.from('google_integrations').update({
      access_token: rJson.access_token,
      expiry_date: Date.now() + Number(rJson.expires_in || 3600) * 1000,
      updated_at: new Date().toISOString(),
    }).eq('id', 'default');
    return rJson.access_token;
  }

  if (action === 'create_event') {
    try {
      const accessToken = await getValidAccessToken();
      const startIso = toIsoDateTime(meetingDate, startTime);
      const endIso = toIsoDateTime(meetingDate, endTime);
      const attendees = Array.isArray(attendeeEmails)
        ? attendeeEmails.filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e))).map((email) => ({ email }))
        : [];
      const calResp = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: title || 'Sanctions Project Meeting',
          description: description || '',
          start: { dateTime: startIso, timeZone: 'Asia/Kolkata' },
          end: { dateTime: endIso, timeZone: 'Asia/Kolkata' },
          attendees,
          conferenceData: {
            createRequest: {
              requestId: `sanctions-${Date.now()}`,
              conferenceSolutionKey: { type: 'hangoutsMeet' },
            },
          },
        }),
      });
      const ev = await calResp.json();
      if (!calResp.ok) {
        const msg = ev.error?.message || 'Google Calendar event creation failed';
        if (msg.toLowerCase().includes('insufficient')) {
          await adminClient.from('google_integrations').delete().eq('id', 'default');
          return res.status(400).json({
            error: 'Saved Google token is missing Calendar permission. Click "Connect Google Meet Now" above and tick the Google Calendar checkbox.',
          });
        }
        return res.status(400).json({ error: msg });
      }
      const meetLink = ev.hangoutLink || ev.conferenceData?.entryPoints?.find((p) => p.entryPointType === 'video')?.uri || '';
      if (!meetLink) return res.status(400).json({ error: 'Google Calendar event created but no Meet link was returned.' });
      return res.status(200).json({ eventId: ev.id, meetLink });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  if (action === 'cancel_event') {
    if (!eventId) return res.status(200).json({ ok: true });
    try {
      const accessToken = await getValidAccessToken();
      await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}?sendUpdates=all`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  }

  return res.status(400).json({ error: 'Unknown action' });
};

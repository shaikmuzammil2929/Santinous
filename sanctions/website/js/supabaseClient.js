(function () {
  const SUPABASE_URL = window.SANCTIONS_SUPABASE_URL || 'https://ehasqprgidduxblmswsv.supabase.co';
  const SUPABASE_ANON_KEY = window.SANCTIONS_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYXNxcHJnaWRkdXhibG1zd3N2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1NDQ5NTMsImV4cCI6MjExNDEyMDk1M30.4svX3O3btkgF54lW2IpnPA6G9cGYaUhEuIebT4IZ8a0';

  if (!window.supabase || !window.supabase.createClient) {
    console.error('Supabase JS SDK failed to load.');
    return;
  }

  window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
})();

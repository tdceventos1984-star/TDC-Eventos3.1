import { createClient } from '@supabase/supabase-js'

export function sanitizeSupabaseUrl(urlStr: string): string {
  if (!urlStr) return '';
  try {
    const cleaned = urlStr.trim();
    // Extract only the origin to avoid subpaths like /rest/v1 or /auth/v1
    const parsed = new URL(cleaned);
    return parsed.origin;
  } catch (e) {
    let clean = urlStr.trim();
    clean = clean.replace(/\/+$/, ''); // remove trailing slash
    clean = clean.replace(/\/rest\/v1\/?$/, ''); // remove /rest/v1
    clean = clean.replace(/\/auth\/v1\/?$/, ''); // remove /auth/v1
    return clean;
  }
}

export function getSupabaseConfig() {
  const isValid = (val: string | null | undefined): boolean => {
    if (!val) return false;
    const s = val.trim();
    if (s === '' || s === 'undefined' || s === 'null') return false;
    if (s.includes('your-project') || s.includes('your-anon-key')) return false;
    if (s.includes('//undefined') || s.includes('//null')) return false;
    if (s.startsWith('http://') || s.startsWith('https://') || s.length > 30) {
      return true;
    }
    return false;
  };

  let localUrl: string | null = null;
  let localKey: string | null = null;

  if (typeof window !== 'undefined') {
    try {
      localUrl = localStorage.getItem('supabase_url');
      localKey = localStorage.getItem('supabase_anon_key');
    } catch (e) {
      console.warn('Failed to read from localStorage:', e);
    }
  }

  if (isValid(localUrl) && isValid(localKey)) {
    const sanitizedUrl = sanitizeSupabaseUrl(localUrl!);
    console.log('[Supabase Config] Using from localStorage (sanitized):', sanitizedUrl);
    return {
      url: sanitizedUrl,
      key: localKey!.trim(),
      isConfigured: true
    };
  }

  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (isValid(envUrl) && isValid(envKey)) {
    const sanitizedUrl = sanitizeSupabaseUrl(envUrl!);
    console.log('[Supabase Config] Using from env variables (sanitized):', sanitizedUrl);
    return {
      url: sanitizedUrl,
      key: envKey!.trim(),
      isConfigured: true
    };
  }

  console.log('[Supabase Config] NOT configured. Fallback used.');
  return {
    url: 'https://your-project.supabase.co',
    key: 'your-anon-key',
    isConfigured: false
  };
}

// Proxied supabase client that recreates itself if key/url change in localStorage
export const supabase = new Proxy({} as any, {
  get(target, prop) {
    if (prop === 'then') return undefined; // Avoid Promise-like behavior
    const { url, key } = getSupabaseConfig();
    try {
      if (!target._client || target._url !== url || target._key !== key) {
        target._client = createClient(url, key);
        target._url = url;
        target._key = key;
      }
      const val = target._client[prop];
      if (typeof val === 'function') {
        return val.bind(target._client);
      }
      return val;
    } catch (err) {
      console.error('Failed to access Supabase client:', err);
      return undefined;
    }
  }
})

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isConfigured;
}

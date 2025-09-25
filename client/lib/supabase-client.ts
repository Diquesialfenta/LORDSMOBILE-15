import { createClient } from '@supabase/supabase-js';

// Read Vite env variables (import.meta.env may be typed differently across environments)
const VITE_SUPABASE_URL: string | undefined = (import.meta as any).env?.VITE_SUPABASE_URL;
const VITE_SUPABASE_ANON_KEY: string | undefined = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

export const SUPABASE_URL = VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY = VITE_SUPABASE_ANON_KEY ?? '';
export const ADS_BUCKET = (import.meta as any).env?.VITE_SUPABASE_BUCKET || 'ads-images';

// If env vars are present, create a real client. Otherwise export a safe dummy client
let supabaseClient: any;
if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
} else {
  // Non-throwing fallback so the app can run in environments where Supabase isn't configured.
  // Methods return a resolved promise with an error object to mirror supabase-js shape.
  console.warn('[supabase-client] VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing. Supabase client will be a noop stub.');

  const stubResponse = async () => ({ data: null, error: { message: 'Supabase is not configured (VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY missing)' } });

  const chainable = () => ({ then: (cb: any) => Promise.resolve(cb({ data: null, error: { message: 'Supabase not configured' } })) });

  const makeFrom = () => ({
    select: stubResponse,
    insert: stubResponse,
    update: stubResponse,
    delete: stubResponse,
    maybeSingle: stubResponse,
    single: stubResponse,
    eq: () => makeFrom(),
    limit: () => makeFrom(),
    order: () => makeFrom(),
    range: () => makeFrom(),
  });

  supabaseClient = {
    from: (_: string) => makeFrom(),
    storage: {
      from: (_bucket: string) => ({
        upload: stubResponse,
        createSignedUrl: stubResponse,
        remove: stubResponse,
        getPublicUrl: (_path: string) => ({ data: { publicUrl: '' }, error: { message: 'Supabase not configured' } }),
      }),
    },
    auth: {
      signIn: stubResponse,
      signOut: stubResponse,
      user: () => null,
    },
  };
}

export { supabaseClient };

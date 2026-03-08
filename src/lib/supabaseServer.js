import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

export const createClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !url.startsWith('http') || !key) {
    throw new Error('Missing Supabase environment variables. Please fill in .env.local');
  }

  const cookieStore = cookies();
  return createServerClient(url, key, {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value;
      },
      set(name, value, options) {
        try { cookieStore.set({ name, value, ...options }); } catch {}
      },
      remove(name, options) {
        try { cookieStore.set({ name, value: '', ...options }); } catch {}
      },
    },
  });
};


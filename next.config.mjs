/** @type {import('next').NextConfig} */
const nextConfig = {
  // Skip static generation errors for pages that use Supabase auth at runtime
  experimental: {
    missingSuspenseWithCSRBailout: false,
  },
  // Provide fallback env vars for build time so Supabase client can initialize
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
  },
};

export default nextConfig;


'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import BlogCard from '@/components/BlogCard';
import Link from 'next/link';

export default function ProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error || !profileData) { setNotFound(true); setLoading(false); return; }
      setProfile(profileData);

      const { data: postsData } = await supabase
        .from('posts')
        .select('*, profiles(username, full_name, avatar_url)')
        .eq('author_id', profileData.id)
        .order('created_at', { ascending: false });

      setPosts(postsData || []);
      setLoading(false);
    };
    fetchProfile();
  }, [username]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <svg className="w-8 h-8 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">Profile not found</h1>
      <Link href="/" className="btn-primary">Back to Home</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-brand-600 to-slate-900 py-16 px-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl flex-shrink-0">
            {profile.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-3xl font-extrabold text-white">{profile.full_name || profile.username}</h1>
            <p className="text-brand-200 text-sm mt-1">@{profile.username}</p>
            {profile.bio && <p className="text-brand-100 mt-3 max-w-md leading-relaxed">{profile.bio}</p>}
            <div className="flex gap-4 mt-4 justify-center sm:justify-start">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{posts.length}</div>
                <div className="text-xs text-brand-300">Posts</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {posts.reduce((s, p) => s + (p.views || 0), 0)}
                </div>
                <div className="text-xs text-brand-300">Views</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Posts by {profile.username}</h2>
        {posts.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-slate-400">No posts published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {posts.map(post => <BlogCard key={post.id} post={post} />)}
          </div>
        )}
      </div>
    </div>
  );
}

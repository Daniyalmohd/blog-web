'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { BlogCardSkeleton } from '@/components/Skeletons';

export default function DashboardPage() {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/login'); return; }
      setUser(session.user);
      fetchPosts(session.user.id);
    };
    init();
  }, []);

  const fetchPosts = async (uid) => {
    setLoading(true);
    const { data } = await supabase
      .from('posts')
      .select('*, likes(count)')
      .eq('author_id', uid)
      .order('created_at', { ascending: false });
    setPosts(data || []);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return;
    setDeletingId(id);
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete post');
    } else {
      toast.success('Post deleted');
      setPosts(prev => prev.filter(p => p.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">My Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Manage your published posts</p>
          </div>
          <Link href="/create" className="btn-primary">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Post
          </Link>
        </div>

        {/* Stats */}
        {!loading && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Total Posts', value: posts.length, icon: '📝' },
              { label: 'Total Views', value: posts.reduce((s, p) => s + (p.views || 0), 0).toLocaleString(), icon: '👁️' },
              { label: 'Total Likes', value: posts.reduce((s, p) => s + (p.likes?.length || 0), 0), icon: '❤️' },
            ].map(stat => (
              <div key={stat.label} className="card p-5 text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{stat.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Posts List */}
        {loading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <BlogCardSkeleton key={i} />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="card p-16 text-center">
            <div className="text-5xl mb-4">✏️</div>
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">No posts yet</h3>
            <p className="text-slate-400 text-sm mb-6">Start writing and share your ideas with the world</p>
            <Link href="/create" className="btn-primary mx-auto">Write your first post</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className="card p-5 flex gap-4 items-start">
                {post.cover_image && (
                  <div className="w-24 h-16 rounded-lg flex-shrink-0 overflow-hidden bg-gradient-to-br from-brand-100 to-brand-200 dark:from-brand-900/20 dark:to-brand-800/20 hidden sm:flex items-center justify-center">
                    <img
                      src={post.cover_image}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={e => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/blog/${post.slug}`} className="font-bold text-slate-800 dark:text-slate-200 hover:text-brand-600 dark:hover:text-brand-400 transition-colors line-clamp-1">
                        {post.title}
                      </Link>
                      <p className="text-xs text-slate-400 mt-1">
                        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                        {post.category && <> · <span className="text-slate-500">{post.category}</span></>}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <Link
                        href={`/blog/${post.slug}/edit`}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        disabled={deletingId === post.id}
                        className="btn-danger py-1.5 px-3 text-xs"
                      >
                        {deletingId === post.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-4 mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      {post.views || 0} views
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                      {post.likes?.length || 0} likes
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

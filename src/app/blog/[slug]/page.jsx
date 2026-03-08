'use client';
export const dynamic = 'force-dynamic';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow, format } from 'date-fns';
import ReactionSystem from '@/components/ReactionSystem';
import CommentSection from '@/components/CommentSection';
import { PostSkeleton } from '@/components/Skeletons';
import Link from 'next/link';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import AISummary from '@/components/AISummary';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchPost();
  }, [slug]);

  const fetchPost = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('posts')
      .select('*, profiles(username, full_name, avatar_url)')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setPost(data);
    setLoading(false);

    // Increment view count
    await supabase.from('posts').update({ views: (data.views || 0) + 1 }).eq('id', data.id);
  };

  if (loading) return <PostSkeleton />;
  if (notFound) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">Post not found</h1>
      <p className="text-slate-500 mb-6">The post you're looking for doesn't exist or was removed.</p>
      <Link href="/" className="btn-primary">Back to Home</Link>
    </div>
  );

  const author = post.profiles;
  const authorName = author?.username || author?.full_name || 'Anonymous';
  const categoryColors = {
    Technology: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    Design: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    Business: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  };
  const catColor = categoryColors[post.category] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';

  return (
    <article className="min-h-screen bg-white dark:bg-slate-950">
      <ReadingProgressBar />
      {/* Cover Image */}
      {post.cover_image && (
        <div className="w-full h-64 md:h-96 overflow-hidden">
          <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
          <Link href="/" className="hover:text-brand-500 transition-colors">Home</Link>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          <span className="text-slate-600 dark:text-slate-300 truncate max-w-xs">{post.title}</span>
        </div>

        {/* Category & Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {post.category && <span className={`badge ${catColor}`}>{post.category}</span>}
          {post.tags?.map(tag => (
            <span key={tag} className="badge bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">#{tag}</span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">
          {post.title}
        </h1>

        {/* Author & Meta */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold">
              {authorName[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{authorName}</p>
              <p className="text-xs text-slate-400">
                {format(new Date(post.created_at), 'MMMM d, yyyy')} · {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-slate-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {post.views || 0}
            </div>
            <ReactionSystem postId={post.id} />
          </div>
        </div>

        {/* AI Summary */}
        <AISummary content={post.content} />

        {/* Content */}
        <div
          className="prose-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Comments */}
        <CommentSection postId={post.id} />
      </div>
    </article>
  );
}

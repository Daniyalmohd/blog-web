'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function CommentSection({ postId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    setFetching(true);
    const { data } = await supabase
      .from('comments')
      .select('*, profiles(username, full_name, avatar_url)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });
    setComments(data || []);
    setFetching(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    const { error } = await supabase.from('comments').insert({
      text: text.trim(),
      post_id: postId,
      author_id: user.id,
    });
    if (error) {
      toast.error('Failed to post comment');
    } else {
      setText('');
      toast.success('Comment posted!');
      fetchComments();
    }
    setLoading(false);
  };

  const handleDelete = async (commentId) => {
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (error) { toast.error('Failed to delete comment'); return; }
    toast.success('Comment deleted');
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  return (
    <div className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-6">
        Comments ({comments.length})
      </h3>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="input resize-none"
              />
              <div className="flex justify-end mt-2">
                <button type="submit" disabled={loading || !text.trim()} className="btn-primary">
                  {loading ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 text-center">
          <a href="/login" className="text-brand-500 hover:text-brand-600 font-semibold">Sign in</a> to join the conversation
        </div>
      )}

      {/* Comments List */}
      {fetching ? (
        <div className="space-y-4">
          {[1, 2].map(i => (
            <div key={i} className="flex gap-3">
              <div className="skeleton w-9 h-9 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-slate-400 text-sm text-center py-8">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-6">
          {comments.map(comment => {
            const authorName = comment.profiles?.username || comment.profiles?.full_name || 'Anonymous';
            const isOwner = user && user.id === comment.author_id;
            return (
              <div key={comment.id} className="flex gap-3 group">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                  {authorName[0]?.toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{authorName}</span>
                      <span className="text-xs text-slate-400">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    {isOwner && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="opacity-0 group-hover:opacity-100 text-xs text-red-500 hover:text-red-600 transition-opacity"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{comment.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import dynamicImport from 'next/dynamic';
import slugify from 'slugify';
import toast from 'react-hot-toast';

const TipTapEditor = dynamicImport(() => import('@/components/TipTapEditor'), { ssr: false });

const CATEGORIES = ['Technology', 'Design', 'Business', 'Science', 'Health', 'Travel', 'Lifestyle'];

export default function CreatePage() {
  const [form, setForm] = useState({
    title: '',
    content: '',
    coverImage: '',
    category: '',
    tags: '',
  });
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
    });
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setLoading(true);

    const slug = slugify(form.title, { lower: true, strict: true }) + '-' + Date.now().toString(36);
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);

    // Ensure profile exists to avoid foreign key violation
    if (userId) {
      const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).single();
      if (!profile) {
        // Create a basic profile if it's missing (failsafe for trigger issues)
        const { data: { user } } = await supabase.auth.getUser();
        await supabase.from('profiles').insert({
          id: userId,
          username: user?.user_metadata?.username || `user_${userId.slice(0, 5)}`,
          full_name: user?.user_metadata?.full_name || 'Anonymous',
        });
      }
    }

    const { data, error } = await supabase.from('posts').insert({
      title: form.title.trim(),
      slug,
      content: form.content,
      cover_image: form.coverImage.trim() || null,
      category: form.category || null,
      tags,
      author_id: userId,
    }).select().single();

    if (error) {
      toast.error('Failed to create post: ' + error.message);
    } else {
      toast.success('Post published!');
      router.push(`/blog/${data.slug}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Write a New Post</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Share your ideas with the world</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="card p-6">
            <label className="label" htmlFor="title">Post Title *</label>
            <input
              id="title"
              name="title"
              type="text"
              className="input text-lg font-semibold"
              placeholder="An interesting title..."
              value={form.title}
              onChange={handleChange}
              required
            />
            {form.title && (
              <p className="text-xs text-slate-400 mt-2">
                Slug: <span className="text-brand-500 font-mono">
                  {slugify(form.title, { lower: true, strict: true })}-...
                </span>
              </p>
            )}
          </div>

          {/* Cover Image */}
          <div className="card p-6">
            <label className="label" htmlFor="coverImage">Cover Image URL</label>
            <input
              id="coverImage"
              name="coverImage"
              type="url"
              className="input"
              placeholder="https://example.com/image.jpg"
              value={form.coverImage}
              onChange={handleChange}
            />
            {form.coverImage && (
              <div className="mt-3 rounded-xl overflow-hidden h-40">
                <img src={form.coverImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          {/* Category & Tags */}
          <div className="card p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="category">Category</label>
                <select id="category" name="category" className="input" value={form.category} onChange={handleChange}>
                  <option value="">Select a category...</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tags">Tags</label>
                <input
                  id="tags"
                  name="tags"
                  type="text"
                  className="input"
                  placeholder="react, nextjs, webdev (comma separated)"
                  value={form.tags}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="card p-6">
            <label className="label">Content *</label>
            <TipTapEditor content={form.content} onChange={content => setForm(f => ({ ...f, content }))} />
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary px-8">
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Publishing...
                </>
              ) : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

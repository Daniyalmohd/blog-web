'use client';
export const dynamic = 'force-dynamic';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import dynamicImport from 'next/dynamic';
import toast from 'react-hot-toast';

const TipTapEditor = dynamicImport(() => import('@/components/TipTapEditor'), { ssr: false });
const CATEGORIES = ['Technology', 'Design', 'Business', 'Science', 'Health', 'Travel', 'Lifestyle'];

export default function EditPostPage() {
  const { slug } = useParams();
  const [form, setForm] = useState({ title: '', content: '', coverImage: '', category: '', tags: '' });
  const [postId, setPostId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/login'); return; }

      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error || !data) { toast.error('Post not found'); router.push('/dashboard'); return; }
      if (data.author_id !== session.user.id) { toast.error('Not authorized'); router.push('/dashboard'); return; }

      setPostId(data.id);
      setForm({
        title: data.title,
        content: data.content || '',
        coverImage: data.cover_image || '',
        category: data.category || '',
        tags: (data.tags || []).join(', '),
      });
      setLoading(false);
    };
    init();
  }, [slug]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    const { error } = await supabase.from('posts').update({
      title: form.title.trim(),
      content: form.content,
      cover_image: form.coverImage.trim() || null,
      category: form.category || null,
      tags,
      updated_at: new Date().toISOString(),
    }).eq('id', postId);

    if (error) {
      toast.error('Failed to update post');
    } else {
      toast.success('Post updated!');
      router.push(`/blog/${slug}`);
    }
    setSaving(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <svg className="w-8 h-8 animate-spin text-brand-500" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Edit Post</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card p-6">
            <label className="label" htmlFor="title">Post Title *</label>
            <input id="title" name="title" type="text" className="input text-lg font-semibold" value={form.title} onChange={handleChange} required />
          </div>
          <div className="card p-6">
            <label className="label" htmlFor="coverImage">Cover Image URL</label>
            <input id="coverImage" name="coverImage" type="url" className="input" placeholder="https://..." value={form.coverImage} onChange={handleChange} />
            {form.coverImage && (
              <div className="mt-3 rounded-xl overflow-hidden h-40">
                <img src={form.coverImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
          <div className="card p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="category">Category</label>
                <select id="category" name="category" className="input" value={form.category} onChange={handleChange}>
                  <option value="">Select a category...</option>
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tags">Tags</label>
                <input id="tags" name="tags" type="text" className="input" placeholder="react, nextjs (comma separated)" value={form.tags} onChange={handleChange} />
              </div>
            </div>
          </div>
          <div className="card p-6">
            <label className="label">Content *</label>
            <TipTapEditor content={form.content} onChange={content => setForm(f => ({ ...f, content }))} />
          </div>
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary px-8">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

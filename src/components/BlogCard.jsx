import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

const categoryColors = {
  Technology: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  Design:     'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
  Business:   'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  Science:    'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  Health:     'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  Travel:     'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  Lifestyle:  'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300',
};

import { motion } from 'framer-motion';

export default function BlogCard({ post }) {
  const { title, slug, cover_image, category, created_at, profiles, views } = post;
  const authorName = profiles?.username || profiles?.full_name || 'Anonymous';
  const categoryColor = categoryColors[category] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
  const timeAgo = created_at
    ? formatDistanceToNow(new Date(created_at), { addSuffix: true })
    : '';

  // Strip HTML from content for excerpt
  const excerpt = post.content
    ? post.content.replace(/<[^>]*>/g, '').slice(0, 120) + '...'
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <Link href={`/blog/${slug}`} className="group block h-full">
        <article className="card overflow-hidden h-full flex flex-col group-hover:shadow-xl group-hover:-translate-y-1 transition-all duration-300 border-slate-200/60 dark:border-slate-800/60">
          {/* Cover Image */}
          <div className="relative overflow-hidden h-48 bg-gradient-to-br from-brand-100 to-brand-200 dark:from-brand-900/20 dark:to-brand-800/20">
            {cover_image ? (
              <img
                src={cover_image}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg className="w-12 h-12 text-brand-300 dark:text-brand-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            {category && (
              <span className={`absolute top-3 left-3 badge glass shadow-sm ${categoryColor}`}>
                {category}
              </span>
            )}
          </div>

          {/* Content */}
          <div className="p-5 flex flex-col flex-1">
            <h2 className="font-bold text-lg text-slate-900 dark:text-slate-100 leading-tight mb-2 line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {title}
            </h2>
            {excerpt && (
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3 mb-4 flex-1">
                {excerpt}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100 dark:border-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm">
                  {authorName[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{authorName}</p>
                  <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">{timeAgo}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/50 px-2 py-1 rounded-full">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span className="font-medium">{views || 0}</span>
              </div>
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}

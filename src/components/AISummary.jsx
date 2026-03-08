'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AISummary({ content }) {
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    if (!content) return;
    setLoading(true);
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSummary(data.summary);
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="my-8 glass-morphism p-6 border-l-4 border-brand-500 relative overflow-hidden group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center text-brand-500 group-hover:scale-110 transition-transform">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white">AI Quick Summary</h3>
        </div>
        {!summary && !loading && (
          <button
            onClick={generateSummary}
            className="text-xs font-bold text-brand-500 hover:text-brand-600 uppercase tracking-wider"
          >
            Generate
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2"
          >
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-full animate-pulse" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-5/6 animate-pulse" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full w-4/6 animate-pulse" />
          </motion.div>
        ) : summary ? (
          <motion.div
            key="summary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed italic"
          >
            {summary}
          </motion.div>
        ) : (
          <p className="text-slate-400 text-sm italic">
            Want a quick overview? Let our AI summarize this post for you.
          </p>
        )}
      </AnimatePresence>
    </div>
  );
}

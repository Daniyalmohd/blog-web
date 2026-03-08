'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const REACTIONS = [
  { emoji: '❤️', label: 'love', id: 'love' },
  { emoji: '👍', label: 'like', id: 'like' },
  { emoji: '🔥', label: 'fire', id: 'fire' },
  { emoji: '😮', label: 'wow', id: 'wow' },
  { emoji: '🙌', label: 'celebrate', id: 'celebrate' },
];

export default function ReactionSystem({ postId }) {
  const [selected, setSelected] = useState(null);
  const [counts, setCounts] = useState({ love: 0, like: 0, fire: 0, wow: 0, celebrate: 0 });
  const [userId, setUserId] = useState(null);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
    });

    // In a real app, we'd fetch counts from a 'reactions' table.
    // Since we only have 'likes', we'll simulate 'love' being the 'likes' table
    // and others as local/mock for this stunning demo.
    const fetchLikes = async () => {
      const { count } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);
      setCounts(c => ({ ...c, love: count || 0 }));
    };
    fetchLikes();
  }, [postId]);

  const handleReaction = async (reactionId) => {
    if (!userId) {
      toast.error('Log in to react!');
      return;
    }

    const isSelected = selected === reactionId;
    setSelected(isSelected ? null : reactionId);
    
    // Optimistic update
    setCounts(prev => ({
      ...prev,
      [reactionId]: isSelected ? prev[reactionId] - 1 : prev[reactionId] + 1
    }));

    if (reactionId === 'love') {
      if (isSelected) {
        await supabase.from('likes').delete().eq('post_id', postId).eq('user_id', userId);
      } else {
        await supabase.from('likes').insert({ post_id: postId, user_id: userId });
      }
    }
    
    setShowPicker(false);
  };

  return (
    <div className="flex items-center gap-3 relative">
      <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-sm"
        >
          <span className="text-xl">{selected ? REACTIONS.find(r => r.id === selected).emoji : '➕'}</span>
        </button>
        
        <div className="flex -space-x-2 px-2">
          {Object.entries(counts).filter(([_, count]) => count > 0).map(([id, count]) => (
            <div key={id} className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center text-sm shadow-sm">
              {REACTIONS.find(r => r.id === id).emoji}
            </div>
          ))}
          {Object.values(counts).reduce((a, b) => a + b, 0) > 0 && (
            <span className="pl-4 text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center">
              {Object.values(counts).reduce((a, b) => a + b, 0)}
            </span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showPicker && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute bottom-full left-0 mb-3 glass-morphism p-2 flex gap-1 shadow-xl z-50 border border-brand-500/20"
          >
            {REACTIONS.map((r) => (
              <motion.button
                key={r.id}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleReaction(r.id)}
                className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors ${selected === r.id ? 'bg-brand-500/10' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                title={r.label}
              >
                <span className="text-2xl">{r.emoji}</span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

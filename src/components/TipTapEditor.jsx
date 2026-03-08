import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const ToolbarButton = ({ onClick, active, title, disabled, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-sm disabled:opacity-50 ${active ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-400'}`}
  >
    {children}
  </button>
);

export default function TipTapEditor({ content, onChange }) {
  const [isCorrecting, setIsCorrecting] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false }),
    ],
    immediatelyRender: false,
    content: content || '',
    editorProps: {
      attributes: { class: 'focus:outline-none min-h-[350px] p-4 text-slate-900 dark:text-slate-100' },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content !== undefined && editor.getHTML() !== content) {
      editor.commands.setContent(content || '');
    }
  }, []);

  if (!editor) return null;

  const setLink = () => {
    const url = window.prompt('Enter URL:');
    if (url === null) return;
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const addImage = () => {
    const url = window.prompt('Enter image URL:');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const fixWithGemini = async () => {
    const currentContent = editor.getHTML();
    if (!currentContent || currentContent === '<p></p>') {
      toast.error('Editor is empty');
      return;
    }

    setIsCorrecting(true);
    const toastId = toast.loading('Gemini is correcting your text...');

    try {
      const res = await fetch('/api/correct-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: currentContent }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      editor.commands.setContent(data.correctedText);
      toast.success('Text corrected successfully!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to correct text', { id: toastId });
    } finally {
      setIsCorrecting(false);
    }
  };

  return (
    <div className="border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900 tiptap-editor shadow-sm focus-within:ring-2 focus-within:ring-brand-500/20 transition-all">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-0.5 p-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike">
          <s>S</s>
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline Code">
          <code className="font-mono text-xs">{'<>'}</code>
        </ToolbarButton>
        <div className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1" />
        {[1, 2, 3].map(level => (
          <ToolbarButton key={level} onClick={() => editor.chain().focus().toggleHeading({ level }).run()} active={editor.isActive('heading', { level })} title={`Heading ${level}`}>
            <span className="font-bold text-xs">H{level}</span>
          </ToolbarButton>
        ))}
        <div className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">
          ≡
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Ordered List">
          &#8801;
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">
          ❝
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Code Block">
          <code className="font-mono text-xs">{'{}'}</code>
        </ToolbarButton>
        <div className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1" />
        <ToolbarButton onClick={setLink} active={editor.isActive('link')} title="Insert Link">🔗</ToolbarButton>
        <ToolbarButton onClick={addImage} title="Insert Image">🖼</ToolbarButton>
        <div className="w-px h-5 bg-slate-300 dark:bg-slate-700 mx-1" />
        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Undo">↩</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Redo">↪</ToolbarButton>
        <div className="flex-1" />
        <button
          type="button"
          onClick={fixWithGemini}
          disabled={isCorrecting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-brand-500 to-indigo-600 text-white text-xs font-bold hover:shadow-lg hover:shadow-brand-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed ml-2"
        >
          {isCorrecting ? (
            <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L14.85 8.65L22 9.24L16.5 13.97L18.18 21L12 17.27L5.82 21L7.5 13.97L2 9.24L9.15 8.65L12 2Z" />
            </svg>
          )}
          {isCorrecting ? 'Correcting...' : 'Fix with Gemini'}
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import "react-quill-new/dist/quill.snow.css";

// Dynamically import react-quill to avoid SSR issues
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-[200px] w-full rounded-[12.8px] bg-foreground/5 animate-pulse border border-border flex items-center justify-center text-foreground/40 text-sm">Loading editor...</div>
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ value, onChange, placeholder = "Write something...", className = "" }: RichTextEditorProps) {
  // Memoize modules to avoid unnecessary re-renders of Quill
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': 1 }, { 'header': 2 }, { 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link', 'clean']
    ],
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list',
    'link'
  ];

  return (
    <div className={`rich-text-editor-wrapper ${className}`}>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="text-foreground"
      />
      <style jsx global>{`
        .rich-text-editor-wrapper .ql-toolbar.ql-snow {
          border: 1px solid var(--border);
          border-top-left-radius: 12.8px;
          border-top-right-radius: 12.8px;
          background: rgba(var(--foreground-rgb), 0.05);
          border-bottom: none;
        }
        .rich-text-editor-wrapper .ql-container.ql-snow {
          border: 1px solid var(--border);
          border-bottom-left-radius: 12.8px;
          border-bottom-right-radius: 12.8px;
          background: rgba(var(--foreground-rgb), 0.02);
          min-height: 200px;
          font-family: inherit;
          font-size: 1rem;
        }
        .rich-text-editor-wrapper .ql-editor {
          min-height: 200px;
        }
        .rich-text-editor-wrapper .ql-editor.ql-blank::before {
          color: rgba(var(--foreground-rgb), 0.4);
          font-style: normal;
        }
        .rich-text-editor-wrapper .ql-snow .ql-stroke {
          stroke: var(--foreground);
        }
        .rich-text-editor-wrapper .ql-snow .ql-fill {
          fill: var(--foreground);
        }
        .rich-text-editor-wrapper .ql-snow .ql-picker {
          color: var(--foreground);
        }
        .rich-text-editor-wrapper .ql-snow .ql-picker-options {
          background-color: var(--background);
          border-color: var(--border);
        }
        .rich-text-editor-wrapper .ql-snow .ql-tooltip {
          background-color: var(--background);
          border-color: var(--border);
          color: var(--foreground);
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        }
        .rich-text-editor-wrapper .ql-snow .ql-tooltip input[type=text] {
          background-color: rgba(var(--foreground-rgb), 0.05);
          border: 1px solid var(--border);
          color: var(--foreground);
        }
      `}</style>
    </div>
  );
}

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Bold, List } from "lucide-react";

const TEXT_COLORS = ["#111827", "#dc2626", "#16a34a", "#2563eb", "#ca8a04"];

interface RichTextEditorProps {
  value: string; // HTML
  onChange: (html: string, plainTextLength: number) => void;
  disabled?: boolean;
}

export function RichTextEditor({ value, onChange, disabled }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      TextStyle,
      Color,
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML(), editor.getText().length);
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[120px] rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring prose prose-sm max-w-none",
      },
    },
  });

  if (!editor) return null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1 rounded-md border p-1">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={disabled}
          className={
            editor.isActive("bold")
              ? "rounded bg-emerald-100 p-1.5 text-emerald-700"
              : "rounded p-1.5 text-muted-foreground hover:bg-accent disabled:opacity-50"
          }
          aria-label="Bold"
        >
          <Bold className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={disabled}
          className={
            editor.isActive("bulletList")
              ? "rounded bg-emerald-100 p-1.5 text-emerald-700"
              : "rounded p-1.5 text-muted-foreground hover:bg-accent disabled:opacity-50"
          }
          aria-label="Bullet list"
        >
          <List className="size-4" />
        </button>
        <div className="mx-1 h-5 w-px bg-border" />
        {TEXT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => editor.chain().focus().setColor(color).run()}
            disabled={disabled}
            className="size-5 rounded-full border disabled:opacity-50"
            style={{ backgroundColor: color }}
            aria-label={`Set text color ${color}`}
          />
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
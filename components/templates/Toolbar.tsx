import { type Editor } from "@tiptap/react";

type Props = {
  editor: Editor | null;
};

export function Toolbar({ editor }: Props) {
  const styles = {
    button:
      "flex items-center justify-center cursor-pointer w-8 h-8 rounded-md text-black bg-neutrals-1 hover:bg-neutrals-2 transition-colors duration-200 ease-in-out",
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="flex p-2 gap-2">
      <button
        onClick={(e: any) => {
          e.preventDefault();
          editor.chain().focus().toggleHeading({ level: 1 }).run()
        }}
        className={editor.isActive("heading", { level: 1 }) ? "is-active" : ""}
        type="button"
      >
        H1
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={editor.isActive("heading", { level: 2 }) ? "is-active" : ""}
        type="button"
      >
        H2
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={editor.isActive("heading", { level: 3 }) ? "is-active" : ""}
        type="button"
      >
        H3
      </button>
      <button
        className={styles.button}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        data-active={editor.isActive("bold") ? "is-active" : undefined}
        aria-label="bold"
        type="button"
      >
        B
      </button>
      <button
        className={styles.button}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        data-active={editor.isActive("italic") ? "is-active" : undefined}
        aria-label="italic"
        type="button"
      >
        i
      </button>
      <button
        className={styles.button}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        data-active={editor.isActive("strike") ? "is-active" : undefined}
        aria-label="strikethrough"
        type="button"
      >
        S
      </button>
    </div>
  );
}

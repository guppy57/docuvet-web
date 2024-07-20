import { type Editor } from "@tiptap/react";
import { Button } from "@/components/ui/button";
import { TextItalic, TextHOne, TextHTwo, TextHThree, TextBolder } from "@phosphor-icons/react/dist/ssr";

type Props = {
  editor: Editor | null;
};

export function Toolbar({ editor }: Props) {
  const styles = {
    button:
      "flex items-center justify-center cursor-pointer text-black rounded-md bg-neutrals-4 hover:bg-neutrals-5 transition-colors duration-200 ease-in-out",
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="flex p-2 gap-2">
      <Button
        size="icon"
        className={styles.button}
        onClick={(e: any) => {
          e.preventDefault();
          editor.chain().focus().toggleHeading({ level: 1 }).run();
        }}
        data-active={
          editor.isActive("heading", { level: 1 }) ? "is-active" : ""
        }
        aria-label="h1"
        type="button"
      >
        <TextHOne weight="bold" className="w-4 h-4" />
      </Button>
      <Button
        size="icon"
        className={styles.button}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        data-active={
          editor.isActive("heading", { level: 2 }) ? "is-active" : ""
        }
        aria-label="h2"
        type="button"
      >
        <TextHTwo weight="bold" className="w-4 h-4 text-black" />
      </Button>
      <Button
        size="icon"
        className={styles.button}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        data-active={
          editor.isActive("heading", { level: 3 }) ? "is-active" : ""
        }
        aria-label="h3"
        type="button"
      >
        <TextHThree weight="bold" className="w-4 h-4" />
      </Button>
      <Button
        size="icon"
        className={styles.button}
        onClick={() => editor.chain().focus().toggleBold().run()}
        disabled={!editor.can().chain().focus().toggleBold().run()}
        data-active={editor.isActive("bold") ? "is-active" : undefined}
        aria-label="bold"
        type="button"
      >
        <TextBolder weight="bold" className="w-4 h-4" />
      </Button>
      <Button
        size="icon"
        className={styles.button}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        disabled={!editor.can().chain().focus().toggleItalic().run()}
        data-active={editor.isActive("italic") ? "is-active" : undefined}
        aria-label="italic"
        type="button"
      >
        <TextItalic weight="bold" className="w-4 h-4" />
      </Button>
      {/* <Button
        className={styles.button}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        disabled={!editor.can().chain().focus().toggleStrike().run()}
        data-active={editor.isActive("strike") ? "is-active" : undefined}
        aria-label="strikethrough"
        type="button"
      >
        S
      </Button> */}
    </div>
  );
}

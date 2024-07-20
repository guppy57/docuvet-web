import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Toolbar } from "./Toolbar";


interface TiptapProps {
  content: string | undefined | null;
  onChange: any;
}

const Tiptap = (props: TiptapProps) => {
  const editor = useEditor({
    editorProps: {
      attributes: {
        class: "prose leading-[0.6rem] max-w-none w-full h-full min-h-64 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md focus:ring-0 focus:outline-none"
      },
    },
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false, // TODO : Making this as `false` becase marks are not preserved when I try to preserve attrs, awaiting a bit of help
        },
      }),
    ],
    content: props.content,
    onUpdate: ({ editor }) => {
      props.onChange(editor.getHTML());
    },
    autofocus: true,
  });

  if (!editor) {
    return null;
  }

  return (
    <div className="bg-neutrals-2">
      <Toolbar editor={editor} />
      <EditorContent style={{ whiteSpace: "pre-line" }} editor={editor} />
    </div>
  );
};

export default Tiptap;

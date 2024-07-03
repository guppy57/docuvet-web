import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Strike from "@tiptap/extension-strike";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import ListItem from "@tiptap/extension-list-item";
import TextStyle from "@tiptap/extension-text-style";
import { Toolbar } from "./Toolbar";
import History from "@tiptap/extension-history";


interface TiptapProps {
  content: string | undefined | null;
  onChange: any;
}

const Tiptap = (props: TiptapProps) => {
  const editor = useEditor({
    editorProps: {
      attributes: {
        class: "prose max-w-none w-full h-full min-h-64 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md focus:ring-0 focus:outline-none"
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
      Document,
      Paragraph,
      Text,
      Bold,
      Italic,
      Strike,
      History,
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
      <EditorContent style={{ whiteSpace: "pre-line" }} editor={editor} className="" />
    </div>
  );
};

export default Tiptap;

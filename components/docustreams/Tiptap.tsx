import _ from "lodash";
import { useEditor, EditorContent } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import { Skeleton } from "@/components/ui/skeleton";

interface TiptapProps {
  content: string | undefined | null;
  onChange: any;
}

const Tiptap = (props: TiptapProps) => {
  const editor = useEditor({
    editorProps: {
      attributes: {
        class:
          "prose max-w-none w-full h-full min-h-64 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md focus:ring-0 focus:outline-none",
      },
    },
    extensions: [
      Document,
      Paragraph,
      Text,
    ],
    content: props.content,
    onUpdate: ({ editor }) => {
      props.onChange(editor.getText());
    },
    autofocus: true,
  });

  if (!editor) {
    return (
      <div>
        {_.times(8, (i) => (
          <div key={i} className="space-y-2 mb-6">
            <Skeleton key={i} className="h-4 w-3/4" />
            <Skeleton key={i} className="h-4 w-5/6" />
            <Skeleton key={i} className="h-4 w-2/3" />
            <Skeleton key={i} className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <EditorContent
        style={{ whiteSpace: "pre-line" }}
        editor={editor}
        className="bg-transparent"
      />
    </div>
  );
};

export default Tiptap;

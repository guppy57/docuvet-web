import _ from "lodash";
import { useEditor, EditorContent } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import History from "@tiptap/extension-history";
import { Skeleton } from "@/components/ui/skeleton";

interface TiptapProps {
  maxHeight?: string;
  additionalStyles?: any;
  hideSkeleton?: boolean;
  content: string | undefined | null;
  onChange: any;
}

const Tiptap = (props: TiptapProps) => {
  const editor = useEditor({
    editorProps: {
      attributes: {
        class:
          "prose max-w-none font-medium text-black w-full h-full min-h-64 px-4 py-2 text-md bg-transparent focus:ring-0 focus:outline-none",
      },
    },
    extensions: [Document, Paragraph, Text, History],
    content: props.content,
    onUpdate: ({ editor }) => {
      props.onChange(editor.getJSON());
    },
    autofocus: true,
  });

  if (!editor) {
    if (props.hideSkeleton) {
      return null;
    }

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
        style={{
          ...props.additionalStyles,
          whiteSpace: "pre-line",
          maxHeight: props.maxHeight,
          overflowY: "scroll",
        }}
        editor={editor}
        className="bg-transparent"
      />
    </div>
  );
};

export default Tiptap;

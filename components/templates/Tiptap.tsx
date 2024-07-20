import _ from "lodash";
import { cn } from "@/lib/utils";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Mention from "@tiptap/extension-mention";
import { Toolbar } from "./Toolbar";
import getSuggestion from "./mention/suggestion";
import { getFields } from "@/lib/fields";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TiptapProps {
  content: string | undefined | null;
  onChange: any;
}

const Tiptap = (props: TiptapProps) => {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isSuccess, isPending } = useQuery({
    queryKey: ["fields"],
    queryFn: async () => {
      return await getFields(cookies.kreative_id_key);
    },
  });
  
  const suggestion = getSuggestion();

  const editor = useEditor({
    editorProps: {
      attributes: {
        class:
          "prose max-w-none w-full h-full min-h-64 px-4 py-2 text-sm bg-white border border-gray-300 rounded-md focus:ring-0 focus:outline-none",
      },
    },
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Mention.configure({
        HTMLAttributes: {
          // can find styles for this in globals.css
          class: "mention",
        },
        suggestion,
      }),
    ],
    content: props.content,
    onUpdate: ({ editor }) => {
      props.onChange(editor.getHTML());
    },
    autofocus: true,
  });

  if (!editor || isPending) {
    return null;
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="col-span-2">
        <Toolbar editor={editor} />
        <EditorContent
          style={{ whiteSpace: "pre-line" }}
          editor={editor}
          className="height-[95%]"
        />
      </div>
      <div className="col-span-1 mr-10">
        {isSuccess && data && (
          <div className="pt-4">
            <div className="text-lg font-bold text-brand-forrest pb-2">
              Fields you can add to your notes template
            </div>
            <div className="space-y-1">
              <TooltipProvider>
                {_.sortBy(data.fields, [
                  function (o) {
                    return o.title;
                  },
                ]).map((field: any) => (
                  <div key={field.id}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className={cn(
                            "text-sm m-1 hover:cursor-pointer",
                            props.content?.includes(`@${field.title}`)
                              ? "dim-mention"
                              : "mention"
                          )}
                        >
                          @{field.title}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="w-[400px] bg-white text-left drop-shadow-lg rounded-md p-4">
                        {field.description}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                ))}
              </TooltipProvider>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tiptap;

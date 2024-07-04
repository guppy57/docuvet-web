import _ from "lodash";
import { useEffect } from "react";
import {
  PencilSimpleLine,
  TrashSimple,
  Note,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { deleteTemplate, getTemplates } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "@/components/ui/use-toast";
import CreateEditTemplateButton from "./CreateEditTemplateButton";
import TemplateRenderer from "./TemplateRenderer";

interface TemplateProps {
  id: number;
  isDefault: boolean;
  title: string;
  additionalDescription: string;
  templateContent: string;
  emojiIcon: string;
  promoteToClinic: boolean;
}

export default function Template(props: TemplateProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();

  console.log(props.templateContent);

  useEffect(() => {
    console.log("Template component mounted");
  }, [props]);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await deleteTemplate(cookies.kreative_id_key, props.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] }).then(() => {
        toast({
          title: `"${props.title}" deleted successfully!`,
          description: `This template has been deleted successfully.`,
        });
      });
    },
  });

  return (
    <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 px-10">
      <div className="flex items-center justify-end space-x-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Note
                weight="bold"
                className="w-4 h-4 text-neutrals-8 mr-1 hover:cursor-pointer"
              />
            </TooltipTrigger>
            <TooltipContent className="w-[200px] p-4">
              <p className="text-sm font-bold pb-1">Description</p>
              <p className="text-[13px] text-neutrals-10">
                {props.additionalDescription || "No description provided."}
              </p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <CreateEditTemplateButton
                invalidate={() => getTemplates(cookies.kreative_id_key)}
                template={{
                  id: props.id,
                  title: props.title,
                  additional_description: props.additionalDescription,
                  template: props.templateContent,
                }}
              >
                <PencilSimpleLine weight="bold" className="w-4 h-4" />
              </CreateEditTemplateButton>
            </TooltipTrigger>
            <TooltipContent className="w-[110px] p-2 flex items-center justify-center">
              <p className="text-[12px] text-neutrals-10 font-medium">
                Edit Template
              </p>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={"ghost"}
                size={"icon"}
                className="text-neutrals-8"
                onClick={() => deleteMutation.mutate()}
                animated
              >
                <TrashSimple weight="bold" className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="w-[180px] p-2 flex items-center justify-center">
              <p className="text-[12px] text-red-600 font-medium">
                Delete Template (irreversible)
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <h2 className="text-2xl text-center font-bold tracking-tight mb-8">
        {props.title}
      </h2>
      <TemplateRenderer renderingMode="inManager" templateContent={props.templateContent} />
    </div>
  );
}

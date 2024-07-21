import _ from "lodash";
import { useEffect, useState } from "react";
import {
  PencilSimpleLine,
  TrashSimple,
  Note,
  Eye,
  EyeClosed,
} from "@phosphor-icons/react/dist/ssr";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getTemplates } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import CreateEditTemplateButton from "./CreateEditTemplateButton";
import TemplateRenderer from "./TemplateRenderer";
import { getFields } from "@/lib/fields";
import ApptPageSkeleton from "../docustreams/ApptPageSkeleton";
import DeleteTemplateButton from "./DeleteTemplateButton";
interface TemplateProps {
  id: number;
  isDefault: boolean;
  title: string;
  additionalDescription: string;
  templateContent: string;
  emojiIcon: string;
  promoteToClinic: boolean;
  templatesLength: number;
}

export default function Template(props: TemplateProps) {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);

  useEffect(() => {
    console.log("Template component mounted");
  }, [props]);

  const { data, isSuccess, isPending } = useQuery({
    queryKey: ["fields"],
    queryFn: async () => {
      return await getFields(cookies.kreative_id_key);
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
              <Button
                variant="ghost"
                size="icon"
                onClick={(e: any) => setIsPreviewing(!isPreviewing)}
              >
                {isPreviewing ? (
                  <Eye
                    weight="bold"
                    className="w-4 h-4 text-neutrals-8 hover:cursor-pointer"
                  />
                ) : (
                  <EyeClosed
                    weight="bold"
                    className="w-4 h-4 text-neutrals-8 hover:cursor-pointer"
                  />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent className="w-[110px] p-2 flex items-center justify-center"> 
              <p className="text-[12px] text-neutrals-10 font-medium">
                {isPreviewing ? "Hide Preview" : "Show Preview"}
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
              <DeleteTemplateButton
                docustreamId={props.id}
                templateName={props.title}
                templatesLength={props.templatesLength}
              >
                <Button
                  variant={"ghost"}
                  size={"icon"}
                  className="text-neutrals-8"
                  animated
                >
                  <TrashSimple weight="bold" className="w-4 h-4" />
                </Button>
              </DeleteTemplateButton>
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
      {isPreviewing && isPending && <ApptPageSkeleton />}
      {isPreviewing && isSuccess && (
        <TemplateRenderer
          renderingMode="inDocustream"
          templateContent={props.templateContent}
          docustreamFields={data.fields.map((field: any) => {
            return {
              title: field.title,
              value: field.preview_example,
            };
          })}
        />
      )}
      {!isPreviewing && (
        <TemplateRenderer
          renderingMode="inManager"
          templateContent={props.templateContent}
        />
      )}
    </div>
  );
}

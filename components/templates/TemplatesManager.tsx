import _ from "lodash";
import { Notepad, Plus } from "@phosphor-icons/react/dist/ssr";
import { getTemplates } from "@/lib/templates";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import ListSkeleton from "./ListSkeleton";
import TemplateSkeleton from "./TemplateSkeleton";
import CreateEditTemplateButton from "./CreateEditTemplateButton";
import Template from "./Template";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs3";
import { motion } from "framer-motion";
import { useMemo } from "react";

export default function TemplatesManager() {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isPending, isSuccess } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      return await getTemplates(cookies.kreative_id_key);
    },
  });

  const sortedTemplates = useMemo(() => {
    if (isSuccess && data) {
      const templates = data.templates;
      return _.sortBy(templates, ["title"]);
    }

    return [];
  }, [data, isSuccess]);

  return (
    <Tabs defaultValue={"0"} className="block w-full">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <div className="flex items-center justify-between pb-2 border-b border-neutrals-5 text-[14px] mb-4">
            <span className="font-regular text-neutrals-10">
              Your templates
            </span>
            <CreateEditTemplateButton
              invalidate={() => {}}
              template={{
                id: null,
                title: null,
                additional_description: null,
                template: null,
              }}
            >
              <Plus className="w-4 h-4 text-neutrals-8" />
            </CreateEditTemplateButton>
          </div>
          {isPending && <ListSkeleton />}
          {isSuccess && data && (
            <TabsList
              dir="vertical"
              className="space-y-2 flex flex-col items-start"
            >
              {sortedTemplates.map((template: any, index: number) => (
                <TabsTrigger key={template.id} value={index.toString()}>
                  <motion.div
                    whileHover={{
                      scale: 1.03,
                      transition: { duration: 0.1 },
                    }}
                    className="flex text-left items-start"
                  >
                    <Notepad className="w-6 h-6 mr-2" weight="bold" />
                    {template.title}
                  </motion.div>
                </TabsTrigger>
              ))}
            </TabsList>
          )}
        </div>
        <div className="col-span-2 pl-4 -mt-4">
          {isPending && <TemplateSkeleton />}
          {isSuccess &&
            data &&
            sortedTemplates.map((template: any, index: number) => {
              return (
                <TabsContent key={template.id} value={index.toString()}>
                  <Template
                    id={template.id}
                    isDefault={template.is_default}
                    title={template.title}
                    additionalDescription={template.additional_description}
                    templateContent={template.template}
                    emojiIcon={template.emoji_icon}
                    promoteToClinic={template.promote_to_clinic}
                    templatesLength={sortedTemplates.length}
                  />
                </TabsContent>
              );
            })}
        </div>
      </div>
    </Tabs>
  );
}

import _ from "lodash";
import { useMemo } from "react";
import { Plus, Notepad } from "@phosphor-icons/react/dist/ssr";
import { getAppointmentTypes } from "@/lib/appointment_types";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { TypesListSkeleton, SingleApptSkeleton } from "./ApptTypesSkeleton";
import NewApptTypeButton from "./NewApptTypeButton";
import SingleType from "./SingleType";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs3";
import { motion } from "framer-motion";
import { getSections } from "@/lib/sections";

interface AppointmentTypesManagerProps {
  isAdmin: boolean;
}

export default function AppointmentTypesManager(
  props: AppointmentTypesManagerProps,
) {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["appointment_types"],
    queryFn: async () => {
      return await getAppointmentTypes(cookies.kreative_id_key);
    },
  });

  const sectionsQuery = useQuery({
    queryKey: ["sections"],
    queryFn: async () => {
      const data = await getSections(cookies.kreative_id_key);
      return data;
    },
  });

  const sortedTypes = useMemo(() => {
    if (isSuccess) {
      return _.sortBy(data.appointment_types, "id");
    }

    return [];
  }, [data, isSuccess]);

  return (
    <Tabs defaultValue={"0"} className="block w-full">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <div className="flex items-center justify-between pb-2 border-b border-neutrals-5 text-[14px] mb-4">
            <span className="font-regular text-neutrals-10">
              Appointment Types
            </span>
            {props.isAdmin && sectionsQuery.data && (
              <NewApptTypeButton
                invalidate={() => {}}
                isSubscribed={true}
                allSections={sectionsQuery.data.sections}
              />
            )}
          </div>
          {isLoading && <TypesListSkeleton />}
          {isSuccess && data && sectionsQuery.data && (
            <TabsList
              dir="vertical"
              className="space-y-2 flex flex-col items-start"
            >
              {sortedTypes.map((type: any, index: number) => (
                <TabsTrigger key={type.id} value={index.toString()}>
                  <motion.div
                    whileHover={{
                      scale: 1.03,
                      transition: { duration: 0.1 },
                    }}
                    className="flex text-left items-start"
                  >
                    <Notepad className="w-6 h-6 mr-2" weight="bold" />
                    {type.title}
                  </motion.div>
                </TabsTrigger>
              ))}
            </TabsList>
          )}
        </div>
        <div className="col-span-2 pl-4 -mt-4">
          {isLoading && <SingleApptSkeleton />}
          {isSuccess &&
            sectionsQuery.isSuccess &&
            sortedTypes.map((type: any, index: number) => {
              return (
                <TabsContent key={type.id} value={index.toString()}>
                  <SingleType
                    numberOfTypes={data.appointment_types.length}
                    allSections={sectionsQuery.data.sections}
                    isAdmin={props.isAdmin}
                    typeId={type.id}
                    title={type.title}
                    additional_description={type.additional_description}
                    clinic_id={type.clinic_id}
                    created_at={type.created_at}
                    queryFn={getAppointmentTypes(cookies.kreative_id_key)}
                    sections={type.appointment_type_sections.map(
                      (section: any) => {
                        return {
                          id: section.section_id,
                          title: section.section.title,
                          order: section.section.order,
                          fields: section.section.fields.map((field: any) => {
                            return {
                              field_id: field.id,
                              title: field.title,
                              species: field.species_names,
                            };
                          }),
                        };
                      },
                    )}
                  />
                </TabsContent>
              );
            })}
        </div>
      </div>
    </Tabs>
  );
}

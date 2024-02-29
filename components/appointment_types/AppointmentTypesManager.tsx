import { Button } from "@/components/ui/button";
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

interface AppointmentTypesManagerProps {
  isAdmin: boolean;
}

export default function AppointmentTypesManager(
  props: AppointmentTypesManagerProps
) {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["appointment_types"],
    queryFn: async () => {
      return await getAppointmentTypes(cookies.kreative_id_key);
    },
  });

  return (
    <Tabs defaultValue={"0"} className="block w-full">
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <div className="flex items-center justify-between pb-2 border-b border-neutrals-5 text-[14px] mb-4">
            <span className="font-regular text-neutrals-10">
              Appointment Types
            </span>
            {props.isAdmin && (
              <NewApptTypeButton invalidate={() => {}} isSubscribed={true} />
            )}
          </div>
          {isLoading && <TypesListSkeleton />}
          {isSuccess && data && (
            <TabsList
              dir="vertical"
              className="space-y-2 flex flex-col items-start"
            >
              {data.appointment_types.map((type: any, index: number) => (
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
            data.appointment_types.map((type: any, index: number) => {
              return (
                <TabsContent key={type.id} value={index.toString()}>
                  <SingleType
                    isAdmin={props.isAdmin}
                    typeId={type.id}
                    title={type.title}
                    additional_description={type.additional_description}
                    clinic_id={type.clinic_id}
                    fields={type.appointment_type_fields.map((field: any) => {
                      return {
                        id: field.id,
                        title: field.field_info.title,
                        description: field.field_info.additional_description,
                        category: field.field_info.category,
                      };
                    })}
                  />
                </TabsContent>
              );
            })}
        </div>
      </div>
    </Tabs>
  );
}

import _ from "lodash";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { ClipboardText } from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { getAppointmentRecordForPatient } from "@/lib/appointments";
import { useCookies } from "react-cookie";
import { SingleApptSkeleton } from "@/components/appointment_types/ApptTypesSkeleton";

interface RecordProps {
  appointment_id: number;
  patient_id: number;
  appointment_type: string;
}

export default function Record(props: RecordProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["appointment_record", props.appointment_id, props.patient_id],
    queryFn: async () => {
      const appointment_record = await getAppointmentRecordForPatient({
        appointment_id: props.appointment_id,
        patient_id: props.patient_id,
        key: cookies.kreative_id_key,
      });

      return appointment_record;
    },
  });

  function getCategorizedFields(): any {
    // transform data.records into easier objects to categorize
    const sections: any[] = [];

    data.records.forEach((field: any) => {
      sections.push({
        field_id: field.field.id,
        title: field.field.title,
        value: field.value,
        category: field.field.category,
      });
    });

    console.log(sections);

    // use lodash to group and sort
    const groupedFields = _.groupBy(sections, "category");
    const sortedKeys = _.sortBy(Object.keys(groupedFields), (item) =>
      item.toLowerCase()
    );

    console.log(groupedFields);

    return { sortedKeys, groupedFields };
  }

  function getGroupedRecords() {
    const groupedRecords = _.groupBy(data.records, "field.section_id");
    return groupedRecords;
  }

  function getSortedSections(): any[] {
    const sortedSections = _.sortBy(data.sections, (item) =>
      item.title.toLowerCase()
    );
    return sortedSections;
  }

  function handleCopy() {
    const text = document.getElementById("medical_record")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("record_copied_to_clipboard", {
      appointmentId: props.appointment_id,
      patientId: props.patient_id,
      appointmentType: props.appointment_type,
    });

    toast({
      title: "Copied to clipboard",
      description: "The medical record has been copied to your clipboard.",
    });
  }

  return (
    <div>
      {isSuccess && (
        <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 px-10">
          <div className="flex items-center justify-end space-x-1">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={"ghost"}
                    size={"icon"}
                    className="text-neutrals-8"
                    onClick={handleCopy}
                  >
                    <ClipboardText
                      weight="bold"
                      className="w-4 h-4 text-neutrals-8"
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                  <p className="text-[12px] text-neutrals-10">
                    Copy to clipboard
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            {props.appointment_type}
          </h2>
          <div className="space-y-6" id="medical_record">
            {getSortedSections().map((section: any) => {
              return (
                <div key={section.id}>
                  <h3 className="text-brand-forrest font-bold text-lg tracking-tight mb-2">
                    {section.title}
                  </h3>
                  <div className="space-y-2">
                    {getGroupedRecords()[section.id].map((field: any) => {
                      return (
                        <div key={field.title}>
                          {getGroupedRecords()[section.id].length > 1 ? (
                            <p className="text-neutrals-13 font-medium">
                              {field.field.title}
                            </p>
                          ) : null}
                          <p className="text-neutrals-10 font-regular whitespace-pre-line">
                            {field.value === "NA" ? (
                              <span className="italic font-neutrals-7">
                                Not mentioned
                              </span>
                            ) : (
                              <span>{field.value}</span>
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {isLoading && <SingleApptSkeleton />}
    </div>
  );
}

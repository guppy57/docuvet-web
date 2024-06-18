import _ from "lodash";
import { useState, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { updateDocuStream } from "@/lib/docustreams";
import { uploadAudioForDocustream } from "@/lib/audio";
import PatientAvatar from "@/components/patients/PatientAvatar";
import { getAppointmentTypes } from "@/lib/appointment_types";
import { getPatients } from "@/lib/patients";
import NewPatientDialog from "../patients/NewPatientDialog";
import { Check, Plus, CaretUpDown, X } from "@phosphor-icons/react/dist/ssr";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { Spinner } from "@/components/ui/spinner";
import getTotalAudioDuration from "@/lib/getTotalAudioDuration";

interface SubmitDocustreamProps {
  docustream: any;
  files: File[];
  fallbackDuration?: number;
  onSuccess: (newDocustream: any) => void;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  appt_type_id: z.string(),
  patient_id: z.number().optional().nullable(),
});

export default function SubmitDocustream({
  docustream,
  files,
  fallbackDuration,
  onSuccess,
}: SubmitDocustreamProps) {
  const queryClient = useQueryClient();
  const [popOpen, setPopOpen] = useState(false);
  const [_patient, setPatient] = useState<number>();
  const [cookies] = useCookies(["kreative_id_key"]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: docustream?.title,
    },
  });

  const apptTypesQuery = useQuery({
    queryKey: ["appointment_types"],
    queryFn: async () => {
      return await getAppointmentTypes(cookies.kreative_id_key);
    },
  });

  const patientsQuery = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      return await getPatients({ key: cookies.kreative_id_key });
    },
  });

  const cleanedPatients = useMemo(() => {
    return _.sortBy(patientsQuery.data?.patients, "name").map(
      (patient: any) => ({
        value: patient.id,
        name: patient.name,
        icon: patient.icon_int,
        speciesName: patient.species.name,
      })
    );
  }, [patientsQuery.data]);

  function handleNewPatient(patientId: number) {
    form.setValue("patient_id", patientId);
    setPatient(patientId);
    setPopOpen(false);
  }

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (data: any) => {
      const apptTypeId = parseInt(data.appt_type_id);
      let totalDuration = await getTotalAudioDuration(files);

      if ((!totalDuration || totalDuration === Infinity) && fallbackDuration) {
        totalDuration = fallbackDuration;
      }

      const response = await updateDocuStream({
        key: cookies.kreative_id_key,
        id: docustream.id,
        data: {
          title: data.title,
          appointment_type_id: apptTypeId,
          patient_id: data.patient_id,
          is_updating_patient: true,
          length: totalDuration,
        },
      });

      await uploadAudioForDocustream({
        key: cookies.kreative_id_key,
        docustreamId: docustream.id,
        files,
      });

      return response.docustream;
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["docustreams"] });
      onSuccess(data);
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  if (apptTypesQuery.isPending) {
    return (
      <div className="space-y-4 pt-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-[13.5rem]" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (apptTypesQuery.isSuccess && apptTypesQuery.data) {
    return (
      <div>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="appt_type_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-brand-forrest">
                    What type of notes would you like?
                  </FormLabel>
                  <Select onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an note type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {apptTypesQuery.data?.appointment_types.map(
                        (apptType: any) => (
                          <SelectItem
                            value={apptType.id.toString()}
                            key={apptType.id}
                            className="flex items-center space-x-2"
                          >
                            {apptType.title}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-brand-forrest">
                      Feel free to edit the Title
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div>
                <FormLabel className="text-brand-forrest">
                  Add a patient (optional)
                </FormLabel>
                <div className="flex items-center gap-2 pt-2">
                  <FormField
                    control={form.control}
                    name="patient_id"
                    render={({ field }) => (
                      <FormItem className="flex-grow">
                        <Popover open={popOpen} onOpenChange={setPopOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  <span className="flex items-center space-x-2">
                                    <PatientAvatar
                                      speciesName={
                                        cleanedPatients.find(
                                          (patient: any) =>
                                            patient.value === field.value
                                        )?.speciesName
                                      }
                                      iconInt={
                                        cleanedPatients.find(
                                          (patient: any) =>
                                            patient.value === field.value
                                        )?.icon
                                      }
                                      className="w-6 h-6"
                                    />
                                    <span className="font-medium">
                                      {
                                        cleanedPatients.find(
                                          (patient: any) =>
                                            patient.value === field.value
                                        )?.name
                                      }
                                    </span>
                                  </span>
                                ) : (
                                  "Attach a patient..."
                                )}
                                <CaretUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            align="start"
                            className="w-[400px] p-0"
                          >
                            <Command className="h-[250px]">
                              <div className="flex items-center justify-between border-b border-b-neutrals-5 m-0">
                                <CommandInput placeholder="Search patients..." />
                                <NewPatientDialog
                                  allowNewCustomer={true}
                                  parentCallback={handleNewPatient}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center space-x-1 m-1"
                                    type="button"
                                  >
                                    <Plus className="h-4 w-4 shrink-0" />
                                    <span className="text-xs">Add new</span>
                                  </Button>
                                </NewPatientDialog>
                              </div>
                              <ScrollArea>
                                <CommandEmpty>No patient found.</CommandEmpty>
                                <CommandGroup>
                                  {cleanedPatients.map((patient: any) => {
                                    return (
                                      <CommandItem
                                        value={patient.value}
                                        key={patient.value}
                                        className="mb-1.5"
                                        onSelect={() => {
                                          form.setValue(
                                            "patient_id",
                                            patient.value
                                          );
                                          setPatient(patient.value);
                                          setPopOpen(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            "mr-2 h-4 w-4",
                                            patient.value === field.value
                                              ? "opacity-100"
                                              : "opacity-0"
                                          )}
                                        />
                                        <span className="flex items-center space-x-2">
                                          <PatientAvatar
                                            speciesName={patient.speciesName}
                                            iconInt={patient.icon}
                                            className="w-5 h-5"
                                          />
                                          <span className="font-medium">
                                            {patient.name}
                                          </span>
                                          <span className="font-medium hidden">
                                            {patient.value}
                                          </span>
                                        </span>
                                      </CommandItem>
                                    );
                                  })}
                                </CommandGroup>
                              </ScrollArea>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {form.getValues("patient_id") && _patient && (
                    <div className="flex items-center justify-center">
                      <Button
                        variant={"ghost"}
                        size={"icon"}
                        onClick={() => {
                          form.setValue("patient_id", null);
                          setPatient(undefined);
                        }}
                        type="button"
                      >
                        <X size={16} weight="bold" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </form>
        </Form>
        <Button
          fullWidth
          animatedSize="grow"
          className="w-full mt-5"
          type="submit"
          disabled={isPending}
          onClick={form.handleSubmit(onSubmit)}
        >
          {isPending ? (
            <div className="flex items-center justify-center">
              <Spinner size="small" className="text-white" />
              <span className="ml-2">Uploading and submitting...</span>
            </div>
          ) : (
            `Submit Docustream with ${files.length} files`
          )}
        </Button>
      </div>
    );
  }
}

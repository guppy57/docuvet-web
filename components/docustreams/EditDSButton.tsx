import _ from "lodash";
import { useState, useEffect, useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog2";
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
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import {
  updateDocuStream,
  getDocuStreamsForClinic,
  getArchivedDocuStreams,
} from "@/lib/docustreams";
import IDocuStream from "@/types/IDocuStream";
import { motion } from "framer-motion";
import { Check, Plus, CaretUpDown, X } from "@phosphor-icons/react/dist/ssr";
import PatientAvatar from "@/components/patients/PatientAvatar";
import { getPatients } from "@/lib/patients";
import NewPatientDialog from "../patients/NewPatientDialog";

interface EditDSButtonProps {
  children: React.ReactNode;
  docustreamId: number;
  queryKey: string[];
  parentCallback?: (docustream: IDocuStream) => void;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  patient_id: z.number().optional().nullable(),
});

export default function EditDSButton(props: EditDSButtonProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [docustream, setDocustream] = useState<IDocuStream | null>(null);
  const [popOpen, setPopOpen] = useState(false);
  const [_patient, setPatient] = useState<number>();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: docustream?.title,
    },
  });

  const getDocuStreamFromCache = useCallback(async () => {
    const data: any = await queryClient.ensureQueryData({
      queryKey: props.queryKey,
      queryFn: async () => {
        if (_.isEqual(props.queryKey, ["docustreams", "archived"])) {
          return await getArchivedDocuStreams({
            key: cookies.kreative_id_key,
          });
        } else if (_.isEqual(props.queryKey, ["docustreams"])) {
          return await getDocuStreamsForClinic({
            key: cookies.kreative_id_key,
          });
        }
      },
    });

    console.log(data);

    if (Array.isArray(data.docustreams)) {
      return data.docustreams.find(
        (docustream: IDocuStream) => docustream.id === props.docustreamId
      );
    } else {
      return data;
    }

  }, [props, queryClient, cookies]);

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

  useEffect(() => {
    getDocuStreamFromCache().then((_docustream: IDocuStream) => {
      if (docustream !== _docustream) {
        setDocustream(_docustream);
        setPatient(_docustream?.patient_id);
        form.reset({
          title: _docustream?.title,
          patient_id: _docustream?.patient_id,
        });
      }
    });
  }, [getDocuStreamFromCache, form, props.docustreamId, docustream]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await updateDocuStream({
        key: cookies.kreative_id_key,
        id: props.docustreamId,
        data: {
          title: data.title,
          patient_id: data.patient_id,
          is_updating_patient: true,
        },
      });
    },
    onSuccess: async (data) => {
      setLoading(true);
      await queryClient.invalidateQueries({ queryKey: ["docustreams"] });

      if (props.parentCallback) {
        props.parentCallback(data.docustream);
      }

      toast({
        title: "DocuStream has been successfully updated! 🎉",
        description: "Everyone at your clinic will see the changes.",
      });
      setOpen(false);
      setLoading(false);
      setTimeout(() => {
        form.reset();
      }, 300);
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent
        className=""
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit this DocuStream</DialogTitle>
          <p className="text-neutrals-8 text-sm">
            Note, this will update the DocuStream for all users across your
            clinic.
          </p>
          <DialogClose />
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-brand-forrest">Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div>
              <FormLabel className="text-brand-forrest">
                Attached patient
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
                        <PopoverContent align="start" className="w-[400px] p-0">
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
          </form>
        </Form>
        <DialogFooter>
          <Button
            type="submit"
            className="w-full"
            onClick={form.handleSubmit(onSubmit)}
            fullWidth
          >
            {form.formState.isSubmitting || loading ? (
              <div className="flex justify-center items-center space-x-3">
                <motion.span
                  className="flex items-center w-5 h-5 border-2 border-white border-t-brand-forrest rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  role="status"
                />
                <span>Updating...</span>
              </div>
            ) : (
              "Update DocuStream"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

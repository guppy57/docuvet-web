import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogOverlay,
  DialogPortal,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { editPatient } from "@/lib/patients";
import { getSpecies } from "@/lib/species";
import { getCustomers } from "@/lib/customers";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CaretUpDown, Check, Plus, X } from "@phosphor-icons/react/dist/ssr";
import NewCustomerDialog from "../customers/NewCustomerDialog";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import PatientAvatar from "@/components/patients/PatientAvatar";
import IPatient from "@/types/IPatient";

interface EditPatientDialogProps {
  children: React.ReactNode;
  triggerStyles?: string;
  parentCallback?: (patient: IPatient) => void;
  customerId?: number;
  patientId: number;
  bg?: string;
  useCustomerIdQuery?: boolean;
}

const FormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  customer_id: z
    .number()
    .int()
    .positive("Please select a customer for this patient")
    .nullable()
    .optional(),
  species_id: z
    .string()
    .min(1, { message: "Please select a species for this patient" }),
});

export default function EditPatientDialog(props: EditPatientDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [popOpen, setPopOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [_customer, setCustomer] = useState<number>();
  const { toast } = useToast();
  const [patient, setPatient] = useState<IPatient | null>(null);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: patient?.name,
      species_id: patient?.species.id.toString(),
      customer_id: props.customerId || undefined,
    },
  });

  const getPatientFromCache = useCallback(async () => {
    let data: any;

    if (props.useCustomerIdQuery) {
      data = await queryClient.getQueryData(["patients", props.customerId]);
    } else {
      data = await queryClient.getQueryData(["patients"]);
    }

    // return the object that has the same patient_id in the data array
    return data.patients.find(
      (patient: IPatient) => patient.id === props.patientId
    );
  }, [props, queryClient]);

  useEffect(() => {
    getPatientFromCache().then((data: IPatient) => {
      setPatient(data);
      setCustomer(props.customerId);
      form.reset({
        name: data?.name,
        species_id: data?.species.id.toString(),
        customer_id: props.customerId,
      });
    });
  }, [getPatientFromCache, form, props.customerId, props.patientId]);

  const customersQuery = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      return await getCustomers({ key: cookies.kreative_id_key });
    },
  });

  const speciesQuery = useQuery({
    queryKey: ["species"],
    queryFn: async () => {
      return await getSpecies({ key: cookies.kreative_id_key });
    },
  });

  const cleanedCustomers = useMemo(() => {
    return customersQuery.data?.customers.map((customer: any) => ({
      value: customer.id,
      name: customer.name,
      email: customer.email,
      icon: customer.avatar_bg_int,
    }));
  }, [customersQuery.data]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await editPatient({
        id: props.patientId,
        name: data.name,
        speciesId: parseInt(data.species_id),
        // @ts-ignore
        customerId: data.customer_id,
        key: cookies.kreative_id_key,
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] }).then(() => {
        if (props.parentCallback) {
          props.parentCallback(data.patient);
        }

        toast({
          title: `${patient?.name} has been updated! 🎉`,
          description: "Everyone at your clinic will see the changes.",
        });
        setOpen(false);
        setTimeout(() => {
          form.reset();
        }, 300);
      });
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  function handleNewCustomer(customerId: number) {
    form.setValue("customer_id", customerId);
    setCustomer(customerId);
    setPopOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        setOpen(!open);
        form.reset();
      }}
    >
      <DialogTrigger className={props.triggerStyles}>
        {props.children}
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay className={props.bg} />
        <DialogContent
          className=""
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>Edit this patient</DialogTitle>
            <p className="text-neutrals-8 text-sm">
              Note, this will update the patient for all users across your
              clinic.
            </p>
            <DialogClose />
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-brand-forrest">
                        Patient name
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="E.g. Sparky" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="species_id"
                  render={({ field }) => (
                    <FormItem>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormLabel className="text-brand-forrest">
                          Species
                        </FormLabel>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select species..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {speciesQuery.data?.species.map((species: any) => {
                            return (
                              <SelectItem
                                key={species.id}
                                value={species.id.toString()}
                              >
                                <div className="flex items-center space-x-2">
                                  <PatientAvatar
                                    speciesName={species.name}
                                    className="w-6 h-6 mr-2"
                                  />
                                  {species.name}
                                </div>
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div>
                <FormLabel className="text-brand-forrest pb-1">
                  Attach a Customer (optional)
                </FormLabel>
                <div className="flex items-center gap-2 pt-3">
                  <FormField
                    control={form.control}
                    name="customer_id"
                    render={({ field }) => (
                      <FormItem className="flex flex-col flex-grow">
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
                                    <CustomerAvatar
                                      iconInt={
                                        cleanedCustomers.find(
                                          (customer: any) =>
                                            customer.value === field.value
                                        )?.icon
                                      }
                                      className="w-6 h-6"
                                    />
                                    <span className="font-medium">
                                      {
                                        cleanedCustomers.find(
                                          (customer: any) =>
                                            customer.value === field.value
                                        )?.name
                                      }
                                    </span>
                                    <span className="text-neutrals-7 text-[13px]">
                                      {
                                        cleanedCustomers.find(
                                          (customer: any) =>
                                            customer.value === field.value
                                        )?.email
                                      }
                                    </span>
                                  </span>
                                ) : (
                                  "Select customer..."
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
                                <CommandInput placeholder="Search customers..." />
                                <NewCustomerDialog
                                  parentCallback={handleNewCustomer}
                                >
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex items-center space-x-1 m-1"
                                  >
                                    <Plus className="h-4 w-4 shrink-0" />
                                    <span className="text-xs">Add new</span>
                                  </Button>
                                </NewCustomerDialog>
                              </div>
                              <CommandEmpty>No customer found.</CommandEmpty>
                              <CommandGroup>
                                {cleanedCustomers.map((customer: any) => {
                                  return (
                                    <CommandItem
                                      value={customer.value}
                                      key={customer.value}
                                      className="mb-1.5"
                                      onSelect={() => {
                                        form.setValue(
                                          "customer_id",
                                          customer.value
                                        );
                                        setCustomer(customer.value);
                                        setPopOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          customer.value === field.value
                                            ? "opacity-100"
                                            : "opacity-0"
                                        )}
                                      />
                                      <span className="flex items-center space-x-2">
                                        <CustomerAvatar
                                          iconInt={customer.icon}
                                          className="w-5 h-5"
                                        />
                                        <span className="font-medium">
                                          {customer.name}
                                        </span>
                                        <span className="text-neutrals-7 text-[13px]">
                                          {customer.email}
                                        </span>
                                      </span>
                                    </CommandItem>
                                  );
                                })}
                              </CommandGroup>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {form.getValues("customer_id") && _customer && (
                    <div className="flex items-center justify-center">
                      <Button
                        variant={"ghost"}
                        size={"icon"}
                        onClick={() => {
                          form.setValue("customer_id", null);
                          setCustomer(undefined);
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
              {form.formState.isSubmitting ? (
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
                  <span>Editing...</span>
                </div>
              ) : (
                "Edit patient"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

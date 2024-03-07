import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogOverlay,
  DialogPortal
} from "@/components/ui/dialog2";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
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
import { createPatient } from "@/lib/patients";
import { getSpecies } from "@/lib/species";
import { getCustomers } from "@/lib/customers";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CaretUpDown, Check, Plus } from "@phosphor-icons/react/dist/ssr";
import NewCustomerDialog from "../customers/NewCustomerDialog";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import PatientAvatar from "@/components/patients/PatientAvatar";

interface NewPatientDialogProps {
  children: React.ReactNode;
  parentCallback?: (customerId: number) => void;
  customerId?: number;
  allowNewCustomer?: boolean;
  bg?: string;
}

const FormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  customer_id: z
    .number()
    .int()
    .positive("Please select a customer for this patient"),
  species_id: z
    .string()
    .min(1, { message: "Please select a species for this patient" }),
});

export default function NewPatientDialog(props: NewPatientDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [popOpen, setPopOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [_customer, setCustomer] = useState<number>();
  const { toast } = useToast();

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
      name: `${customer.first_name} ${customer.last_name}`,
      email: customer.email,
      icon: customer.avatar_bg_int,
    }));
  }, [customersQuery.data]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await createPatient({
        name: data.name,
        species_id: parseInt(data.species_id),
        customer_id: data.customer_id,
        key: cookies.kreative_id_key,
      });
    },
    onSuccess: (data: any) => {
      console.log(data);
      queryClient.invalidateQueries({ queryKey: ["patients"] }).then(() => {
        if (props.parentCallback) {
          props.parentCallback(data.patient.id);
        }

        toast({
          title: "New Patient created! 🎉",
          description: "You can now select them for appointments.",
        });
        setOpen(false);
        setTimeout(() => {
          form.reset();
        }, 300);
      });
    },
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
      species_id: "",
      customer_id: props.customerId || undefined,
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    console.log("Submitting...");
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
        setCustomer(undefined);
        form.reset();
      }}
    >
      <DialogTrigger>{props.children}</DialogTrigger>
      <DialogPortal>
        <DialogOverlay className={props.bg} />
        <DialogContent
          className=""
          onInteractOutside={(e) => {
            e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>{`Create a new patient`}</DialogTitle>
            <DialogClose />
          </DialogHeader>
          {props.customerId !== undefined && (
            <p className="text-neutrals-8 text-sm">
              Since you&apos;re creating a new patient while creating a new
              appointment, you cannot change the customer you previously
              selected.
            </p>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="mt-3">
                <FormField
                  control={form.control}
                  name="customer_id"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <Popover open={popOpen} onOpenChange={setPopOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              disabled={
                                props.customerId !== undefined ? true : false
                              }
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
                        <PopoverContent align="start" className="w-[400px] p-0">
                          <Command className="h-[250px]">
                            <div className="flex items-center justify-between border-b border-b-neutrals-5 m-0">
                              <CommandInput placeholder="Search customers..." />
                              {props.allowNewCustomer && (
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
                              )}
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormControl>
                          <Input placeholder="Patient name" {...field} />
                        </FormControl>
                      </div>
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
            </form>
          </Form>
          <DialogFooter>
            <Button
              type="submit"
              className="w-full"
              onClick={form.handleSubmit(onSubmit)}
              animated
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
                  <span>Creating...</span>
                </div>
              ) : (
                "Create new patient"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}

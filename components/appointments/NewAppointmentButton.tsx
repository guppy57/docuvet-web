import { useState, useMemo } from "react";
import { cn, isStartAfterEndTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Plus,
  CalendarBlank,
  ArrowRight,
  CaretUpDown,
  Check,
} from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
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
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select2";
import { motion } from "framer-motion";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { userRolesStore } from "@/stores/userRoles";
import { TimePicker } from "@/components/ui/time-picker/time-picker";
import { getCustomers } from "@/lib/customers";
import { getPatients } from "@/lib/patients";
import { getAppointmentTypes } from "@/lib/appointment_types";
import { createAppointment } from "@/lib/appointments";
import NewCustomerDialog from "@/components/customers/NewCustomerDialog";
import NewPatientDialog from "@/components/patients/NewPatientDialog";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import PatientAvatar from "@/components/patients/PatientAvatar";
import IAccount from "@/types/IAccount";
import { ScrollArea } from "@/components/ui/scroll-area";

const FormSchema = z.object({
  start_date: z.date({
    required_error: "A start date is required.",
  }),
  customer: z.number({
    required_error: "Please select a customer.",
  }),
});

export default function NewAppointmentButton() {
  const queryClient = useQueryClient();
  const [account] = useAtom(accountStore);
  const [userRoles] = useAtom(userRolesStore);
  const { toast } = useToast();
  const [cookies] = useCookies(["kreative_id_key"]);
  const [open, setOpen] = useState(false);
  const [popOpen, setPopOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [_customer, setCustomer] = useState<number | null>();
  const [selectedPatients, setSelectedPatients] = useState<number[]>([]);
  const [selectTypes, setSelectTypes] = useState<any>({});
  const [selectedProvider, setSelectedProvider] = useState(
    userRoles.isProvider ? account.ksn.toString() : ""
  );
  const [error, setError] = useState<string>("");
  const [showError, setShowError] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<any>(undefined);
  const [endTime, setEndTime] = useState<any>(undefined);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      return await getCustomers({ key: cookies.kreative_id_key });
    },
  });

  const patients = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      return await getPatients({ key: cookies.kreative_id_key });
    },
  });

  const appt_types = useQuery({
    queryKey: ["appointment_types"],
    queryFn: async () => {
      return await getAppointmentTypes(cookies.kreative_id_key);
    },
  });

  // @ts-ignore
  const providers: any[] = queryClient.getQueryData(["providersList"]);

  const filteredPatients = useMemo(() => {
    const cleaned: any[] = [];
    patients.data?.patients.map((patient: any) => {
      if (patient.customer.id === _customer) {
        cleaned.push({
          value: patient.id,
          label: patient.name,
          icon: patient.icon_int,
          species: patient.species.name,
        });
      }
    });

    return cleaned;
  }, [_customer, patients.data]);

  const cleanedCustomers = useMemo(() => {
    return data?.customers.map((customer: any) => ({
      value: customer.id,
      name: `${customer.first_name} ${customer.last_name}`,
      email: customer.email,
      icon: customer.avatar_bg_int,
    }));
  }, [data]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      start_date: undefined,
      customer: undefined,
    },
  });

  function handleNewCustomer(customerId: number) {
    form.setValue("customer", customerId);
    setCustomer(customerId);
    setSelectedPatients([]);
    setSelectTypes({});
    setPopOpen(false);
  }

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    // clean any displayed errors
    setShowError(false);
    setError("");

    // create a start_time with the date object and the time object we have
    const new_start_time = new Date(data.start_date);
    new_start_time.setHours(startTime.hour);
    new_start_time.setMinutes(startTime.minute);

    let new_end_time = undefined;

    if (endTime) {
      new_end_time = new Date(data.start_date);
      new_end_time.setHours(endTime.hour);
      new_end_time.setMinutes(endTime.minute);
    }

    if (!startTime) {
      setError("Please select a start time for this appointment.");
      setShowError(true);
      return;
    }

    if (new_end_time && !isStartAfterEndTime(new_start_time, new_end_time)) {
      setError("The end time must be after the start time.");
      setShowError(true);
      return;
    }

    if (selectedPatients.length === 0) {
      setError("Please select at least one patient for this appointment.");
      setShowError(true);
      return;
    }

    if (Object.keys(selectTypes).length !== selectedPatients.length) {
      setError("Please select an appointment type for each patient.");
      setShowError(true);
      return;
    }

    if (selectedProvider === "") {
      setError("Please select a provider for this appointment.");
      setShowError(true);
      return;
    }

    // format the data correctly
    const appointment_patients: any[] = selectedPatients.map(
      (patient: number) => {
        return {
          patient_id: patient,
          appointment_type_id: parseInt(selectTypes[patient]),
        };
      }
    );

    console.log(startTime);

    const appointment = {
      key: cookies.kreative_id_key,
      provider_id: parseInt(selectedProvider),
      start_time: new_start_time.toISOString(),
      end_time: new_end_time ? new_end_time.toISOString() : undefined,
      customer_id: data.customer,
      appointment_patients: appointment_patients,
    };

    // create the appointment
    const response = await createAppointment(appointment);

    if (response) {
      form.reset();
      setCustomer(null);
      setSelectedPatients([]);
      setSelectTypes({});
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      setOpen(false);
      toast({
        title: "Your appointment has been created! 📅",
        description: "You can view it in the appointments list.",
      });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size={"sm"} className="flex items-center space-x-2" animated>
          <Plus weight="bold" className="h-auto w-4" />
          <p>New appointment</p>
        </Button>
      </DialogTrigger>
      <DialogContent
        className=""
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Create a new appointment</DialogTitle>
        </DialogHeader>
        {isLoading && <p>Loading...</p>}
        {isSuccess && (
          <div>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-8"
              >
                <div>
                  <p className="pb-3 font-medium text-brand-forrest">
                    Select the start date and time for this appointment
                  </p>
                  <div className="grid grid-cols-5 gap-3">
                    <div className="col-span-2">
                      <FormField
                        control={form.control}
                        name="start_date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <Popover
                              open={calendarOpen}
                              onOpenChange={setCalendarOpen}
                            >
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarBlank className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={(e) => {
                                    field.onChange(e);
                                    setCalendarOpen(false);
                                  }}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="col-span-3 flex items-center space-x-2">
                      <p>at</p>
                      <div>
                        <TimePicker
                          aria-label="start-time-picker"
                          onChange={(value: any) => {
                            setStartTime(value);
                          }}
                        />
                      </div>
                      <ArrowRight weight="bold" />
                      <div>
                        <TimePicker
                          aria-label="end-time-picker"
                          onChange={(value: any) => {
                            setEndTime(value);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3">
                    <FormField
                      control={form.control}
                      name="customer"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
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
                                <ScrollArea>
                                  <CommandEmpty>
                                    No customer found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {cleanedCustomers.map((customer: any) => {
                                      return (
                                        <CommandItem
                                          value={customer.value}
                                          key={customer.value}
                                          className="mb-1.5"
                                          onSelect={() => {
                                            form.setValue(
                                              "customer",
                                              customer.value
                                            );
                                            setSelectedPatients([]);
                                            setSelectTypes({});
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
                                </ScrollArea>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {_customer && patients.isSuccess && (
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <p className="font-medium text-brand-forrest">
                        Patients for this appointment
                      </p>
                      <NewPatientDialog key={_customer} customerId={_customer}>
                        <Button type="button" variant={"ghost"} size="icon">
                          <Plus
                            weight="bold"
                            className="w-4 h-4 text-brand-forrest"
                          />
                        </Button>
                      </NewPatientDialog>
                    </div>
                    <div className="space-y-4">
                      {filteredPatients.map((patient: any) => {
                        return (
                          <div
                            key={patient.value}
                            className="flex items-center space-x-2"
                          >
                            <Checkbox
                              id={`checkbox_${patient.value.toString()}`}
                              onCheckedChange={(checked: boolean) => {
                                if (checked) {
                                  // push to selected patients
                                  setSelectedPatients([
                                    ...selectedPatients,
                                    patient.value,
                                  ]);

                                  // manage visibility for appt types manager
                                  const element = document.querySelector(
                                    `#appt_type_selector_${patient.value.toString()}`
                                  ) as HTMLInputElement;
                                  if (element) {
                                    element.hidden = false;
                                  }
                                } else {
                                  // remove from patients using filter
                                  const patients = selectedPatients.filter(
                                    (p) => p !== patient.value
                                  );
                                  setSelectedPatients(patients);

                                  // manage visibility for appt types manager
                                  const element = document.querySelector(
                                    `#appt_type_selector_${patient.value.toString()}`
                                  ) as HTMLInputElement;
                                  if (element) {
                                    element.hidden = true;
                                  }
                                }
                              }}
                            />
                            <label
                              htmlFor={patient.value.toString()}
                              className="flex items-center space-x-2 leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              <PatientAvatar
                                speciesName={patient.species}
                                iconInt={patient.icon}
                              />
                              <span className="font-medium text-md">
                                {patient.label}
                              </span>
                              <div
                                id={`appt_type_selector_${patient.value.toString()}`}
                                hidden
                              >
                                <span className="flex items-center space-x-2">
                                  <span className="text-neutrals-7">for</span>
                                  <Select
                                    onValueChange={(value: string) => {
                                      // set selected appt type
                                      const types = selectTypes;
                                      types[patient.value] = value;
                                      setSelectTypes(types);
                                      // ensure the select component displays the appt type title
                                    }}
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select appt type.." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {appt_types.data?.appointment_types.map(
                                        (type: any) => {
                                          return (
                                            <SelectItem
                                              key={type.id}
                                              value={type.id.toString()}
                                            >
                                              {type.title}
                                            </SelectItem>
                                          );
                                        }
                                      )}
                                    </SelectContent>
                                  </Select>
                                </span>
                              </div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-6">
                      <p className="font-medium text-brand-forrest flex items-center">
                        Provider for this visit
                        <ArrowRight
                          className="h-4 w-4 ml-2 -mb-0.5"
                          weight="bold"
                        />
                      </p>
                      {providers && (
                        <Select
                          defaultValue={
                            userRoles.isProvider
                              ? account.ksn.toString()
                              : undefined
                          }
                          onValueChange={(value) => {
                            setSelectedProvider(value);
                          }}
                        >
                          <SelectTrigger className="w-[200px] bg-white">
                            <SelectValue placeholder="Select provider..." />
                          </SelectTrigger>
                          <SelectContent>
                            {providers.map((provider: IAccount) => (
                              <SelectItem
                                key={provider.ksn}
                                value={provider.ksn.toString()}
                              >
                                {provider.firstName} {provider.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div className={showError ? "block" : "hidden"}>
                      <p className="text-red-500 font-medium pt-6 pb-3">
                        {error}
                      </p>
                    </div>

                    <DialogFooter className="mt-8">
                      <Button
                        type="submit"
                        className="w-full text-md"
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
                          "Create appoinment"
                        )}
                      </Button>
                      <DialogClose
                        className="hidden"
                        id="new_user_close_btn"
                        asChild
                      >
                        <Button type="button" variant="secondary">
                          Close
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </div>
                )}
              </form>
            </Form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

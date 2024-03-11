import Link from "next/link";
import { useState } from "react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import ApptCardStatus from "./ApptCardStatus";
import ApptSheetStatus from "./ApptSheetStatus";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/components/ui/use-toast";
import PatientAvatar from "@/components/patients/PatientAvatar";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import {
  Clock,
  Notepad,
  Notebook,
  EnvelopeSimple,
  TrashSimple,
  PencilSimpleLine,
} from "@phosphor-icons/react/dist/ssr";
import getDay from "@/lib/getDay";
import getMonth from "@/lib/getMonth";
import EditAppointmentButton from "@/components/appointments/EditAppointmentButton";
import DeleteAppointmentButton from "@/components/appointments/DeleteAppointmentButton";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import CalendarIcon from "@/components/CalendarIcon";
import IAccount from "@/types/IAccount";
import { providerFilterStore } from "@/stores/providerFilter";
import { useAtom } from "jotai";

interface ApptCardProps {
  appt: {
    id: number;
    title: string;
    isoStartTime: string;
    isoEndTime: string;
    status: string;
  };
  appointmentPatients: any[];
  customer: {
    id: number;
    firstName: string;
    lastName: string;
    avatar_bg_int: number;
  };
  provider: IAccount;
}

function getFormattedMinutes(minutes: number): string {
  if (minutes < 10) {
    return `0${minutes}`;
  }
  return minutes.toString();
}

export default function ApptCard(props: ApptCardProps): JSX.Element {
  const queryClient = useQueryClient();
  const [providerFilter] = useAtom(providerFilterStore);
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  let title = props.appt.title;
  if (props.appointmentPatients.length > 1) title += " and more";

  // figure out the card information
  const hours = new Date(props.appt.isoStartTime).getHours();
  const minutes = new Date(props.appt.isoStartTime).getMinutes();
  const date = new Date(props.appt.isoStartTime).getDate();
  const month = new Date(props.appt.isoStartTime).getMonth();
  const day = new Date(props.appt.isoStartTime).getDay();
  const ampm = hours >= 12 ? "pm" : "am";
  const hours12 = hours > 12 ? hours - 12 : hours;
  const time = `${hours12}:${getFormattedMinutes(minutes)} ${ampm}`;

  // customer initials for avatar fallback
  const customerInitials = `${props.customer.firstName[0]}${props.customer.lastName[0]}`;

  const selectedPatients: number[] = [];
  const selectedTypes: any = {};

  props.appointmentPatients.forEach((appointment_patient: any) => {
    const patient_id = appointment_patient.patient.id;
    const type_id = appointment_patient.appointment_type.id;
    selectedPatients.push(patient_id);
    selectedTypes[patient_id] = type_id.toString();
  });

  // end time information

  // create edit appointment button props
  const editApptButtonProps = {
    start_date: new Date(
      new Date(Date.parse(props.appt.isoStartTime)).toDateString()
    ),
    start_time: {
      hour: new Date(Date.parse(props.appt.isoStartTime)).getHours(),
      minute: new Date(Date.parse(props.appt.isoStartTime)).getMinutes(),
      second: 0,
      millisecond: 0,
    },
    end_time: props.appt.isoEndTime
      ? {
          hour: new Date(Date.parse(props.appt.isoEndTime)).getHours(),
          minute: new Date(Date.parse(props.appt.isoEndTime)).getMinutes(),
          second: 0,
          millisecond: 0,
        }
      : undefined,
    customer_id: props.customer.id,
    selected_patient_ids: selectedPatients,
    selected_types: selectedTypes,
    appointment_id: props.appt.id,
    provider_id: props.provider.ksn,
  };

  function deleteCallback(arg: boolean) {
    setOpen(!arg);
    queryClient.invalidateQueries({ queryKey: ["appointments"] }).then(() => {
      toast({
        title: "Appointment has been deleted",
        description: "The appointment has been successfully deleted.",
      });
    });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <div className="grid grid-cols-12 gap-2 cursor-pointer">
          <div className="col-span-2">
            <p className="font-medium text-neutrals-8 text-md">{time}</p>
          </div>
          <div className="col-span-10 space-y-2">
            <div className="grid grid-cols-10 gap-2">
              <div className="col-span-6">
                <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              </div>
              <div className="col-span-4">
                <div className="col-span-4 flex justify-end">
                  <ApptCardStatus status={props.appt.status} />
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex space-x-3 items-center text-lg">
                <p className="text-neutrals-7">with</p>
                <div className="flex space-x-2 items-center">
                  <CustomerAvatar
                    customerInitials={customerInitials}
                    iconInt={props.customer.avatar_bg_int}
                  />
                  <p className="text-neutrals-13 font-medium tracking-tight">
                    {props.customer.firstName} {props.customer.lastName}
                  </p>
                </div>
                <p className="text-neutrals-7">for</p>
                {props.appointmentPatients.length > 1 ? (
                  <div className="flex -space-x-2 items-center">
                    {props.appointmentPatients.map(
                      (appointmentPatient, index) => (
                        <PatientAvatar
                          key={index}
                          speciesName={appointmentPatient.patient.species.name}
                          iconInt={appointmentPatient.patient.icon_int}
                        />
                      )
                    )}
                  </div>
                ) : (
                  <div className="flex space-x-2 items-center">
                    <PatientAvatar
                      speciesName={
                        props.appointmentPatients[0].patient.species.name
                      }
                      iconInt={
                        props.appointmentPatients[0].patient.species.icon_int
                      }
                    />
                    <p className="text-neutrals-13 font-medium tracking-tight">
                      {props.appointmentPatients[0].patient.name}
                    </p>
                  </div>
                )}
              </div>
              {providerFilter.filterValue === "all" && (
                <div className="flex space-x-3 items-center text-lg">
                  <p className="text-neutrals-7">provided by</p>
                  <div className="flex space-x-2 items-center">
                    <Avatar className="h-5 w-5 text-sm">
                      <AvatarImage
                        src={props.provider.profilePicture}
                        alt={`${props.provider.firstName} ${props.provider.lastName} avatar photo`}
                      />
                      <AvatarFallback>
                        {props.provider.firstName.charAt(0)}
                        {props.provider.lastName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="text-neutrals-13 font-medium tracking-tight">
                      {props.provider.prefix === "Dr." && (
                        <span className="font-medium text-neutrals-13">
                          {props.provider.prefix}{" "}
                        </span>
                      )}
                      {props.provider.firstName} {props.provider.lastName}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </SheetTrigger>
      <SheetContent side="right" className="w-[600px]">
        <SheetHeader>
          <SheetTitle className="text-2xl font-bold mt-4">{title}</SheetTitle>
          <SheetDescription>
            <div className="flex space-x-2 items-center text-lg">
              <p className="text-neutrals-7">with</p>
              <div className="flex space-x-1 items-center">
                <CustomerAvatar
                  customerInitials={customerInitials}
                  iconInt={props.customer.avatar_bg_int}
                  className="w-5 h-5"
                />
                <p className="text-neutrals-13 font-medium tracking-tight">
                  {props.customer.firstName} {props.customer.lastName}
                </p>
              </div>
              <ApptSheetStatus status={props.appt.status} />
            </div>
          </SheetDescription>
          <div className="flex items-center justify-start space-x-3 pt-6">
            <CalendarIcon month={getMonth(month).slice(0, 3)} day={date} />
            <div>
              <p className="font-medium text-neutrals-13 text-lg tracking-tight">{`${getDay(
                day
              )}, ${getMonth(month)} ${date}`}</p>
              <p className="font-medium text-neutrals-8 text-md">
                {`${new Date(props.appt.isoStartTime).getHours()}:${new Date(
                  props.appt.isoStartTime
                ).getMinutes()} ${
                  new Date(props.appt.isoStartTime).getHours() >= 12
                    ? "pm"
                    : "am"
                } - ${new Date(props.appt.isoEndTime).getHours()}:${new Date(
                  props.appt.isoEndTime
                ).getMinutes()} ${
                  new Date(props.appt.isoEndTime).getHours() >= 12 ? "pm" : "am"
                }
                `}
              </p>
            </div>
          </div>
          <div className="pt-6 pb-3">
            <p className="text-lg text-brand-forrest tracking-tight font-medium pb-3">
              Patients
            </p>
            <div className="space-y-2">
              {props.appointmentPatients.map((appointmentPatient, index) => (
                <div
                  key={index}
                  className="flex justify-start items-center px-3 py-2.5 rounded-xl border border-neutrals-5 bg-white space-x-3"
                >
                  <PatientAvatar
                    speciesName={appointmentPatient.patient.species.name}
                    iconInt={appointmentPatient.patient.icon_int}
                    className="w-12 h-12"
                  />
                  <div>
                    <p className="text-lg tracking-tight font-medium text-neutrals-13">
                      {appointmentPatient.patient.name}
                    </p>
                    <p className="text-md">
                      <span className="font-regular text-neutrals-7">
                        visiting for{" "}
                      </span>
                      <span className="font-bold text-neutrals-13">
                        {appointmentPatient.appointment_type.title}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 pb-3">
            <p className="text-lg text-brand-forrest tracking-tight font-medium pb-3">
              Provider
            </p>
            <div className="flex justify-start items-center px-3 py-2.5 rounded-xl border border-neutrals-5 bg-white space-x-3">
              <Avatar className="h-6 w-6 text-sm">
                <AvatarImage
                  src={props.provider.profilePicture}
                  alt={`${props.provider.firstName} ${props.provider.lastName} avatar photo`}
                />
                <AvatarFallback>
                  {props.provider.firstName.charAt(0)}
                  {props.provider.lastName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-md tracking-tight font-medium text-neutrals-13">
                  {props.provider.prefix === "Dr." && (
                    <span className="font-medium text-neutrals-13">
                      {props.provider.prefix}{" "}
                    </span>
                  )}
                  {props.provider.firstName} {props.provider.lastName}
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-neutrals-5 pb-3" />
          {props.appt.status === "Not started" && (
            <div className="space-y-3">
              <EditAppointmentButton {...editApptButtonProps}>
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                  className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer"
                >
                  <div className="flex justify-start items-center space-x-2.5">
                    <div className="p-2 rounded-lg bg-seafoam-50">
                      <PencilSimpleLine
                        weight="bold"
                        className="w-6 h-6 text-brand-forrest"
                      />
                    </div>
                    <p className="font-medium text-neutrals-13">
                      Edit this appointment
                    </p>
                  </div>
                </motion.div>
              </EditAppointmentButton>
              <DeleteAppointmentButton
                appointment_id={props.appt.id}
                parentCallback={deleteCallback}
              >
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                  className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer"
                >
                  <div className="flex justify-start items-center space-x-2.5">
                    <div className="p-2 rounded-lg bg-red-100">
                      <TrashSimple
                        weight="bold"
                        className="w-6 h-6 text-red-500"
                      />
                    </div>
                    <p className="font-medium text-neutrals-13">
                      Delete this appointment
                    </p>
                  </div>
                </motion.div>
              </DeleteAppointmentButton>
            </div>
          )}
          {(props.appt.status === "In progress" ||
            props.appt.status === "Generating") && (
            <Link href={`/dash/appointments/${props.appt.id}`}>
              <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white">
                <div className="flex justify-start items-center space-x-2.5">
                  <div className="p-2 rounded-lg bg-seafoam-50">
                    <Clock
                      weight="bold"
                      className="w-6 h-6 text-brand-forrest"
                    />
                  </div>
                  <p className="font-medium text-neutrals-13">
                    View this appointment
                  </p>
                </div>
              </div>
            </Link>
          )}
          {props.appt.status === "Completed" && (
            <div>
              <motion.div
                whileHover={{
                  scale: 0.97,
                  transition: { duration: 0.1 },
                }}
                whileTap={{ scale: 0.92 }}
                className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer"
              >
                <Link
                  href={`/dash/appointments/${props.appt.id}?tab=transcript`}
                >
                  <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white mb-3">
                    <div className="flex justify-start items-center space-x-2.5">
                      <div className="p-2 rounded-lg bg-seafoam-50">
                        <Notepad
                          weight="bold"
                          className="w-6 h-6 text-brand-forrest"
                        />
                      </div>
                      <p className="font-medium text-neutrals-13">
                        View transcript
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
              <motion.div
                whileHover={{
                  scale: 0.97,
                  transition: { duration: 0.1 },
                }}
                whileTap={{ scale: 0.92 }}
                className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer"
              >
                <Link href={`/dash/appointments/${props.appt.id}?tab=record`}>
                  <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white mb-3">
                    <div className="flex justify-start items-center space-x-2.5">
                      <div className="p-2 rounded-lg bg-seafoam-50">
                        <Notebook
                          weight="bold"
                          className="w-6 h-6 text-brand-forrest"
                        />
                      </div>
                      <p className="font-medium text-neutrals-13">
                        View medical record
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
              <motion.div
                whileHover={{
                  scale: 0.97,
                  transition: { duration: 0.1 },
                }}
                whileTap={{ scale: 0.92 }}
                className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white hover:cursor-pointer"
              >
                <Link href={`/dash/appointments/${props.appt.id}?tab=email`}>
                  <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white">
                    <div className="flex justify-start items-center space-x-2.5">
                      <div className="p-2 rounded-lg bg-seafoam-50">
                        <EnvelopeSimple
                          weight="bold"
                          className="w-6 h-6 text-brand-forrest"
                        />
                      </div>
                      <p className="font-medium text-neutrals-13">
                        View client-facing email
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>
          )}
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild>hello</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

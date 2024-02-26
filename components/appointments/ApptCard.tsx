import Link from "next/link";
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
import {
  Calendar,
  PencilSimpleLine,
  Clock,
  Notepad,
  Notebook,
  EnvelopeSimple,
} from "@phosphor-icons/react/dist/ssr";
import getDay from "@/lib/getDay";
import getMonth from "@/lib/getMonth";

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
    firstName: string;
    lastName: string;
    avatar_bg_int: number;
  };
}

export default function ApptCard(props: ApptCardProps): JSX.Element {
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
  const time = `${hours12}:${minutes} ${ampm}`;

  // customer initials for avatar fallback
  const customerInitials = `${props.customer.firstName[0]}${props.customer.lastName[0]}`;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <div className="grid grid-cols-12 gap-2 cursor-pointer">
          <div className="col-span-2">
            <p className="font-medium text-neutrals-8 text-md">{time}</p>
          </div>
          <div className="col-span-6 space-y-4">
            <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            <div className="flex space-x-3 items-center text-lg">
              <p className="text-neutrals-7">with</p>
              <div className="flex space-x-2 items-center">
                <Avatar className="w-6 h-6 text-sm">
                  <AvatarImage
                    src={`/customers/avatars/${props.customer.avatar_bg_int.toString()}.png`}
                    alt={`${props.customer.firstName} ${props.customer.lastName} avatar photo`}
                  />
                  <AvatarFallback>{customerInitials}</AvatarFallback>
                </Avatar>
                <p className="text-neutrals-13 font-medium tracking-tight">
                  {props.customer.firstName} {props.customer.lastName}
                </p>
              </div>
              <p className="text-neutrals-7">for</p>
              {props.appointmentPatients.length > 1 ? (
                <div className="flex -space-x-2 items-center">
                  {props.appointmentPatients.map(
                    (appointmentPatient, index) => (
                      <Avatar key={index} className="w-6 h-6 text-sm">
                        <AvatarImage
                          src={`/patients/${appointmentPatient.patient.species.name.toLowerCase()}/${appointmentPatient.patient.species.name.toLowerCase()}_${appointmentPatient.patient.icon_int.toString()}.svg`}
                          alt={`${appointmentPatient.patient.name} avatar photo`}
                        />
                        <AvatarFallback>
                          {appointmentPatient.patient.name}
                        </AvatarFallback>
                      </Avatar>
                    )
                  )}
                </div>
              ) : (
                <div className="flex space-x-2 items-center">
                  <Avatar className="w-6 h-6 text-sm">
                    <AvatarImage
                      src={`/patients/${props.appointmentPatients[0].patient.species.name.toLowerCase()}/${props.appointmentPatients[0].patient.species.name.toLowerCase()}_${props.appointmentPatients[0].patient.icon_int.toString()}.svg`}
                      alt={`${props.appointmentPatients[0].patient.name} avatar photo`}
                    />
                    <AvatarFallback>{customerInitials}</AvatarFallback>
                  </Avatar>
                  <p className="text-neutrals-13 font-medium tracking-tight">
                    {props.appointmentPatients[0].patient.name}
                  </p>
                </div>
              )}
            </div>
          </div>
          <div className="col-span-4 flex justify-end">
            <ApptCardStatus status={props.appt.status} />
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
                <Avatar className="w-5 h-5 text-sm">
                  <AvatarImage
                    src={`/customers/avatars/${props.customer.avatar_bg_int.toString()}.png`}
                    alt={`${props.customer.firstName} ${props.customer.lastName} avatar photo`}
                  />
                  <AvatarFallback>{customerInitials}</AvatarFallback>
                </Avatar>
                <p className="text-neutrals-13 font-medium tracking-tight">
                  {props.customer.firstName} {props.customer.lastName}
                </p>
              </div>
              <ApptSheetStatus status={props.appt.status} />
            </div>
          </SheetDescription>
          <div className="flex items-center justify-start space-x-2 pt-6">
            <div className="rounded-xl p-2.5 border-2 bg-white border-neutrals-6">
              <Calendar weight="regular" className="w-7 h-7 text-neutrals-7" />
            </div>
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
                  <Avatar className="w-7 h-7 text-sm">
                    <AvatarImage
                      src={`/patients/${appointmentPatient.patient.species.name.toLowerCase()}/${appointmentPatient.patient.species.name.toLowerCase()}_${appointmentPatient.patient.icon_int.toString()}.svg`}
                      alt={`${appointmentPatient.patient.name} avatar photo`}
                    />
                    <AvatarFallback>
                      {appointmentPatient.patient.name}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-lg tracking-tight font-medium text-neutrals-13">
                    {appointmentPatient.patient.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-neutrals-5 pb-3" />
          {props.appt.status === "Not started" && (
            <Link href={`/dash/appointments/${props.appt.id}`}>
              <div className="flex justify-between items-center px-1.5 py-1.5 rounded-xl border border-neutrals-5 bg-white">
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
              </div>
            </Link>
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
              {/* <Link href={`/dash/appointments/${props.appt.id}?tab=transcript`}>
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
              </Link> */}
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
              {/* <Link href={`/dash/appointments/${props.appt.id}?tab=email`}>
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
              </Link> */}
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

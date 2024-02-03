import Link from "next/link";
import ApptCardStatus from "./ApptCardStatus";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ApptCardProps {
  appt: {
    title: string;
    isoStartTime: string;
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
  // figure out the card information
  const hours = new Date(props.appt.isoStartTime).getHours();
  const minutes = new Date(props.appt.isoStartTime).getMinutes();
  const ampm = hours >= 12 ? "pm" : "am";
  const hours12 = hours > 12 ? hours - 12 : hours;
  const time = `${hours12}:${minutes} ${ampm}`;

  // customer initials for avatar fallback
  const customerInitials = `${props.customer.firstName[0]}${props.customer.lastName[0]}`;

  return (
    <div className="grid grid-cols-12 gap-2">
      <div className="col-span-2">
        <p className="font-medium text-neutrals-8 text-md">{time}</p>
      </div>
      <div className="col-span-6 space-y-4">
        <h2 className="text-2xl font-bold tracking-tight">
          {props.appt.title}
        </h2>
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
              {props.appointmentPatients.map((appointmentPatient, index) => (
                <Avatar key={index} className="w-6 h-6 text-sm">
                  <AvatarImage
                    src={`/patients/${appointmentPatient.patient.species.name.toLowerCase()}/${appointmentPatient.patient.species.name.toLowerCase()}_${appointmentPatient.patient.icon_int.toString()}.svg`}
                    alt={`${appointmentPatient.patient.name} avatar photo`}
                  />
                  <AvatarFallback>
                    {appointmentPatient.patient.name}
                  </AvatarFallback>
                </Avatar>
              ))}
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
  );
}

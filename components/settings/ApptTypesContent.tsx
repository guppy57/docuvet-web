import AppointmentTypesManager from "../appointment_types/AppointmentTypesManager";

interface ApptTypesContentProps {
  isAdmin: boolean;
}

export default function ApptTypesContent(props: ApptTypesContentProps) {
  return (
    <div>
      <h1 className="pt-2 pb-12 text-2xl font-bold tracking-tight">
        Manage your Clinic&apos;s Appointment Types
      </h1>
      <AppointmentTypesManager isAdmin={props.isAdmin} />
    </div>
  );
}

import AppointmentTypesManager from "../appointment_types/AppointmentTypesManager";

interface ApptTypesContentProps {
  isAdmin: boolean;
}

export default function ApptTypesContent(props: ApptTypesContentProps) {
  return (
    <div>
      <AppointmentTypesManager isAdmin={props.isAdmin} />
    </div>
  );
}

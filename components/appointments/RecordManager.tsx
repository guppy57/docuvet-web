import Record from "@/components/appointments/Record";
import PatientAvatar from "@/components/patients/PatientAvatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs3";

interface Patient {
  id: number;
  name: string;
  icon_int: number;
  species_name: string;
  appointment_type: string;
}

interface RecordContentProps {
  appointment_id: number;
  patient_ids: Patient[];
}

export default function RecordManager(props: RecordContentProps) {
  return (
    <Tabs defaultValue={"0"} className="block w-full">
      <TabsList dir="horizontal" className="flex items-center space-x-3">
        {props.patient_ids.map((patient: Patient, index: number) => (
          <TabsTrigger
            key={patient.id}
            value={index.toString()}
            className="flex items-center"
          >
            <PatientAvatar
              speciesName={patient.species_name}
              iconInt={patient.icon_int}
              className="w-5 h-5 mr-1.5"
            />
            {patient.name}
          </TabsTrigger>
        ))}
      </TabsList>

      <div>
        {props.patient_ids.map((patient: Patient, index: number) => {
          return (
            <TabsContent key={index} value={index.toString()}>
              <Record
                appointment_id={props.appointment_id}
                patient_id={patient.id}
                appointment_type={patient.appointment_type}
              />
            </TabsContent>
          );
        })}
      </div>
    </Tabs>
  );
}

import Record from "@/components/appointments/Record";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
      <TabsList dir="vertical" className="space-y-2 flex items-start">
        {props.patient_ids.map((patient: Patient, index: number) => (
          <TabsTrigger
            key={patient.id}
            value={index.toString()}
            className="flex items-center"
          >
            <Avatar key={index} className="w-5 h-5 text-sm mr-1.5">
              <AvatarImage
                src={`/patients/${patient.species_name.toLowerCase()}/${patient.species_name.toLowerCase()}_${patient.icon_int.toString()}.svg`}
                alt={`${patient.name} avatar photo`}
              />
              <AvatarFallback>
                {patient.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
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

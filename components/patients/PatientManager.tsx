import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  PencilSimpleLine,
  TrashSimple,
} from "@phosphor-icons/react/dist/ssr";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPatients } from "@/lib/patients";
import { useCookies } from "react-cookie";
import { Skeleton } from "@/components/ui/skeleton";
import PatientAvatar from "./PatientAvatar";
import NewPatientDialog from "./NewPatientDialog";
import IPatient from "@/types/IPatient";
import EditPatientDialog from "./EditPatientDialog";
import DeletePatientDialog from "./DeletePatientDialog";

interface PatientManager {
  customerId: number;
}

interface PatientItemProps {
  customerId: number;
  patient: IPatient;
  handleEdit?: () => void;
}

function PatientItem(props: PatientItemProps) {
  const queryClient = useQueryClient();

  function handleDelete() {
    queryClient.invalidateQueries({ queryKey: ["patients", props.customerId] });
  }

  return (
    <div
      key={props.patient.id}
      className="flex items-center justify-between p-2 bg-white"
    >
      <div className="flex items-center">
        <PatientAvatar
          iconInt={props.patient.icon_int}
          speciesName={props.patient.species.name}
        />
        <p className="ml-2 text-neutrals-13 text-md font-medium">
          {props.patient.name}
        </p>
      </div>
      <div className="flex items-center space-x-1">
        <EditPatientDialog
          customerId={props.customerId}
          patientName={props.patient.name}
          patientId={props.patient.id}
          speciesId={props.patient.species.id.toString()}
          bg={"bg-white/60"}
        >
          <Button size="icon" variant="ghost">
            <PencilSimpleLine weight="bold" className="h-4 w-4" />
          </Button>
        </EditPatientDialog>
        <DeletePatientDialog
          patientId={props.patient.id}
          parentCallback={handleDelete}
        >
          <Button
            size="icon"
            variant="ghost"
            className="hover:bg-red-100 hover:text-red-500 text-red-600"
          >
            <TrashSimple weight="bold" className="h-4 w-4" />
          </Button>
        </DeletePatientDialog>
      </div>
    </div>
  );
}

export default function PatientManager(props: PatientManager) {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["patients", props.customerId],
    queryFn: async () => {
      return await getPatients({
        key: cookies.kreative_id_key,
        customerId: props.customerId,
      });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between pb-3">
        <p className="text-lg text-brand-forrest tracking-tight font-medium">
          Patients
        </p>
        <NewPatientDialog customerId={props.customerId} bg="bg-white/60">
          <Button size="icon" variant="ghost" className="focus:ring-0">
            <Plus weight="bold" className="h-4 w-4" />
          </Button>
        </NewPatientDialog>
      </div>
      {isLoading && (
        <div className="rounded-xl border border-neutrals-5 divide-y-2">
          <div className="flex items-center p-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="w-28 h-4 ml-2" />
          </div>
          <div className="flex items-center p-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="w-[60%] h-4 ml-2" />
          </div>
          <div className="flex items-center p-2">
            <Skeleton className="w-6 h-6 rounded-full" />
            <Skeleton className="w-[45%] h-4 ml-2" />
          </div>
        </div>
      )}
      {isSuccess && data.patients?.length === 0 && (
        <div>
          <p className="text-neutrals-13 text-md font-medium text-center italic">
            No patients for this customer 👀
          </p>
        </div>
      )}
      {isSuccess && data.patients?.length > 0 && (
        <div className="rounded-xl border border-neutrals-5 divide-y-2 overflow-hidden">
          {data?.patients.map((patient: IPatient) => (
            <PatientItem
              key={patient.id}
              customerId={props.customerId}
              patient={patient}
            />
          ))}
        </div>
      )}
    </div>
  );
}

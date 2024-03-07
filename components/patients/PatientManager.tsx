import { Button } from "@/components/ui/button";
import { Plus, DotsThree } from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { getPatients } from "@/lib/patients";
import { useCookies } from "react-cookie";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import PatientAvatar from "./PatientAvatar";
import NewPatientDialog from "./NewPatientDialog";
import IPatient from "@/types/IPatient";

interface PatientManager {
  customerId: number;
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
          <Button size="icon" variant="ghost">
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
      {isSuccess && data.patients.length === 0 && (
        <div>
          <p className="text-neutrals-13 text-md font-medium text-center italic">
            No patients for this customer 👀
          </p>
        </div>
      )}
      {isSuccess && data.patients.length > 0 && (
        <div className="rounded-xl border border-neutrals-5 divide-y-2 overflow-hidden">
          {data?.patients.map((patient: IPatient) => (
            <div
              key={patient.id}
              className="flex items-center justify-between p-2 bg-white"
            >
              <div className="flex items-center">
                <PatientAvatar
                  iconInt={patient.icon_int}
                  speciesName={patient.species.name}
                />
                <p className="ml-2 text-neutrals-13 text-md font-medium">
                  {patient.name}
                </p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon" variant="ghost">
                    <DotsThree weight="bold" className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Manage patient</DropdownMenuLabel>
                  <DropdownMenuItem>Edit patient</DropdownMenuItem>
                  <DropdownMenuItem>
                    <span className="text-red-600 font-medium">Remove patient</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

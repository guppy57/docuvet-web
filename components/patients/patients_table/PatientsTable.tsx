import { useState } from "react";
import IPatient from "@/types/IPatient";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getPatients } from "@/lib/patients";
import { useCookies } from "react-cookie";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import PatientAvatar from "../PatientAvatar";
import TableSkeleton from "@/components/TableSkeleton";
import EditPatientDialog from "../EditPatientDialog";
import DeletePatientDialog from "../DeletePatientDialog";
import { PencilSimpleLine, TrashSimple } from "@phosphor-icons/react/dist/ssr";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { motion } from "framer-motion";

export default function PatientsTable() {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [open, setOpen] = useState(false);
  const [patient, setPatient] = useState<IPatient | null>(null);
  const [name, setName] = useState("");
  const [speciesId, setSpeciesId] = useState(0);
  const queryClient = useQueryClient();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const patients = await getPatients({ key: cookies.kreative_id_key });
      return patients;
    },
  });

  function handleRowClick(patient: IPatient) {
    setName(patient.name);
    setSpeciesId(patient.species_id);
    setPatient(patient);
    setOpen(true);
  }

  function handleDelete() {
    queryClient.invalidateQueries({ queryKey: ["patients"] });
    setOpen(false);
  }

  function handleEdit(patient: IPatient) {
    setName(patient.name);
    setSpeciesId(patient.species_id);
    setPatient(patient);
  }

  return (
    <div>
      {isLoading && <TableSkeleton count={15} />}
      {isSuccess && data && (
        <div>
          <Sheet open={open} onOpenChange={setOpen}>
            <DataTable
              columns={columns}
              data={data?.patients}
              onRowClick={handleRowClick}
            />
            <SheetContent side="right" className="w-[600px]">
              <SheetHeader>
                <div className="flex items-center space-x-3 mt-6">
                  <PatientAvatar
                    className="w-12 h-12"
                    iconInt={patient?.icon_int!}
                    speciesName={patient?.species.name!}
                  />
                  <div className="flex flex-col justify-center">
                    <p className="text-2xl font-medium tracking-tight">
                      {name}
                    </p>
                    {patient?.customer ? (
                      <span className="flex items-center space-x-1">
                        <CustomerAvatar
                          className="w-5 h-5"
                          iconInt={patient?.customer.avatar_bg_int!}
                        />
                        <span className="text-sm font-medium text-neutrals-8">
                          owned by
                        </span>
                        <span className="font-bold text-neutrals-13">{`${patient?.customer.first_name} ${patient?.customer.last_name}`}</span>
                      </span>
                    ) : (
                      <span className="text-sm font-medium text-neutrals-8">
                        is a free agent :)
                      </span>
                    )}
                  </div>
                </div>
              </SheetHeader>
              <div className="border-t border-neutrals-5 my-6" />
              <div className="space-y-3">
                <EditPatientDialog
                  patientId={patient?.id!}
                  customerId={patient?.customer?.id!}
                  parentCallback={handleEdit}
                  triggerStyles="w-full"
                  useCustomerIdQuery={false}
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
                      <div className="p-2 rounded-lg bg-seafoam-50">
                        <PencilSimpleLine
                          weight="bold"
                          className="w-6 h-6 text-brand-forrest"
                        />
                      </div>
                      <p className="font-medium text-neutrals-13">
                        Edit {name}&apos;s information
                      </p>
                    </div>
                  </motion.div>
                </EditPatientDialog>
                <DeletePatientDialog
                  patientId={patient?.id!}
                  parentCallback={handleDelete}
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
                        Delete {name}
                      </p>
                    </div>
                  </motion.div>
                </DeletePatientDialog>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      )}
    </div>
  );
}

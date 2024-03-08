import { useState, useEffect, useCallback } from "react";
import ICustomer from "@/types/ICustomer";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCustomers } from "@/lib/customers";
import { useCookies } from "react-cookie";
import PatientManager from "@/components/patients/PatientManager";
import EditCustomerDialog from "../EditCustomerDialog";
import DeleteCustomerDialog from "../DeleteCustomerDialog";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import TableSkeleton from "@/components/TableSkeleton";
import { PencilSimpleLine, TrashSimple } from "@phosphor-icons/react/dist/ssr";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { motion } from "framer-motion";

export default function CustomersTable() {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState<ICustomer | null>(null);
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const customers = await getCustomers({ key: cookies.kreative_id_key });
      return customers;
    },
  });

  useEffect(() => {
    if (!customer) return;
    setCustomer(customer);
  }, [data, customer]);

  function handleRowClick(customer: ICustomer) {
    console.log("row clicked");
    setFname(customer.first_name);
    setLname(customer.last_name);
    setEmail(customer.email);
    setCustomer(customer);
    setOpen(true);
  }

  function handleCustomerDeletion() {
    queryClient.invalidateQueries({ queryKey: ["customers"] });
    setOpen(false);
  }

  function handleEdit(customer: ICustomer) {
    setFname(customer.first_name);
    setLname(customer.last_name);
    setEmail(customer.email);
    setCustomer(customer);
  }

  return (
    <div>
      {isLoading && <TableSkeleton count={15} />}
      {isSuccess && data && (
        <div>
          <Sheet open={open} onOpenChange={setOpen}>
            <DataTable
              columns={columns}
              data={data?.customers}
              onRowClick={handleRowClick}
            />
            <SheetContent side="right" className="w-[600px]">
              <SheetHeader>
                <div className="flex items-center space-x-3 mt-6">
                  <CustomerAvatar
                    className="h-12 w-12"
                    iconInt={customer?.avatar_bg_int!}
                    customerInitials={`${customer?.first_name!.charAt(
                      0
                    )}${customer?.last_name!.charAt(0)}`}
                  />
                  <div className="flex flex-col justify-center">
                    <p className="text-2xl font-medium tracking-tight">{`${fname} ${lname}`}</p>
                    <p className="text-sm font-medium text-neutrals-8">
                      {email}
                    </p>
                  </div>
                </div>
              </SheetHeader>
              <div className="border-t border-neutrals-5 my-6" />
              <PatientManager customerId={customer?.id!} />
              <div className="border-t border-neutrals-5 my-6" />
              <div className="space-y-3">
                <EditCustomerDialog
                  customerId={customer?.id!}
                  parentCallback={handleEdit}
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
                        Edit {fname}&apos;s information
                      </p>
                    </div>
                  </motion.div>
                </EditCustomerDialog>
                <DeleteCustomerDialog
                  customerId={customer?.id!}
                  parentCallback={handleCustomerDeletion}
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
                        Delete {fname} {lname}
                      </p>
                    </div>
                  </motion.div>
                </DeleteCustomerDialog>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      )}
    </div>
  );
}

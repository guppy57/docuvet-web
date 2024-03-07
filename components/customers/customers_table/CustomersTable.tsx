import { useState } from "react";
import ICustomer from "@/types/ICustomer";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQuery } from "@tanstack/react-query";
import { getCustomers } from "@/lib/customers";
import { useCookies } from "react-cookie";
import PatientManager from "@/components/patients/PatientManager";
import SectionDivider from "@/components/SectionDivider";
import CustomerAvatar from "@/components/customers/CustomerAvatar";
import TableSkeleton from "@/components/TableSkeleton";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export default function CustomersTable() {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [open, setOpen] = useState(false);
  const [customer, setCustomer] = useState<ICustomer | null>(null);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const customers = await getCustomers({ key: cookies.kreative_id_key });
      console.log(customers);
      return customers;
    },
  });

  function handleRowClick(customer: ICustomer) {
    setCustomer(customer);
    setOpen(true);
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
                    <p className="text-2xl font-medium tracking-tight">{`${customer?.first_name} ${customer?.last_name}`}</p>
                    <p className="text-sm font-medium text-neutrals-8">
                      {customer?.email}
                    </p>
                  </div>
                </div>
              </SheetHeader>
              <div className="border-t border-neutrals-5 my-6" />
              <PatientManager customerId={parseInt(customer?.id!)} />
            </SheetContent>
          </Sheet>
        </div>
      )}
    </div>
  );
}

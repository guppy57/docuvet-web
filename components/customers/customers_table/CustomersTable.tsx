import { useState } from "react";
import ICustomer from "@/types/ICustomer";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQuery } from "@tanstack/react-query";
import { getCustomers } from "@/lib/customers";
import { useCookies } from "react-cookie";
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

  function handleRowClick(row: ICustomer) {
    console.log(row);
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
                <SheetTitle className="text-2xl font-bold mt-4">
                  Customer sheet
                </SheetTitle>
                <SheetDescription>This is my description</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      )}
    </div>
  );
}

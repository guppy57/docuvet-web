import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import CustomersTable from "@/components/customers/customers_table/CustomersTable";
import PatientsTable from "@/components/patients/patients_table/PatientsTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Directory() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="directory" gradientType="regular" />
      <Tabs defaultValue="customers" className="w-full">
        <Container>
          <PageHeader>
            <div className="flex items-baseline justify-between">
              <h1 className="text-3xl font-bold pt-3 tracking-tight">
                Directory
              </h1>
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="customers">Customers</TabsTrigger>
                <TabsTrigger value="patients">Patients</TabsTrigger>
              </TabsList>
            </div>
          </PageHeader>
          <TabsContent value="customers">
            <CustomersTable />
          </TabsContent>
          <TabsContent value="patients">
            <PatientsTable />
          </TabsContent>
        </Container>
      </Tabs>
    </Authenticate>
  );
}

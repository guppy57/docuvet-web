import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import CustomersTable from "@/components/customers/customers_table/CustomersTable";

export default function Customers() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="customers" gradientType="regular" />
      <Container>
        <PageHeader>
          <h1 className="text-3xl font-bold pt-3 tracking-tight">Customers</h1>
        </PageHeader>
        <CustomersTable />
      </Container>
    </Authenticate>
  );
}

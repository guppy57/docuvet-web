import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import PatientsTable from "@/components/patients/patients_table/PatientsTable";

export default function Patients() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="patients" gradientType="regular" />
      <Container>
        <PageHeader>
          <h1 className="text-3xl font-bold pt-3 tracking-tight">Patients</h1>
        </PageHeader>
        <PatientsTable />
      </Container>
    </Authenticate>
  );
}

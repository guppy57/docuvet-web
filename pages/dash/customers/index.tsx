import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";

export default function Customers() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="customers" gradientType="regular" />
      <Container>
        <PageHeader>
          <h1 className="text-3xl font-bold pt-3">
            Customers
          </h1>
        </PageHeader>
      </Container>
    </Authenticate>
  );
}

import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";

export default function Patients() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="patients" gradientType="regular" />
      <Container>
        <main>
          <h1>Patients</h1>
        </main>
      </Container>
    </Authenticate>
  );
}

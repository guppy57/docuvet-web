import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";

export default function Settings() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="settings" gradientType="regular" />
      <Container>
        <main>
          <h1>Settings</h1>
        </main>
      </Container>
    </Authenticate>
  );
}

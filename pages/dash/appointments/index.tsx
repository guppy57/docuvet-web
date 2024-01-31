import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";

function WelcomeMessage({ firstName }: { firstName: string }): JSX.Element {
  const date = new Date();
  const hour = date.getHours();

  let message = "";

  if (0 < hour && hour < 12) {
    message = `Good morning, ${firstName} 👋⛅`;
  } else if (12 <= hour && hour < 18) {
    message = `Good afternoon, ${firstName} 👋☀️`;
  } else if (18 <= hour && hour < 21) {
    message = `Good evening, ${firstName} 👋🌙`;
  } else {
    message = `Welcome, ${firstName} 👋`;
  }

  return <p className="text-xl font-medium">{message}</p>;
}

export default function Appointments() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <Container>
        <PageHeader>
          <WelcomeMessage firstName={account.firstName} />
          <h1 className="text-3xl font-bold pt-3">You have XYZ appointments today</h1>
        </PageHeader>
      </Container>
    </Authenticate>
  );
}

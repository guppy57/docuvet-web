import Link from "next/link";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";

export default function Settings() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="settings" gradientType="regular" />
      <Container>
        <h1 className="text-3xl font-bold pt-10">Settings</h1>
      </Container>
      <Container>
        <div className="pt-4 pb-3">
          <div className="flex justify-start items-baseline space-x-4">
            <p>Profile</p>
            <p>Clinic</p>
            <p>Billing</p>
          </div>
        </div>
      </Container>
      <div className="border-b-2 border-b-black/10 w-full pt-0" />
      <Container>
        <div>Hello</div>
      </Container>
    </Authenticate>
  );
}

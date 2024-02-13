import Link from "next/link";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";

export default function UnauthorizedPage() {
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <Container>
        <main>
          <div className="mt-16 p-12 bg-white border border-neutrals-4 rounded-xl">
            <h1 className="text-4xl tracking-tight font-bold">
              Whoops, you were not authorized to view that page!
            </h1>
            <p className="text-md text-neutrals-10 pt-6">
              You are logged in as {account?.email} and you do not have the
              required permissions to view that page. If you feel that something
              is wrong or that you should have access, please contact your
              administrator. If you are an administrator, please contact
              Kreative Support{" "}
              <Link
                className="underline text-brand-deepocean"
                href="https://support.kreativeusa.com/docuvet"
                target="_blank"
                rel="noreferrer"
              >
                over here
              </Link>
              .
            </p>
          </div>
        </main>
      </Container>
    </Authenticate>
  );
}

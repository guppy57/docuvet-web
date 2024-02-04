import { useRouter } from "next/router";
import Link from "next/link";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import ApptPageStatus from "@/components/appointments/ApptPageStatus";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";

export default function SingleAppointment(): JSX.Element {
  const router = useRouter();
  const { id } = router.query;
  const [account] = useAtom(accountStore);

  return (
    <Authenticate permissions={["DOCUVET_USER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <Container>
        <Link
          href="/dash/appointments"
          className="text-md text-neutrals-10 flex items-center space-x-2 pt-10 pb-4"
        >
          <span>Appointments</span>
          <CaretRight size={13} weight="bold" />
        </Link>
        <h1 className="text-3xl font-bold">Appointment Title Here</h1>
      </Container>
      <Tabs defaultValue="overview" className="w-full block">
        <div className="border-b-2 border-b-black/10 w-full pt-0">
          <Container>
            <TabsList className="space-x-4 pt-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="transcript">Transcript</TabsTrigger>
              <TabsTrigger value="record">Medical record</TabsTrigger>
            </TabsList>
          </Container>
        </div>
        <Container>
          <TabsContent value="overview">
            <div>Overview</div>
          </TabsContent>
          <TabsContent value="transcript">
            <div>Transcript</div>
          </TabsContent>
          <TabsContent value="record">
            <div>Medical record</div>
          </TabsContent>
        </Container>
      </Tabs>
    </Authenticate>
  );
}

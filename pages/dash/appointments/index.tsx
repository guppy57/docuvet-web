import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import AppointmentList from "@/components/appointments/AppointmentList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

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
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <div className="pb-24">
        <Container>
          <PageHeader>
            <WelcomeMessage firstName={account.firstName} />
            <h1 className="text-3xl font-bold pt-3 tracking-tight">
              You have XYZ appointments today
            </h1>
          </PageHeader>
          <Tabs defaultValue="upcoming" className="w-full">
            <div className="flex justify-between pb-8">
              <TabsList className="grid grid-cols-2">
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="past">Past</TabsTrigger>
              </TabsList>
              <div className="flex justify-end items-center space-x-2">
                {/* NEED to FIGURE OUT HOW TO CHANGE STATE AND QUERYING BASED ON THIS */}
                {/* <Select defaultValue={"personal"}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="View appointments for..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Your appointments</SelectItem>
                  <SelectItem value="clinic">All appointments</SelectItem>
                </SelectContent>
              </Select> */}
                <Button>
                  <div className="flex items-center space-x-2">
                    <Plus weight="bold" className="text-white h-auto w-4" />
                    <p>New appointment</p>
                  </div>
                </Button>
              </div>
            </div>
            <TabsContent value="upcoming">
              <AppointmentList direction="upcoming" />
            </TabsContent>
            <TabsContent value="past">
              <AppointmentList direction="past" />
            </TabsContent>
          </Tabs>
        </Container>
      </div>
    </Authenticate>
  );
}

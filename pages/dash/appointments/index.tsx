import _ from "lodash";
import { useState } from "react";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { clinicStore } from "@/stores/clinic";
import { providerFilterStore } from "@/stores/providerFilter";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getProviders } from "@/lib/users";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import NewAppointmentButton from "@/components/appointments/NewAppointmentButton";
import AppointmentList from "@/components/appointments/AppointmentList";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import IAccount from "@/types/IAccount";

function WelcomeMessage({
  firstName,
  lastName,
  prefix,
}: {
  firstName: string;
  lastName: string;
  prefix: string;
}): JSX.Element {
  const date = new Date();
  const hour = date.getHours();

  let message = "";

  const name = prefix === "Dr." ? `Dr. ${lastName}` : firstName;

  if (0 < hour && hour < 12) {
    message = `Good morning, ${name} 👋⛅`;
  } else if (12 <= hour && hour < 18) {
    message = `Good afternoon, ${name} 👋☀️`;
  } else if (18 <= hour && hour < 21) {
    message = `Good evening, ${name} 👋🌙`;
  } else {
    message = `Welcome, ${name} 👋`;
  }

  return <p className="text-xl font-medium">{message}</p>;
}

export default function Appointments() {
  const [account] = useAtom(accountStore);
  const [clinic] = useAtom(clinicStore);
  const [_providerFilter, _setProviderFilter] = useAtom(providerFilterStore);
  const [providerFilter, setProviderFilter] = useState("all");
  const [cookies] = useCookies(["kreative_id_key"]);

  const providers = useQuery({
    queryKey: ["providersList"],
    queryFn: async () => {
      const data = await getProviders({ key: cookies.kreative_id_key });
      return data.providers;
    },
  });

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <div className="pb-24 min-h-screen">
        <Container>
          <PageHeader>
            <WelcomeMessage
              prefix={account.prefix}
              firstName={account.firstName}
              lastName={account.lastName}
            />
            {_providerFilter.filterValue === "all" && (
              <h1 className="text-3xl font-bold pt-3 tracking-tight">
                Appointments across{" "}
                <span>{clinic.name ? clinic.name : "your clinic"}</span>
              </h1>
            )}
            {_providerFilter.filterValue !== "all" && (
              <h1 className="text-3xl font-bold pt-3 tracking-tight">
                Appointments for{" "}
                <span>{_providerFilter.provider}</span>
              </h1>
            )}
          </PageHeader>
          <Tabs defaultValue="upcoming" className="w-full">
            <div className="flex justify-between pb-8">
              <div className="flex items-center space-x-2">
                <TabsList className="grid grid-cols-2">
                  <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                  <TabsTrigger value="past">Past</TabsTrigger>
                </TabsList>
                {providers.isLoading && <Skeleton className="w-[200px] h-8" />}
                {providers.isSuccess && providers.data && (
                  <Select
                    defaultValue="all"
                    onValueChange={(value) => {
                      if (value === "all") {
                        _setProviderFilter({
                          filterValue: value,
                          provider: "all",
                        });
                        setProviderFilter(value);
                        return;
                      }
                      const p = _.find(providers.data, (n) => {
                        if (n.ksn === parseInt(value)) {
                          return true;
                        }
                      });
                      const name = `${p.prefix} ${p.firstName} ${p.lastName}`
                      _setProviderFilter({
                        filterValue: value,
                        provider: value === "all" ? "all" : name,
                      });
                      setProviderFilter(value);
                    }}
                  >
                    <SelectTrigger className="w-[200px] bg-white">
                      <SelectValue placeholder="Theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All providers</SelectItem>
                      {providers.data?.map((provider: IAccount) => (
                        <SelectItem
                          key={provider.ksn}
                          value={provider.ksn.toString()}
                        >
                          {provider.firstName} {provider.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="flex justify-end items-center space-x-2">
                <NewAppointmentButton />
              </div>
            </div>
            <TabsContent value="upcoming">
              <AppointmentList
                direction="upcoming"
                providerFilter={providerFilter}
              />
            </TabsContent>
            <TabsContent value="past">
              <AppointmentList
                direction="past"
                providerFilter={providerFilter}
              />
            </TabsContent>
          </Tabs>
        </Container>
      </div>
    </Authenticate>
  );
}

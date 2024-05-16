import _ from "lodash";
import Authenticate from "@/components/Authenticate";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { clinicStore } from "@/stores/clinic";
import { providerFilterStore } from "@/stores/providerFilter";
import { useCookies } from "react-cookie";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import PageHeader from "@/components/PageHeader";
import DocuStreamsTable from "@/components/docustreams/docustreams_table/DocuStreamsTable";
import { getDocuStreamsForClinic } from "@/lib/docustreams";
import { useQuery } from "@tanstack/react-query";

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

export default function DocuStreams() {
  const [account] = useAtom(accountStore);
  const [clinic] = useAtom(clinicStore);
  const [_providerFilter, _setProviderFilter] = useAtom(providerFilterStore);
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isPending, isSuccess } = useQuery({
    queryKey: ["docustreams"],
    queryFn: async () => {
      return await getDocuStreamsForClinic({
        key: cookies.kreative_id_key,
      });
    },
  });

  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="docustreams" gradientType="regular" />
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
                DocuStreams across{" "}
                <span>{clinic.name ? clinic.name : "your clinic"}</span>
              </h1>
            )}
            {_providerFilter.filterValue !== "all" && (
              <h1 className="text-3xl font-bold pt-3 tracking-tight">
                DocuStreams for <span>{_providerFilter.provider}</span>
              </h1>
            )}
          </PageHeader>
          <DocuStreamsTable
            data={data}
            isPending={isPending}
            isSuccess={isSuccess}
            showingActive={true}
          />
        </Container>
      </div>
    </Authenticate>
  );
}

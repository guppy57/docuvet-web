import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCookies } from "react-cookie";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import Error from "@/components/Error";
import ApptPageSkeleton from "@/components/appointments/ApptPageSkeleton";
import DSProvider from "@/components/docustreams/docustreams_table/DSProvider";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { getDocuStreamById } from "@/lib/docustreams";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";
import React from "react";
import CalendarIcon from "@/components/CalendarIcon";
import getMonth from "@/lib/getMonth";
import Transcript from "@/components/docustreams/Transcript";
import Email from "@/components/docustreams/Email";
import Notes from "@/components/docustreams/Notes";

function getFormattedMinutes(minutes: number): string {
  if (minutes < 10) {
    return `0${minutes}`;
  }
  return minutes.toString();
}

function Page(): JSX.Element | undefined {
  const router = useRouter();
  const id = router.query.id;
  const tab = router.query.tab || "transcript";
  const [cookies] = useCookies(["kreative_id_key"]);

  const { isLoading, isError, isSuccess, data } = useQuery({
    queryKey: ["docustream", id],
    queryFn: async () => {
      const response = await getDocuStreamById({
        id: id!.toString(),
        key: cookies.kreative_id_key,
      });

      return response.docustream;
    },
  });

  if (isLoading) {
    return <ApptPageSkeleton />;
  }

  if (isError) {
    return <Error />;
  }

  if (isSuccess && data) {
    const start_time = new Date(data.start_time);
    const hours = start_time.getHours();
    const minutes = start_time.getMinutes();
    const month = start_time.getMonth();
    const date = start_time.getDate();
    const ampm = hours >= 12 ? "pm" : "am";
    const hours12 = hours > 12 ? hours - 12 : hours;
    const startTime = `${hours12}:${getFormattedMinutes(minutes)} ${ampm}`;
    const monthDate = getMonth(month).substring(0, 3);

    const end_time = data.time_uploaded;
    let endTime, endHours, endMinutes, endAmpm, endHours12, endTimeFormatted;
    if (end_time) {
      endTime = new Date(end_time);
      endHours = endTime.getHours();
      endMinutes = endTime.getMinutes();
      endAmpm = endHours >= 12 ? "pm" : "am";
      endHours12 = endHours > 12 ? endHours - 12 : endHours;
      endTimeFormatted = `${endHours12}:${getFormattedMinutes(
        endMinutes
      )} ${endAmpm}`;
    }

    const sec = data.length;

    return (
      <div>
        {tab && isSuccess && (
          <div>
            <Container>
              <Link
                href="/dash/docustreams"
                className="text-md text-neutrals-10 flex items-center space-x-2 pt-10 pb-4"
              >
                <CaretLeft size={13} weight="bold" />
                <span>DocuStreams</span>
              </Link>
              <div className="flex items-center space-x-3">
                <CalendarIcon
                  month={getMonth(new Date(data?.start_time).getMonth()).slice(
                    0,
                    3
                  )}
                  day={new Date(data?.start_time).getDate()}
                />
                <div className="space-y-0.5">
                  <h2 className="text-[26px] font-bold tracking-tight">
                    {data?.title}{" "}
                    <span className="text-neutrals-8 font-normal">for</span>{" "}
                    {data?.appointment_type.title}
                  </h2>
                  <div className="flex items-center space-x-2">
                    <p className="text-neutrals-7 font-medium text-lg">
                      <span className="text-neutrals-13">{startTime}</span>{" "}
                      {end_time && (
                        <span>
                          →{" "}
                          <span className="text-neutrals-13">
                            {endTimeFormatted}
                          </span>
                        </span>
                      )}{" "}
                      {sec && (
                        <span>
                          ·{" "}
                          <span className="text-neutrals-13">{`
                    ${Math.floor(sec / 60)}m ${sec % 60}s
                  `}</span>
                        </span>
                      )}
                    </p>
                    <DSProvider provider_id={data.provider_id} />
                  </div>
                </div>
              </div>
            </Container>
            <Tabs defaultValue={tab.toString()} className="w-full block">
              <div className="border-b-2 border-b-black/10 w-full pt-0">
                <Container>
                  <TabsList className="space-x-4 pt-6">
                    <TabsTrigger value="transcript">Transcript</TabsTrigger>
                    <TabsTrigger value="notes">AI Notes</TabsTrigger>
                    <TabsTrigger value="email">Email</TabsTrigger>
                  </TabsList>
                </Container>
              </div>
              <Container className="mt-6">
                <TabsContent value="transcript">
                  <Transcript
                    patientName={
                      data.patient
                        ? data.patient.name
                        : data.inferred_patient_name
                    }
                    patientSpecies={
                      data.patient
                        ? data.patient.species.name
                        : data.inferred_patient_species
                    }
                    patientIcon={data.patient ? data.patient.icon_int : 2}
                    docustream_id={data.id}
                  />
                </TabsContent>
                <TabsContent value="notes">
                  <Notes
                    patientName={
                      data.patient
                        ? data.patient.name
                        : data.inferred_patient_name
                    }
                    patientSpecies={
                      data.patient
                        ? data.patient.species.name
                        : data.inferred_patient_species
                    }
                    patientIcon={data.patient ? data.patient.icon_int : 2}
                    docustream_id={data.id}
                    appointment_type={data.appointment_type.title}
                  />
                </TabsContent>
                <TabsContent value="email">
                  <Email docustream_id={data.id} />
                </TabsContent>
              </Container>
            </Tabs>
          </div>
        )}
        {tab && isLoading && <div>Loading</div>}
      </div>
    );
  }
}

export default function SingleDocuStreamPage(): JSX.Element {
  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="docustreams" gradientType="regular" />
      <Page />
    </Authenticate>
  );
}

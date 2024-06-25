import { useRouter } from "next/router";
import { useQuery, QueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useCookies } from "react-cookie";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import Error from "@/components/Error";
import ApptPageSkeleton from "@/components/docustreams/ApptPageSkeleton";
import DSProvider from "@/components/docustreams/docustreams_table/DSProvider";
import {
  CaretLeft,
  SealCheck,
  FlagCheckered,
  Trash,
  PencilSimpleLine,
} from "@phosphor-icons/react/dist/ssr";
import { getDocuStreamById } from "@/lib/docustreams";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";
import StatusChangeButton from "@/components/docustreams/StatusChangeButton";
import React from "react";
import CalendarIcon from "@/components/CalendarIcon";
import getMonth from "@/lib/getMonth";
import Transcript from "@/components/docustreams/Transcript";
import Email from "@/components/docustreams/Email";
import Notes from "@/components/docustreams/Notes";
import { useQueryParam, StringParam, withDefault } from "use-query-params";
import EditDSButton from "@/components/docustreams/EditDSButton";
import DeleteDSButton from "@/components/docustreams/DeleteDSButton";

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
  const queryClient = new QueryClient();
  const [_tab, setTab] = useQueryParam(
    "tab",
    withDefault(StringParam, tab.toString())
  );

  const { isPending, isError, isSuccess, data } = useQuery({
    queryKey: ["docustreams", id],
    queryFn: async () => {
      const response = await getDocuStreamById({
        id: id!.toString(),
        key: cookies.kreative_id_key,
      });

      return response.docustream;
    },
  });

  function handleStatusChange() {
    queryClient.invalidateQueries({ queryKey: ["docustreams", id] });
    router.reload();
  }

  function handleTabChange(tab: string) {
    setTab(tab);
  }

  async function handleEdit() {
    await queryClient.invalidateQueries({ queryKey: ["docustreams", id] });
  }

  function handleDelete() {
    window.location.href = "/dash/docustreams";
  }

  if (isPending) {
    return <ApptPageSkeleton />;
  }

  if (isError) {
    return <Error />;
  }

  if (isSuccess && data) {
    const start_time = new Date(data.start_time);
    const hours = start_time.getHours();
    const minutes = start_time.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const hours12 = hours > 12 ? hours - 12 : hours;
    const startTime = `${hours12}:${getFormattedMinutes(minutes)} ${ampm}`;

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
                <span>Docustreams</span>
              </Link>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <CalendarIcon
                    month={getMonth(
                      new Date(data?.start_time).getMonth()
                    ).slice(0, 3)}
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

                <div className="flex space-x-4 flex-wrap text-black/70">
                  {data.status === "Ready" && (
                    <StatusChangeButton
                      docustreamId={data.id}
                      status="Completed"
                      toastMessage="DocuStream has been marked as complete."
                      parentCallback={handleStatusChange}
                    >
                      <div className="flex items-center justify-center space-x-1 hover:underline hover:cursor-pointer">
                        <SealCheck size={16} className="mr-1" weight={"bold"} />
                        Complete
                      </div>
                    </StatusChangeButton>
                  )}
                  {data.status === "Completed" && (
                    <StatusChangeButton
                      docustreamId={data.id}
                      status="Ready"
                      toastMessage="DocuStream has been moved back in review."
                      parentCallback={handleStatusChange}
                    >
                      <div className="flex items-center justify-center space-x-1 hover:underline hover:cursor-pointer">
                        <FlagCheckered
                          size={16}
                          className="mr-1"
                          weight={"bold"}
                        />
                        Set Reviewing
                      </div>
                    </StatusChangeButton>
                  )}
                  {id && (
                    <div className="text-md flex items-center justify-end space-x-4">
                      <EditDSButton
                        docustreamId={parseInt(id.toString())}
                        queryKey={["docustreams", id.toString()]}
                        parentCallback={handleEdit}
                      >
                        <div className="flex items-center justify-center space-x-1 hover:underline hover:cursor-pointer">
                          <PencilSimpleLine
                            size={16}
                            className="mr-1"
                            weight={"bold"}
                          />
                          Edit
                        </div>
                      </EditDSButton>
                      <DeleteDSButton
                        docustreamId={parseInt(id.toString())}
                        parentCallback={handleDelete}
                        isArchived={false}
                      >
                        <div className="flex items-center justify-center space-x-1 hover:underline hover:cursor-pointer">
                          <Trash size={16} className="mr-1" weight={"bold"} />
                          Delete
                        </div>
                      </DeleteDSButton>
                    </div>
                  )}
                </div>
              </div>
            </Container>
            <Tabs defaultValue={tab.toString()} className="w-full block">
              <div className="border-b-2 border-b-black/10 w-full pt-0">
                <Container>
                  <TabsList className="space-x-4 pt-6">
                    <TabsTrigger
                      onClick={() => handleTabChange("transcript")}
                      value="transcript"
                    >
                      Transcript
                    </TabsTrigger>
                    <TabsTrigger
                      onClick={() => handleTabChange("notes")}
                      value="notes"
                    >
                      Notes
                    </TabsTrigger>
                    <TabsTrigger
                      onClick={() => handleTabChange("email")}
                      value="email"
                    >
                      Email
                    </TabsTrigger>
                  </TabsList>
                </Container>
              </div>
              <Container className="mt-6">
                <TabsContent value="transcript">
                  <Transcript
                    patientName={
                      data.patient
                        ? data.patient.name
                        : data.inferred_patient_name || "Unknown"
                    }
                    patientSpecies={
                      data.patient
                        ? data.patient.species.name
                        : data.inferred_patient_species || "Unknown"
                    }
                    patientIcon={data.patient ? data.patient.icon_int : 2}
                    docustream_id={data.id}
                    provider_id={data.provider_id}
                    hasAudio={!data.is_audio_deleted}
                    summary={data.summary}
                  />
                </TabsContent>
                <TabsContent value="notes">
                  <Notes
                    patientName={
                      data.patient
                        ? data.patient.name
                        : data.inferred_patient_name || "Unknown"
                    }
                    patientSpecies={
                      data.patient
                        ? data.patient.species.name
                        : data.inferred_patient_species || "Unknown"
                    }
                    patientIcon={data.patient ? data.patient.icon_int : 2}
                    docustream_id={data.id}
                    appointment_type={data.appointment_type.title}
                    summary={data.summary}
                  />
                </TabsContent>
                <TabsContent value="email">
                  <Email
                    patientName={
                      data.patient
                        ? data.patient.name
                        : data.inferred_patient_name || "Unknown"
                    }
                    patientSpecies={
                      data.patient
                        ? data.patient.species.name
                        : data.inferred_patient_species || "Unknown"
                    }
                    patientIcon={data.patient ? data.patient.icon_int : 2}
                    docustream_id={data.id}
                    summary={data.summary}
                  />
                </TabsContent>
              </Container>
            </Tabs>
          </div>
        )}
        {tab && isPending && <div>Loading</div>}
      </div>
    );
  }
}

export default function SingleDocuStreamPage(): JSX.Element {
  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <div className="bg-green-gradient bg-cover bg-no-repeat min-h-screen pb-24">
        <Navbar activeLink="docustreams" gradientType="regular" />
        <Page />
      </div>
    </Authenticate>
  );
}

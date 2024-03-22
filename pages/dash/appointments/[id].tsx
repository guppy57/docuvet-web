import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCookies } from "react-cookie";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import Error from "@/components/Error";
import ApptPageSkeleton from "@/components/appointments/ApptPageSkeleton";
import RecordManager from "@/components/appointments/RecordManager";
import TranscriptManager from "@/components/appointments/TranscriptManager";
import Email from "@/components/appointments/Email";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { getAppointmentById } from "@/lib/appointments";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";
import React from "react";
import CalendarIcon from "@/components/CalendarIcon";
import getMonth from "@/lib/getMonth";

function Page(): JSX.Element | undefined {
  const router = useRouter();
  const id = router.query.id;
  const tab = router.query.tab || "transcript";
  const [cookies] = useCookies(["kreative_id_key"]);

  const { isLoading, isError, isSuccess, data, error } = useQuery({
    queryKey: ["appointment", id],
    queryFn: async () => {
      const appointment = await getAppointmentById({
        id: id?.toString(),
        key: cookies.kreative_id_key,
      });
      console.log(appointment);
      return appointment;
    },
  });

  if (isLoading) {
    return <ApptPageSkeleton />;
  }

  if (isError) {
    return <Error />;
  }

  if (isSuccess) {
    return (
      <div>
        {tab && isSuccess && (
          <div>
            <Container>
              <Link
                href="/dash/appointments"
                className="text-md text-neutrals-10 flex items-center space-x-2 pt-10 pb-4"
              >
                <span>Appointments</span>
                <CaretRight size={13} weight="bold" />
              </Link>
              <div className="flex items-center space-x-3">
                <CalendarIcon
                  month={getMonth(new Date(data?.start_time).getMonth()).slice(
                    0,
                    3
                  )}
                  day={new Date(data?.start_time).getDate()}
                />
                <h2 className="text-3xl font-bold tracking-tight">{`Appointment with ${data?.customer.first_name} ${data?.customer.last_name}`}</h2>
              </div>
            </Container>
            <Tabs defaultValue={tab.toString()} className="w-full block">
              <div className="border-b-2 border-b-black/10 w-full pt-0">
                <Container>
                  <TabsList className="space-x-4 pt-6">
                    <TabsTrigger value="transcript">Transcript</TabsTrigger>
                    <TabsTrigger value="record">Medical record</TabsTrigger>
                    <TabsTrigger value="email">Email</TabsTrigger>
                  </TabsList>
                </Container>
              </div>
              <Container className="mt-6">
                <TabsContent value="transcript">
                  <TranscriptManager
                    appointment_id={data?.id}
                    patient_ids={data.appointment_patients.map(
                      (patient: any) => {
                        return {
                          id: patient.patient.id,
                          name: patient.patient.name,
                          icon_int: patient.patient.icon_int,
                          species_name: patient.patient.species.name,
                          appointment_type: patient.appointment_type.title,
                        };
                      }
                    )}
                  />
                </TabsContent>
                <TabsContent value="record">
                  <RecordManager
                    appointment_id={data?.id}
                    patient_ids={data.appointment_patients.map(
                      (patient: any) => {
                        return {
                          id: patient.patient.id,
                          name: patient.patient.name,
                          icon_int: patient.patient.icon_int,
                          species_name: patient.patient.species.name,
                          appointment_type: patient.appointment_type.title,
                        };
                      }
                    )}
                  />
                </TabsContent>
                <TabsContent value="email">
                  <Email appointment_id={data?.id} />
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

export default function SingleAppointmentPage(): JSX.Element {
  return (
    <Authenticate permissions={["DOCUVET_SUBSCRIBER"]}>
      <Navbar activeLink="appointments" gradientType="regular" />
      <Page />
    </Authenticate>
  );
}

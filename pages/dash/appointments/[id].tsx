import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCookies } from "react-cookie";
import Authenticate from "@/components/Authenticate";
import Navbar from "@/components/Navbar";
import Container from "@/components/Container";
import Error from "@/components/Error";
import ApptPageSkeleton from "@/components/appointments/ApptPageSkeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import RecordManager from "@/components/appointments/RecordManager";
import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import { getAppointmentById } from "@/lib/appointments";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs2";
import React from "react";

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
              <div>
                <h2 className="text-3xl font-bold tracking-tight">{`Appointment with ${data?.customer.first_name} ${data?.customer.last_name}`}</h2>
                {/* <div className="flex space-x-3 items-center text-lg">
                  <p className="text-neutrals-7">for</p>
                  {data?.appointment_patients.length > 1 ? (
                    <div className="flex -space-x-2 items-center">
                      {data?.appointment_patients.map(
                        (appointmentPatient: any, index: number) => (
                          <Avatar key={index} className="w-6 h-6 text-sm">
                            <AvatarImage
                              src={`/patients/${appointmentPatient.patient.species.name.toLowerCase()}/${appointmentPatient.patient.species.name.toLowerCase()}_${appointmentPatient.patient.icon_int.toString()}.svg`}
                              alt={`${appointmentPatient.patient.name} avatar photo`}
                            />
                            <AvatarFallback>
                              {appointmentPatient.patient.name}
                            </AvatarFallback>
                          </Avatar>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="flex space-x-2 items-center">
                      <Avatar className="w-6 h-6 text-sm">
                        <AvatarImage
                          src={`/patients/${data?.appointment_patients[0].patient.species.name.toLowerCase()}/${data?.appointment_patients[0].patient.species.name.toLowerCase()}_${data?.appointment_patients[0].patient.icon_int.toString()}.svg`}
                          alt={`${data?.appointment_patients[0].patient.name} avatar photo`}
                        />
                        <AvatarFallback>
                          {data?.appointment_patients[0].patient.name.slice(
                            0,
                            2
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-neutrals-13 font-medium tracking-tight">
                        {data?.appointment_patients[0].patient.name}
                      </p>
                    </div>
                  )}
                </div> */}
              </div>
            </Container>
            <Tabs defaultValue={tab.toString()} className="w-full block">
              <div className="border-b-2 border-b-black/10 w-full pt-0">
                <Container>
                  <TabsList className="space-x-4 pt-6">
                    {/* <TabsTrigger value="transcript">Transcript</TabsTrigger> */}
                    <TabsTrigger value="record">Medical record</TabsTrigger>
                    {/* <TabsTrigger value="email">Email</TabsTrigger> */}
                  </TabsList>
                </Container>
              </div>
              <Container className="mt-6">
                {/* <TabsContent value="transcript">
                  <div>Transcript</div>
                </TabsContent> */}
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
                {/* <TabsContent value="email">
                  <div>Email</div>
                </TabsContent> */}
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

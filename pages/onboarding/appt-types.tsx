import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";
import AppointmentTypesManager from "@/components/appointment_types/AppointmentTypesManager";
import { accountStore } from "@/stores/account";
import { useAtom } from "jotai";

export default function ApptTypesOnboarding() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Clinic details", status: "complete" },
    { id: "Step 3", name: "Appt types", status: "current" },
    { id: "Step 4", name: "Team members", status: "upcoming" },
    { id: "Step 5", name: "Free trial 🎉", status: "upcoming" },
  ]);

  useEffect(() => {
    if (!account.roles) return;

    for (let i = 0; i < account.roles.length; i++) {
      if (account.roles[i].rid === "DOCUVET_SUBSCRIBER") {
        router.push("/dash/appointments");
      }
    }
  }, [account, router]);

  return (
    <div>
      <Authenticate permissions={["DOCUVET_ORG_ADMIN"]}>
        <Navbar gradientStyle="2" />
        <Container>
          <Steps steps={steps} />
          <div className="mb-4">
            <span className="text-brand-forrest px-4 py-[6px] rounded-full border border-brand-forrest">
              Customize your records
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight pb-3">
            Appointment Types dictates what information you want in your medical
            records for your providers.
          </h1>
          <h2 className="font-medium text-xl pb-6 tracking-tight text-neutrals-8">
            We went ahead and got you started with a few based on your
            Clinic&apos;s specialty. You can add more or edit the existing ones
            to fit your needs!
          </h2>
          <div className="py-6">
            <AppointmentTypesManager isAdmin={true} />
          </div>
          <div className="flex justify-end pt-6 pb-24">
            <Button
              onClick={() => router.push("/onboarding/team")}
              className="flex items-center space-x-2"
              animated
            >
              Continue
              <ArrowRight weight="bold" className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Container>
      </Authenticate>
    </div>
  );
}

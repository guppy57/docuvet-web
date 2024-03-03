import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";
import AppointmentTypesManager from "@/components/appointment_types/AppointmentTypesManager";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";

export default function ApptTypesOnboardingMember() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [isAdmin, setIsAdmin] = useState(false);
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Your profile", status: "complete" },
    { id: "Step 3", name: "Appt types", status: "current" },
  ]);

  useEffect(() => {
    if (!account.roles) return;

    account.roles.forEach((role) => {
      if (role.rid === "DOCUVET_ORG_ADMIN") {
        setIsAdmin(true);
      }
    });
  }, [account]);

  return (
    <div>
      <Authenticate permissions={["DOCUVET_BASE"]}>
        <Navbar gradientStyle="2" />
        <Container>
          <Steps steps={steps} />
          <div className="mb-4">
            <span className="text-brand-forrest px-4 py-[6px] rounded-full border border-brand-forrest">
              Your appointment types
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight pb-3">
            These are your clinic&apos;s Appointment Types. They dictate what
            information is shown in your medical records.
          </h1>
          <h2 className="font-medium text-xl pb-6 tracking-tight text-neutrals-8">
            Administrators can add more or edit the existing ones to fit your
            clinic&apos;s needs!
          </h2>
          <div className="py-6">
            <AppointmentTypesManager isAdmin={isAdmin} />
          </div>
          <div className="flex justify-end pt-6 pb-24">
            <Button
              onClick={() => router.push("/onboarding/welcome")}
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

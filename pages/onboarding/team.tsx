import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";
import TeamSection from "@/components/settings/TeamSection";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";

export default function TeamOnboarding() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Clinic details", status: "complete" },
    { id: "Step 3", name: "Appt types", status: "complete" },
    { id: "Step 4", name: "Team members", status: "current" },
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
              Invite your team
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight pb-6">
            Let&apos;s get your team on board to start using Kreative DocuVet to
            cut down 70-90% of their time on medical records!
          </h1>
          <p className="pb-12">
            <p className="mb-4">
              You can add providers, non-providers, and additional
              administrators for your Clinic.
            </p>
            <ul className="list-disc space-y-2 pl-4">
              <li>
                <span className="font-bold">All users</span> will have access to
                DocuVet&apos;s web application to manage and view appointments,
                customers, and patients.
              </li>
              <li>
                <span className="font-bold">Providers</span> are the only ones
                who will be able to record audio and generate appointments.
                Providers are the only users that are billed on your
                subscription.
              </li>
              <li>
                <span className="font-bold">Administrators</span> (you&apos;re
                the first one!) are the only ones who can edit clinic details,
                add or remove users, and manage billing.
              </li>
            </ul>
          </p>
          <TeamSection isAdmin={true} isSubscribed={false} />
          <div className="flex justify-between pt-6">
            <Button
              variant={"ghost"}
              onClick={() => router.push("/onboarding/appt-types")}
              className="flex items-center space-x-2"
              animated
            >
              <ArrowLeft weight="bold" className="w-4 h-4 mr-2" />
              Go back
            </Button>
            <Button
              onClick={() => router.push("/onboarding/free-trial")}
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

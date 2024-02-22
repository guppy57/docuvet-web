import { useState } from "react";
import { useRouter } from "next/router";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { useCookies } from "react-cookie";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";
import FreeTrialCard from "@/components/onboarding/FreeTrialCard";

export default function FreeTrialOnboarding() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Clinic details", status: "complete" },
    { id: "Step 3", name: "Team members", status: "complete" },
    { id: "Step 4", name: "Appt types", status: "complete" },
    { id: "Step 5", name: "Free trial 🎉", status: "current" },
  ]);

  return (
    <div>
      <Authenticate permissions={["DOCUVET_ORG_ADMIN"]}>
        <Navbar />
        <Container>
          <Steps steps={steps} />
          <div className="mb-4">
            <span className="text-brand-forrest px-4 py-[6px] rounded-full border border-brand-forrest">
              Activate your free trial
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight pb-12">
            You&apos;re clinic is almost done setting up. Last step is to
            activate your free trial! 🎉
          </h1>
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-1 text-sm flex flex-col justify-between">
              <p>
                You will have <span className="font-bold">free access</span> to
                all of Kreative DocuVet&apos;s features and upcoming releases
                for <span className="font-bold">14 days risk-free</span> and no
                credit card required. <br />
                <br />
                You can add a payment method at anytime to continue your service
                after the trial. If no payment method is added, the service will
                pause. <br />
                <br />
                You will only be billed for the number of{" "}
                <span className="font-bold">providers</span> you invite to the
                platform. Removing or adding providers will prorate your invoice
                for the billing period.
              </p>
              <div>
                <Button
                  variant={"ghost"}
                  onClick={() => router.push("/onboarding/team")}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft weight="bold" className="w-4 h-4 mr-2" />
                  Go back
                </Button>
              </div>
            </div>
            <div className="col-span-2">
              <FreeTrialCard providers={2} />
            </div>
          </div>
        </Container>
      </Authenticate>
    </div>
  );
}

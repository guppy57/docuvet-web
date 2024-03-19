import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { getSubscription } from "@/lib/stripe";
import { useCookies } from "react-cookie";
import SubscriptionCard from "@/components/settings/SubscriptionCard";
import { SubscriptionCardSkeleton } from "@/components/settings/SettingsSkeleton";

interface ConfirmCancellationProps {
  setStep: (step: number) => void;
}

export default function ConfirmCancellation(props: ConfirmCancellationProps) {
  const router = useRouter();
  const [cookies] = useCookies(["kreative_id_key"]);

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      const data = await getSubscription({
        key: cookies.kreative_id_key,
      });
      console.log(data);
      return data;
    },
  });

  function handleExit() {
    router.push("/dash/settings?tab=billing");
  }

  async function handleCancel() {
    console.log("cancelling...");
    props.setStep(3);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        Confirm your cancellation
      </h1>
      <p className="text-md text-neutrals-7 pb-6 pt-3 font-medium tracking-tight">
        <span className="text-brand-forrest font-bold">
          Please confirm the details to below before cancelling.
        </span>{" "}
        If you have any questions or second thoughts, please reach out to us
        using Intercom in the bottom right corner.
      </p>
      {isLoading && <SubscriptionCardSkeleton />}
      {isSuccess && data && (
        <SubscriptionCard
          plan_type={data.plan_type}
          price={data.price}
          quantity={data.quantity}
          status={data.status}
          daysLeft={data.daysLeft}
          trialEndHuman={data.trialEndHuman}
        />
      )}
      {isSuccess && data !== null && (
        <div>No active subscription</div>
      )}
      <div className="flex items-center justify-end space-x-3 pt-12">
        <Button variant={"ghost"} disabled={!isSuccess} onClick={handleCancel}>
          Yes, cancel my plan
        </Button>
        <Button onClick={handleExit}>No, take me back</Button>
      </div>
    </div>
  );
}

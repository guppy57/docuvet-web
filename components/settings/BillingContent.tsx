import { Button } from "@/components/ui/button";
import SectionDivider from "../SectionDivider";
import { ArrowLineUpRight } from "@phosphor-icons/react/dist/ssr";

export default function BillingContent() {
  function handleGoToStripe() {
    window.location.href = "#";
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <h2 className="pb-2 text-2xl font-bold tracking-tight">
            Your subscriptions
          </h2>
          <p className="text-md text-neutrals-10 tracking-tight">
            These are your active subscriptions and will all be billed in the
            same billing cycle for your clinic. You can update or cancel your
            subscription at any time.
          </p>
        </div>
        <div className="col-span-2"></div>
      </div>
      <SectionDivider />

      <div className="grid grid-cols-3 gap-0">
        <div className="col-span-2">
          <h2 className="pb-2 text-2xl font-bold tracking-tight">
            Manage your billing
          </h2>
          <p className="text-md text-neutrals-10 tracking-tight mb-6">
            We leverage Stripe&apos;s enterprise-ready and trusted platform to
            manage our customer&apos;s billing information and subscriptions.
            You can manage that information on Stripe.
          </p>
          <Button
            variant="default"
            className="flex items-center justify-center"
            onClick={handleGoToStripe}
          >
            Go to Stripe
            <ArrowLineUpRight weight="bold" className="ml-2 -mb-0.5 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

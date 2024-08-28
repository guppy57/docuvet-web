import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check } from "@phosphor-icons/react/dist/ssr";
import { useCookies } from "react-cookie";
import { createSubscription } from "@/lib/stripe";
import { motion } from "framer-motion";

interface FreeTrialCardProps {
  providers: number;
}

interface PriceDetailsProps {
  price: number;
  providers: number;
  frequency: "monthly" | "annual";
}

interface CheckItemProps {
  text: string;
}

function CheckItem(props: CheckItemProps) {
  return (
    <div className="flex items-center space-x-2">
      <Check weight="bold" className="text-brand-seafoam" size={20} />
      <p className="font-medium tracking-tight">{props.text}</p>
    </div>
  );
}

function PriceDetails(props: PriceDetailsProps) {
  const router = useRouter();
  const [spinner, setSpinner] = useState(false);
  const totalPrice = props.price * props.providers;
  const [cookies] = useCookies(["kreative_id_key"]);

  // create endDate using todays date + 14 days and make it human readable
  const today = new Date();
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + 14);
  const endDateString = endDate.toDateString();

  const handleButtonClick = async () => {
    setSpinner(true);
    console.log("activating free trial");
    await createSubscription({
      key: cookies.kreative_id_key,
      frequency: props.frequency,
    });
    setSpinner(false);
    router.push("/onboarding/welcome");
  };

  return (
    <div>
      <div className="flex items-end space-x-1">
        <h3 className="bg-gradient-to-r from-brand-seafoam to-brand-medicalblue inline-block text-transparent bg-clip-text text-6xl font-bold">{`$${props.price}`}</h3>
        {props.frequency === "monthly" && (
          <p className="text-neutrals-7 font-medium">per month</p>
        )}
        {props.frequency === "annual" && (
          <div className="flex space-x-2 items-center">
            <p className="text-neutrals-7 font-medium">per month</p>
            <span className="bg-brand-forrest px-2.5 py-0.5 text-white rounded-full text-[12px] font-medium italic">
              Save 25%
            </span>
          </div>
        )}
      </div>
      <div className="text-neutrals-8 mt-8 mb-4">
        {props.frequency === "monthly" && (
          <p>
            Your free trial will end on{" "}
            <span className="font-bold">{endDateString}</span>. Then,
            you&apos;ll be billed monthly at{" "}
            <span className="font-bold">${totalPrice}/month</span> for{" "}
            <span className="font-bold">{props.providers} provider(s)</span>.
          </p>
        )}
        {props.frequency === "annual" && (
          <p>
            Your free trial will end on{" "}
            <span className="font-bold">{endDateString}</span>. Then,
            you&apos;ll be billed annually at{" "}
            <span className="font-bold">${totalPrice * 12}/year</span> for{" "}
            <span className="font-bold">{props.providers} provider(s)</span>.
          </p>
        )}
      </div>
      <div className="space-y-2">
        <CheckItem text="Priority support" />
        <CheckItem text="Full access to Kreative DocuVet" />
        <CheckItem text="Unlimited notes" />
      </div>
      <div className="mt-8">
        <Button
          size="lg"
          className="transition ease-in-out w-full shadow-xl hover:shadow-2xl text-lg py-7"
          onClick={handleButtonClick}
          animated
          fullWidth
        >
          {spinner ? (
            <div className="flex justify-center items-center space-x-3">
              <motion.span
                className="flex items-center w-5 h-5 border-2 border-white border-t-brand-forrest rounded-full"
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "linear",
                }}
                role="status"
              />
              <span>Activating...</span>
            </div>
          ) : (
            "Activate my 14-day free trial"
          )}
        </Button>
        <p className="text-center text-neutrals-8 text-[12px] mt-3">
          By activating your trial and completing your setup, you are agreeing
          to our{" "}
          <Link
            href="https://kreativedocuvet.com/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-deepocean font-medium hover:underline"
          >
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link
            href="https://kreativedocuvet.com/terms-of-use"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-deepocean font-medium hover:underline"
          >
            Terms of Use
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function FreeTrialCard(props: FreeTrialCardProps) {
  return (
    <div className="p-6 border-2 border-neutrals-4 rounded-xl bg-white/70 backdrop-blur-md">
      <Tabs defaultValue="annual">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-sm font-medium text-neutrals-7">
              Your free trial for
            </p>
            <h2 className="text-xl font-bold tracking-tighter">
              Kreative DocuVet Pro
            </h2>
          </div>
          <div>
            <TabsList className="grid grid-cols-2 text-xs">
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
              <TabsTrigger value="annual">Annual</TabsTrigger>
            </TabsList>
          </div>
        </div>
        <TabsContent value="monthly">
          <PriceDetails
            price={199}
            providers={props.providers}
            frequency="monthly"
          />
        </TabsContent>
        <TabsContent value="annual">
          <PriceDetails
            price={149}
            providers={props.providers}
            frequency="annual"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

import Image from "next/image";

interface SubscriptionCardProps {
  plan_type: "monthly" | "annually";
  price: number;
  quantity: number;
}

export default function SubscriptionCard(props: SubscriptionCardProps) {
  return (
    <div className="p-6 border-2 border-neutrals-5 rounded-xl bg-neutrals-2">
      <div className="flex justify-between items-center mb-3">
        <div className="flex justify-start items-center space-x-2">
          <Image
            src="https://res.cloudinary.com/dlazo25rt/image/upload/v1708364309/kreativedocuvet.com/docuvet-app-icon-big_lubnm3.png"
            width={28}
            height={28}
            alt="Kreative DocuVet app icon in hybrid colorway "
          />
          <h3 className="text-xl font-bold tracking-tight">
            Kreative DocuVet Pro
          </h3>
        </div>
        <span className="text-[10px] py-1 px-4 rounded-full bg-seafoam-100 text-seafoam-900 font-bold">
          {props.plan_type === "monthly" ? "MONTHLY" : "ANNUAL"}
        </span>
      </div>
      <p className="text-sm text-neutrals-10">
        {`Your subscription is billed ${props.plan_type} at `}
        <span className="font-bold">{`$${props.price}/${
          props.plan_type === "monthly" ? "month" : "year"
        } `}</span>
        for <span className="font-bold">{`${props.quantity} providers.`}</span>
      </p>
    </div>
  );
}

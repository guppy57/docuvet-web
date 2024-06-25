import { Sparkle } from "@phosphor-icons/react/dist/ssr";

export default function Summary(props: { summary?: string }) {
  return (
    <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full px-5 py-3 mb-2">
      <div className="flex justify-start items-start text-brand-deepocean py-1">
        <Sparkle size={18} weight="bold" className="mr-1 pt-1" />
        <p className="text-sm font-medium">Summary</p>
      </div>
      <p className="font-medium tracking-tight text-md">
        {props.summary && props.summary !== "" && props.summary !== "NA" ? (
          props.summary
        ) : (
          <p className="text-neutrals-10 italic">
            Unavailable for this Docustream
          </p>
        )}
      </p>
    </div>
  );
}

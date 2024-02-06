import {
  Record,
  Clock,
  Notepad,
  FlagCheckered,
} from "@phosphor-icons/react/dist/ssr";

export default function ApptSheetStatus({
  status,
}: {
  status: string;
}): JSX.Element | undefined {
  if (status === "Not started") {
    return (
      <div className="space-x-2 flex items-center">
        <p className="text-neutrals-7">has</p>
        <div className="flex space-x-1 items-center">
          <Record weight="bold" className="w-5 h-5" />
          <p className="text-neutrals-13 font-medium tracking-tight">
            Not started
          </p>
        </div>
      </div>
    );
  } else if (status === "In progress") {
    return (
      <div className="space-x-2 flex items-center">
        <p className="text-neutrals-7">is</p>
        <div className="flex space-x-1 items-center">
          <Clock weight="bold" className="w-5 h-5 -mb-0.5 text-[#A68204]" />
          <p className="text-[#A68204] font-medium tracking-tight">
            In progress
          </p>
        </div>
      </div>
    );
  } else if (status === "Generating") {
    return (
      <div className="space-x-2 flex items-center">
        <p className="text-neutrals-7">is</p>
        <div className="flex space-x-1 items-center">
          <Notepad
            weight="bold"
            className="w-5 h-5 -mb-0.5 text-medicalblue-700"
          />
          <p className="text-medicalblue-700 font-medium tracking-tight">
            Generating record
          </p>
        </div>
      </div>
    );
  } else if (status === "Completed") {
    return (
      <div className="space-x-2 flex items-center">
        <p className="text-neutrals-7">has</p>
        <div className="flex space-x-1 items-center">
          <FlagCheckered
            weight="bold"
            className="w-5 h-5 -mb-0.5 text-seafoam-700"
          />
          <p className="text-seafoam-700 font-medium tracking-tight">
            Completed
          </p>
        </div>
      </div>
    );
  }
}

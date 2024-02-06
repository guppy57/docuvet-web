import {
  Record,
  Clock,
  Notepad,
  FlagCheckered,
} from "@phosphor-icons/react/dist/ssr";

export default function ApptCardStatus({
  status,
}: {
  status: string;
}): JSX.Element | undefined {
  if (status === "Not started") {
    return (
      <div>
        <div className="px-3 py-1 rounded-full bg-neutrals-4 flex justify-center items-center">
          <Record weight="bold" className="w-4 h-4" />
          <p className="ml-2 text-sm font-medium">Not started</p>
        </div>
      </div>
    );
  } else if (status === "In progress") {
    return (
      <div>
        <div className="px-3 py-1 rounded-full bg-[#ECE2BE] flex justify-center items-center">
          <Clock weight="bold" className="w-4 h-4 text-[#A68204] -mb-0.5" />
          <p className="ml-2 text-sm font-bold text-[#A68204]">In progress</p>
        </div>
      </div>
    );
  } else if (status === "Generating") {
    return (
      <div>
        <div className="px-3 py-1 rounded-full bg-medicalblue-50 flex justify-center items-center">
          <Notepad weight="bold" className="w-4 h-4 text-medicalblue-700" />
          <p className="ml-2 text-sm font-bold text-medicalblue-700">
            Generating record
          </p>
        </div>
      </div>
    );
  } else if (status === "Completed") {
    return (
      <div>
        <div className="px-3 py-1 rounded-full bg-seafoam-50 flex justify-center items-center">
          <FlagCheckered weight="bold" className="w-4 h-4 text-seafoam-700" />
          <p className="ml-2 text-sm font-bold text-seafoam-700">Completed</p>
        </div>
      </div>
    );
  }
}

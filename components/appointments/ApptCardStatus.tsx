import { Record } from "@phosphor-icons/react/dist/ssr";

export default function ApptCardStatus({
  status,
}: {
  status: string;
}): JSX.Element | undefined {
  if (status === "not_started") {
    return (
      <div>
        <div className="px-3 py-1 rounded-md border border-neutrals-8 flex justify-center items-center">
          <Record className="w-4 h-4" />
          <p className="ml-2 text-sm">Not Started</p>
        </div>
      </div>
    );
  } else if (status === "started") {
    return (
      <div>
        <div className="px-3 py-1 rounded-md border border-neutrals-8 flex justify-center items-center">
          <Record className="w-4 h-4" />
          <p className="ml-2 text-sm">Not Started</p>
        </div>
      </div>
    );
  } else if (status === "in_progress") {
    return (
      <div>
        <div className="px-3 py-1 rounded-md border border-neutrals-8 flex justify-center items-center">
          <Record className="w-4 h-4" />
          <p className="ml-2 text-sm">Not Started</p>
        </div>
      </div>
    );
  } else if (status === "generating") {
    return (
      <div>
        <div className="px-3 py-1 rounded-md border border-neutrals-8 flex justify-center items-center">
          <Record className="w-4 h-4" />
          <p className="ml-2 text-sm">Not Started</p>
        </div>
      </div>
    );
  } else if (status === "completed") {
    return (
      <div>
        <div className="px-3 py-1 rounded-md border border-neutrals-8 flex justify-center items-center">
          <Record className="w-4 h-4" />
          <p className="ml-2 text-sm">Not Started</p>
        </div>
      </div>
    );
  }
}

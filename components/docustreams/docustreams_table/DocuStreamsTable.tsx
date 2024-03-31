import _ from "lodash";
import { columns } from "./columns";
import { DataTable } from "./data-table";
import { useQuery } from "@tanstack/react-query";
import { getDocuStreamsForClinic } from "@/lib/docustreams";
import { useCookies } from "react-cookie";
import TableSkeleton from "@/components/TableSkeleton";
import {
  ArrowsDownUp,
  MicrophoneStage,
  FlagCheckered,
  SealCheck,
  Brain,
  DotsThree,
} from "@phosphor-icons/react/dist/ssr";

export default function DocuStreamsTable() {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["docustreams"],
    queryFn: async () => {
      return await getDocuStreamsForClinic({
        key: cookies.kreative_id_key,
      });
    },
  });

  return (
    <div>
      {isLoading && <TableSkeleton count={15} />}
      {isSuccess && data && (
        <div>
          <div className="mb-10 mt-6">
            <div className="flex items-center justify-start rounded-full space-x-1.5 text-medicalblue-600 mb-6">
              <MicrophoneStage weight="bold" className="h-6 w-6" />
              <span className="text-xl font-bold">In Progress</span>
            </div>
            <DataTable
              hideSearch={true}
              hidePagination={true}
              columns={columns}
              data={_.filter(data?.docustreams, (docustream) => {
                return docustream.status === "In Progress";
              })}
            />
          </div>
          <div className="mb-10">
            <div className="flex items-center justify-start rounded-full space-x-1.5 text-medicalblue-700 mb-6">
              <Brain weight="bold" className="h-6 w-6" />
              <span className="text-xl font-bold">Generating</span>
            </div>
            <DataTable
              hideSearch={true}
              hidePagination={true}
              columns={columns}
              data={_.filter(data?.docustreams, (docustream) => {
                return docustream.status === "Generating";
              })}
            />
          </div>
          <div className="mb-0">
            <div className="flex items-center justify-start rounded-full space-x-1.5 text-seafoam-700 mb-6">
              <FlagCheckered weight="bold" className="h-6 w-6" />
              <span className="text-xl font-bold">Ready for review</span>
            </div>
            <DataTable
              hideSearch={true}
              columns={columns}
              data={_.filter(data?.docustreams, (docustream) => {
                return docustream.status === "Ready";
              })}
            />
          </div>
          <div>
            <div className="flex items-center justify-start rounded-full space-x-1.5 text-[#4DAE2A] mb-6">
              <SealCheck weight="bold" className="h-6 w-6" />
              <span className="text-xl font-bold">Marked complete</span>
            </div>
            <DataTable
              hideSearch={true}
              columns={columns}
              data={_.filter(data?.docustreams, (docustream) => {
                return docustream.status === "Completed";
              })}
            />
          </div>
        </div>
      )}
    </div>
  );
}

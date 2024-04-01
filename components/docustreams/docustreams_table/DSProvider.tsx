import _ from "lodash";
import { useQuery } from "@tanstack/react-query";
import { getProviders } from "@/lib/users";
import { useCookies } from "react-cookie";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function DSRowRight({
  provider_id,
  className,
}: {
  provider_id: number;
  className?: string;
}) {
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data, isSuccess, isLoading } = useQuery({
    queryKey: ["providers"],
    queryFn: async () => {
      const data = await getProviders({ key: cookies.kreative_id_key });
      return _.keyBy(data.providers, "ksn");
    },
  });

  if (isLoading) {
    return <Skeleton className="w-12 h-3" />;
  }

  if (isSuccess && data) {
    return (
      <div className={className}>
        <div className="flex items-center space-x-2 text-neutrals-8">
          <span>by</span>
          <div className="flex items-center space-x-1.5">
            <Avatar className="h-5 w-5 text-sm">
              <AvatarImage
                src={data[provider_id].profilePicture}
                alt={`${data[provider_id].firstName} ${data[provider_id].lastName} avatar photo`}
              />
              <AvatarFallback>
                {data[provider_id].firstName.charAt(0)}
                {data[provider_id].lastName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-neutrals-13 font-medium">
              {data[provider_id].prefix === "Dr." ? "Dr. " : ""}
              {`${data[provider_id].firstName} ${data[provider_id].lastName}`}
            </span>
          </div>
        </div>
      </div>
    );
  }
}

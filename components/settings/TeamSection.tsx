import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { Plus, CrownSimple, DotsThree } from "@phosphor-icons/react/dist/ssr";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getAccountList, removeUser } from "@/lib/users";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import TableSkeleton from "@/components/TableSkeleton";
import Table from "@/components/Table";
import IAccount from "@/types/IAccount";
import IAccountRole from "@/types/IAccountRole";

interface TeamSectionProps {
  isAdmin: boolean;
}

export default function TeamSection(props: TeamSectionProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [account] = useAtom(accountStore);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isLoading, isSuccess } = useQuery({
    queryKey: ["team"],
    queryFn: async () => {
      const data = await getAccountList({
        key: cookies.kreative_id_key,
      });

      let users: any[] = [];

      data.users.forEach((user: IAccount) => {
        const labels: any[] = [];

        user.roles.forEach((role: IAccountRole) => {
          if (role.rid === "DOCUVET_ORG_ADMIN") {
            labels.push({
              icon: (
                <CrownSimple className="h-4 w-4 text-[#CA7428]" weight="bold" />
              ),
              label: "Admin",
              color: "bg-[#CA7428]/15 text-[#CA7428]",
            });
          }
          if (role.rid === "DOCUVET_PROVIDER") {
            labels.push({
              icon: null,
              label: "Provider",
              color: "bg-seafoam-50 text-brand-forrest",
            });
          }
          if (role.rid === "DOCUVET_NONPROVIDER") {
            labels.push({
              icon: null,
              label: "Nonprovider",
              color: "bg-medicalblue-50 text-brand-deepocean",
            });
          }
        });

        users.push({
          ksn: user.ksn,
          avatar_url: user.profilePicture,
          mainText: `${user.firstName} ${user.lastName}`,
          supportingText: user.email,
          labels,
        });
      });

      return users;
    },
  });

  const removeMember = useMutation({
    mutationFn: async ({ ksn }: { ksn: number }) => {
      return removeUser({ ksn, key: cookies.kreative_id_key });
    },
    onSuccess: async (data) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });

      toast({
        title: "Member removed",
        description: "Your clinics users and billing have been updated.",
      });
    },
  });

  function getDropdownMenu(ksn: number, isSelf: boolean) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <DotsThree className="h-5 w-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Manage user</DropdownMenuLabel>
          <DropdownMenuItem>Edit roles</DropdownMenuItem>
          {isSelf ? null : (
            <DropdownMenuItem
              onClick={() => removeMember.mutate({ ksn })}
              className="hover:cursor-pointer"
            >
              <span className="text-red-600 font-medium">Remove user</span>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <h2 className="pb-2 text-2xl font-bold tracking-tight">Team</h2>
        <div className="flex justify-end">
          <Button
            variant="ghost"
            disabled={!props.isAdmin}
            className="flex items-center justify-center"
          >
            <Plus weight="bold" className="mr-2 h-4 w-4" />
            New member
          </Button>
        </div>
      </div>
      {isLoading && <TableSkeleton count={5} />}
      {isSuccess && (
        <Table
          pagination={false}
          items={data?.map((user: any) => ({
            avatar_url: user.avatar_url,
            mainText: user.mainText,
            supportingText: user.supportingText,
            labels: user.labels,
            rightComponent: getDropdownMenu(user.ksn, user.ksn === account.ksn),
          }))}
        />
      )}
    </div>
  );
}

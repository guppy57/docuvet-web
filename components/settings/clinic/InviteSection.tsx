import { useState } from "react";
import NewMemberButton from "../NewMemberButton";
import { Button } from "@/components/ui/button";
import { getClinicInvites, cancelInvite } from "@/lib/invites";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import TableSkeleton from "@/components/TableSkeleton";
import Table from "@/components/Table";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { DotsThree } from "@phosphor-icons/react/dist/ssr";
import { useToast } from "@/components/ui/use-toast";

interface InviteSectionProps {
  isAdmin: boolean;
  isSubscribed: boolean;
}

export default function InviteSection(props: InviteSectionProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data, isPending, isSuccess } = useQuery({
    queryKey: ["invites"],
    queryFn: async () => {
      return await getClinicInvites({
        key: cookies.kreative_id_key,
      });
    },
  });

  interface DropdownMenuProps {
    inviteId: string;
    inviteEmail: string;
  }

  function DropDownMenu(props: DropdownMenuProps) {
    const handleCancel = async () => {
      await cancelInvite({
        key: cookies.kreative_id_key,
        inviteId: props.inviteId,
      });

      queryClient.invalidateQueries({ queryKey: ["invites"] });

      toast({
        title: "Invite cancelled",
        description: `The invite for ${props.inviteEmail} has been successfully cancelled.`,
      });
    };

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <DotsThree className="h-5 w-5" weight="bold" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Manage invite</DropdownMenuLabel>
          <DropdownMenuItem
            onClick={async () => {
              toast({
                title: "Cacelling invite...",
                description: "We'll ping you in a sec when we're done!",
              });
              await handleCancel();
            }}
            className="hover:cursor-pointer"
          >
            <span className="text-red-600 font-medium">Cancel invite</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="pb-2 text-2xl font-bold tracking-tight">Invites</h2>
        <NewMemberButton
          isSubscribed={props.isSubscribed}
          invalidate={() => {
            queryClient.invalidateQueries({ queryKey: ["invites"] });
          }}
        />
      </div>
      {isPending && <TableSkeleton count={5} />}
      {isSuccess && data.invites.length > 0 && (
        <Table
          pagination={false}
          items={data?.invites.map((invite: any) => ({
            mainText: invite.invitee_email,
            supportingText: "",
            labels: [{
              icon: "",
              label: invite.status,
              color: invite.is_provider ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800",
            }],
            rightComponent: DropDownMenu({
              inviteId: invite.id,
              inviteEmail: invite.email,
            }),
          }))}
        />
      )}
      {isSuccess && data.invites.length === 0 && (
        <div className="flex items-center justify-center py-8 text-neutrals-8">
          No invites have been sent. Invite a new member to join your clinic!
        </div>
      )}
    </div>
  );
}

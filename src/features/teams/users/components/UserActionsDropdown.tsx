import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User } from "@/data/interfaces/user.interface";
import { MoreVertical } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const UserActionsDropdown = ({
  user,
  onToggleStatus,
  onResendEmail,
  onSendEmail,
  onCopyLink,
  onMapEntity,
  canWrite,
}: {
  user: User;
  onToggleStatus: () => void;
  onResendEmail: () => void;
  onSendEmail: () => void;
  onCopyLink: () => void;
  onMapEntity: () => void;
  canWrite: boolean;
}) => {
  return (
    <>
      {canWrite ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost">
              <MoreVertical size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onToggleStatus}>
              Mark as {user.is_active ? "Inactive" : "Active"}
            </DropdownMenuItem>
            {user.invite_status === "INVITE_SENT" && (
              <DropdownMenuItem onClick={onResendEmail}>
                Resend Email
              </DropdownMenuItem>
            )}
            {user.invite_status === "INVITE_NOT_SENT" && (
              <DropdownMenuItem onClick={onSendEmail}>
                Send Invitation Email
              </DropdownMenuItem>
            )}
            {user.invite_link && user.invite_status !== "SIGNED_UP" && (
              <DropdownMenuItem onClick={onCopyLink}>
                Copy Invite Link
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onMapEntity}>
              Map Entity
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            You don’t have permission to perform actions
          </TooltipContent>
        </Tooltip>
      )}
    </>
  );
};

export default UserActionsDropdown;

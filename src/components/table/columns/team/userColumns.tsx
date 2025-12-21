import { ColumnDef } from "@tanstack/react-table";
import StatusBadge from "@/components/ui/custom/status-badge";
import { User, UserRole } from "@/data/interfaces/user.interface";
import { copyToClipboard } from "@/utils/shared.utils";
import UserActionsDropdown from "@/features/teams/users/components/UserActionsDropdown";

interface UserColumnsProps {
  requestToggleConfirmation: (data: User) => void;
  resendEmail: (data: User) => void;
  sendEmail: (data: User) => void;
  handleEntityMapping: (data: User) => void;
  canWrite: boolean;
}

export const userColumns = ({
  requestToggleConfirmation,
  resendEmail,
  sendEmail,
  handleEntityMapping,
  canWrite,
}: UserColumnsProps): ColumnDef<User>[] => [
  {
    id: "actions",
    header: () => null,
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div
          className="flex justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <UserActionsDropdown
            user={user}
            onToggleStatus={() => requestToggleConfirmation(user)}
            onResendEmail={() => resendEmail(user)}
            onSendEmail={() => sendEmail(user)}
            onCopyLink={() => copyToClipboard(user.invite_link)}
            onMapEntity={() => handleEntityMapping(user)}
            canWrite={canWrite}
          />
        </div>
      );
    },
    size: 40,
    minSize: 40,
    maxSize: 40,
    enableResizing: false,
  },
  {
    accessorKey: "email_id",
    header: "Email ID",
    cell: ({ row }) => {
      const user = row.original;
      return (
        <div
          className="text-primary"
          title={`View details for ${user.email_id}`}
        >
          {user.email_id}
        </div>
      );
    },
    size: 300,
  },
  {
    accessorKey: "first_name",
    header: "First Name",
    cell: ({ row }) => {
      const user = row.original;
      return <div>{user.first_name}</div>;
    },
    size: 200,
  },
  {
    accessorKey: "last_name",
    header: "Last Name",
    cell: ({ row }) => <div>{row.original.last_name}</div>,
    size: 200,
  },
  {
    accessorKey: "roles",
    header: "Roles",
    cell: ({ row }) => {
      const roles = row.original.roles || [];
      return <div>{roles.map((role: UserRole) => role.name).join(", ")}</div>;
    },
    enableSorting: false,
    enableColumnFilter: false,
    size: 200,
  },
  {
    accessorKey: "designation",
    header: "Designation",
    cell: ({ row }) => {
      const { designation } = row.original;
      return <div>{designation || "-"}</div>;
    },
    size: 220,
  },
  {
    accessorKey: "groups",
    header: "Groups",
    cell: ({ row }) => {
      const groups = row.original.groups || [];
      return <div>{groups.map((role: UserRole) => role.name).join(", ")}</div>;
    },
    enableSorting: false,
    enableColumnFilter: false,
    size: 200,
  },
  {
    accessorKey: "isActive",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.original.is_active;
      return <StatusBadge isActive={isActive} />;
    },
    size: 110,
    minSize: 100,
    maxSize: 120,
    enableSorting: true,
  },
];

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Check, Eye, X } from "lucide-react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import StatusBadge from "@/components/ui/custom/status-badge";
import { useCallback, useState } from "react";
import { truncateString } from "@/utils/string.utils";
import ContentDisplayModal from "@/components/ui/custom/content-display-modal";

export interface ApprovalItem {
  id: string;
  status: string;
  approver_remark: string | null;
  approved_at: string | null;
  tat_extension_request: {
    id: string;
    tat_extension_days: number;
    tat_type: string;
    requester_remark: string;
    requested_at: string;
    case: { case_id: string };
    requested_from_user: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    };
  };
}

interface ApprovalColumnsProps {
  onAction: (approval: ApprovalItem, status: TatApprovalStatus) => void;
}

export const getApprovalColumns = ({
  onAction,
}: ApprovalColumnsProps): ColumnDef<ApprovalItem>[] => [
  {
    accessorKey: "case",
    header: () => <div className="text-center w-[50px]">Case ID</div>,
    cell: ({ row }) => {
      return (
        <div className="text-primary">
          {row.original.tat_extension_request.case.case_id}
        </div>
      );
    },
    size: 150,
  },
  {
    accessorKey: "requester_name",
    header: () => <div className="text-center w-[100px]">Requested By</div>,
    cell: ({ row }) => {
      const user = row.original.tat_extension_request.requested_from_user;
      const fullName = [user.first_name, user.middle_name, user.last_name]
        .filter(Boolean)
        .join(" ");
      return <div className="text-center w-[100px]">{fullName}</div>;
    },
  },
  {
    accessorKey: "tat_extension_days",
    header: () => <div className="text-center">Days</div>,
    cell: ({ row }) => (
      <div className="text-center">
        {row.original.tat_extension_request.tat_extension_days}
      </div>
    ),
    size: 100,
    minSize: 80,
  },

  {
    accessorKey: "requester_remark",
    header: () => <div className="text-center">Reason</div>,
    cell: ({ row }) => {
      const { requester_remark: remark } = row.original.tat_extension_request;
      const words = remark.trim().split(/\s+/);
      const isLong = words.length > 3;
      const [isModalOpen, setIsModalOpen] = useState(false);

      const openModal = useCallback(() => setIsModalOpen(true), []);
      const closeModal = useCallback(() => setIsModalOpen(false), []);

      if (!isLong) {
        return <div>{remark}</div>;
      }

      const truncatedRemark = truncateString(words.join(" "), 20);

      return (
        <div className="flex items-center space-x-2 w-[180px]">
          <span className="truncate" title={remark}>
            {truncatedRemark}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              openModal();
            }}
            className="text-primary transition-colors"
            aria-label="View Reason"
          >
            <Eye className="h-4 w-4" />
          </button>

          <ContentDisplayModal
            isOpen={isModalOpen}
            onClose={closeModal}
            title="Reason"
            content={remark}
          />
        </div>
      );
    },
    size: 180,
  },
  {
    accessorKey: "approver_remark",
    header: () => <div className="w-[115px]">Approver Remark</div>,
    cell: ({ row }) => {
      const { approver_remark: remark } = row.original;
      const words = remark?.trim().split(/\s+/) ?? [];
      const isLong = words.length > 30;
      const [isModalOpen, setIsModalOpen] = useState(false);

      const openModal = useCallback(() => setIsModalOpen(true), []);
      const closeModal = useCallback(() => setIsModalOpen(false), []);

      if (!isLong) {
        return <div>{remark}</div>;
      }

      const truncatedRemark = truncateString(words.join(" "), 20);

      return (
        <div className="flex items-center justify-between space-x-2 ">
          <span className="truncate">{truncatedRemark}</span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openModal();
            }}
            className="flex-shrink-0 text-primary transition-colors"
            aria-label="View Reason"
          >
            <Eye className="h-4 w-4" />
          </button>

          <ContentDisplayModal
            isOpen={isModalOpen}
            onClose={closeModal}
            title="Approver Remark"
            content={remark ?? ""}
          />
        </div>
      );
    },
    size: 180,
  },

  {
    accessorKey: "tat_type",
    header: "TAT Type",
    cell: ({ row }) => {
      const type = row.original.tat_extension_request.tat_type;
      return <div>{type.replace(/_/g, " ")}</div>;
    },
    size: 140,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status as TatApprovalStatus;

      return <StatusBadge status={status} />;
    },
    size: 120,
  },
  {
    accessorKey: "requested_at",
    header: () => <div className="w-[115px]">Requested On</div>,
    cell: ({ row }) => {
      const date = row.original.tat_extension_request.requested_at;
      return (
        <div className="w-[180px]">
          {date ? formatDateTimeToLocal(date) : "-"}
        </div>
      );
    },
    size: 200,
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const approval = row.original;

      if (approval.status !== TatApprovalStatus.PENDING) {
        return null;
      }

      return (
        <div className="flex justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAction(approval, TatApprovalStatus.APPROVED);
            }}
            className="border-green hover:bg-green hover:border-none text-green hover:text-white"
          >
            <Check size={16} />
            <span>Approve</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAction(approval, TatApprovalStatus.REJECTED);
            }}
            className="hover:bg-red border-red hover:border-none text-red hover:text-white"
          >
            <X size={16} />
            <span>Reject</span>
          </Button>
        </div>
      );
    },
    size: 220,
    minSize: 220,
  },
];

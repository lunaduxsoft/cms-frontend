import { ColumnDef } from "@tanstack/react-table";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { ExtensionHistoryItem } from "@/store/case-management/updateCaseApiSlice";
import StatusBadge from "@/components/ui/custom/status-badge";
import { useCallback, useState } from "react";
import { truncateString } from "@/utils/string.utils";
import { Check, Eye, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TatApprovalStatus } from "@/data/enums/case-management.enums";
import ContentDisplayModal from "@/components/ui/custom/content-display-modal";

interface ColumnsProps {
  onAction?: (
    approval: ExtensionHistoryItem,
    status: TatApprovalStatus
  ) => void;
}

export const extensionRequestsColumns = ({
  onAction = () => {},
}: ColumnsProps = {}): ColumnDef<ExtensionHistoryItem>[] => [
  {
    id: "requested_at",
    header: "Submitted On",
    cell: ({ row }) => {
      const date = row.original.requested_at;
      return <div>{formatDateTimeToLocal(date)}</div>;
    },
    minSize: 180,
  },
  {
    id: "tat_extension_days",
    header: () => <div className="w-[80px] text-center">No of Days</div>,
    cell: ({ row }) => (
      <div className="w-[80px] text-center">
        {row.original.tat_extension_days}
      </div>
    ),
    minSize: 200,
  },
  {
    id: "requester_name",
    header: "Requester",
    cell: ({ row }) => {
      const requester = row.original.requested_from_user;
      if (!requester) return "N/A";
      return (
        <div>
          {[requester.first_name, requester.middle_name, requester.last_name]
            .filter(Boolean)
            .join(" ")}
        </div>
      );
    },
    minSize: 180,
  },
  {
    id: "approver_name",
    header: "Approver",
    cell: ({ row }) => {
      const approver = row.original.tat_extension_approval?.[0]?.approver_user;
      if (!approver) return "N/A";
      return (
        <div>
          {[approver.first_name, approver.middle_name, approver.last_name]
            .filter(Boolean)
            .join(" ")}
        </div>
      );
    },
    minSize: 180,
  },
  {
    id: "approved_at",
    header: () => <div className="w-[120px] text-center">Approved On</div>,
    cell: ({ row }) => {
      const approvedAt = row.original.tat_extension_approval?.[0]?.approved_at;
      return (
        <div className="w-[120px] text-center">
          {approvedAt ? formatDateTimeToLocal(approvedAt) : "-"}
        </div>
      );
    },
    minSize: 180,
  },
  {
    id: "requester_remark",
    header: () => (
      <div className="w-[140px] text-center">Requester Comments</div>
    ),
    cell: ({ row }) => {
      const { requester_remark: remark } = row.original;
      if (!remark) return "-";

      const [isModalOpen, setIsModalOpen] = useState(false);
      const openModal = useCallback(() => setIsModalOpen(true), []);
      const closeModal = useCallback(() => setIsModalOpen(false), []);

      if (remark.length <= 30) {
        return <div>{remark}</div>;
      }

      const truncatedRemark = truncateString(remark, 30);
      return (
        <>
          <div className="flex items-center justify-between space-x-2 text-center w-[150px]">
            <span className="flex-grow">{truncatedRemark}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openModal();
              }}
              className="flex-shrink-0 text-primary"
              aria-label="View Requester Comments"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
          <ContentDisplayModal
            isOpen={isModalOpen}
            onClose={closeModal}
            title="Requester Comments"
            content={remark}
          />
        </>
      );
    },
    minSize: 250,
  },
  {
    id: "approver_remark",
    header: () => (
      <div className="w-[140px] text-center">Approver Comments</div>
    ),
    cell: ({ row }) => {
      const remark = row.original.tat_extension_approval?.[0]?.approver_remark;
      if (!remark) return "-";

      const [isModalOpen, setIsModalOpen] = useState(false);
      const openModal = useCallback(() => setIsModalOpen(true), []);
      const closeModal = useCallback(() => setIsModalOpen(false), []);

      if (remark.length <= 30) {
        return <div>{remark}</div>;
      }

      const truncatedRemark = truncateString(remark, 30);
      return (
        <>
          <div className="flex items-center justify-between space-x-2">
            <span className="flex-grow">{truncatedRemark}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openModal();
              }}
              className="flex-shrink-0 text-primary"
              aria-label="View Approver Comments"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
          <ContentDisplayModal
            isOpen={isModalOpen}
            onClose={closeModal}
            title="Approver Comments"
            content={remark}
          />
        </>
      );
    },
    minSize: 250,
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.tat_extension_approval?.[0]?.status;
      return status ? <StatusBadge status={status} /> : "N/A";
    },
    minSize: 120,
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => {
      const extensionRequest = row.original;
      const approvalStatus =
        extensionRequest.tat_extension_approval?.[0]?.status;

      if (
        !extensionRequest.is_approver ||
        approvalStatus !== TatApprovalStatus.PENDING
      ) {
        return <div className="text-center">-</div>;
      }

      return (
        <div className="flex justify-center items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAction(extensionRequest, TatApprovalStatus.APPROVED);
            }}
            className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
          >
            <Check size={16} className="mr-2" />
            Approve
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAction(extensionRequest, TatApprovalStatus.REJECTED);
            }}
            className="border-red-600 text-red-600 hover:bg-red-600 hover:text-white"
          >
            <X size={16} className="mr-2" />
            Reject
          </Button>
        </div>
      );
    },
    minSize: 240,
  },
];

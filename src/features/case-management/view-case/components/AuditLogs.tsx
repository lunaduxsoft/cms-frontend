import React, { useState, useEffect, useRef } from "react";
import { useGetCaseAuditLogsQuery } from "@/store/case-management/caseManagementApiSlice";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ExtraSmallText } from "@/components/ui/custom/typography";
import { CaseAuditLog } from "../../types/audit-logs.types";
import { formatCaseAuditLogAction } from "../../utils/view-case.utils";
import { getUserNameInitials } from "@/utils/logs.utils";
import LogsSkeleton from "@/components/ui/skeleton/LogsSkeleton";

interface Props {
  caseId: string;
  isOpen: boolean;
  onClose: () => void;
}

const AuditLogs: React.FC<Props> = ({ caseId, isOpen, onClose }) => {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const [allLogs, setAllLogs] = useState<CaseAuditLog[]>([]);

  const { data, isLoading, isError, isFetching } = useGetCaseAuditLogsQuery({
    caseId,
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
  });

  const totalPages = data?.pagination?.totalPages || 1;
  const hasMore = pagination.pageIndex < totalPages - 1;

  useEffect(() => {
    if (data?.data) {
      setAllLogs((prev) => [...prev, ...data.data]);
    }
  }, [data]);

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onScroll = () => {
      const reachedBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - 60;

      if (reachedBottom && hasMore && !isFetching) {
        setPagination((prev) => ({
          ...prev,
          pageIndex: prev.pageIndex + 1,
        }));
      }
    };

    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [hasMore, isFetching]);

  return (
    <SheetModal title="Audit Logs" isOpen={isOpen} onClose={onClose} hideFooter>
      <div className="flex flex-col h-full">
        {isLoading && (
          <div className="p-6 space-y-6">
            <LogsSkeleton />
          </div>
        )}

        {isError && <div className="p-4">Failed to load audit logs.</div>}

        <div
          ref={containerRef}
          className="flex-1 overflow-y-auto p-6 space-y-8"
        >
          {allLogs.map((log, index) => {
            const initials = getUserNameInitials(
              log.performed_by_user.first_name,
              log.performed_by_user.last_name
            );
            const timestamp = formatDateTimeToLocal(log.created_at);
            const isLast = index === allLogs.length - 1;

            return (
              <div key={log.id} className="relative flex gap-4 items-start">
                {!isLast && (
                  <div
                    className="absolute left-4 top-8 w-0.5 bg-gray-200"
                    style={{ height: "calc(100% + 18px)" }}
                  />
                )}

                <Avatar>
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>

                <div>
                  <p className="text-sm text-gray-800">
                    {formatCaseAuditLogAction(
                      log.action_type,
                      log.performed_by_user,
                      log.assigned_to_user
                    )}
                  </p>
                  <p className="text-xs text-gray-500">{timestamp}</p>
                </div>
              </div>
            );
          })}

          {isFetching && allLogs.length > 0 && (
            <ExtraSmallText className="py-3 text-center" variant="muted">
              Loading more…
            </ExtraSmallText>
          )}
        </div>
      </div>
    </SheetModal>
  );
};

export default AuditLogs;

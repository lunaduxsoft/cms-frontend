import React, { useEffect, useRef, useState } from "react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { useGetRequestWorkflowAuditLogsQuery } from "@/store/request-management/requestManagementApiSlice";
import EmptyState from "@/components/ui/custom/empty-state";
import { getUserNameInitials } from "@/utils/logs.utils";
import LogsSkeleton from "@/components/ui/skeleton/LogsSkeleton";

const formatStatusVerb = (status?: string) => {
  if (!status) return "";
  return status.toLowerCase().replace(/_/g, " ");
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
}

const WorkflowAuditLogs: React.FC<Props> = ({ isOpen, onClose, requestId }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [allLogs, setAllLogs] = useState<any[]>([]);
  const { data, isLoading, isError, isFetching } =
    useGetRequestWorkflowAuditLogsQuery(
      { requestId, page: pagination.pageIndex + 1, limit: pagination.pageSize },
      { skip: !isOpen }
    );

  const totalPages = data?.pagination?.totalPages || 1;
  const hasMore = pagination.pageIndex < totalPages - 1;

  useEffect(() => {
    if (isOpen) {
      setAllLogs([]);
      setPagination({ pageIndex: 0, pageSize: 10 });
    }
  }, [isOpen]);

  useEffect(() => {
    if (data?.data) {
      setAllLogs((prev) => [...prev, ...data.data]);
    }
  }, [data]);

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
    <SheetModal
      title="Workflow Logs"
      isOpen={isOpen}
      onClose={onClose}
      hideFooter
    >
      <div className="flex flex-col h-full">
        {isLoading && (
          <div className="p-6 space-y-6">
            <LogsSkeleton />
          </div>
        )}
        {isError && <div className="p-4">Failed to load audit logs.</div>}
        {!isLoading && !isError && allLogs.length === 0 && (
          <div className="flex-grow flex items-center justify-center p-6">
            <EmptyState title="No workflow logs available." />
          </div>
        )}
        {!isLoading && !isError && allLogs.length !== 0 && (
          <div
            ref={containerRef}
            className="p-6 h-full overflow-y-auto space-y-8"
          >
            {allLogs.map((log: any, index: number) => {
              const user = log.assigned_user ?? {};
              const fullName = `${user.first_name ?? ""} ${
                user.last_name ?? ""
              }`.trim();
              const initials = getUserNameInitials(
                user.first_name,
                user.last_name
              );
              const actionVerb = formatStatusVerb(log.step_status);

              const started = log.started_at
                ? formatDateTimeToLocal(log.started_at)
                : null;
              const completed = log.completed_at
                ? formatDateTimeToLocal(log.completed_at)
                : null;

              const timestampDisplay =
                started && completed
                  ? `Started: ${started} • Completed: ${completed}`
                  : started
                  ? `Started: ${started}`
                  : completed
                  ? `Completed: ${completed}`
                  : "—";

              return (
                <div key={index} className="flex items-start gap-4">
                  <Avatar>
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>

                  <div className="flex flex-col">
                    <SmallText>
                      <span>{fullName}</span> {actionVerb}
                    </SmallText>

                    <ExtraSmallText variant="muted">
                      {timestampDisplay}
                    </ExtraSmallText>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SheetModal>
  );
};

export default WorkflowAuditLogs;

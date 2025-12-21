import React, { useEffect, useRef, useState } from "react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetRequestAuditLogsQuery } from "@/store/request-management/requestManagementApiSlice";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { RequestAuditLog } from "@/data/types/request-management.types";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import {
  formatRequestAuditLogAction,
  getUserNameInitials,
} from "@/utils/logs.utils";
import LogsSkeleton from "@/components/ui/skeleton/LogsSkeleton";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
}

const AuditLogs: React.FC<Props> = ({ isOpen, onClose, requestId }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 50,
  });
  const [allLogs, setAllLogs] = useState<RequestAuditLog[]>([]);

  const { data, isLoading, isError, isFetching } = useGetRequestAuditLogsQuery(
    {
      requestId,
      page: pagination.pageIndex + 1,
      limit: pagination.pageSize,
    },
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
        el.scrollTop + el.clientHeight >= el.scrollHeight - 20;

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
        {!isLoading && !isError && (
          <div ref={containerRef} className="p-6 h-full overflow-y-auto">
            <div className="flex flex-col space-y-8 relative">
              {allLogs.map((log, index) => {
                const { first_name, last_name } = log.performed_by_user;
                const userName = `${first_name} ${last_name}`;
                const userInitials = getUserNameInitials(first_name, last_name);
                const formattedTimestamp = formatDateTimeToLocal(
                  log.created_at || "-"
                );
                const isLast = index === allLogs.length - 1;
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 relative z-10"
                  >
                    {!isLast && (
                      <div
                        className="absolute left-4 top-8 w-0.5 bg-gray-200"
                        style={{ height: "calc(100% + 2rem)" }}
                      />
                    )}

                    <Avatar className="relative z-10">
                      <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>

                    <div className="flex flex-col">
                      <SmallText>
                        {formatRequestAuditLogAction(log.action_type, userName)}
                      </SmallText>
                      <ExtraSmallText variant="muted">
                        {formattedTimestamp}
                      </ExtraSmallText>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SheetModal>
  );
};

export default AuditLogs;

import React, { useEffect, useRef, useState } from "react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useGetRequestDocumentAuditLogsQuery } from "@/store/request-management/requestManagementApiSlice";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import EmptyState from "@/components/ui/custom/empty-state";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ImagePreviewer from "@/components/ui/custom/ImagePreviewer";
import LogsSkeleton from "@/components/ui/skeleton/LogsSkeleton";
import { formatImageAction } from "@/utils/logs.utils";

const safeGetUser = (user: any) => {
  if (typeof user === "string") {
    const parts = user.trim().split(" ");
    const first = parts[0] || "Unknown";
    const last = parts.slice(1).join(" ") || "";

    return {
      first_name: first,
      last_name: last,
      initials: `${first[0] || ""}${last[0] || ""}`.toUpperCase() || "U",
    };
  }

  if (user && typeof user === "object") {
    const first = user.first_name || "Unknown";
    const last = user.last_name || "";
    const initials = `${first[0] || ""}${last[0] || ""}`.toUpperCase() || "U";

    return {
      first_name: first,
      last_name: last,
      initials,
    };
  }

  return { first_name: "Unknown", last_name: "", initials: "U" };
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  requestId: string;
}

const ImageAuditLogs: React.FC<Props> = ({ isOpen, onClose, requestId }) => {
  const [previewImage, setPreviewImage] = React.useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [allLogs, setAllLogs] = useState<any[]>([]);

  const { data, isLoading, isError, isFetching } =
    useGetRequestDocumentAuditLogsQuery(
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
      title="Document Audit Logs"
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
        <div className="p-6 h-full overflow-y-auto">
          <div className="flex flex-col space-y-8 relative">
            {!isLoading &&
              !isError &&
              allLogs.length !== 0 &&
              allLogs.map((log, index) => {
                const user = safeGetUser(log.performed_by_user);
                const actionText = formatImageAction(log.request_document_type);

                const timestamp = formatDateTimeToLocal(
                  log.uploaded_at || log.created_at || "-"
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
                      <AvatarFallback>{user.initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-1 items-start justify-between">
                      <div className="flex flex-col">
                        <SmallText>
                          <span>
                            {user.first_name} {user.last_name}
                          </span>{" "}
                          {actionText}
                        </SmallText>

                        <ExtraSmallText variant="muted">
                          {timestamp}
                        </ExtraSmallText>
                      </div>

                      {log.downloadUrl && (
                        <img
                          src={log.downloadUrl}
                          alt="thumb"
                          className="w-10 h-10 rounded-sm object-cover cursor-pointer border"
                          onClick={() => setPreviewImage(log.downloadUrl)}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
      <Dialog open={!!previewImage} onOpenChange={() => setPreviewImage(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Image View</DialogTitle>
          </DialogHeader>

          <div className="p-6 pt-0">
            <ImagePreviewer previewImage={previewImage} />
          </div>
        </DialogContent>
      </Dialog>
    </SheetModal>
  );
};

export default ImageAuditLogs;

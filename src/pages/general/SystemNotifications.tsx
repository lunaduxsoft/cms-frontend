import Container from "@/components/ui/custom/container";
import Pagination from "@/components/ui/custom/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import NotificationsList from "@/features/system-notifications/components/NotificationsList";
import { useNotifications } from "@/features/system-notifications/hooks/useSystemNotifications";
import React from "react";

const SystemNotifications: React.FC = () => {
  const {
    notifications,
    isLoadingNotifications,
    isFetching,
    isError,
    pagination,
    setPagination,
    pageCount,
    totalRecords,
  } = useNotifications();

  if (isLoadingNotifications) {
    return (
      <div className="pt-2 pr-1 lg:max-w-[85%] mx-auto w-full mt-4 pb-4 space-y-2">
        {Array.from({ length: pagination.pageSize }).map((_, index) => (
          <Skeleton key={index} className="w-full h-[60px] rounded-md" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Container>
        <div className="flex items-center justify-center h-64 text-destructive">
          Failed to load notifications.
        </div>
      </Container>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pt-2 pr-1 lg:max-w-[85%] mx-auto w-full mt-4 pb-4">
        <NotificationsList notifications={notifications} />
      </div>

      <div className="w-full flex items-center justify-between bg-white sticky bottom-0 z-10">
        {notifications.length > 0 && (
          <Pagination
            pagination={pagination}
            onPaginationChange={setPagination}
            pageCount={pageCount}
            totalRecords={totalRecords}
            isSubmitting={isFetching}
            mainClassName="p-3.5"
          />
        )}
      </div>
    </div>
  );
};

export default SystemNotifications;

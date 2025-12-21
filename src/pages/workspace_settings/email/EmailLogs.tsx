import React from "react";
import PageTitle from "@/components/ui/custom/page-title";
import AlertWarning from "@/components/ui/custom/alert";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import { DraggableListItem } from "@/components/ui/custom/draggable-list-item";
import StatusBadge from "@/components/ui/custom/status-badge";
import Container from "@/components/ui/custom/container";
import PageLoader from "@/components/ui/custom/page-loader";
import { useEmailLogs } from "@/features/email-logs/hooks/useEmailLogs";
import { formatDate } from "@/utils/shared.utils";
import DraggableListItemPagination from "@/components/ui/custom/draggable-list-item-pagination";
import { formatTimestamp } from "@/utils/format-date";
import {
  ExtraSmallText,
  Paragraph,
  SmallText,
} from "@/components/ui/custom/typography";

const EmailLogs: React.FC = () => {
  const {
    isSheetOpen,
    searchInput,
    pagination,
    emailLogs,
    totalRecords,
    pageCount,
    selectedLogDetail,
    isLogsLoading,
    isDetailLoading,
    logsError,
    canWrite,
    setPagination,
    handleSearchChange,
    handleViewLog,
    handleCloseSheet,
  } = useEmailLogs();

  if (isLogsLoading && !emailLogs.length) {
    return <PageLoader />;
  }

  return (
    <>
      <Container className="grid h-[calc(100vh-110px)] grid-rows-[auto_1fr_auto] overflow-hidden">
        <header className="flex-shrink-0">
          <PageTitle>Logs</PageTitle>
          <AlertWarning variant="primary" className="mt-2">
            Email Logs help monitor and track all email communications sent from
            the system.
          </AlertWarning>
          <div className="flex justify-end items-center border-y my-5 py-3">
            <ExpandableSearchBar
              value={searchInput}
              onSearchChange={handleSearchChange}
              className="max-w-xl"
            />
          </div>
        </header>

        <main className="overflow-y-auto min-h-0 pr-2">
          {logsError ? (
            <div className="text-center py-8 text-destructive">
              Error loading email logs. Please try again.
            </div>
          ) : emailLogs.length > 0 ? (
            emailLogs.map((log, index) => (
              <DraggableListItem
                key={log.id}
                data={{
                  id: log.id,
                  name: `Subject: ${log.subject}`,
                  description: `Sent on: ${formatDate(log.created_at)} • To: ${
                    log.recipient_email
                  }`,
                }}
                index={index}
                canWrite={canWrite}
                isSubmitting={false}
                draggedItemIndex={null}
                dragOverIndex={null}
                onDragStart={() => {}}
                onDragOver={() => {}}
                onDrop={() => {}}
                onDragEnd={() => {}}
                onItemClick={() => handleViewLog(log.id)}
                draggable={false}
                actions={<StatusBadge status={log.status} />}
              />
            ))
          ) : (
            <div className="text-center text-muted-foreground py-10">
              No logs found matching your search criteria.
            </div>
          )}
        </main>

        <footer className="flex-shrink-0">
          {totalRecords > 0 && (
            <DraggableListItemPagination
              totalRecords={totalRecords}
              pagination={pagination}
              pageCount={pageCount}
              isSubmitting={isLogsLoading}
              onPaginationChange={setPagination}
            />
          )}
        </footer>
      </Container>

      <SheetModal
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        title="View Email Log"
        maxWidth="max-w-2xl"
        hideFooter={true}
      >
        <div className="max-h-[88vh] overflow-y-auto">
          {isDetailLoading ? (
            <div className="text-center py-8">
              <PageLoader />
            </div>
          ) : selectedLogDetail ? (
            <div className="p-6 space-y-6">
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <SmallText variant="muted"> Recipients</SmallText>
                  <SmallText>{selectedLogDetail.recipient_email}</SmallText>
                </div>
                <ExtraSmallText variant="muted">
                  Sent on {formatDate(selectedLogDetail.created_at)},{" "}
                  {formatTimestamp(selectedLogDetail.created_at)}
                </ExtraSmallText>
              </div>
              <div>
                <SmallText variant="muted">Subject</SmallText>
                <Paragraph>{selectedLogDetail.subject}</Paragraph>
              </div>
              <div className="border-t pt-4">
                <div
                  className="leading-relaxed prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: selectedLogDetail.body }}
                />
              </div>
              {selectedLogDetail.error_message && (
                <div className="border-t pt-4">
                  <p className="font-light text-destructive mb-2">Error</p>
                  <p className="text-destructive">
                    {selectedLogDetail.error_message}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              No details available for this log.
            </div>
          )}
        </div>
      </SheetModal>
    </>
  );
};

export default EmailLogs;

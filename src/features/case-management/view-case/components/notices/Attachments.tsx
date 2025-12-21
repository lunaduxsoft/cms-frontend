import React from "react";
import { useGetNoticeByIdQuery } from "@/store/case-management/noticesApiSlice";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import { Skeleton } from "@/components/ui/skeleton";
import { toastApi } from "@/components/toast/ToastProvider";

interface NoticeDocument {
  id: string;
  filename: string;
  key: string;
  mimetype: string;
  uploaded: {
    first_name: string;
    middle_name?: string;
    last_name: string;
  };
  created_at: string;
}

interface AttachmentsProps {
  noticeId: string;
}

const Attachments: React.FC<AttachmentsProps> = ({ noticeId }) => {
  const {
    data: noticeDetailsResponse,
    isLoading,
    isError,
  } = useGetNoticeByIdQuery({ id: noticeId }, { skip: !noticeId });

  const documents: NoticeDocument[] =
    noticeDetailsResponse?.data?.case_notice_document || [];

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="flex flex-col space-y-2 border-b pb-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    toastApi.error("Failed to load attachments. Please try again.");
    return (
      <div className="p-4 text-center text-destructive">
        Error loading attachments.
      </div>
    );
  }

  return (
    <div>
      {documents.length > 0 ? (
        <ul className="space-y-4 p-6">
          {documents.map((doc) => (
            <li key={doc.id} className="flex flex-col border-b pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm font-medium">
                  <a
                    href={doc.key}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                    title={doc.filename}
                  >
                    {doc.filename}
                  </a>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    handleDocumentDownload(doc.key, doc.filename, doc.mimetype)
                  }
                  title="Download attachment"
                >
                  <Download className="h-4 w-4 text-muted" />
                </Button>
              </div>
              <div className="text-xs text-muted">
                <span>
                  Uploaded by:{" "}
                  <strong>
                    {doc.uploaded.first_name} {doc.uploaded.middle_name || ""}{" "}
                    {doc.uploaded.last_name}
                  </strong>
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="p-4 text-muted text-sm">
          No attachments available for this notice.
        </p>
      )}
    </div>
  );
};

export default Attachments;

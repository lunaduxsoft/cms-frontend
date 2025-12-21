import React from "react";
import AlertMessage from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/ui/custom/pagination";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { useTrainingMaterials } from "@/features/help-support/training-materials/hooks/useTrainingMaterials";
import { handleDocumentDownload } from "@/utils/documents.utils";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import EmptyState from "@/components/ui/custom/empty-state";
import TrainingMaterialsSkeleton from "@/components/ui/skeleton/TrainingMaterialsSkeleton";
import { DocumentItem } from "@/components/ui/document-item";

const Support: React.FC = () => {
  const {
    trainingMaterials,
    isLoading,
    pagination,
    setPagination,
    paginationInfo,
  } = useTrainingMaterials();

  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const pageCount = paginationInfo?.totalPages ?? 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pt-2 pr-1 lg:max-w-[85%] mx-auto w-full mt-4 pb-4">
        <div className="mb-6">
          <PageTitle>Help & Support</PageTitle>
          <AlertMessage>Find training-related documents here.</AlertMessage>
        </div>

        {isLoading ? (
          <TrainingMaterialsSkeleton />
        ) : trainingMaterials.length === 0 ? (
          <EmptyState title="No Training Modules Found" />
        ) : (
          <div className="space-y-2">
            {trainingMaterials.map((file: any) => (
              <div
                key={file.id}
                className="border rounded-sm mb-2 p-4 flex items-center justify-between hover:bg-gray-50 transition-all duration-150"
              >
                <div>
                  <Paragraph>{file.name}</Paragraph>
                  <SmallText variant="muted">
                    {file.description || "No description available"}
                  </SmallText>
                </div>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      Attachments ({file.training_documents?.length || 0})
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="w-72 p-2 mr-26">
                    {(!file.training_documents ||
                      file.training_documents.length === 0) && (
                      <SmallText variant="muted">
                        No attachments available
                      </SmallText>
                    )}

                    <div className="space-y-2">
                      {file.training_documents?.map((doc: any) => (
                        <DocumentItem
                          key={doc.id}
                          file={doc}
                          truncateLength={30}
                          showActions={true}
                          canDelete={false}
                          onDownload={() =>
                            handleDocumentDownload(
                              doc.key,
                              doc.filename,
                              doc.mimetype
                            )
                          }
                          className="border rounded-sm p-2"
                        />
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="w-full flex items-center justify-between bg-white sticky bottom-0 z-10">
        <Pagination
          totalRecords={totalRecords}
          pageCount={pageCount}
          pagination={pagination}
          onPaginationChange={setPagination}
          mainClassName="p-3.5"
        />
      </div>
    </div>
  );
};

export default Support;

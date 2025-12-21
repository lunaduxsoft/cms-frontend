import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import { Plus } from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  useAddCaseDocumentMutation,
  useDeleteCaseDocumentMutation,
} from "@/store/case-management/caseManagementApiSlice";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import DeleteButton from "@/components/ui/custom/delete-button";
import DownloadButton from "@/components/ui/custom/download-button";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { fetchUser } from "@/store/auth/authSlice";
import { ExtraSmallText, Paragraph } from "@/components/ui/custom/typography";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { isTextTooLong } from "@/utils/string.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { getDocumentDisplayFileName, handleError } from "@/utils/shared.utils";
import DocumentUploadModal from "@/components/ui/custom/document-upload-modal";
import EmptyState from "@/components/ui/custom/empty-state";

interface DynamicDocumentListProps {
  documents: any[];
  case_id: string;
  canWrite: boolean;
  fullSizeView?: boolean;
}

const DynamicDocumentList: React.FC<DynamicDocumentListProps> = ({
  documents,
  case_id,
  canWrite,
  fullSizeView = true,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDocumentForUpload, setSelectedDocumentForUpload] = useState<
    any | null
  >(null);
  const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<{
    id: string;
    filename: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [addDocument] = useAddCaseDocumentMutation();
  const [deleteDocument] = useDeleteCaseDocumentMutation();
  const user = useSelector((state: RootState) => state.auth.user);
  useEffect(() => {
    if (!user) {
      dispatch(fetchUser());
    }
  }, [dispatch, user]);

  const handleAttachClick = (doc: any) => {
    setSelectedDocumentForUpload(doc);
    setUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setUploadModalOpen(false);
    setSelectedDocumentForUpload(null);
  };

  const handleUploadSuccess = async (uploadedFileDetails: {
    files: File[];
  }) => {
    if (
      !selectedDocumentForUpload ||
      !uploadedFileDetails.files ||
      uploadedFileDetails.files.length === 0
    ) {
      toastApi.error("Missing document type or files for upload.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("case_id", case_id);
      formData.append(
        "case_group_level_id",
        selectedDocumentForUpload.case_group_level.id
      );
      formData.append("case_group_document_id", selectedDocumentForUpload.id);

      uploadedFileDetails.files.forEach((file) => {
        formData.append("files", file);
      });

      await addDocument(formData).unwrap();

      toastApi.success("Documents uploaded successfully!");
      handleCloseUploadModal();
    } catch (error) {
      if (error && typeof error === "object" && "data" in error) {
        toastApi.error(
          (error as any)?.data?.message || "Failed to upload documents."
        );
      } else {
        toastApi.error("An unexpected error occurred during document upload.");
      }
    }
  };

  const confirmDelete = (id: string, filename: string) => {
    setDocumentToDelete({ id: id, filename: filename });
    setConfirmModalOpen(true);
  };

  const handleDeleteDocument = async () => {
    if (!documentToDelete?.id) return;

    setIsDeleting(true);
    try {
      await deleteDocument({
        id: documentToDelete.id,
        caseId: case_id,
      }).unwrap();
      toastApi.success("Document deleted successfully!");
      setDocumentToDelete(null);
      setConfirmModalOpen(false);
    } catch (error) {
      handleError(error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getDeleteModalDescription = () => {
    const filename = documentToDelete?.filename || "this document";
    const displayFilename = getDocumentDisplayFileName(filename, 50);

    return (
      <>
        Are you sure you want to delete the document:{" "}
        <span className="font-bold" title={filename}>
          {displayFilename}
        </span>
        ? This action cannot be undone.
      </>
    );
  };

  return (
    <TooltipProvider>
      <div>
        {documents.length === 0 && (
          <EmptyState title="" description="No Documents Found" />
        )}
        {documents.length > 0 &&
          documents.map((doc) => {
            const canAttach =
              user &&
              user.groups &&
              doc?.case_group_level?.group?.id &&
              user.groups.some(
                (userGroup: { id: string; name: string }) =>
                  userGroup.id === doc.case_group_level.group.id
              );
            return (
              <div
                key={doc.id}
                className="flex flex-col border-b-2 border-dotted pb-2 mb-2"
              >
                <div className="flex items-center">
                  <Paragraph>
                    {doc.name}:
                    {doc.isMandatory && <sup className="text-red-600">*</sup>}
                  </Paragraph>
                  <Button
                    onClick={() => handleAttachClick(doc)}
                    disabled={!canAttach || !canWrite}
                    variant="link"
                  >
                    <Plus size={16} /> Attach File
                  </Button>
                </div>

                {doc.case_document && doc.case_document.length > 0 && (
                  <div>
                    <div className="flex flex-wrap gap-2 mb-1">
                      {doc.case_document.map((file: any) => {
                        const canDelete = user && file.uploaded.id === user.id;
                        const isLongFilename = isTextTooLong(file.filename, 50);

                        return (
                          <div
                            key={file.id}
                            className="flex items-center justify-between p-2 py-2 gap-4 border rounded-md bg-gray-50 text-muted-foreground transition"
                          >
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                              {isLongFilename ? (
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <ExtraSmallText className="truncate">
                                      {getDocumentDisplayFileName(
                                        file.filename,
                                        fullSizeView ? 50 : 32
                                      )}
                                    </ExtraSmallText>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="max-w-xs break-words">
                                      {file.filename}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <ExtraSmallText className="truncate">
                                  {getDocumentDisplayFileName(
                                    file.filename,
                                    fullSizeView ? 50 : 32
                                  )}
                                </ExtraSmallText>
                              )}
                            </div>

                            <div className="flex items-center gap-2 flex-shrink-0">
                              <DownloadButton
                                onClick={() =>
                                  handleDocumentDownload(
                                    file.key,
                                    file.filename,
                                    file.mimetype
                                  )
                                }
                                size="xs"
                              />
                              <DeleteButton
                                onClick={() =>
                                  confirmDelete(file.id, file.filename)
                                }
                                size="xs"
                                disabled={!canDelete}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

        <DocumentUploadModal
          isOpen={isUploadModalOpen}
          onClose={handleCloseUploadModal}
          onUpload={(files) => handleUploadSuccess({ files })}
          title="Upload Documents"
          description={
            selectedDocumentForUpload
              ? `Attaching ${selectedDocumentForUpload.name}`
              : undefined
          }
          maxSizeMb={20}
          acceptedFileTypes=".txt,.csv,.png,.jpeg,.jpg,.svg,.gif,.doc,.docx,.xls,.xlsx,.pdf,.eml,.msg,.zip"
        />

        <ConfirmationModal
          open={isConfirmModalOpen}
          onOpenChange={setConfirmModalOpen}
          title="Confirm Deletion"
          description={getDeleteModalDescription()}
          onConfirm={handleDeleteDocument}
          onCancel={() => {
            setDocumentToDelete(null);
            setConfirmModalOpen(false);
          }}
          isConfirming={isDeleting}
          confirmText="Delete"
          confirmButtonClass="bg-red-600 hover:bg-red-700"
        />
      </div>
    </TooltipProvider>
  );
};

export default DynamicDocumentList;

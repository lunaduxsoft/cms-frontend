/**
 * UI component focused only on rendering and simple event handling
 */
import React, { useEffect } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { handleDocumentDownload } from "@/features/case-management/utils/view-case.utils";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import DeleteButton from "@/components/ui/custom/delete-button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import DownloadButton from "@/components/ui/custom/download-button";
import SearchSelect from "@/components/ui/custom/search-select";
import { ExtraSmallText, Paragraph } from "@/components/ui/custom/typography";
import DateInput from "@/components/ui/custom/date-input";
import UserSelectorForDepartment from "./UserSelectorForDepartment";
import { useSubmitModal } from "../../hooks/useSubmitModal";
import { getDocumentDisplayFileName } from "@/utils/shared.utils";
import DocumentUploadModal from "@/components/ui/custom/document-upload-modal";
import { useGroupLevels } from "../../hooks/useGroupLevels";

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  pushToNextDepartment: (
    remark: string,
    caseStatusId: string | null,
    caseUserLevelIds: string[],
    caseSubStatusId: string | null,
    caseAssignedDate: Date | undefined
  ) => void;
  selectedDepartmentIds: string[];
  setSelectedDepartmentIds: (value: string[]) => void;
  activeGroupLevel: any;
  caseId: string;
  caseStatus: string;
  actionConfig: {
    label?: string;
    allow_user_selection?: boolean;
    allow_group_selection?: boolean;
    allow_multiple_group_selection?: boolean;
  } | null;
}

const SubmitModal: React.FC<SubmitModalProps> = (props) => {
  const {
    groupLevels,
    loading: groupLevelLoading,
    fetchGroupLevels,
  } = useGroupLevels(props.caseId);

  useEffect(() => {
    if (isOpen) fetchGroupLevels();
  }, [props.isOpen, fetchGroupLevels]);

  const {
    isUploadModalOpen,
    documentGroupToUpload,
    isConfirmModalOpen,
    documentToDelete,
    isDeleting,
    remarks,
    selectedCaseStatusId,
    selectedUsers,
    subStatusOptions,
    isSubStatusLoading,
    selectedSubStatus,
    selectedDate,
    isLoading,
    isLoadingMasterData,
    modalTitle,
    departmentOptions,
    activeLevelDocuments,
    caseStatusOptions,
    caseStatuses,
    numDepartmentBlocks,
    handleOpenUploadModal,
    closeUploadModal,
    handleUploadSuccess,
    handleSubStatusChange,
    handleRemarksChange,
    handleDeleteDocument,
    handleConfirmDelete,
    handleDepartmentChange,
    handleCaseStatusChange,
    validateAndSubmit,
    cancelDelete,
    closeDocumentDeleteConfirmModal,
    setSelectedDate,
    addDepartmentBlock,
    handleUserChange,
    clearFormState,
    removeDepartmentBlock,
    getNextDepartmentId,
  } = useSubmitModal({ ...props, groupLevels });

  const { isOpen, onClose, selectedDepartmentIds, actionConfig } = props;

  const tempStop: boolean = false;

  useEffect(() => {
    if (
      !tempStop &&
      isOpen &&
      departmentOptions.length > 0 &&
      selectedDepartmentIds.length === 0 &&
      actionConfig?.allow_group_selection !== false
    ) {
      const nextDeptId = getNextDepartmentId();

      if (nextDeptId) {
        handleDepartmentChange(nextDeptId, 0);
      } else {
        const firstDeptId = departmentOptions[0].id;
        handleDepartmentChange(firstDeptId, 0);
      }
    }
  }, [
    isOpen,
    departmentOptions,
    selectedDepartmentIds.length,
    getNextDepartmentId,
    handleDepartmentChange,
  ]);

  const MAX_DEPARTMENTS = 4;
  const handleClose = () => {
    clearFormState();
    onClose();
  };

  return (
    <>
      <SheetModal
        title={modalTitle}
        isOpen={isOpen}
        onClose={handleClose}
        onSave={validateAndSubmit}
      >
        <div className="p-6 overflow-y-auto max-h-screen space-y-6 pb-[20vh]">
          <div
            className={`pb-2 mb-0 ${
              activeLevelDocuments.length > 0 ? "border-b" : ""
            }`}
          >
            <div
              className={`space-y-4 mb-4 ${
                actionConfig?.allow_group_selection === false ? "hidden" : ""
              }`}
            >
              {[...Array(numDepartmentBlocks)].map((_, index) => (
                <div key={index} className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <Label>
                        Department
                        {numDepartmentBlocks > 1 ? ` ${index + 1}` : ""}
                      </Label>
                      {index > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDepartmentBlock(index)}
                          className="h-auto p-1 text-red-500 hover:text-red-600 flex items-center"
                        >
                          <X size={14} />
                          Remove
                        </Button>
                      )}
                    </div>
                    <SearchSelect
                      value={selectedDepartmentIds[index] || ""}
                      onValueChange={(val) =>
                        handleDepartmentChange(val as string, index)
                      }
                      placeholder="Select Department"
                      options={departmentOptions}
                      search
                      disabled={groupLevelLoading}
                    />
                  </div>
                  {selectedDepartmentIds[index] &&
                    actionConfig?.allow_user_selection !== false && (
                      <UserSelectorForDepartment
                        departmentId={selectedDepartmentIds[index]}
                        departmentName={
                          departmentOptions.find(
                            (d) => d.id === selectedDepartmentIds[index]
                          )?.name || ""
                        }
                        value={selectedUsers[index] || null}
                        onChange={(userId) =>
                          handleUserChange(index, userId as string)
                        }
                        excludedUserIds={Object.entries(selectedUsers)
                          .filter(
                            ([i, uid]) =>
                              Number(i) !== index &&
                              uid &&
                              selectedDepartmentIds[Number(i)] ===
                                selectedDepartmentIds[index]
                          )
                          .map(([, uid]) => uid as string)}
                        onUsersLoaded={(firstUserId) => {
                          if (
                            firstUserId &&
                            selectedUsers[index] !== firstUserId
                          ) {
                            handleUserChange(index, firstUserId);
                          }
                        }}
                      />
                    )}
                </div>
              ))}
              {numDepartmentBlocks < MAX_DEPARTMENTS &&
                selectedDepartmentIds.length === numDepartmentBlocks &&
                selectedDepartmentIds[numDepartmentBlocks - 1] && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={addDepartmentBlock}
                    className="flex items-center gap-2"
                  >
                    <Plus size={16} />
                    Add Another Department
                  </Button>
                )}
            </div>

            <div className="mb-4">
              <Label htmlFor="remarks-textarea" className="mb-1 block">
                Remarks <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="remarks-textarea"
                placeholder="Enter your remarks here..."
                value={remarks}
                onChange={handleRemarksChange}
                className="min-h-[100px]"
              />
            </div>

            <div className="my-4">
              <Label htmlFor="case-status-select" className="mb-1 block">
                Case Stage <span className="text-red-500">*</span>
              </Label>
              <SearchSelect
                value={selectedCaseStatusId || ""}
                onValueChange={handleCaseStatusChange}
                placeholder="Select Case Stage"
                options={caseStatusOptions}
                search
                disabled={isLoadingMasterData || !caseStatuses?.length}
              />

              {selectedCaseStatusId && (
                <>
                  <div className="my-4">
                    <Label className="flex items-center gap-2 mb-1">
                      Status
                    </Label>
                    <SearchSelect
                      disabled={isSubStatusLoading}
                      value={selectedSubStatus || ""}
                      onValueChange={handleSubStatusChange}
                      options={subStatusOptions}
                      placeholder={
                        isSubStatusLoading ? "Loading..." : "Select Status"
                      }
                      search={true}
                    />
                  </div>

                  {selectedSubStatus && (
                    <div className="my-4">
                      <Label className="flex items-center gap-2 mb-1">
                        Action Date
                      </Label>
                      <DateInput
                        value={selectedDate}
                        onChange={setSelectedDate}
                        disableFuture={true}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div>
            {isLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="border-b pb-4">
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-9 w-32 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : (
              activeLevelDocuments.map((data: any) => (
                <div key={data.id} className="border-b last:border-0 py-4">
                  <div className="flex items-center">
                    <Paragraph>
                      {data.name}
                      {data.isMandatory && (
                        <sup className="text-red-600">*</sup>
                      )}
                      :
                    </Paragraph>
                    <Button
                      onClick={() => handleOpenUploadModal(data)}
                      variant="link"
                    >
                      <Plus size={16} /> Attach File
                    </Button>
                  </div>

                  {data.case_document?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {data.case_document.map((file: any) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between p-2 py-2 gap-4 border rounded-md bg-gray-50 text-muted-foreground"
                        >
                          <div className="flex-1 truncate">
                            <ExtraSmallText className="truncate max-w-[200px] sm:max-w-[300px] md:max-w-[300px]">
                              {getDocumentDisplayFileName(file.filename, 50)}
                            </ExtraSmallText>
                          </div>
                          <div className="flex items-center gap-2">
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
                                handleConfirmDelete(file.id, file.filename)
                              }
                              size="xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </SheetModal>

      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={closeUploadModal}
        title={
          documentGroupToUpload
            ? `Upload - ${documentGroupToUpload.name}`
            : "Upload Files"
        }
        description="Select and upload relevant documents for this case."
        maxSizeMb={10}
        maxFiles={5}
        onUpload={async (files) => {
          await handleUploadSuccess({ files });
        }}
      />

      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={closeDocumentDeleteConfirmModal}
        title="Confirm Deletion"
        description={
          <>
            Are you sure you want to delete the document:{" "}
            <span className="font-bold">
              {getDocumentDisplayFileName(
                documentToDelete?.filename || "",
                70
              ) || "this document"}
            </span>
            ? This action cannot be undone.
          </>
        }
        onConfirm={handleDeleteDocument}
        onCancel={cancelDelete}
        isConfirming={isDeleting}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </>
  );
};

export default SubmitModal;

import { forwardRef, useImperativeHandle, useMemo, useState } from "react";
import { FileText, UploadCloud } from "lucide-react";
import DeleteButton from "@/components/ui/custom/delete-button";
import ViewButton from "@/components/ui/custom/view-button";
import { H4 } from "@/components/ui/custom/typography";
import DynamicDocumentList from "./documents/DynamicDocumentsList";
import FilePreviewModal from "./FilePreviewModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import IconButton from "@/components/ui/custom/IconButton";
import { useInvestigation } from "../hooks/useInvestigation";
import InvestigationFormSkeleton from "@/components/ui/skeleton/InvestigationFormSkeleton";
import { FormRendererSubForm } from "@/components/forms/form-renderer/FormRendererSubForm";
import { SearchBar } from "@/components/ui/custom/search-bar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { FiMaximize2 } from "react-icons/fi";
import SubmitButton from "@/components/ui/custom/submit-button";
export interface InvestigationRef {
  submit: () => void;
}

interface InvestigationProps {
  caseId: string;
  canWriteDocuments: boolean;
  onInteractionChange?: (isDirty: boolean) => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const Investigation = forwardRef<InvestigationRef, InvestigationProps>(
  (
    {
      caseId,
      canWriteDocuments,
      onInteractionChange,
      isFullScreen,
      onToggleFullScreen,
    },
    ref
  ) => {
    const {
      // States
      isUploading,
      isDragging,
      selectedFiles,
      isPreviewModalOpen,
      fileToPreview,
      formFields,
      availableForms,
      selectedFormId,
      isFetchingForms,
      uploadedFiles,
      isSubmitting,
      isFormLoading,

      // Data
      investigationConfig,
      investigationData,
      filteredDocuments,

      // Form
      register,
      control,
      errors,
      getValues,
      watchedValues,
      setValue,

      // Actions
      handleFileInput,
      handleDrop,
      handlePreviewFile,
      handleRemoveFile,
      handleUpload,
      closePreviewModal,
      onDragOver,
      onDragLeave,
      handleFormIdChange,
      submitForm,
      setUploadedFiles,
      setFormFields,
      fileInputRefs,
      canWriteInvestigation: canWrite,
    } = useInvestigation({ caseId, onInteractionChange });

    useImperativeHandle(ref, () => ({
      submit: submitForm,
    }));
    const [searchQuery, setSearchQuery] = useState("");

    const filteredFormFields = useMemo(() => {
      if (!searchQuery) return formFields;
      const q = searchQuery.toLowerCase();
      return formFields.filter((f) => f.name?.toLowerCase().includes(q));
    }, [formFields, searchQuery]);

    return (
      <div className="flex flex-col h-full lg:flex-row">
        <div
          className={`border-r min-h-0 flex flex-col min-h-0 ${
            isFullScreen ? "w-full" : "lg:w-2/3 w-full"
          }`}
        >
          <div className="border-b px-4 py-3 flex items-center justify-between gap-4">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery("")}
              placeholder="Search fields..."
              className="flex-grow"
            />
            {!isFullScreen && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      onClick={onToggleFullScreen}
                      size="icon"
                      className=""
                    >
                      <FiMaximize2
                        size={16}
                        className="text-muted-foreground"
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Full Screen</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {isFullScreen && (
              <SubmitButton onClick={submitForm} disabled={!canWrite}>
                Save
              </SubmitButton>
            )}
          </div>
          <div className="flex-1 p-4 pl-6 overflow-y-auto">
            <div className="">
              {availableForms.length > 1 && (
                <div className="mb-6">
                  <Label htmlFor="investigation-form-select">
                    Select Investigation Form
                  </Label>
                  <Select
                    value={selectedFormId || ""}
                    onValueChange={handleFormIdChange}
                    disabled={
                      isFetchingForms ||
                      Boolean(investigationData?.id) ||
                      !canWrite
                    }
                  >
                    <SelectTrigger id="investigation-form-select">
                      <SelectValue placeholder="Choose a form..." />
                    </SelectTrigger>
                    <SelectContent>
                      {isFetchingForms ? (
                        <SelectItem value="loading" disabled>
                          Loading forms...
                        </SelectItem>
                      ) : (
                        availableForms.map((form) => (
                          <SelectItem key={form.id} value={form.id}>
                            {form.name}
                          </SelectItem>
                        ))
                      )}
                      {availableForms.length === 0 && !isFetchingForms && (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No forms available for this investigation.
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                  {investigationData?.id && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Form selection is locked for existing investigation
                      records.
                    </p>
                  )}
                </div>
              )}

              {isFormLoading ? (
                <InvestigationFormSkeleton />
              ) : selectedFormId ? (
                <FormRendererSubForm
                  fields={filteredFormFields}
                  register={register}
                  control={control}
                  errors={errors}
                  getValues={getValues}
                  watchedValues={watchedValues}
                  setValue={setValue}
                  uploadedFiles={uploadedFiles}
                  setUploadedFiles={setUploadedFiles}
                  onAttachmentDeleted={(fieldId, attachmentId) => {
                    setFormFields((prev) =>
                      prev.map((field) =>
                        field.id === fieldId
                          ? {
                              ...field,
                              attachments: (field.attachments || []).filter(
                                (att: any) => att.id !== attachmentId
                              ),
                            }
                          : field
                      )
                    );
                  }}
                  fileInputRefs={fileInputRefs}
                  caseId={caseId}
                />
              ) : (
                !isFetchingForms && (
                  <div className="text-center text-muted-foreground pt-10">
                    Please select a form to begin.
                  </div>
                )
              )}
            </div>
          </div>
        </div>
        <div
          className={`${
            isFullScreen ? "hidden" : ""
          } lg:w-1/3 w-full border-r min-h-0 flex flex-col`}
        >
          <div className="border-b p-4 mb-2">
            <H4>Attachments</H4>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {investigationConfig?.is_group_mapped ? (
              <DynamicDocumentList
                documents={filteredDocuments}
                case_id={caseId}
                canWrite={canWriteDocuments}
                fullSizeView={false}
              />
            ) : (
              <div className="pt-2">
                {/* File Drop Zone */}
                <div
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors duration-200 ${
                    isDragging
                      ? "bg-muted border-primary"
                      : "bg-transparent border-border"
                  }`}
                >
                  <UploadCloud
                    className="mx-auto mb-2 text-muted-foreground"
                    size={32}
                  />
                  <p className="text-sm text-muted-foreground">
                    Drag & drop files here, or{" "}
                    <label
                      htmlFor="document-file-upload"
                      className="text-primary font-medium cursor-pointer underline hover:no-underline"
                    >
                      browse
                    </label>
                  </p>
                  <input
                    id="document-file-upload"
                    type="file"
                    onChange={handleFileInput}
                    className="hidden"
                    multiple
                    disabled={isUploading || isSubmitting}
                  />
                </div>

                {/* Selected Files */}
                {selectedFiles.length > 0 && (
                  <div className="mt-4 border rounded-md p-3">
                    <p className="text-sm text-muted-foreground mb-2">
                      Selected files:
                    </p>
                    <ul className="space-y-1 max-h-40 overflow-y-auto">
                      {selectedFiles.map((file, index) => (
                        <li
                          key={file.name + index}
                          className="flex items-center justify-between text-xs text-foreground py-1 rounded-sm"
                        >
                          <div className="flex items-center truncate">
                            <FileText
                              size={14}
                              className="mr-2 text-muted-foreground flex-shrink-0"
                            />
                            <span className="truncate" title={file.name}>
                              {file.name}
                            </span>
                          </div>
                          <div className="flex gap-2 items-center">
                            <ViewButton
                              onClick={() => handlePreviewFile(file)}
                              size="xs"
                              disabled={isUploading || isSubmitting}
                            />
                            <DeleteButton
                              onClick={() => handleRemoveFile(file.name)}
                              variant="remove"
                              size="xs"
                              disabled={isUploading || isSubmitting}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Upload Button */}
                {selectedFiles.length > 0 && (
                  <IconButton
                    iconName="Upload"
                    label="Upload"
                    className="my-3 w-full"
                    onClick={() => handleUpload({ files: selectedFiles })}
                    disabled={isUploading || isSubmitting}
                    loading={isUploading || isSubmitting}
                  />
                )}
              </div>
            )}
          </div>
        </div>
        <FilePreviewModal
          isOpen={isPreviewModalOpen}
          onClose={closePreviewModal}
          file={fileToPreview}
        />
      </div>
    );
  }
);

export default Investigation;

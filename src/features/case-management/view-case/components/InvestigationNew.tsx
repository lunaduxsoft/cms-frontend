import { forwardRef, useImperativeHandle, useMemo, useState } from "react";
import { Eye, FileText, Paperclip, UploadCloud, X } from "lucide-react";
import DeleteButton from "@/components/ui/custom/delete-button";
import ViewButton from "@/components/ui/custom/view-button";
import { Paragraph } from "@/components/ui/custom/typography";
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
import TabButton from "@/components/ui/custom/tab-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import { Button } from "@/components/ui/button";
import SideOverlay from "@/components/ui/custom/side-overlay";
import { QuickViewFieldsRenderer } from "@/components/forms/form-renderer/QuickViewFieldsRenderer";

export interface InvestigationRef {
  submit: () => void;
}

interface InvestigationProps {
  caseId: string;
  caseSystemId?: string;
  canWriteDocuments: boolean;
  onInteractionChange?: (isDirty: boolean) => void;
  isFullScreen?: boolean;
}

const InvestigationNew = forwardRef<InvestigationRef, InvestigationProps>(
  ({ caseId, caseSystemId, canWriteDocuments, onInteractionChange }, ref) => {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const tabs = useMemo(() => {
      const tabs = [];
      tabs.push({ icon: <Paperclip />, label: "Attachments" });
      return tabs;
    }, []);
    const {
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
      investigationConfig,
      investigationData,
      filteredDocuments,
      register,
      control,
      errors,
      getValues,
      watchedValues,
      setValue,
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

    const quickViewFields = formFields.filter(
      (field: any) => field.is_quick_view
    );
    const finalQuickViewFields = quickViewFields.map((field) => ({
      ...field,
      disabled: true,
    }));
    const [activeSideTab, onTabChange] = useState(tabs[0].label);
    const [searchQuery, setSearchQuery] = useState("");

    const previewFields = formFields.map((f) => ({
      ...f,
      disabled: true,
    }));

    const filteredFormFields = useMemo(() => {
      if (!searchQuery) return formFields;
      const q = searchQuery.toLowerCase();
      return formFields.filter((f) => f.name?.toLowerCase().includes(q));
    }, [formFields, searchQuery]);

    const toggleOverView = () => {
      setIsPreviewOpen((prev) => !prev);
    };

    return (
      <div className="flex flex-col h-full lg:flex-row">
        <div className={`border-r min-h-0 flex flex-col min-h-0 w-[75.5%]`}>
          <div className="flex rounded-t-md items-center justify-between border-b bg-white px-4 py-2 h-[50px] sticky top-0 z-20">
            <Paragraph variant="primary">Investigation</Paragraph>

            <div className="flex items-center gap-2">
              <ExpandableSearchBar
                value={searchQuery}
                onSearchChange={(val) => setSearchQuery(val)}
                placeholder="Search..."
                className="max-w-xs"
              />
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  className="flex items-center gap-2 rounded-full h-9 w-9"
                  onClick={toggleOverView}
                >
                  {isPreviewOpen ? <X size={16} /> : <Eye size={16} />}
                </Button>

                <SubmitButton onClick={submitForm} disabled={!canWrite}>
                  Save
                </SubmitButton>
              </div>
            </div>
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
                  caseSystemId={caseSystemId}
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
        <div className={`w-[24.5%] border-r min-h-0 flex flex-col`}>
          <div className="flex justify-between gap-2 border-b px-4 sticky top-0 bg-white z-10 shrink-0 mb-2">
            {tabs.map((tab, index) => (
              <TabButton
                key={index}
                label={tab.label}
                icon={tab.icon}
                isActive={activeSideTab === tab.label}
                onClick={() => onTabChange(tab.label)}
                className={
                  tabs.length === 1
                    ? "w-full !py-1.5"
                    : "w-1/2 !py-[7px] h-[49px]"
                }
              />
            ))}
          </div>
          {activeSideTab === "Attachments" && (
            <div>
              <div className="flex-1 overflow-y-auto p-4 pt-0">
                {investigationConfig?.is_group_mapped ? (
                  <DynamicDocumentList
                    documents={filteredDocuments}
                    case_id={caseId}
                    canWrite={canWriteDocuments}
                    fullSizeView={false}
                  />
                ) : (
                  <div>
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
          )}
          {activeSideTab === "Quick View" && (
            <div className="p-4 pt-2 h-full overflow-y-auto">
              <FormRendererSubForm
                fields={finalQuickViewFields}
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
            </div>
          )}
        </div>
        <FilePreviewModal
          isOpen={isPreviewModalOpen}
          onClose={closePreviewModal}
          file={fileToPreview}
        />
        <SideOverlay
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          width="24.5%"
        >
          <QuickViewFieldsRenderer
            fields={previewFields}
            register={register}
            control={control}
            errors={errors}
            getValues={getValues}
            watchedValues={watchedValues}
            setValue={setValue}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            fileInputRefs={fileInputRefs}
            caseId={caseId}
            viewMode={true}
          />
        </SideOverlay>
      </div>
    );
  }
);

export default InvestigationNew;

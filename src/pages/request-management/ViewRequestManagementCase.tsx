import { Card } from "@/components/ui/card";
import CaseActionBar from "@/features/request-managment/view-case/components/CaseActionBar";
import CaseHeader from "@/features/request-managment/view-case/components/CaseHeader";
import CaseModals from "@/features/request-managment/view-case/components/CaseModals";
import FormPanel from "@/features/request-managment/view-case/components/FormPanel";
import SideInfoPanel from "@/features/request-managment/view-case/components/SideInfoPanel";
import { useRequestManagementCase } from "@/features/request-managment/view-case/hooks/useRequestManagementCase";
import React from "react";

const ViewRequestManagementCase: React.FC = () => {
  const {
    requestData,
    requestId,
    modalStates,
    fieldsDisabled,
    isCancellingRef,
    openAuditLogsModal,
    openImageAuditLogsModal,
    openWorkflowAuditLogsModal,
    closeSubmitRequestModal,
    closeImageAuditLogsModal,
    closeAuditLogsModal,
    closeWorkflowAuditLogsModal,
    requestTypeOptions,
    selectedTypeId,
    setSelectedTypeId,
    transformedFields,
    isDirty,
    register,
    control,
    setValue,
    getValues,
    errors,
    watchedValues,
    fileInputRefs,
    handleCancel,
    handleSave,
    handleSubmit,
    loading,
    setError,
    clearErrors,
  } = useRequestManagementCase();

  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
        <Card className="relative w-[98%] h-[97%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col">
            <CaseHeader />
            <CaseActionBar
              requestData={requestData}
              requestId={requestId}
              onOpenAuditLogs={openAuditLogsModal}
              onOpenImageAuditLogs={openImageAuditLogsModal}
            />
            <div className="flex-1 min-h-0 relative flex overflow-hidden">
              <FormPanel
                requestTypeOptions={requestTypeOptions}
                selectedTypeId={selectedTypeId}
                setSelectedTypeId={setSelectedTypeId}
                transformedFields={transformedFields}
                isDirty={isDirty}
                register={register}
                control={control}
                setValue={setValue}
                getValues={getValues}
                errors={errors}
                watchedValues={watchedValues}
                fileInputRefs={fileInputRefs}
                handleCancel={handleCancel}
                handleSave={handleSave}
                handleSubmit={handleSubmit}
                loading={loading}
                setError={setError}
                clearErrors={clearErrors}
                fieldsDisabled={fieldsDisabled}
                isCancellingRef={isCancellingRef}
              />
              <SideInfoPanel
                requestData={requestData}
                requestId={requestId}
                onOpenWorkflowAuditLogs={openWorkflowAuditLogsModal}
              />
            </div>
          </div>
        </Card>
      </div>
      <CaseModals
        requestData={requestData}
        requestId={requestId}
        isSubmitRequestOpen={modalStates.submitRequest}
        onCloseSubmitRequest={closeSubmitRequestModal}
        isAuditLogsOpen={modalStates.auditLogs}
        onCloseAuditLogs={closeAuditLogsModal}
        isImageAuditLogsOpen={modalStates.imageAuditLogs}
        onCloseImageAuditLogs={closeImageAuditLogsModal}
        isWorkflowAuditLogsOpen={modalStates.workflowAuditLogs}
        onCloseWorkflowAuditLogs={closeWorkflowAuditLogsModal}
      />
    </>
  );
};

export default ViewRequestManagementCase;

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import AlertMessage from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import SearchSelect from "@/components/ui/custom/search-select";
import SubmitButton from "@/components/ui/custom/submit-button";
import { Label } from "@/components/ui/label";
import { useNoticeConfiguration } from "@/features/notices/hooks/useNoticeConfiguration";

const NoticeConfiguration: React.FC = () => {
  const {
    enableNotice,
    setEnableNotice,
    insideCase,
    setInsideCase,
    selectedFormTypeId,
    selectedFormNameId,
    dynamicFormNames,
    loadingFormNames,
    formTypes,
    configExists,
    isConfigLoading,
    isSubmitting,
    isSaveDisabled,
    canManageNotices,
    handleFormTypeChange,
    handleFormNameChange,
    handleSubmit,
  } = useNoticeConfiguration();

  if (isConfigLoading) {
    return (
      <div className="w-full lg:max-w-[85%] mx-auto mt-4">
        <PageTitle>Notice Configuration</PageTitle>
        <AlertMessage>Loading configuration...</AlertMessage>
      </div>
    );
  }

  return (
    <div className="w-full lg:max-w-[85%] mx-auto mt-4">
      <PageTitle>Notice Configuration</PageTitle>
      <AlertMessage className="mt-2">
        Set Notice tab visibility and customize form configurations.
      </AlertMessage>

      <div className="mt-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset disabled={isSubmitting || !canManageNotices}>
            <div className="flex items-center mb-4 gap-2">
              <Checkbox
                id="enable-notice"
                checked={enableNotice}
                onCheckedChange={(val: boolean) => setEnableNotice(val)}
              />
              <Label htmlFor="enable-notice">Enable Notice Module</Label>
            </div>

            <div className="flex items-center mb-4 gap-2">
              <Checkbox
                id="inside-case"
                checked={insideCase}
                onCheckedChange={(val: boolean) => setInsideCase(val)}
                disabled={!enableNotice}
              />
              <Label htmlFor="inside-case">Inside Case</Label>
            </div>

            {enableNotice && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="w-full">
                  <Label htmlFor="form-type">
                    Form Type<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <SearchSelect
                    value={selectedFormTypeId}
                    onValueChange={handleFormTypeChange}
                    placeholder="Select form type"
                    options={formTypes || []}
                    search={true}
                  />
                </div>

                <div className="w-full">
                  <Label htmlFor="form-name">
                    Form Name<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <SearchSelect
                    value={selectedFormNameId}
                    onValueChange={handleFormNameChange}
                    placeholder={
                      loadingFormNames ? "Loading forms..." : "Select form name"
                    }
                    options={dynamicFormNames || []}
                    disabled={!selectedFormTypeId || loadingFormNames}
                    search={true}
                  />
                </div>
              </div>
            )}
          </fieldset>

          <SubmitButton
            disabled={isSaveDisabled || !canManageNotices}
            isSubmitting={isSubmitting}
          >
            {configExists ? "Update" : "Save"}
          </SubmitButton>
        </form>
      </div>
    </div>
  );
};

export default NoticeConfiguration;

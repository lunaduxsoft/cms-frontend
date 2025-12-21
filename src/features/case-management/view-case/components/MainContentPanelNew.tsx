import React, { useState, useMemo, JSX, useEffect, useRef } from "react";
import {
  Download,
  FileClock,
  FileSearch,
  FileText,
  History,
  List,
  MessageSquareDot,
  NotebookPen,
  PanelLeftClose,
  PanelRightClose,
  Pencil,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import DynamicFieldDataDisplay, {
  SectionData,
} from "@/features/case-management/view-case/components/DynamicFields";
import FMR2 from "@/features/case-management/view-case/components/fmr2/FMR2";
import CaseRemarks from "@/features/case-management/view-case/components/CaseRemarks";
import Documents from "@/features/case-management/view-case/components/documents/Documents";
import Notices from "./notices/Notices";
import { Button } from "@/components/ui/button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { useGetInvestigationConfigQuery } from "@/store/workspace_settings/customisation/investigationApiSlice";
import { useGetNoticeConfigQuery } from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { formatDate } from "@/utils/shared.utils";
import { FMR2Ref } from "@/data/interfaces/case/case-view.interface";
import CreateButton from "@/components/ui/custom/create-button";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import UpdateFMR, { UpdateFMRRef } from "./UpdateFmr";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { iconMap } from "@/utils/icon-map";
import { FieldMasterType } from "@/data/enums/shared.enums";
import Tasks from "./tasks/Tasks";
import BulkUploadLogs from "@/features/bulk-upload-logs/BulkUploadLogs";
import { toastApi } from "@/components/toast/ToastProvider";
import { useInvestigation } from "../hooks/useInvestigation";
import { Paragraph } from "@/components/ui/custom/typography";
import DownloadCaseNew from "./DownloadCaseNew";
import UpdateCaseNew from "../../update-case/components/UpdateCaseNew";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TatHistorySectionNew from "../../update-case/components/TatHistorySectionNew";
import InvestigationNew, { InvestigationRef } from "./InvestigationNew";
import AuditLogsNew from "./AuditLogsNew";

interface TabInfo {
  icon: JSX.Element;
  label: string;
}

export interface MainContentPanelProps {
  caseData: any;
  formFields: any[];
  formNames: string[];
  formTabs: Record<string, TabInfo>;
  caseLoading: boolean;
  remarks: any[];
  remarkLoading: boolean;
  caseId: string;
  triggerNotice: number;
  onAddRemark: () => void;
  onAddNotice: () => void;
  onAddTask: () => void;
  activeMainTab: string;
  onTabChange: (tab: string) => void;
  showSidePanel: boolean;
  fmr1MappingId: string;
  onSaveFormFields: (payload: any) => Promise<void>;
  onToggleFullScreen: () => void;
  isUpdateModalOpen: boolean;
  onSetIsUpdateModalOpen: (isOpen: boolean) => void;
  canWrite: boolean;
  fmr1FormSubmissionId: string | null;
  isInvestigationFullScreen: boolean;
  onToggleInvestigationFullScreen: () => void;
  activeGroupLevel: any;
  onUpdateCase: any;
}

const MainContentPanelNew: React.FC<MainContentPanelProps> = ({
  caseData,
  formFields,
  formNames,
  formTabs,
  caseLoading,
  remarks,
  remarkLoading,
  caseId,
  triggerNotice,
  onAddRemark,
  onAddNotice,
  activeMainTab,
  onTabChange,
  showSidePanel,
  fmr1MappingId,
  onSaveFormFields,
  onToggleFullScreen,
  isUpdateModalOpen,
  onSetIsUpdateModalOpen,
  canWrite,
  onAddTask,
  isInvestigationFullScreen,
  activeGroupLevel,
  onUpdateCase,
}) => {
  // Refs
  const investigationRef = useRef<InvestigationRef>(null);
  const fmr2Ref = useRef<FMR2Ref>(null);
  const downloadRef = useRef<any>(null);
  const updateCaseRef = useRef<any>(null);
  const updateFMRRef = useRef<UpdateFMRRef | null>(null);

  const [singleFormInfo, setSingleFormInfo] = useState<{
    formEntryType: "SINGLE" | "MULTIPLE";
  } | null>(null);
  const [isFmr2Dirty, setIsFmr2Dirty] = useState(false);
  const pendingTabChange = useRef<string | null>(null);
  const [isUpdateFormInteracted, setIsUpdateFormInteracted] = useState(false);
  const [isInvestigationDirty, setIsInvestigationDirty] = useState(false);
  const [isAsideCollapsed, setIsAsideCollapsed] = useState(false);
  const [openTooltip, setOpenTooltip] = useState<string | null>(null);

  const { canWriteInvestigation, canReadInvestigation } = useInvestigation({
    caseId,
  });
  const { data: investigationConfig, isLoading: isInvestigationConfigLoading } =
    useGetInvestigationConfigQuery();
  const isInvestigationEnabled = useMemo(
    () =>
      !isInvestigationConfigLoading && investigationConfig?.data?.is_enabled,
    [investigationConfig, isInvestigationConfigLoading]
  );
  const UploadIcon = iconMap["Upload"];
  const { data: noticeConfig, isLoading: isNoticeConfigLoading } =
    useGetNoticeConfigQuery();
  const isNoticesEnabled = useMemo(
    () =>
      !isNoticeConfigLoading &&
      noticeConfig?.data?.is_enabled &&
      noticeConfig?.data?.is_inside_case,
    [noticeConfig, isNoticeConfigLoading]
  );

  const firstFormTypeName = useMemo(() => {
    return caseData?.case_form_type_mapping?.[0]?.form_type?.name || "FMR";
  }, [caseData]);

  const hasEditPermission = useMemo(() => {
    if (!formFields || !Array.isArray(formFields)) {
      return false;
    }
    return formFields.some((field) =>
      field.permissions?.some((p: any) => p.permission === "EDIT")
    );
  }, [formFields]);

  const handleSaveUpdatedForm = async () => {
    const success = await updateFMRRef.current?.saveForm();
    if (success) {
      setIsUpdateFormInteracted(false);
    }
  };

  const { hasPermission } = usePermissions();

  const canWriteNotices = hasPermission(actionPermissions.MANAGE_NOTICES);
  const canReadNotices = hasPermission(actionPermissions.VIEW_NOTICES);
  const canReadTaskList = hasPermission(actionPermissions.VIEW_TASK_LIST);
  const canWriteTATExtension = hasPermission(
    actionPermissions.APPROVAL_ALL_TAT_EXTENSION_REQUESTS
  );
  const staticTabs: Record<string, TabInfo> = useMemo(() => {
    const tabs: Record<string, TabInfo> = {};
    if (
      isInvestigationEnabled &&
      (canWriteInvestigation || canReadInvestigation)
    ) {
      tabs.Investigation = {
        icon: <FileSearch />,
        label: "Investigation",
      };
    }
    tabs["Case Remarks"] = {
      icon: <NotebookPen />,
      label: "Case Remarks",
    };
    tabs.Documents = { icon: <FileText />, label: "Documents" };
    if (isNoticesEnabled && (canWriteNotices || canReadNotices)) {
      tabs.Notices = { icon: <MessageSquareDot />, label: "Notices" };
    }
    if (canReadTaskList) {
      tabs.Tasks = { icon: <List />, label: "Tasks" };
    }
    tabs.UpdateCase = { icon: <Pencil />, label: "Update Case" };
    tabs.DownloadCase = { icon: <Download />, label: "Download Case" };
    tabs.AuditLogs = { icon: <History />, label: "Audit Logs" };
    if (canWriteTATExtension) {
      tabs.TatHistory = { icon: <FileClock />, label: "TAT Extension History" };
    }
    return tabs;
  }, [isInvestigationEnabled, isNoticesEnabled]);

  const processedFormTabs: Record<string, TabInfo> = useMemo(() => {
    const tabs: Record<string, TabInfo> = {};
    formNames.forEach((name) => {
      tabs[name] = {
        label: formTabs[name]?.label || name,
        icon: <FileText />,
      };
    });
    return tabs;
  }, [
    formNames,
    formTabs,
    canWriteInvestigation,
    canReadInvestigation,
    canWriteNotices,
    canReadNotices,
  ]);

  const executeTabChange = (tab: string) => {
    setSingleFormInfo(null);
    onTabChange(tab);
    setIsInvestigationDirty(false);
    setIsFmr2Dirty(false);
    pendingTabChange.current = null;
  };

  const handleTabChange = (tab: string) => {
    if (tab === activeMainTab) return;

    const isCurrentlyOnInvestigation = activeMainTab === "Investigation";
    const isFmr2TabActive = formNames.slice(1).includes(activeMainTab);

    if (
      (isCurrentlyOnInvestigation && isInvestigationDirty) ||
      (isFmr2TabActive && isFmr2Dirty)
    ) {
      pendingTabChange.current = tab;
      toastApi.warning("You have unsaved changes. Please save.", {
        action: {
          label: "Continue Without Saving",
          onClick: () => {
            if (pendingTabChange.current) {
              executeTabChange(pendingTabChange.current);
            }
          },
        },
      });
    } else {
      executeTabChange(tab);
    }
  };

  const handleFmr2Action = () => {
    fmr2Ref.current?.handlePrimaryAction();
  };

  const handleFmr2BulkUpload = () => {
    fmr2Ref.current?.handleBulkUploadAction();
  };

  const handleFmr2Refresh = () => {
    fmr2Ref.current?.handleRefresh();
  };

  const allTabs = { ...processedFormTabs, ...staticTabs };

  useEffect(() => {
    if (caseLoading) return;

    const staticTabKeys = [
      ...(isInvestigationEnabled ? ["Investigation"] : []),
      ...(isNoticesEnabled ? ["Notices"] : []),
      "Documents",
      "Case Remarks",
      "Tasks",
      "UpdateCase",
      "DownloadCase",
      "AuditLogs",
      "TatHistory",
    ];

    const validTabs = [...formNames, ...staticTabKeys];
    const isStatic = staticTabKeys.includes(activeMainTab);
    if (!isStatic && formNames.length === 0 && activeMainTab) {
      return;
    }
    if (activeMainTab && !validTabs.includes(activeMainTab)) {
      onTabChange(formNames.length > 0 ? formNames[0] : "Case Remarks");
    }
  }, [
    activeMainTab,
    formNames,
    isInvestigationEnabled,
    isNoticesEnabled,
    onTabChange,
    caseLoading,
  ]);

  const handleCloseModal = () => {
    if (isUpdateFormInteracted) {
      updateFMRRef.current?.resetForm();
    }
    onSetIsUpdateModalOpen(false);
    setIsUpdateFormInteracted(false);
  };

  const handleSaveInvestigation = () => {
    investigationRef.current?.submit();
  };
  const isFmr2Tab = useMemo(
    () => formNames.slice(1).includes(activeMainTab),
    [formNames, activeMainTab]
  );

  const fmr2FormTypeObjects = useMemo(() => {
    if (!caseData?.case_form_type_mapping) {
      return [];
    }
    return caseData.case_form_type_mapping.filter(
      (mapping: any) => mapping.form_type.name === activeMainTab
    );
  }, [caseData, activeMainTab]);

  const sectionsForDisplay: SectionData[] = useMemo(() => {
    if (!formFields || formFields.length === 0) {
      return [];
    }
    const getDisplayValue = (field: any): string => {
      const { submittedValue, field: fieldDef, attachments } = field;
      const fieldType = fieldDef?.type;
      const options = fieldDef?.options;
      if (fieldType === FieldMasterType.FILE_UPLOAD) {
        if (Array.isArray(attachments) && attachments.length > 0) {
          const filenames = attachments
            .map((file) => file?.filename)
            .filter(Boolean)
            .join(", ");
          return filenames || "-";
        }
        return "-";
      }
      if (
        submittedValue === null ||
        submittedValue === undefined ||
        submittedValue === ""
      ) {
        return "-";
      }

      if (
        fieldType === "DROPDOWN MULTI" &&
        Array.isArray(submittedValue) &&
        Array.isArray(options)
      ) {
        const selectedNames = submittedValue
          .map((selectedId) => {
            const option = options.find((opt: any) => opt.id === selectedId);
            return option ? option.name : selectedId;
          })
          .filter(Boolean);
        return selectedNames.length > 0 ? selectedNames.join(", ") : "-";
      }
      const isSingleSelect =
        fieldType === "DROPDOWN SINGLE" || fieldType === "RADIO";
      if (isSingleSelect && Array.isArray(options)) {
        const option = options.find((opt: any) => opt.id === submittedValue);
        return option ? option.name : String(submittedValue);
      }
      const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
      if (
        typeof submittedValue === "string" &&
        isoDateRegex.test(submittedValue)
      ) {
        try {
          return formatDate(submittedValue);
        } catch {
          return submittedValue;
        }
      }
      return String(submittedValue);
    };

    const sections: SectionData[] = [];
    let currentSection: SectionData | null = null;

    formFields.forEach((field) => {
      if (field.field === null) {
        currentSection = {
          title: field.name,
          fields: [],
        };
        sections.push(currentSection);
      } else {
        if (!currentSection) {
          currentSection = {
            title: firstFormTypeName,
            fields: [],
          };
          sections.push(currentSection);
        }
        currentSection.fields.push({
          label: field.name,
          value: getDisplayValue(field),
          highlight:
            typeof field.validation_rules === "string"
              ? JSON.parse(field.validation_rules).highlight
              : field.validation_rules?.highlight,
        });
      }
    });

    return sections;
  }, [formFields]);

  const activeUserLevel = useMemo(() => {
    const users =
      activeGroupLevel?.[0]?.active_case_group_level?.case_user_level;

    if (!Array.isArray(users)) {
      return null;
    }

    return (
      users.find(
        (user) =>
          Array.isArray(user.case_step_status) &&
          user.case_step_status.some(
            (step: any) => step.step_status === "ACTIVE"
          )
      ) || null
    );
  }, [activeGroupLevel]);

  return (
    <div
      className={`relative h-full flex flex-col transition-all duration-300 ${
        showSidePanel ? "w-[80%]" : "w-full"
      }`}
    >
      <div className="flex h-full">
        <aside
          className={`
    ${isAsideCollapsed ? "w-[70px] min-w-[70px]" : "w-[220px] min-w-[220px]"}
    border-r bg-white z-20 flex flex-col justify-between
    transition-all duration-300 overflow-hidden
    ${isInvestigationFullScreen ? "hidden" : ""}
  `}
        >
          <div className="overflow-y-auto flex-1">
            {Object.keys(allTabs).map((tabKey) => {
              const tab = allTabs[tabKey];
              if (!tab) return null;

              const isActive = activeMainTab === tabKey;

              const TabIcon = React.cloneElement(tab.icon as any, { size: 16 });

              return (
                <TooltipProvider key={tabKey}>
                  <Tooltip
                    open={openTooltip === tabKey}
                    onOpenChange={(isOpen) => {
                      setOpenTooltip(isOpen ? tabKey : null);
                    }}
                  >
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => handleTabChange(tabKey)}
                        className={`
                  w-full flex items-center gap-2 px-5 py-2 first:h-[50px] h-[40px]
                  hover:bg-slate-50 transition 
                  ${
                    isActive
                      ? "text-primary border-y first:border-t-0 border-[#BED5FF]"
                      : "text-slate-600"
                  }
                  ${
                    isAsideCollapsed
                      ? "justify-center px-0"
                      : "text-left text-[13px]"
                  }
                `}
                      >
                        <span
                          className={`${
                            isActive ? "text-primary" : "text-muted"
                          }`}
                        >
                          {TabIcon}
                        </span>

                        {!isAsideCollapsed && (
                          <span className="truncate">{tab.label}</span>
                        )}
                      </button>
                    </TooltipTrigger>

                    {isAsideCollapsed && (
                      <TooltipContent side="right">{tab.label}</TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>

          <div
            className={`p-2 px-4 border-t flex ${
              isAsideCollapsed ? "justify-center" : "justify-end"
            }`}
          >
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => {
                      setIsAsideCollapsed((p) => !p);
                      setOpenTooltip(null);
                    }}
                    className={`w-fit py-2 flex items-center ${
                      isAsideCollapsed ? "justify-center" : "justify-end"
                    }`}
                  >
                    {isAsideCollapsed ? (
                      <PanelRightClose className="h-4 w-4" />
                    ) : (
                      <PanelLeftClose className="h-4 w-4" />
                    )}
                  </button>
                </TooltipTrigger>

                <TooltipContent side="right">
                  {isAsideCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col relative">
          {activeMainTab !== "Investigation" && (
            <div className="flex rounded-t-md items-center justify-between border-b bg-white px-4 py-2 h-[50px] sticky top-0 z-20">
              <Paragraph variant="primary">
                {allTabs[activeMainTab]?.label}
              </Paragraph>

              <div className="flex items-center gap-2">
                {activeMainTab === "Case Remarks" && (
                  <Button onClick={onAddRemark} disabled={!canWrite}>
                    <Plus className="h-4 w-4 mr-2" /> Add Remark
                  </Button>
                )}

                {activeMainTab === "Notices" &&
                  isNoticesEnabled &&
                  canWriteNotices && (
                    <Button onClick={onAddNotice} disabled={!canWrite}>
                      <Plus className="h-4 w-4 mr-2" /> Add Notice
                    </Button>
                  )}

                {activeMainTab === "Tasks" && (
                  <Button onClick={onAddTask} disabled={!canWrite}>
                    <Plus className="h-4 w-4 mr-2" /> Add Task
                  </Button>
                )}

                {activeMainTab === "Investigation" &&
                  isInvestigationEnabled && (
                    <SubmitButton
                      onClick={handleSaveInvestigation}
                      disabled={!canWrite}
                    >
                      Save
                    </SubmitButton>
                  )}

                {isFmr2Tab && singleFormInfo?.formEntryType === "SINGLE" && (
                  <SubmitButton onClick={handleFmr2Action} disabled={!canWrite}>
                    Save
                  </SubmitButton>
                )}

                {isFmr2Tab && singleFormInfo?.formEntryType === "MULTIPLE" && (
                  <>
                    <Button variant="outline" onClick={handleFmr2BulkUpload}>
                      <UploadIcon />
                    </Button>

                    <BulkUploadLogs entityType="FORM_SUBMISSION" formId="" />

                    <Button variant="outline" onClick={handleFmr2Refresh}>
                      <RefreshCw className="h-4 w-4" />
                    </Button>

                    <CreateButton
                      onClick={handleFmr2Action}
                      disabled={!canWrite}
                    >
                      Add New
                    </CreateButton>
                  </>
                )}

                {activeMainTab === formNames[0] && hasEditPermission && (
                  <Button
                    onClick={() => onSetIsUpdateModalOpen(true)}
                    disabled={!canWrite}
                  >
                    <Pencil size={14} /> Update {formNames[0]}
                  </Button>
                )}
                {activeMainTab === "DownloadCase" && (
                  <SubmitButton
                    onClick={() => downloadRef.current?.triggerDownload()}
                  >
                    Download
                  </SubmitButton>
                )}
                {activeMainTab === "UpdateCase" && (
                  <SubmitButton onClick={() => updateCaseRef.current?.save()}>
                    Save
                  </SubmitButton>
                )}
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto">
            {caseLoading ? (
              <div className="space-y-2 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <>
                {activeMainTab === formNames[0] && (
                  <DynamicFieldDataDisplay sectionsData={sectionsForDisplay} />
                )}
                {isFmr2Tab && (
                  <FMR2
                    ref={fmr2Ref}
                    formTypeObjects={fmr2FormTypeObjects}
                    caseId={caseId}
                    onSingleFormDetected={setSingleFormInfo}
                    canWrite={canWrite}
                    onInteractionChange={setIsFmr2Dirty}
                  />
                )}
                {activeMainTab === "Case Remarks" && (
                  <div className="space-y-6 p-4 pr-2">
                    <CaseRemarks loading={remarkLoading} remarks={remarks} />
                  </div>
                )}
                {activeMainTab === "Documents" && (
                  <div className="p-4 pt-0 overflow-y-auto">
                    <Documents case_id={caseId} canWrite={canWrite} />
                  </div>
                )}
                {activeMainTab === "Notices" && isNoticesEnabled && (
                  <div className="flex flex-col h-full">
                    <Notices
                      id={caseId}
                      trigger={triggerNotice}
                      canWrite={canWrite}
                    />
                  </div>
                )}
                {activeMainTab === "Investigation" &&
                  isInvestigationEnabled && (
                    <InvestigationNew
                      ref={investigationRef}
                      caseId={caseId}
                      canWriteDocuments={canWrite}
                      isFullScreen={isInvestigationFullScreen}
                      onInteractionChange={(d) => {
                        setIsInvestigationDirty(d);
                      }}
                      caseSystemId={caseData?.case_id}
                    />
                  )}
                {activeMainTab === "Tasks" && <Tasks caseId={caseId} />}
                {activeMainTab === "UpdateCase" && (
                  <UpdateCaseNew
                    ref={updateCaseRef}
                    caseId={caseId}
                    incidentCategorizationId={
                      caseData?.incident_categorization_id
                    }
                    isActive={caseData?.is_active}
                    caseStatusId={caseData?.case_status_id}
                    caseSubStatusId={caseData?.case_sub_status_id}
                    onSubmitSuccess={onUpdateCase}
                    activeUserId={activeUserLevel?.id}
                  />
                )}
                {activeMainTab === "DownloadCase" && (
                  <DownloadCaseNew ref={downloadRef} formData={caseData} />
                )}
                {activeMainTab === "TatHistory" && (
                  <TatHistorySectionNew caseId={caseId} />
                )}
                {activeMainTab === "AuditLogs" && (
                  <div className="max-w-[40%] mx-auto">
                    <AuditLogsNew caseId={caseId} />
                  </div>
                )}
              </>
            )}
          </div>
          <SheetModal
            isOpen={isUpdateModalOpen}
            onClose={handleCloseModal}
            onCancel={() => setIsUpdateFormInteracted(false)}
            title={`Update ${formNames[0]}`}
            onSave={handleSaveUpdatedForm}
            hideFooter={!isUpdateFormInteracted}
          >
            <div className="flex flex-col h-full">
              <UpdateFMR
                ref={updateFMRRef}
                formFields={formFields}
                caseId={caseId}
                caseFormMappingId={fmr1MappingId}
                onSave={onSaveFormFields}
                onInteractionChange={setIsUpdateFormInteracted}
                onToggleFullScreen={onToggleFullScreen}
                caseSystemId={caseData?.case_id}
              />
            </div>
          </SheetModal>
        </div>
      </div>
    </div>
  );
};

export default MainContentPanelNew;

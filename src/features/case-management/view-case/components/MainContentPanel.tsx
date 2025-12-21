import React, { useState, useMemo, JSX, useEffect, useRef } from "react";
import {
  ChevronDown,
  FileSearch,
  FileText,
  List,
  MessageSquareDot,
  NotebookPen,
  Pencil,
  Plus,
  RefreshCw,
} from "lucide-react";
import TabButton from "@/components/ui/custom/tab-button";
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
import Investigation, { InvestigationRef } from "./Investigation";
import { useGetInvestigationConfigQuery } from "@/store/workspace_settings/customisation/investigationApiSlice";
import { useGetNoticeConfigQuery } from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { SmallText } from "@/components/ui/custom/typography";
import { formatDate } from "@/utils/shared.utils";
import { FMR2Ref } from "@/data/interfaces/case/case-view.interface";
import CreateButton from "@/components/ui/custom/create-button";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import UpdateFMR, { UpdateFMRRef } from "./UpdateFmr";
import SheetModal from "@/components/ui/custom/sheet-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { iconMap } from "@/utils/icon-map";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CASE_MANAGEMENT_CONFIG } from "../../constants/case-management.constants";
import { FieldMasterType } from "@/data/enums/shared.enums";
import Tasks from "./tasks/Tasks";
import BulkUploadLogs from "@/features/bulk-upload-logs/BulkUploadLogs";
import { toastApi } from "@/components/toast/ToastProvider";
import { useInvestigation } from "../hooks/useInvestigation";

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
}

const MainContentPanel: React.FC<MainContentPanelProps> = ({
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
  onToggleInvestigationFullScreen,
}) => {
  const investigationRef = useRef<InvestigationRef>(null);
  const fmr2Ref = useRef<FMR2Ref>(null);
  const [singleFormInfo, setSingleFormInfo] = useState<{
    formEntryType: "SINGLE" | "MULTIPLE";
  } | null>(null);
  const [isFmr2Dirty, setIsFmr2Dirty] = useState(false);
  const pendingTabChange = useRef<string | null>(null);
  const [isUpdateFormInteracted, setIsUpdateFormInteracted] = useState(false);
  const [isInvestigationDirty, setIsInvestigationDirty] = useState(false);

  const updateFMRRef = useRef<UpdateFMRRef | null>(null);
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
    if (tab === activeMainTab) {
      return;
    }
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

  const { visibleTabKeys, moreOptions } = useMemo(() => {
    const orderedStaticTabs = [];
    if (
      isInvestigationEnabled &&
      (canWriteInvestigation || canReadInvestigation)
    ) {
      orderedStaticTabs.push("Investigation");
    }
    orderedStaticTabs.push("Case Remarks", "Documents");
    if (isNoticesEnabled && (canWriteNotices || canReadNotices)) {
      orderedStaticTabs.push("Notices");
    }
    if (canReadTaskList) {
      orderedStaticTabs.push("Tasks");
    }

    const allTabKeys = [...formNames, ...orderedStaticTabs];

    const MAX_VISIBLE_TABS = 3;
    const splitIndex = Math.min(MAX_VISIBLE_TABS, allTabKeys.length);

    const visible = allTabKeys.slice(0, splitIndex);
    let more = allTabKeys.slice(splitIndex);

    if (more.includes(activeMainTab)) {
      const swapOutItem = visible[visible.length - 1];
      visible[visible.length - 1] = activeMainTab;
      more = more.filter((t) => t !== activeMainTab);
      more.unshift(swapOutItem);
    }

    const moreForms = more.filter((t) => formNames.includes(t));
    const moreStatics = more.filter((t) => !formNames.includes(t));
    more = [...moreForms, ...moreStatics];

    return { visibleTabKeys: visible, moreOptions: more };
  }, [activeMainTab, formNames, isInvestigationEnabled, isNoticesEnabled]);

  const allTabKeysList = Object.keys(allTabs);
  const safeMoreOptions = moreOptions.filter((t) => allTabKeysList.includes(t));

  useEffect(() => {
    if (!formNames || formNames.length === 0) return;

    const validTabs = [
      ...formNames,
      ...(isInvestigationEnabled ? ["Investigation"] : []),
      ...(isNoticesEnabled ? ["Notices"] : []),
      "Documents",
      "Case Remarks",
      "Tasks",
    ];

    if (!activeMainTab) {
      onTabChange(formNames[0]);
      return;
    }

    if (!validTabs.includes(activeMainTab)) {
      onTabChange(formNames[0]);
    }
  }, [activeMainTab, formNames, isInvestigationEnabled, isNoticesEnabled]);

  const handleMoreSelection = (selectedTab: string) => {
    onTabChange(selectedTab);
  };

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

  return (
    <div
      className={`relative h-full flex flex-col transition-all duration-300 ${
        showSidePanel ? "w-[65%]" : "w-full"
      }`}
    >
      <div
        className={`flex gap-2 justify-between border-b px-4 w-full sticky top-0 bg-white z-10 shrink-0 ${
          isInvestigationFullScreen ? "hidden" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          {visibleTabKeys.map((tabKey) => {
            return allTabs[tabKey] ? (
              <TabButton
                key={tabKey}
                label={allTabs[tabKey].label}
                icon={allTabs[tabKey].icon}
                isActive={activeMainTab === tabKey}
                onClick={() => handleTabChange(tabKey)}
              />
            ) : null;
          })}
          {safeMoreOptions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-2 p-2 cursor-pointer">
                  <SmallText variant="muted">More</SmallText>
                  <ChevronDown size={18} />
                </div>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="w-[220px]">
                {safeMoreOptions.map((option) => (
                  <DropdownMenuItem
                    key={option}
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => handleMoreSelection(option)}
                  >
                    {allTabs[option].icon}
                    <SmallText>{allTabs[option].label}</SmallText>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="pt-3">
          {activeMainTab === "Case Remarks" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="inline-block">
                  <Button onClick={onAddRemark} disabled={!canWrite}>
                    <Plus className="h-4 w-4" /> Add Remark
                  </Button>
                </div>
              </TooltipTrigger>
              {!canWrite && (
                <TooltipContent>
                  <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                </TooltipContent>
              )}
            </Tooltip>
          )}
          {activeMainTab === "Notices" &&
            isNoticesEnabled &&
            canWriteNotices && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block">
                    <Button onClick={onAddNotice} disabled={!canWrite}>
                      <Plus className="h-4 w-4" /> Add Notice
                    </Button>
                  </div>
                </TooltipTrigger>
                {!canWrite && (
                  <TooltipContent>
                    <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            )}
          {activeMainTab === "Investigation" && isInvestigationEnabled && (
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block">
                    <SubmitButton
                      onClick={handleSaveInvestigation}
                      disabled={!canWrite}
                    >
                      Save
                    </SubmitButton>
                  </div>
                </TooltipTrigger>
              </Tooltip>
            </div>
          )}

          {isFmr2Tab &&
            singleFormInfo &&
            (singleFormInfo.formEntryType === "SINGLE" ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block">
                    <SubmitButton
                      onClick={handleFmr2Action}
                      disabled={!canWrite}
                    >
                      Save
                    </SubmitButton>
                  </div>
                </TooltipTrigger>
                {!canWrite && (
                  <TooltipContent>
                    <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            ) : (
              <div className="flex items-center gap-2">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="outline" onClick={handleFmr2BulkUpload}>
                        <UploadIcon />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Bulk Upload</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <BulkUploadLogs entityType="FORM_SUBMISSION" formId="" />

                <Button variant="outline" onClick={handleFmr2Refresh}>
                  <RefreshCw className="h-4 w-4" />
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="inline-block">
                      <CreateButton
                        onClick={handleFmr2Action}
                        disabled={!canWrite}
                      >
                        Add New
                      </CreateButton>
                    </div>
                  </TooltipTrigger>
                  {!canWrite && (
                    <TooltipContent>
                      <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </div>
            ))}
          {activeMainTab === "Tasks" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="inline-block">
                  <Button onClick={onAddTask} disabled={!canWrite}>
                    <Plus className="h-4 w-4" /> Add Task
                  </Button>
                </div>
              </TooltipTrigger>
              {!canWrite && (
                <TooltipContent>
                  <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                </TooltipContent>
              )}
            </Tooltip>
          )}
        </div>
      </div>
      <div className="grow overflow-y-auto">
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
            {activeMainTab === "Investigation" && isInvestigationEnabled && (
              <Investigation
                ref={investigationRef}
                caseId={caseId}
                canWriteDocuments={canWrite}
                isFullScreen={isInvestigationFullScreen}
                onToggleFullScreen={onToggleInvestigationFullScreen}
                onInteractionChange={setIsInvestigationDirty}
              />
            )}
            {activeMainTab === "Tasks" && <Tasks caseId={caseId} />}
          </>
        )}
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
            />
          </div>
        </SheetModal>
      </div>
      {/* {activeMainTab === formNames[0] && hasEditPermission && (
        <Button
          variant="default"
          onClick={() => setIsUpdateModalOpen(true)}
          className="absolute bottom-4 right-4 z-10"
        >
          <Pencil /> Update {formNames[0]}
        </Button>
      )} */}
      {activeMainTab === formNames[0] && hasEditPermission && (
        <div className="absolute w-full bg-muted-footer bottom-0 border-t shadow-md z-30">
          <div className="flex justify-end p-4 py-2 gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block">
                    <Button
                      onClick={async () => {
                        onSetIsUpdateModalOpen(true);
                      }}
                      disabled={!canWrite}
                    >
                      <Pencil size={14} /> Update {formNames[0]}
                    </Button>
                  </div>
                </TooltipTrigger>
                {!canWrite && (
                  <TooltipContent>
                    <p>{CASE_MANAGEMENT_CONFIG.PERMISSIONS.NO_PERMISSION}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      )}
      {/* {activeMainTab === formNames[0] && hasEditPermission && (
        <div className="absolute w-full bg-[#F6F8FC] bottom-0 border-t shadow-md z-30">
          <Button
            onClick={() => onSetIsUpdateModalOpen(true)}
            className="w-full rounded-t-none"
          >
            <Pencil size={14} /> Update {formNames[0]}
          </Button>
        </div>
      )} */}
    </div>
  );
};

export default MainContentPanel;
